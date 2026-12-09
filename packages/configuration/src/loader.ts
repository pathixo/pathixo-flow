import type { z } from 'zod';
import { isSensitiveKey, redactUrlPassword } from './redaction';

export interface ConfigIssue {
  readonly key: string;
  readonly message: string;
}

export class ConfigValidationError extends Error {
  readonly issues: ReadonlyArray<ConfigIssue>;

  constructor(issues: ReadonlyArray<ConfigIssue>) {
    const summary = issues.map((issue) => `  - ${issue.key}: ${issue.message}`).join('\n');
    super(`Configuration validation failed:\n${summary}`);
    this.name = 'ConfigValidationError';
    this.issues = issues;
  }
}

export interface LoadConfigOptions {
  readonly env?: Record<string, string | undefined>;
  readonly onError?: 'throw' | 'exit';
}

function sanitizeIssueMessage(message: string, env: Record<string, string | undefined>): string {
  let sanitized = redactUrlPassword(message);
  for (const [key, val] of Object.entries(env)) {
    if (typeof val === 'string' && val.length > 0 && isSensitiveKey(key)) {
      sanitized = sanitized.split(val).join('[REDACTED]');
    }
  }
  return sanitized;
}

function extractIssues(error: z.ZodError, env: Record<string, string | undefined>): ConfigIssue[] {
  return error.issues.map((issue) => ({
    key: issue.path.length > 0 ? issue.path.join('.') : '_root',
    message: sanitizeIssueMessage(issue.message, env),
  }));
}

export function loadConfig<T extends z.ZodTypeAny>(
  schema: T,
  options?: LoadConfigOptions
): Readonly<z.infer<T>> {
  const sourceEnv = options?.env ?? process.env;
  const parsed = schema.safeParse(sourceEnv);

  if (!parsed.success) {
    const issues = extractIssues(parsed.error, sourceEnv);
    if (options?.onError === 'exit') {
      process.stderr.write(
        `${JSON.stringify({
          error: 'CONFIGURATION_INVALID',
          issues,
        })}\n`
      );
      process.exit(1);
    }
    throw new ConfigValidationError(issues);
  }

  return Object.freeze(parsed.data);
}
