const SENSITIVE_KEY_PATTERN = /(?:token|secret|password|passwd|key)/i;
const URL_PASSWORD_SENTINEL = '__PATHIXO_REDACTED__';

export function isSensitiveKey(key: string): boolean {
  return SENSITIVE_KEY_PATTERN.test(key);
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

function redactValue(value: unknown, seen: WeakSet<object>): unknown {
  if (typeof value === 'string') {
    return redactUrlPassword(value);
  }

  if (value === null || typeof value !== 'object') {
    return value;
  }

  if (seen.has(value)) {
    return '[Circular]';
  }
  seen.add(value);

  if (Array.isArray(value)) {
    return value.map((item) => redactValue(item, seen));
  }

  const result: Record<string, unknown> = {};
  for (const [key, entry] of Object.entries(value)) {
    if (isSensitiveKey(key)) {
      result[key] = entry === undefined || entry === '' ? '[UNSET]' : '[REDACTED]';
    } else {
      result[key] = redactValue(entry, seen);
    }
  }
  return result;
}

export function redactConfig<T extends Record<string, unknown>>(
  record: T
): Record<string, unknown> {
  return redactValue(record, new WeakSet<object>()) as Record<string, unknown>;
}

export function formatSafeConfig(record: Record<string, unknown>): string {
  return JSON.stringify(redactConfig(record), null, 2);
}
