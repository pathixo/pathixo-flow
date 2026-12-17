import { AsyncLocalStorage } from 'node:async_hooks';
import { randomUUID } from 'node:crypto';

export const CORRELATION_ID_HEADER = 'x-correlation-id';

export interface CorrelationContext {
  readonly correlationId: string;
  readonly trigger?: string;
  readonly clientId?: string;
  readonly metadata?: Readonly<Record<string, unknown>>;
}

export interface CreateCorrelationContextOptions {
  readonly correlationId?: string | undefined;
  readonly trigger?: string | undefined;
  readonly clientId?: string | undefined;
  readonly metadata?: Record<string, unknown> | undefined;
}

const correlationStorage = new AsyncLocalStorage<CorrelationContext>();

function normalizeCorrelationId(value: unknown): string | undefined {
  if (typeof value !== 'string') {
    return undefined;
  }
  const trimmed = value.trim();
  return trimmed.length > 0 ? trimmed : undefined;
}

/**
 * Creates a correlation context for a trigger (HTTP webhook, queue job, or cron).
 * Generates a UUID v4 when no non-empty `correlationId` is provided.
 */
export function createCorrelationContext(
  options: CreateCorrelationContextOptions = {}
): CorrelationContext {
  const correlationId = normalizeCorrelationId(options.correlationId) ?? randomUUID();

  return {
    correlationId,
    ...(options.trigger !== undefined ? { trigger: options.trigger } : {}),
    ...(options.clientId !== undefined ? { clientId: options.clientId } : {}),
    ...(options.metadata !== undefined ? { metadata: { ...options.metadata } } : {}),
  };
}

/**
 * Executes `fn` with `context` bound to AsyncLocalStorage so all downstream
 * logs, queue dispatches, and provider calls automatically inherit it.
 */
export function runWithCorrelationContext<T>(context: CorrelationContext, fn: () => T): T {
  return correlationStorage.run(context, fn);
}

/**
 * Returns the active CorrelationContext for the current async execution chain.
 */
export function getCorrelationContext(): CorrelationContext | undefined {
  return correlationStorage.getStore();
}

/**
 * Returns the active correlation ID for the current async execution chain.
 */
export function getCorrelationId(): string | undefined {
  return correlationStorage.getStore()?.correlationId;
}

/**
 * Extracts a correlation ID from incoming HTTP headers (case-insensitive).
 */
export function extractCorrelationId(
  headers: Readonly<Record<string, string | readonly string[] | undefined>>
): string | undefined {
  for (const [key, value] of Object.entries(headers)) {
    if (key.toLowerCase() !== CORRELATION_ID_HEADER) {
      continue;
    }
    if (typeof value === 'string') {
      return normalizeCorrelationId(value);
    }
    if (Array.isArray(value) && value.length > 0) {
      return normalizeCorrelationId(value[0]);
    }
  }
  return undefined;
}

/**
 * Returns a new headers record with `x-correlation-id` attached when available.
 */
export function injectCorrelationHeader(
  headers: Readonly<Record<string, string>> = {},
  context: CorrelationContext | undefined = getCorrelationContext()
): Record<string, string> {
  const correlationId = context?.correlationId;
  if (!correlationId) {
    return { ...headers };
  }
  const nextHeaders: Record<string, string> = {};
  for (const [key, value] of Object.entries(headers)) {
    if (key.toLowerCase() !== CORRELATION_ID_HEADER) {
      nextHeaders[key] = value;
    }
  }
  nextHeaders[CORRELATION_ID_HEADER] = correlationId;
  return nextHeaders;
}

/**
 * Attaches `correlationId` to a queue payload so workers can restore the context.
 */
export function attachCorrelationToPayload<TPayload extends Record<string, unknown>>(
  payload: TPayload,
  context: CorrelationContext | undefined = getCorrelationContext()
): TPayload & { correlationId: string } {
  const existing = normalizeCorrelationId(payload['correlationId']);
  const correlationId = context?.correlationId ?? existing ?? randomUUID();

  return {
    ...payload,
    correlationId,
  };
}

/**
 * Extracts a valid `correlationId` from a dequeued job payload.
 */
export function extractCorrelationFromPayload(
  payload: Readonly<Record<string, unknown>>
): string | undefined {
  return normalizeCorrelationId(payload['correlationId']);
}
