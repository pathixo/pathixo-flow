import { z } from 'zod';

// Aligned with @pathixo/configuration (PR #91); can import loadConfig directly once merged to main.
export const runtimeConfigSchema = z.object({
  NODE_ENV: z.enum(['development', 'test', 'production']).default('development'),
  PORT: z.coerce.number().int().min(1).max(65535).default(4001),
  DATABASE_URL: z
    .string()
    .trim()
    .url('DATABASE_URL must be a valid URL.')
    .refine(
      (v) => v.startsWith('postgres://') || v.startsWith('postgresql://'),
      'DATABASE_URL must use postgres:// or postgresql:// scheme.'
    ),
  REDIS_URL: z
    .string()
    .trim()
    .url('REDIS_URL must be a valid URL.')
    .refine(
      (v) => v.startsWith('redis://') || v.startsWith('rediss://'),
      'REDIS_URL must use redis:// or rediss:// scheme.'
    ),
});

export type RuntimeConfig = Readonly<z.infer<typeof runtimeConfigSchema>>;

export function loadRuntimeConfig(
  env: Record<string, string | undefined> = process.env
): RuntimeConfig {
  const parsed = runtimeConfigSchema.safeParse(env);
  if (!parsed.success) {
    const issues = parsed.error.issues.map((i) => `${i.path.join('.') || '_root'}: ${i.message}`);
    throw new Error(`Invalid runtime configuration:\n  - ${issues.join('\n  - ')}`);
  }
  return Object.freeze(parsed.data);
}
