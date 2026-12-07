import { classifyFailure } from './classification';

export interface RetryPolicy {
  readonly maxAttempts: number;
  readonly baseDelayMs: number;
  readonly maxDelayMs: number;
  readonly jitter: boolean;
}

export const DEFAULT_RETRY_POLICY: RetryPolicy = {
  maxAttempts: 5,
  baseDelayMs: 1_000,
  maxDelayMs: 60_000,
  jitter: true,
};

export function computeBackoffMs(
  attempt: number,
  policy: Partial<RetryPolicy> = {},
  randomFn: () => number = Math.random
): number {
  const baseDelayMs = Math.max(1, policy.baseDelayMs ?? DEFAULT_RETRY_POLICY.baseDelayMs);
  const maxDelayMs = Math.max(baseDelayMs, policy.maxDelayMs ?? DEFAULT_RETRY_POLICY.maxDelayMs);
  const jitter = policy.jitter ?? DEFAULT_RETRY_POLICY.jitter;

  const exponent = Math.max(0, attempt - 1);
  const ceiling = Math.min(maxDelayMs, baseDelayMs * 2 ** exponent);

  if (!jitter) {
    return ceiling;
  }

  const rand = Math.min(1, Math.max(0, randomFn()));
  return Math.floor(rand * ceiling);
}

export function shouldRetryFailure(
  error: unknown,
  attemptsMade: number,
  maxAttempts: number = DEFAULT_RETRY_POLICY.maxAttempts
): boolean {
  if (classifyFailure(error) === 'permanent') {
    return false;
  }
  return attemptsMade < maxAttempts;
}
