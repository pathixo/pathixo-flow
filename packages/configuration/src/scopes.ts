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

export const whatsappEnvSchema = z.object({
  META_APP_SECRET: z.string().trim().min(1, 'META_APP_SECRET is required.'),
  META_VERIFY_TOKEN: z.string().trim().min(1, 'META_VERIFY_TOKEN is required.'),
  META_ACCESS_TOKEN: z.string().trim().min(1, 'META_ACCESS_TOKEN is required.'),
  META_PHONE_NUMBER_ID: z.string().trim().min(1, 'META_PHONE_NUMBER_ID is required.'),
  META_API_VERSION: z.string().trim().default('v21.0'),
});

export const emailEnvSchema = z
  .object({
    EMAIL_PROVIDER: z.enum(['ses', 'resend']),
    EMAIL_FROM_ADDRESS: z
      .string()
      .trim()
      .email('EMAIL_FROM_ADDRESS must be a valid email address.'),
    RESEND_API_KEY: z.string().trim().optional(),
    AWS_REGION: z.string().trim().optional(),
    AWS_ACCESS_KEY_ID: z.string().trim().optional(),
    AWS_SECRET_ACCESS_KEY: z.string().trim().optional(),
  })
  .superRefine((data, ctx) => {
    if (data.EMAIL_PROVIDER === 'resend' && !data.RESEND_API_KEY) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['RESEND_API_KEY'],
        message: 'RESEND_API_KEY is required when EMAIL_PROVIDER is "resend".',
      });
    }
    if (data.EMAIL_PROVIDER === 'ses') {
      if (!data.AWS_REGION) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ['AWS_REGION'],
          message: 'AWS_REGION is required when EMAIL_PROVIDER is "ses".',
        });
      }
      if (!data.AWS_ACCESS_KEY_ID) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ['AWS_ACCESS_KEY_ID'],
          message: 'AWS_ACCESS_KEY_ID is required when EMAIL_PROVIDER is "ses".',
        });
      }
      if (!data.AWS_SECRET_ACCESS_KEY) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ['AWS_SECRET_ACCESS_KEY'],
          message: 'AWS_SECRET_ACCESS_KEY is required when EMAIL_PROVIDER is "ses".',
        });
      }
    }
  });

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
