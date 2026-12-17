import { describe, expect, it } from 'vitest';
import {
  QUEUE_NAMES,
  acquireIdempotencyLock,
  buildIdempotencyRedisKey,
  jobEnvelopeSchema,
  markIdempotencyState,
  queueNameSchema,
  releaseIdempotencyLock,
  type RedisIdempotencyClient,
} from '../index';

function createFakeRedisClient(): RedisIdempotencyClient & {
  store: Map<string, string>;
} {
  const store = new Map<string, string>();
  return {
    store,
    async set(key, value, _pxToken, _ttlMs, nxToken) {
      if (nxToken === 'NX' && store.has(key)) {
        return null;
      }
      store.set(key, value);
      return 'OK';
    },
    async del(key) {
      return store.delete(key) ? 1 : 0;
    },
  };
}

describe('@pathixo/queue unit', () => {
  it('defines canonical queue names and validates job envelopes', () => {
    expect(QUEUE_NAMES).toEqual([
      'whatsapp-inbound',
      'whatsapp-outbound',
      'email-outbound',
      'billing-events',
    ]);
    expect(queueNameSchema.parse('whatsapp-outbound')).toBe('whatsapp-outbound');
    expect(() => queueNameSchema.parse('unknown-queue')).toThrow();

    const valid = jobEnvelopeSchema.parse({
      correlationId: 'corr-001',
      clientId: 'client-acme',
      idempotencyKey: 'msg-123',
      enqueuedAt: new Date().toISOString(),
      payload: { to: '+12025550100' },
    });
    expect(valid.correlationId).toBe('corr-001');
  });

  it('enforces atomic SETNX lock acquisition, release on transient failure, and terminal retention', async () => {
    const redis = createFakeRedisClient();
    const key = buildIdempotencyRedisKey('whatsapp-outbound', 'client-acme', 'evt-99');

    expect(await acquireIdempotencyLock(redis, key, 60_000)).toBe('acquired');
    expect(await acquireIdempotencyLock(redis, key, 60_000)).toBe('duplicate');

    // Simulate transient failure releasing lock so retry can execute
    await releaseIdempotencyLock(redis, key);
    expect(await acquireIdempotencyLock(redis, key, 60_000)).toBe('acquired');

    // Simulate completion retaining lock
    await markIdempotencyState(redis, key, 'completed', 60_000);
    expect(redis.store.get(key)).toBe('completed');
    expect(await acquireIdempotencyLock(redis, key, 60_000)).toBe('duplicate');
  });
});
