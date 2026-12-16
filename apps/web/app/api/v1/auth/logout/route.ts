import { NextRequest, NextResponse } from 'next/server';
import { hashToken } from '@/lib/auth/crypto';
import { SESSION_COOKIE_NAME, getSessionCookieOptions } from '@/lib/auth/session';
import { getAuthStore } from '@/lib/auth/store';

export async function POST(request: NextRequest) {
  const rawToken = request.cookies.get(SESSION_COOKIE_NAME)?.value;
  if (rawToken) {
    const store = getAuthStore();
    await store.deleteSessionByTokenHash(hashToken(rawToken));
  }

  const response = NextResponse.json({ ok: true }, { status: 200 });
  response.cookies.set(SESSION_COOKIE_NAME, '', {
    ...getSessionCookieOptions(new Date(0)),
    maxAge: 0,
  });

  return response;
}
