import { NextRequest, NextResponse } from 'next/server';
import { generateOpaqueToken, hashPassword, hashToken } from '@/lib/auth/crypto';
import { deliverAuthTokenEmail } from '@/lib/auth/delivery';
import { enforceRateLimit, parseJsonBody } from '@/lib/auth/http';
import { signupSchema } from '@/lib/auth/schemas';
import {
  SESSION_COOKIE_NAME,
  getSessionCookieOptions,
  issueSessionForUser,
} from '@/lib/auth/session';
import { getAuthStore } from '@/lib/auth/store';

const EMAIL_VERIFY_TTL_MS = 1000 * 60 * 60 * 24; // 24 hours
const GENERIC_SIGNUP_MESSAGE =
  'If this email is eligible, your account request has been processed.';

export async function POST(request: NextRequest) {
  const rateLimited = enforceRateLimit(request, 'auth:signup', 10, 60_000);
  if (rateLimited) return rateLimited;

  const parsed = await parseJsonBody(request, signupSchema);
  if (!parsed.ok) return parsed.response;

  const { name, email, password } = parsed.data;
  const store = getAuthStore();

  const existing = await store.findUserByEmail(email);
  if (existing) {
    // Return the same generic public response without creating a session
    return NextResponse.json(
      { ok: true, message: GENERIC_SIGNUP_MESSAGE },
      { status: 202 }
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

  const delivery = await deliverAuthTokenEmail({
    purpose: 'email_verify',
    toEmail: user.email,
    rawToken: rawVerifyToken,
  });

  const issued = await issueSessionForUser(user.id, false, user.passwordHash);
  const response = NextResponse.json(
    {
      ok: true,
      message: GENERIC_SIGNUP_MESSAGE,
      ...(delivery.devToken ? { devVerificationToken: delivery.devToken } : {}),
    },
    { status: 202 }
  );

  if (issued) {
    response.cookies.set(
      SESSION_COOKIE_NAME,
      issued.rawToken,
      getSessionCookieOptions(issued.expiresAt)
    );
  }

  return response;
}
