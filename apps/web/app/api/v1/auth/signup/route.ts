import { NextRequest, NextResponse } from 'next/server';
import { generateOpaqueToken, hashPassword, hashToken } from '@/lib/auth/crypto';
import { enforceRateLimit, parseJsonBody } from '@/lib/auth/http';
import { apiError, signupSchema } from '@/lib/auth/schemas';
import {
  SESSION_COOKIE_NAME,
  getSessionCookieOptions,
  issueSessionForUser,
} from '@/lib/auth/session';
import { getAuthStore, toPublicUser } from '@/lib/auth/store';

const EMAIL_VERIFY_TTL_MS = 1000 * 60 * 60 * 24; // 24 hours

export async function POST(request: NextRequest) {
  const rateLimited = enforceRateLimit(request, 'auth:signup', 10, 60_000);
  if (rateLimited) return rateLimited;

  const parsed = await parseJsonBody(request, signupSchema);
  if (!parsed.ok) return parsed.response;

  const { name, email, password } = parsed.data;
  const store = getAuthStore();

  const existing = await store.findUserByEmail(email);
  if (existing) {
    return apiError(
      409,
      'EMAIL_ALREADY_EXISTS',
      'An account with this email address already exists.'
    );
  }

  const passwordHash = await hashPassword(password);
  const user = await store.createUser({
    name,
    email,
    passwordHash,
  });

  const rawVerifyToken = generateOpaqueToken(32);
  await store.createAuthToken({
    userId: user.id,
    purpose: 'email_verify',
    tokenHash: hashToken(rawVerifyToken),
    expiresAt: new Date(Date.now() + EMAIL_VERIFY_TTL_MS),
  });

  const { rawToken: sessionToken, expiresAt } = await issueSessionForUser(
    user.id,
    false
  );

  const response = NextResponse.json(
    {
      user: toPublicUser(user),
      ...(process.env.NODE_ENV !== 'production'
        ? { devVerificationToken: rawVerifyToken }
        : {}),
    },
    { status: 201 }
  );

  response.cookies.set(
    SESSION_COOKIE_NAME,
    sessionToken,
    getSessionCookieOptions(expiresAt)
  );

  return response;
}
