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
      DOCKER_AUTH_CONFIG: '{"auths":{"ghcr.io":{"auth":"dGVzdDp0b2tlbg=="}}}',
      EMPTY_TOKEN: '',
      AWS_REGION: 'ap-south-1',
      DATABASE_URL: 'postgresql://admin:MyProdPass123@db.internal:5432/pathixo',
      REDIS_URL: 'redis://:RedisPass99@cache.internal:6379',
      NESTED: [{ API_KEY: 'nested_key_val', region: 'ap-south-1' }],
      circular,
    });

    expect(redacted.NODE_ENV).toBe('production');
    expect(redacted.META_APP_SECRET).toBe('[REDACTED]');
    expect(redacted.DOCKER_AUTH_CONFIG).toBe('[REDACTED]');
    expect(redacted.EMPTY_TOKEN).toBe('[UNSET]');
    expect(redacted.AWS_REGION).toBe('ap-south-1');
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
    expect(redactUrlPassword('postgres://admin:p@ss@w0rd@bad host:5432/db?email=a@b#frag')).toBe(
      'postgres://admin:[REDACTED]@bad host:5432/db?email=a@b#frag'
    );
  });

  it('sanitizes interpolated secrets in custom issue messages across throw and exit modes', () => {
    const customSecret = 'fixture_custom_secret_987';
    const customSchema = z
      .object({
        API_SECRET: z.string(),
      })
      .superRefine((data, ctx) => {
        ctx.addIssue({
          code: 'custom',
          path: ['API_SECRET'],
          message: `Invalid API_SECRET value: ${data.API_SECRET}`,
        });
      });

    let thrown: unknown;
    try {
      loadConfig(customSchema, {
        env: { API_SECRET: customSecret },
        onError: 'throw',
      });
    } catch (err) {
      thrown = err;
    }

    expect(thrown).toBeInstanceOf(ConfigValidationError);
    const err = thrown as ConfigValidationError;
    expect(err.message).not.toContain(customSecret);
    expect(err.issues[0]?.message).toContain('[REDACTED]');

    let stderrOutput = '';
    const origWrite = process.stderr.write.bind(process.stderr);
    const origExit = process.exit.bind(process);
    process.stderr.write = ((chunk: string | Uint8Array) => {
      stderrOutput += typeof chunk === 'string' ? chunk : Buffer.from(chunk).toString('utf8');
      return true;
    }) as typeof process.stderr.write;
    process.exit = ((code?: number) => {
      throw new Error(`EXIT:${code ?? 0}`);
    }) as typeof process.exit;

    try {
      expect(() =>
        loadConfig(customSchema, {
          env: { API_SECRET: customSecret },
          onError: 'exit',
        })
      ).toThrow('EXIT:1');
      expect(stderrOutput).not.toContain(customSecret);
      expect(stderrOutput).toContain('[REDACTED]');
    } finally {
      process.stderr.write = origWrite;
      process.exit = origExit;
    }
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
  }, 20_000);
});
