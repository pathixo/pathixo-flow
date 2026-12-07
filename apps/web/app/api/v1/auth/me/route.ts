import { NextRequest, NextResponse } from 'next/server';
import { hashToken } from '@/lib/auth/crypto';
import { apiError } from '@/lib/auth/schemas';
import { SESSION_COOKIE_NAME } from '@/lib/auth/session';
import { getAuthStore, toPublicUser } from '@/lib/auth/store';

export async function GET(request: NextRequest) {
  const rawToken = request.cookies.get(SESSION_COOKIE_NAME)?.value;
  if (!rawToken) {
    return apiError(401, 'UNAUTHENTICATED', 'Authentication required.');
  }

  const store = getAuthStore();
  const result = await store.findValidSession(hashToken(rawToken));
  if (!result) {
    return apiError(401, 'UNAUTHENTICATED', 'Session is invalid or expired.');
  }

  return NextResponse.json(
    { user: toPublicUser(result.user) },
    { status: 200 }
  );
}
