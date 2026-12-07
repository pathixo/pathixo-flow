import { z } from 'zod';

export const baseEnvSchema = z.object({
  NODE_ENV: z.enum(['development', 'test', 'production']).default('development'),
  LOG_LEVEL: z.enum(['debug', 'info', 'warn', 'error']).default('info'),
});

export const databaseEnvSchema = z.object({
  DATABASE_URL: z
    .string()
    .trim()
    .url('DATABASE_URL must be a valid URL.')
    .refine(
      (val) => val.startsWith('postgres://') || val.startsWith('postgresql://'),
      'DATABASE_URL must use postgres:// or postgresql:// scheme.'
    ),
});

export const redisEnvSchema = z.object({
  REDIS_URL: z
    .string()
    .trim()
    .url('REDIS_URL must be a valid URL.')
    .refine(
      (val) => val.startsWith('redis://') || val.startsWith('rediss://'),
      'REDIS_URL must use redis:// or rediss:// scheme.'
    ),
});

// Note: Channel-specific scopes (WhatsApp / Email) will be added in Phase 13 / P1
// once P0 Open Decision #4 and ADR-0014+ are explicitly approved.

export function mergeScopes<A extends z.ZodTypeAny>(a: A): A;
export function mergeScopes<A extends z.ZodTypeAny, B extends z.ZodTypeAny>(
  a: A,
  b: B
): z.ZodIntersection<A, B>;
export function mergeScopes<A extends z.ZodTypeAny, B extends z.ZodTypeAny, C extends z.ZodTypeAny>(
  a: A,
  b: B,
  c: C
): z.ZodIntersection<z.ZodIntersection<A, B>, C>;
export function mergeScopes<
  A extends z.ZodTypeAny,
  B extends z.ZodTypeAny,
  C extends z.ZodTypeAny,
  D extends z.ZodTypeAny,
>(a: A, b: B, c: C, d: D): z.ZodIntersection<z.ZodIntersection<z.ZodIntersection<A, B>, C>, D>;
export function mergeScopes<
  A extends z.ZodTypeAny,
  B extends z.ZodTypeAny,
  C extends z.ZodTypeAny,
  D extends z.ZodTypeAny,
  E extends z.ZodTypeAny,
>(
  a: A,
  b: B,
  c: C,
  d: D,
  e: E
): z.ZodIntersection<z.ZodIntersection<z.ZodIntersection<z.ZodIntersection<A, B>, C>, D>, E>;
export function mergeScopes(...schemas: [z.ZodTypeAny, ...z.ZodTypeAny[]]): z.ZodTypeAny {
  return schemas.reduce((acc, schema) => acc.and(schema));
}
