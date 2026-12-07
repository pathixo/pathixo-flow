import { spawnSync } from 'node:child_process';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';
import { z } from 'zod';
import {
  ConfigValidationError,
  baseEnvSchema,
  databaseEnvSchema,
  formatSafeConfig,
  isSensitiveKey,
  loadConfig,
  mergeScopes,
  redactConfig,
  redactUrlPassword,
  redisEnvSchema,
} from '../index';

const pkgRoot = resolve(dirname(fileURLToPath(import.meta.url)), '../..');
const tsxCli = resolve(pkgRoot, 'node_modules', 'tsx', 'dist', 'cli.mjs');

describe('@pathixo/configuration', () => {
  it('loads and freezes valid configuration with defaults applied', () => {
    const schema = mergeScopes(baseEnvSchema, databaseEnvSchema, redisEnvSchema);
    const cfg = loadConfig(schema, {
      env: {
        DATABASE_URL: 'postgresql://user:pass@localhost:5432/pathixo',
        REDIS_URL: 'redis://localhost:6379',
      },
    });

    expect(cfg.NODE_ENV).toBe('development');
    expect(cfg.LOG_LEVEL).toBe('info');
    expect(cfg.DATABASE_URL).toBe('postgresql://user:pass@localhost:5432/pathixo');
    expect(Object.isFrozen(cfg)).toBe(true);
  });

  it('throws ConfigValidationError with per-key issues and never leaks secret values', () => {
    const customSchema = z.object({
      API_SECRET: z.string().trim().min(1),
      SERVICE_TOKEN: z.string().trim().min(1),
    });
    const schema = mergeScopes(baseEnvSchema, customSchema);
    const secretVal = 'super-secret-value-never-in-errors';

    let caught: unknown;
    try {
      loadConfig(schema, {
        env: {
          API_SECRET: secretVal,
        },
      });
    } catch (err) {
      caught = err;
    }

    expect(caught).toBeInstanceOf(ConfigValidationError);
    const err = caught as ConfigValidationError;
    const keys = err.issues.map((i) => i.key);
    expect(keys).toContain('SERVICE_TOKEN');
    expect(err.message).not.toContain(secretVal);
  });

  it('rejects malformed DATABASE_URL and REDIS_URL schemes', () => {
    const schema = mergeScopes(databaseEnvSchema, redisEnvSchema);
    expect(() =>
      loadConfig(schema, {
        env: {
          DATABASE_URL: 'mysql://localhost:3306/db',
          REDIS_URL: 'http://localhost:6379',
        },
      })
    ).toThrowError(ConfigValidationError);
  });

  it('matches sensitive keys safely across underscore boundaries', () => {
    expect(isSensitiveKey('META_APP_SECRET')).toBe(true);
    expect(isSensitiveKey('APIKEY')).toBe(true);
    expect(isSensitiveKey('RESEND_API_KEY')).toBe(true);
    expect(isSensitiveKey('DB_PASSWORD')).toBe(true);
    expect(isSensitiveKey('VERIFY_TOKEN')).toBe(true);
    expect(isSensitiveKey('NODE_ENV')).toBe(false);
    expect(isSensitiveKey('AWS_REGION')).toBe(false);
  });

  it('redacts sensitive keys, embedded URL passwords, arrays, and circular refs', () => {
    const circular: Record<string, unknown> = { label: 'node' };
    circular.self = circular;

    const redacted = redactConfig({
      NODE_ENV: 'production',
      META_APP_SECRET: 'fixture_secret_val',
      EMPTY_TOKEN: '',
      DATABASE_URL: 'postgresql://admin:MyProdPass123@db.internal:5432/pathixo',
      REDIS_URL: 'redis://:RedisPass99@cache.internal:6379',
      NESTED: [{ API_KEY: 'nested_key_val', region: 'ap-south-1' }],
      circular,
    });

    expect(redacted.NODE_ENV).toBe('production');
    expect(redacted.META_APP_SECRET).toBe('[REDACTED]');
    expect(redacted.EMPTY_TOKEN).toBe('[UNSET]');
    expect(redacted.DATABASE_URL).toBe('postgresql://admin:[REDACTED]@db.internal:5432/pathixo');
    expect(redacted.REDIS_URL).toBe('redis://:[REDACTED]@cache.internal:6379');
    expect(redacted.NESTED).toEqual([{ API_KEY: '[REDACTED]', region: 'ap-south-1' }]);
    expect((redacted.circular as Record<string, unknown>).self).toBe('[Circular]');

    const formatted = formatSafeConfig({
      DATABASE_URL: 'postgresql://admin:MyProdPass123@db.internal:5432/pathixo',
      RESEND_API_KEY: 'sample_key_value',
    });
    expect(formatted).not.toContain('MyProdPass123');
    expect(formatted).not.toContain('sample_key_value');
    expect(redactUrlPassword('postgres://user@localhost:5432/db')).toBe(
      'postgres://user@localhost:5432/db'
    );
    expect(redactUrlPassword('postgres://admin:s3cr3tPass@bad host:5432/db')).toBe(
      'postgres://admin:[REDACTED]@bad host:5432/db'
    );
  });

  it('composes refined custom scopes with base and database scopes', () => {
    const refinedScope = z
      .object({
        SERVICE_MODE: z.enum(['local', 'remote']),
        REMOTE_TOKEN: z.string().trim().optional(),
      })
      .superRefine((data, ctx) => {
        if (data.SERVICE_MODE === 'remote' && !data.REMOTE_TOKEN) {
          ctx.addIssue({
            code: 'custom',
            path: ['REMOTE_TOKEN'],
            message: 'REMOTE_TOKEN is required when SERVICE_MODE is "remote".',
          });
        }
      });
    const schema = mergeScopes(baseEnvSchema, databaseEnvSchema, refinedScope);

    expect(() =>
      loadConfig(schema, {
        env: {
          DATABASE_URL: 'postgresql://user:pass@localhost:5432/pathixo',
          SERVICE_MODE: 'remote',
        },
      })
    ).toThrowError(ConfigValidationError);

    const valid = loadConfig(schema, {
      env: {
        DATABASE_URL: 'postgresql://user:pass@localhost:5432/pathixo',
        SERVICE_MODE: 'remote',
        REMOTE_TOKEN: 'mock_token_fixture_value',
      },
    });
    expect(valid.SERVICE_MODE).toBe('remote');
    expect(valid.REMOTE_TOKEN).toBe('mock_token_fixture_value');
  });

  it('demo consumer halts with exit code 1 on unset env and boots silently on valid env', () => {
    const failRun = spawnSync(process.execPath, [tsxCli, 'src/demo.ts'], {
      cwd: pkgRoot,
      env: { PATH: process.env.PATH ?? '' },
      encoding: 'utf8',
    });

    expect(failRun.status).toBe(1);
    expect(failRun.stdout).toBe('');
    const parsedErr = JSON.parse(failRun.stderr.trim()) as {
      error: string;
      issues: Array<{ key: string; message: string }>;
    };
    expect(parsedErr.error).toBe('CONFIGURATION_INVALID');
    expect(parsedErr.issues.map((i) => i.key)).toEqual(
      expect.arrayContaining(['DATABASE_URL', 'REDIS_URL'])
    );

    const passRun = spawnSync(process.execPath, [tsxCli, 'src/demo.ts'], {
      cwd: pkgRoot,
      env: {
        PATH: process.env.PATH ?? '',
        NODE_ENV: 'test',
        DATABASE_URL: 'postgresql://user:pass@localhost:5432/pathixo',
        REDIS_URL: 'redis://localhost:6379',
      },
      encoding: 'utf8',
    });

    expect(passRun.status).toBe(0);
    expect(passRun.stdout).toBe('');
    expect(passRun.stderr).toBe('');
  });
});
