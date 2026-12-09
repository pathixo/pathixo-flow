import { NextRequest, NextResponse } from 'next/server';
import { verifyPassword } from '@/lib/auth/crypto';
import { enforceRateLimit, parseJsonBody } from '@/lib/auth/http';
import { apiError, loginSchema } from '@/lib/auth/schemas';
import {
  SESSION_COOKIE_NAME,
  getSessionCookieOptions,
  issueSessionForUser,
} from '@/lib/auth/session';
import { getAuthStore, toPublicUser } from '@/lib/auth/store';

export async function POST(request: NextRequest) {
  const rateLimited = enforceRateLimit(request, 'auth:login', 10, 60_000);
  if (rateLimited) return rateLimited;

  const parsed = await parseJsonBody(request, loginSchema);
  if (!parsed.ok) return parsed.response;

  const { email, password, rememberDevice } = parsed.data;
  const store = getAuthStore();

  const user = await store.findUserByEmail(email);
  if (!user) {
    return apiError(401, 'INVALID_CREDENTIALS', 'Invalid email or password.');
  }

  const valid = await verifyPassword(password, user.passwordHash);
  if (!valid) {
    return apiError(401, 'INVALID_CREDENTIALS', 'Invalid email or password.');
  }

  const issued = await issueSessionForUser(
    user.id,
    rememberDevice,
    user.passwordHash
  );
  if (!issued) {
    return apiError(401, 'INVALID_CREDENTIALS', 'Invalid email or password.');
  }
  const { rawToken, expiresAt } = issued;

  const response = NextResponse.json(
    { user: toPublicUser(user) },
    { status: 200 }
  );

  response.cookies.set(
    SESSION_COOKIE_NAME,
    rawToken,
    getSessionCookieOptions(expiresAt)
  );

  return response;
}
