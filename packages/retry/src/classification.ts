export type FailureKind = 'transient' | 'permanent';

export interface ClassifiedErrorOptions {
  readonly code?: string;
  readonly statusCode?: number;
  readonly cause?: unknown;
}

export class TransientError extends Error {
  readonly kind: FailureKind = 'transient';
  readonly code?: string;
  readonly statusCode?: number;

  constructor(message: string, options?: ClassifiedErrorOptions) {
    super(message, options?.cause ? { cause: options.cause } : undefined);
    this.name = 'TransientError';
    if (options?.code !== undefined) this.code = options.code;
    if (options?.statusCode !== undefined) this.statusCode = options.statusCode;
  }
}

export class PermanentError extends Error {
  readonly kind: FailureKind = 'permanent';
  readonly code?: string;
  readonly statusCode?: number;

  constructor(message: string, options?: ClassifiedErrorOptions) {
    super(message, options?.cause ? { cause: options.cause } : undefined);
    this.name = 'PermanentError';
    if (options?.code !== undefined) this.code = options.code;
    if (options?.statusCode !== undefined) this.statusCode = options.statusCode;
  }
}

const TRANSIENT_STATUS_CODES = new Set([408, 425, 429, 500, 502, 503, 504]);
const PERMANENT_STATUS_CODES = new Set([400, 401, 403, 404, 409, 410, 422]);
const TRANSIENT_NETWORK_CODES = new Set([
  'ETIMEDOUT',
  'ECONNRESET',
  'ECONNREFUSED',
  'EPIPE',
  'EAI_AGAIN',
  'ENOTFOUND',
  'UND_ERR_CONNECT_TIMEOUT',
]);

function extractStatusCode(error: unknown): number | undefined {
  if (typeof error !== 'object' || error === null) return undefined;
  const candidate = error as Record<string, unknown>;
  const raw = candidate.statusCode ?? candidate.status;
  return typeof raw === 'number' && Number.isFinite(raw) ? raw : undefined;
}

function extractErrorCode(error: unknown): string | undefined {
  if (typeof error !== 'object' || error === null) return undefined;
  const candidate = error as Record<string, unknown>;
  return typeof candidate.code === 'string' ? candidate.code : undefined;
}

export function classifyFailure(error: unknown): FailureKind {
  if (error instanceof PermanentError) return 'permanent';
  if (error instanceof TransientError) return 'transient';

  const statusCode = extractStatusCode(error);
  if (statusCode !== undefined) {
    if (PERMANENT_STATUS_CODES.has(statusCode)) return 'permanent';
    if (TRANSIENT_STATUS_CODES.has(statusCode)) return 'transient';
    if (statusCode >= 400 && statusCode < 500) return 'permanent';
    if (statusCode >= 500) return 'transient';
  }

  const code = extractErrorCode(error);
  if (code && TRANSIENT_NETWORK_CODES.has(code)) {
    return 'transient';
  }

  return 'transient';
}
