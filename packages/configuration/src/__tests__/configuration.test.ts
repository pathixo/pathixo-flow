import { spawnSync } from 'node:child_process';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';
import {
  ConfigValidationError,
  baseEnvSchema,
  databaseEnvSchema,
  emailEnvSchema,
  formatSafeConfig,
  isSensitiveKey,
  loadConfig,
  mergeScopes,
  redactConfig,
  redactUrlPassword,
  redisEnvSchema,
  whatsappEnvSchema,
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
    const schema = mergeScopes(baseEnvSchema, whatsappEnvSchema);
    const secretVal = 'super-secret-value-never-in-errors';

    let caught: unknown;
    try {
      loadConfig(schema, {
        env: {
          META_APP_SECRET: secretVal,
        },
      });
    } catch (err) {
      caught = err;
    }

    expect(caught).toBeInstanceOf(ConfigValidationError);
    const err = caught as ConfigValidationError;
    const keys = err.issues.map((i) => i.key);
    expect(keys).toContain('META_VERIFY_TOKEN');
    expect(keys).toContain('META_ACCESS_TOKEN');
    expect(keys).toContain('META_PHONE_NUMBER_ID');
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
  });

  it('composes refined emailEnvSchema with base and database scopes', () => {
    const schema = mergeScopes(baseEnvSchema, databaseEnvSchema, emailEnvSchema);

    expect(() =>
      loadConfig(schema, {
        env: {
          DATABASE_URL: 'postgresql://user:pass@localhost:5432/pathixo',
          EMAIL_PROVIDER: 'resend',
          EMAIL_FROM_ADDRESS: 'ops@pathixo.com',
        },
      })
    ).toThrowError(ConfigValidationError);

    const validResend = loadConfig(schema, {
      env: {
        DATABASE_URL: 'postgresql://user:pass@localhost:5432/pathixo',
        EMAIL_PROVIDER: 'resend',
        EMAIL_FROM_ADDRESS: 'ops@pathixo.com',
        RESEND_API_KEY: 'mock_resend_fixture_value',
      },
    });
    expect(validResend.EMAIL_PROVIDER).toBe('resend');
    expect(validResend.RESEND_API_KEY).toBe('mock_resend_fixture_value');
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
