import { describe, expect, it } from 'vitest';
import {
  DEFAULT_RETRY_POLICY,
  InMemoryDeadLetterStore,
  PermanentError,
  TransientError,
  classifyFailure,
  computeBackoffMs,
  shouldRetryFailure,
} from '../index';

describe('@pathixo/retry', () => {
  it('classifies transient vs permanent failures accurately', () => {
    expect(classifyFailure(new TransientError('rate limited'))).toBe('transient');
    expect(classifyFailure(new PermanentError('invalid template'))).toBe('permanent');

    expect(classifyFailure({ statusCode: 429 })).toBe('transient');
    expect(classifyFailure({ statusCode: 503 })).toBe('transient');
    expect(classifyFailure({ code: 'ETIMEDOUT' })).toBe('transient');

    expect(classifyFailure({ statusCode: 400 })).toBe('permanent');
    expect(classifyFailure({ statusCode: 401 })).toBe('permanent');
    expect(classifyFailure({ statusCode: 403 })).toBe('permanent');
    expect(classifyFailure({ statusCode: 404 })).toBe('permanent');
  });

  it('computes bounded exponential backoff with jitter', () => {
    expect(computeBackoffMs(1, { baseDelayMs: 1000, maxDelayMs: 10000, jitter: false })).toBe(1000);
    expect(computeBackoffMs(2, { baseDelayMs: 1000, maxDelayMs: 10000, jitter: false })).toBe(2000);
    expect(computeBackoffMs(5, { baseDelayMs: 1000, maxDelayMs: 10000, jitter: false })).toBe(
      10000
    );

    const withJitter = computeBackoffMs(
      3,
      { baseDelayMs: 1000, maxDelayMs: 60000, jitter: true },
      () => 0.5
    );
    expect(withJitter).toBe(2000); // floor(0.5 * 4000)
  });

  it('stops permanent failures immediately and bounds transient retries', () => {
    const permanent = new PermanentError('unapproved template');
    expect(shouldRetryFailure(permanent, 1, DEFAULT_RETRY_POLICY.maxAttempts)).toBe(false);

    const transient = new TransientError('meta 500');
    expect(shouldRetryFailure(transient, 1, 5)).toBe(true);
    expect(shouldRetryFailure(transient, 4, 5)).toBe(true);
    expect(shouldRetryFailure(transient, 5, 5)).toBe(false);
  });

  it('validates and stores dead-letter records', async () => {
    const store = new InMemoryDeadLetterStore();
    await store.record({
      id: 'dlq-1',
      queueName: 'whatsapp-outbound',
      jobId: 'job-99',
      correlationId: 'corr-123',
      clientId: 'client-abc',
      idempotencyKey: 'idem-xyz',
      failureKind: 'permanent',
      errorMessage: 'Recipient opted out',
      attemptsMade: 1,
      sanitizedPayload: { recipientRef: '+12025550101' },
      failedAt: new Date().toISOString(),
    });

    const list = await store.listByQueue('whatsapp-outbound');
    expect(list).toHaveLength(1);
    expect(list[0]?.correlationId).toBe('corr-123');
  });
});
