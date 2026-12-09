import { NextRequest, NextResponse } from 'next/server';
import { generateOpaqueToken, hashToken } from '@/lib/auth/crypto';
import { deliverAuthTokenEmail } from '@/lib/auth/delivery';
import { enforceRateLimit, parseJsonBody } from '@/lib/auth/http';
import { apiError, forgotPasswordSchema } from '@/lib/auth/schemas';
import { getAuthStore } from '@/lib/auth/store';

const PASSWORD_RESET_TTL_MS = 1000 * 60 * 60; // 1 hour

export async function POST(request: NextRequest) {
  const rateLimited = enforceRateLimit(request, 'auth:forgot', 5, 60_000);
  if (rateLimited) return rateLimited;

  const parsed = await parseJsonBody(request, forgotPasswordSchema);
  if (!parsed.ok) return parsed.response;

  const store = getAuthStore();
  const user = await store.findUserByEmail(parsed.data.email);

  let devResetToken: string | undefined;
  if (user) {
    const rawToken = generateOpaqueToken(32);
    await store.createAuthToken({
      userId: user.id,
      purpose: 'password_reset',
      tokenHash: hashToken(rawToken),
      expiresAt: new Date(Date.now() + PASSWORD_RESET_TTL_MS),
    });

    const delivery = await deliverAuthTokenEmail({
      purpose: 'password_reset',
      toEmail: user.email,
      rawToken,
    });
    if (!delivery.delivered) {
      return apiError(
        503,
        'DELIVERY_UNAVAILABLE',
        'Password reset email delivery is not configured yet.'
      );
    }
    devResetToken = delivery.devToken;
  } else if (process.env.NODE_ENV === 'production') {
    return apiError(
      503,
      'DELIVERY_UNAVAILABLE',
      'Password reset email delivery is not configured yet.'
    );
  }

  return NextResponse.json(
    {
      ok: true,
      message:
        'If an account exists for that email, a password reset link has been issued.',
      ...(devResetToken ? { devResetToken } : {}),
    },
    { status: 200 }
  );
}
