import { cookies } from 'next/headers';
import { SESSION_COOKIE_NAME } from './constants';
import { generateOpaqueToken, hashToken } from './crypto';
import type { PublicUser } from './schemas';
import { getAuthStore, toPublicUser } from './store';

export { SESSION_COOKIE_NAME };

const DEFAULT_SESSION_TTL_MS = 1000 * 60 * 60 * 24; // 24 hours
const REMEMBER_SESSION_TTL_MS = 1000 * 60 * 60 * 24 * 30; // 30 days

export function getSessionCookieOptions(expiresAt: Date) {
  return {
    httpOnly: true,
    sameSite: 'lax' as const,
    secure: process.env.NODE_ENV === 'production',
    path: '/',
    expires: expiresAt,
  };
}

export async function issueSessionForUser(
  userId: string,
  rememberDevice: boolean,
  expectedPasswordHash: string
): Promise<{ rawToken: string; expiresAt: Date } | null> {
  const rawToken = generateOpaqueToken(32);
  const tokenHash = hashToken(rawToken);
  const ttlMs = rememberDevice ? REMEMBER_SESSION_TTL_MS : DEFAULT_SESSION_TTL_MS;
  const expiresAt = new Date(Date.now() + ttlMs);

  const store = getAuthStore();
  const created = await store.createSessionIfPasswordMatches({
    userId,
    expectedPasswordHash,
    tokenHash,
    rememberDevice,
    expiresAt,
  });
  if (!created) {
    return null;
  }

  return { rawToken, expiresAt };
}

export async function getCurrentUser(): Promise<PublicUser | null> {
  const cookieStore = await cookies();
  const rawToken = cookieStore.get(SESSION_COOKIE_NAME)?.value;
  if (!rawToken) return null;

  const tokenHash = hashToken(rawToken);
  const store = getAuthStore();
  const result = await store.findValidSession(tokenHash);
  if (!result) return null;

  return toPublicUser(result.user);
}
