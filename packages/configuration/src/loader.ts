import type { z } from 'zod';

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

function extractIssues(error: z.ZodError): ConfigIssue[] {
  return error.issues.map((issue) => ({
    key: issue.path.length > 0 ? issue.path.join('.') : '_root',
    message: issue.message,
  }));
}

export function loadConfig<T extends z.ZodTypeAny>(
  schema: T,
  options?: LoadConfigOptions
): Readonly<z.infer<T>> {
  const sourceEnv = options?.env ?? process.env;
  const parsed = schema.safeParse(sourceEnv);

  if (!parsed.success) {
    const issues = extractIssues(parsed.error);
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

  return Object.freeze(parsed.data) as Readonly<z.infer<T>>;
}
