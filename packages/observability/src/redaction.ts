/**
 * Secret and PII redaction utilities aligned with `@pathixo/configuration`.
 * Ensures credentials, tokens, URL passwords, and personal data never reach logs.
 */

const SENSITIVE_KEY_PATTERN = /(?:token|secret|password|passwd|key)/i;
const PII_KEY_PATTERN =
  /(?:authorization|cookie|set-cookie|bearer|phone|mobile|email|recipient|ssn|credit_?card|card_?number|pin|otp|verification_?code|address)/i;

const URL_PASSWORD_SENTINEL = '__PATHIXO_REDACTED__';
const BEARER_PATTERN = /\b(Bearer\s+)[A-Za-z0-9._~+/=-]+/gi;
const EMAIL_PATTERN = /\b[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}\b/g;
const E164_PHONE_PATTERN = /\+[1-9]\d{7,14}\b/g;

export function isSensitiveKey(key: string): boolean {
  return SENSITIVE_KEY_PATTERN.test(key);
}

export function isPiiKey(key: string): boolean {
  return PII_KEY_PATTERN.test(key);
}

export function isRedactedKey(key: string): boolean {
  return isSensitiveKey(key) || isPiiKey(key);
}

export function redactUrlPassword(value: string): string {
  if (!value.includes('://')) {
    return value;
  }

  try {
    const parsed = new URL(value);
    if (!parsed.password) {
      return value;
    }
    parsed.password = URL_PASSWORD_SENTINEL;
    return parsed.toString().replace(URL_PASSWORD_SENTINEL, '[REDACTED]');
  } catch {
    return value.replace(/([a-z][a-z0-9+.-]*:\/\/[^:/@\s]*:)[^@\s]+(@)/gi, '$1[REDACTED]$2');
  }
}

export function redactString(value: string): string {
  let sanitized = redactUrlPassword(value);
  sanitized = sanitized.replace(BEARER_PATTERN, '$1[REDACTED]');
  sanitized = sanitized.replace(EMAIL_PATTERN, '[REDACTED_EMAIL]');
  sanitized = sanitized.replace(E164_PHONE_PATTERN, '[REDACTED_PHONE]');
  return sanitized;
}

function serializeError(error: Error, seen: WeakSet<object>): Record<string, unknown> {
  const serialized: Record<string, unknown> = {
    name: error.name,
    message: redactString(error.message),
  };

  if ('code' in error && error.code !== undefined) {
    serialized['code'] = error.code;
  }

  if (error.cause !== undefined) {
    serialized['cause'] = redactValue(error.cause, seen);
  }

  return serialized;
}

function redactValue(value: unknown, seen: WeakSet<object>): unknown {
  if (typeof value === 'string') {
    return redactString(value);
  }

  if (typeof value === 'bigint') {
    return value.toString();
  }

  if (typeof value === 'function' || typeof value === 'symbol') {
    return String(value);
  }

  if (value === null || typeof value !== 'object') {
    return value;
  }

  if (seen.has(value)) {
    return '[Circular]';
  }
  seen.add(value);

  if (value instanceof Error) {
    return serializeError(value, seen);
  }

  if (value instanceof Date) {
    return value.toISOString();
  }

  if (Array.isArray(value)) {
    return value.map((item) => redactValue(item, seen));
  }

  const result: Record<string, unknown> = {};
  for (const [key, entry] of Object.entries(value)) {
    if (isRedactedKey(key)) {
      result[key] = entry === undefined || entry === '' ? '[UNSET]' : '[REDACTED]';
    } else {
      result[key] = redactValue(entry, seen);
    }
  }
  return result;
}

export function redactLogContext(
  context: Readonly<Record<string, unknown>>
): Record<string, unknown> {
  return redactValue(context, new WeakSet<object>()) as Record<string, unknown>;
}
