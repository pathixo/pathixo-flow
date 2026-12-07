import type { NextRequest, NextResponse } from 'next/server';
import type { z } from 'zod';
import { checkRateLimit, getClientIp } from './rate-limit';
import { apiError, zodFieldErrors, type ApiErrorBody } from './schemas';

export async function parseJsonBody<T extends z.ZodTypeAny>(
  request: NextRequest,
  schema: T
): Promise<
  | { ok: true; data: z.infer<T> }
  | { ok: false; response: NextResponse<ApiErrorBody> }
> {
  let raw: unknown;
  try {
    raw = await request.json();
  } catch {
    return {
      ok: false,
      response: apiError(400, 'INVALID_JSON', 'Request body must be valid JSON.'),
    };
  }

  const parsed = schema.safeParse(raw);
  if (!parsed.success) {
    return {
      ok: false,
      response: apiError(
        400,
        'VALIDATION_ERROR',
        'Invalid request payload.',
        zodFieldErrors(parsed.error)
      ),
    };
  }

  return { ok: true, data: parsed.data };
}

export function enforceRateLimit(
  request: NextRequest,
  scope: string,
  maxRequests: number,
  windowMs: number
): NextResponse<ApiErrorBody> | null {
  const ip = getClientIp(request.headers);
  const result = checkRateLimit(`${scope}:${ip}`, maxRequests, windowMs);
  if (!result.allowed) {
    return apiError(
      429,
      'RATE_LIMITED',
      'Too many requests. Please try again later.',
      undefined,
      { 'Retry-After': String(result.retryAfterSeconds) }
    );
  }
  return null;
}
