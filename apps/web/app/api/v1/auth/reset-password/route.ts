import { NextRequest, NextResponse } from 'next/server';
import { hashPassword, hashToken } from '@/lib/auth/crypto';
import { enforceRateLimit, parseJsonBody } from '@/lib/auth/http';
import { apiError, resetPasswordSchema } from '@/lib/auth/schemas';
import { getAuthStore } from '@/lib/auth/store';

export async function POST(request: NextRequest) {
  const rateLimited = enforceRateLimit(request, 'auth:reset', 10, 60_000);
  if (rateLimited) return rateLimited;

  const parsed = await parseJsonBody(request, resetPasswordSchema);
  if (!parsed.ok) return parsed.response;

  const store = getAuthStore();
  const consumed = await store.consumeAuthToken(
    'password_reset',
    hashToken(parsed.data.token)
  );
  if (!consumed) {
    return apiError(
      400,
      'INVALID_OR_EXPIRED_TOKEN',
      'Reset token is invalid or has expired.'
    );
  }

  const nextHash = await hashPassword(parsed.data.password);
  await store.updateUserPassword(consumed.userId, nextHash);
  await store.deleteUserSessions(consumed.userId);

  return NextResponse.json({ ok: true }, { status: 200 });
}
