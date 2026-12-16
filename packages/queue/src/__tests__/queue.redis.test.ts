import { randomUUID } from 'node:crypto';
import Redis from 'ioredis';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { InMemoryDeadLetterStore, PermanentError, TransientError } from '@pathixo/retry';
import { createWorker, registerQueue, type QueueLogger } from '../index';

const redisUrl = process.env.REDIS_URL;

function parseRedisConnection(url: string) {
  const parsed = new URL(url);
  return {
    host: parsed.hostname,
    port: parsed.port ? Number(parsed.port) : 6379,
    ...(parsed.password ? { password: parsed.password } : {}),
    maxRetriesPerRequest: null as null,
  };
}

async function waitUntil(predicate: () => boolean, timeoutMs = 10_000): Promise<void> {
  const start = Date.now();
  while (!predicate()) {
    if (Date.now() - start > timeoutMs) {
      throw new Error('Timed out waiting for worker condition.');
    }
    await new Promise((r) => setTimeout(r, 50));
  }
}

describe.skipIf(!redisUrl)('@pathixo/queue real Redis integration', () => {
  let redis: Redis;
  let connection: ReturnType<typeof parseRedisConnection>;

  beforeAll(() => {
    connection = parseRedisConnection(redisUrl!);
    redis = new Redis(redisUrl!, { maxRetriesPerRequest: null });
  });

  afterAll(async () => {
    await redis.quit();
  });

  it('deduplicates duplicate triggers, retries transient failures, and halts permanent failures', async () => {
    const dlq = new InMemoryDeadLetterStore();
    const logs: Array<{ correlationId?: string; outcome?: string }> = [];
    const logger: QueueLogger = {
      log(entry) {
        logs.push({
          ...(entry.correlationId ? { correlationId: entry.correlationId } : {}),
          ...(entry.outcome ? { outcome: entry.outcome } : {}),
        });
      },
    };

    const q = registerQueue<{ kind: 'ok' | 'transient' | 'permanent' }>(
      'whatsapp-outbound',
      connection,
      {
        defaultJobOptions: {
          attempts: 3,
          backoff: { type: 'pathixo-exponential', delay: 50 },
        },
      }
    );

    const processedIds: string[] = [];
    let transientCalls = 0;
    let permanentCalls = 0;

    const worker = createWorker<{ kind: 'ok' | 'transient' | 'permanent' }>(
      'whatsapp-outbound',
      connection,
      redis,
      async ({ envelope }) => {
        if (envelope.payload.kind === 'ok') {
          processedIds.push(envelope.idempotencyKey);
          return;
        }
        if (envelope.payload.kind === 'transient') {
          transientCalls += 1;
          if (transientCalls === 1) {
            throw new TransientError('Simulated Meta 429', { statusCode: 429 });
          }
          processedIds.push(envelope.idempotencyKey);
          return;
        }
        permanentCalls += 1;
        throw new PermanentError('Invalid recipient', { statusCode: 400 });
      },
      {
        retryPolicy: { maxAttempts: 3, baseDelayMs: 50, maxDelayMs: 200, jitter: false },
        deadLetterStore: dlq,
        logger,
      }
    );

    const dupKey = `dup-${randomUUID()}`;
    const transientKey = `tr-${randomUUID()}`;
    const permKey = `perm-${randomUUID()}`;

    await q.enqueue({
      correlationId: 'corr-dup-1',
      clientId: 'client-test',
      idempotencyKey: dupKey,
      payload: { kind: 'ok' },
    });
    await q.enqueue({
      correlationId: 'corr-dup-2',
      clientId: 'client-test',
      idempotencyKey: dupKey,
      payload: { kind: 'ok' },
    });
    await q.enqueue({
      correlationId: 'corr-tr-1',
      clientId: 'client-test',
      idempotencyKey: transientKey,
      payload: { kind: 'transient' },
    });
    await q.enqueue({
      correlationId: 'corr-perm-1',
      clientId: 'client-test',
      idempotencyKey: permKey,
      payload: { kind: 'permanent' },
    });

    await waitUntil(
      () =>
        processedIds.includes(dupKey) &&
        processedIds.includes(transientKey) &&
        dlq.getAll().length === 1 &&
        logs.some((l) => l.outcome === 'duplicate_skipped')
    );

    // Duplicate ran once, transient retried and succeeded, permanent halted at 1 attempt
    expect(processedIds.filter((id) => id === dupKey)).toHaveLength(1);
    expect(transientCalls).toBe(2);
    expect(permanentCalls).toBe(1);
    expect(dlq.getAll()[0]?.failureKind).toBe('permanent');
    expect(dlq.getAll()[0]?.correlationId).toBe('corr-perm-1');

    await worker.close();
    await q.close();
  });
});
