import { getCorrelationContext } from './correlation';
import { redactLogContext, redactString } from './redaction';
import {
  StdoutTransport,
  type LogLevel,
  type LogOutcome,
  type LogTransport,
  type StructuredLogRecord,
} from './transport';

const LOG_LEVEL_PRIORITY: Readonly<Record<LogLevel, number>> = {
  debug: 10,
  info: 20,
  warn: 30,
  error: 40,
};

export interface LogInput {
  readonly level: LogLevel;
  readonly message: string;
  readonly correlationId?: string | undefined;
  readonly outcome?: LogOutcome | undefined;
  readonly context?: Record<string, unknown> | undefined;
}

export interface LogMethodOptions {
  readonly correlationId?: string | undefined;
  readonly outcome?: LogOutcome | undefined;
  readonly context?: Record<string, unknown> | undefined;
}

export interface LoggerOptions {
  readonly app: string;
  readonly env: string;
  readonly transport?: LogTransport | undefined;
  readonly minLevel?: LogLevel | undefined;
  readonly defaultContext?: Record<string, unknown> | undefined;
  readonly now?: (() => Date) | undefined;
}

export interface Logger {
  log(entry: LogInput): void;
  debug(message: string, options?: LogMethodOptions): void;
  info(message: string, options?: LogMethodOptions): void;
  warn(message: string, options?: LogMethodOptions): void;
  error(message: string, options?: LogMethodOptions): void;
  child(bindings: Record<string, unknown>): Logger;
}

function normalizeCorrelationId(value: string | undefined): string | undefined {
  if (typeof value !== 'string') {
    return undefined;
  }
  const trimmed = value.trim();
  return trimmed.length > 0 ? trimmed : undefined;
}

function buildSafeContext(
  defaultContext: Record<string, unknown> | undefined,
  entryContext: Record<string, unknown> | undefined,
  clientId: string | undefined,
  trigger: string | undefined
): Record<string, unknown> | undefined {
  const merged: Record<string, unknown> = {
    ...(clientId !== undefined ? { clientId } : {}),
    ...(trigger !== undefined ? { trigger } : {}),
    ...(defaultContext ?? {}),
    ...(entryContext ?? {}),
  };

  if (Object.keys(merged).length === 0) {
    return undefined;
  }

  return redactLogContext(merged);
}

/**
 * Creates a structured JSON logger with automatic correlation ID propagation,
 * PII/secret redaction, and a swappable transport.
 */
export function createLogger(options: LoggerOptions): Logger {
  const transport = options.transport ?? new StdoutTransport();
  const minLevel = options.minLevel ?? 'debug';
  const now = options.now ?? (() => new Date());
  const defaultContext = options.defaultContext;

  function emit(entry: LogInput): void {
    if (LOG_LEVEL_PRIORITY[entry.level] < LOG_LEVEL_PRIORITY[minLevel]) {
      return;
    }

    const activeCorrelation = getCorrelationContext();
    const correlationId =
      normalizeCorrelationId(entry.correlationId) ?? activeCorrelation?.correlationId;
    const safeContext = buildSafeContext(
      defaultContext,
      entry.context,
      activeCorrelation?.clientId,
      activeCorrelation?.trigger
    );

    const record: StructuredLogRecord = {
      timestamp: now().toISOString(),
      app: options.app,
      env: options.env,
      level: entry.level,
      message: redactString(entry.message),
      ...(correlationId !== undefined ? { correlationId } : {}),
      ...(entry.outcome !== undefined ? { outcome: entry.outcome } : {}),
      ...(safeContext !== undefined ? { context: safeContext } : {}),
    };

    try {
      void Promise.resolve(transport.write(record)).catch((err: unknown) => {
        const reason = err instanceof Error ? err.message : String(err);
        process.stderr.write(`[observability] log transport write failed: ${reason}\n`);
      });
    } catch (err: unknown) {
      const reason = err instanceof Error ? err.message : String(err);
      process.stderr.write(`[observability] log transport write failed: ${reason}\n`);
    }
  }

  return {
    log: emit,
    debug(message: string, methodOptions?: LogMethodOptions): void {
      emit({ level: 'debug', message, ...methodOptions });
    },
    info(message: string, methodOptions?: LogMethodOptions): void {
      emit({ level: 'info', message, ...methodOptions });
    },
    warn(message: string, methodOptions?: LogMethodOptions): void {
      emit({ level: 'warn', message, ...methodOptions });
    },
    error(message: string, methodOptions?: LogMethodOptions): void {
      emit({ level: 'error', message, ...methodOptions });
    },
    child(bindings: Record<string, unknown>): Logger {
      return createLogger({
        app: options.app,
        env: options.env,
        transport,
        minLevel,
        now,
        defaultContext: {
          ...(defaultContext ?? {}),
          ...bindings,
        },
      });
    },
  };
}
