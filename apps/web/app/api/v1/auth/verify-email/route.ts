import { NextRequest, NextResponse } from 'next/server';
import { hashToken } from '@/lib/auth/crypto';
import { enforceRateLimit, parseJsonBody } from '@/lib/auth/http';
import { apiError, verifyEmailSchema } from '@/lib/auth/schemas';
import { getAuthStore } from '@/lib/auth/store';

export async function POST(request: NextRequest) {
  const rateLimited = enforceRateLimit(request, 'auth:verify', 10, 60_000);
  if (rateLimited) return rateLimited;

  const parsed = await parseJsonBody(request, verifyEmailSchema);
  if (!parsed.ok) return parsed.response;

  const store = getAuthStore();
  const consumed = await store.consumeAuthToken(
    'email_verify',
    hashToken(parsed.data.token)
  );
  if (!consumed) {
    return apiError(
      400,
      'INVALID_OR_EXPIRED_TOKEN',
      'Verification token is invalid or has expired.'
    );
  }

  await store.markEmailVerified(consumed.userId);

  return NextResponse.json({ ok: true }, { status: 200 });
}
