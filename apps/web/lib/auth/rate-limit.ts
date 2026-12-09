export interface RateLimitResult {
  allowed: boolean;
  remaining: number;
  retryAfterSeconds: number;
}

interface Bucket {
  count: number;
  resetAt: number;
}

const buckets = new Map<string, Bucket>();
const MAX_BUCKETS = 5000;
const MAX_SWEEP_ENTRIES = 64;
const SWEEP_INTERVAL_MS = 5000;
let lastSweepAt = 0;

function evictOldestIfFull(now: number): void {
  if (buckets.size < MAX_BUCKETS) {
    return;
  }

  // Bounded sweep of oldest entries first to purge expired buckets
  let scanned = 0;
  for (const [k, b] of buckets.entries()) {
    if (scanned >= MAX_SWEEP_ENTRIES) break;
    scanned += 1;
    if (b.resetAt <= now) {
      buckets.delete(k);
    }
  }

  // Enforce strict capacity cap without scanning the whole map or disabling throttling
  while (buckets.size >= MAX_BUCKETS) {
    const oldestKey = buckets.keys().next().value;
    if (oldestKey === undefined) break;
    buckets.delete(oldestKey);
  }
}

export function checkRateLimit(
  key: string,
  maxRequests: number,
  windowMs: number,
  now = Date.now()
): RateLimitResult {
  if (now - lastSweepAt >= SWEEP_INTERVAL_MS && buckets.size > 0) {
    lastSweepAt = now;
    let scanned = 0;
    for (const [k, b] of buckets.entries()) {
      if (scanned >= MAX_SWEEP_ENTRIES) break;
      scanned += 1;
      if (b.resetAt <= now) {
        buckets.delete(k);
      }
    }
  }

  const existing = buckets.get(key);
  if (!existing || existing.resetAt <= now) {
    if (!existing) {
      evictOldestIfFull(now);
    }
    buckets.set(key, { count: 1, resetAt: now + windowMs });
    return {
      allowed: true,
      remaining: Math.max(0, maxRequests - 1),
      retryAfterSeconds: 0,
    };
  }

  if (existing.count >= maxRequests) {
    return {
      allowed: false,
      remaining: 0,
      retryAfterSeconds: Math.max(1, Math.ceil((existing.resetAt - now) / 1000)),
    };
  }

  existing.count += 1;
  return {
    allowed: true,
    remaining: Math.max(0, maxRequests - existing.count),
    retryAfterSeconds: 0,
  };
}

const IP_PATTERN = /^[0-9a-fA-F.:]+$/;

export function getClientIp(headers: Headers): string {
  // Only trust proxy forwarding headers when explicitly configured for trusted ingress
  if (process.env.TRUST_PROXY === 'true') {
    const realIp = headers.get('x-real-ip')?.trim();
    if (realIp && IP_PATTERN.test(realIp)) {
      return realIp;
    }
    const forwarded = headers.get('x-forwarded-for');
    if (forwarded) {
      const parts = forwarded
        .split(',')
        .map((p) => p.trim())
        .filter((p) => p.length > 0 && IP_PATTERN.test(p));
      const rightmost = parts[parts.length - 1];
      if (rightmost) {
        return rightmost;
      }
    }
  }
  return '127.0.0.1';
}

export function resetRateLimiterForTests(): void {
  buckets.clear();
  lastSweepAt = 0;
}
