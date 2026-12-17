import type { QueueName } from './contracts';

export const DEFAULT_IDEMPOTENCY_TTL_MS = 24 * 60 * 60 * 1000; // 24 hours

export type IdempotencyAcquireResult = 'acquired' | 'duplicate';

export type IdempotencyTerminalState = 'completed' | 'failed_permanent' | 'exhausted';

export interface RedisIdempotencyClient {
  set(
    key: string,
    value: string,
    pxToken: 'PX',
    ttlMs: number,
    nxToken?: 'NX'
  ): Promise<'OK' | null>;
  del(key: string): Promise<number>;
}

export function buildIdempotencyRedisKey(
  queueName: QueueName,
  clientId: string,
  idempotencyKey: string
): string {
  return `idempotency:${queueName}:${clientId}:${idempotencyKey}`;
}

export async function acquireIdempotencyLock(
  redis: RedisIdempotencyClient,
  key: string,
  ttlMs: number = DEFAULT_IDEMPOTENCY_TTL_MS
): Promise<IdempotencyAcquireResult> {
  const result = await redis.set(key, 'processing', 'PX', ttlMs, 'NX');
  return result === 'OK' ? 'acquired' : 'duplicate';
}

export async function markIdempotencyState(
  redis: RedisIdempotencyClient,
  key: string,
  state: IdempotencyTerminalState,
  ttlMs: number = DEFAULT_IDEMPOTENCY_TTL_MS
): Promise<void> {
  await redis.set(key, state, 'PX', ttlMs);
}

export async function releaseIdempotencyLock(
  redis: RedisIdempotencyClient,
  key: string
): Promise<void> {
  await redis.del(key);
}
