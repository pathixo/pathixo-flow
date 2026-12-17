import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { NextRequest } from 'next/server';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { POST as forgotPasswordPost } from '@/app/api/v1/auth/forgot-password/route';
import { POST as loginPost } from '@/app/api/v1/auth/login/route';
import { POST as logoutPost } from '@/app/api/v1/auth/logout/route';
import { GET as meGet } from '@/app/api/v1/auth/me/route';
import { POST as resetPasswordPost } from '@/app/api/v1/auth/reset-password/route';
import { POST as signupPost } from '@/app/api/v1/auth/signup/route';
import { POST as verifyEmailPost } from '@/app/api/v1/auth/verify-email/route';
import { hashPassword, verifyPassword } from '@/lib/auth/crypto';
import { resetRateLimiterForTests } from '@/lib/auth/rate-limit';
import { SESSION_COOKIE_NAME } from '@/lib/auth/session';
import {
  createLocalFileAuthStore,
  setAuthStoreForTests,
} from '@/lib/auth/store';

function makeJsonRequest(
  url: string,
  method: string,
  body?: unknown,
  cookie?: string
): NextRequest {
  const headers = new Headers();
  if (body !== undefined) {
    headers.set('content-type', 'application/json');
  }
  if (cookie) {
    headers.set('cookie', cookie);
  }
  headers.set('x-forwarded-for', '198.51.100.10');
  return new NextRequest(url, {
    method,
    headers,
    ...(body !== undefined ? { body: JSON.stringify(body) } : {}),
  });
}

describe('auth backend', () => {
  let tempDir: string;

  beforeEach(() => {
    tempDir = mkdtempSync(join(tmpdir(), 'pathixo-auth-test-'));
    const store = createLocalFileAuthStore(join(tempDir, 'auth.json'));
    setAuthStoreForTests(store);
    resetRateLimiterForTests();
  });

  afterEach(() => {
    setAuthStoreForTests(null);
    rmSync(tempDir, { recursive: true, force: true });
  });

  it('hashes and verifies passwords with scrypt + timingSafeEqual', async () => {
    const hash = await hashPassword('SuperSecret123!');
    expect(hash.startsWith('scrypt$')).toBe(true);
    expect(await verifyPassword('SuperSecret123!', hash)).toBe(true);
    expect(await verifyPassword('WrongPassword', hash)).toBe(false);
    expect(await verifyPassword('SuperSecret123!', 'malformed')).toBe(false);
    expect(await verifyPassword('SuperSecret123!', 'scrypt$001122$zzzz')).toBe(false);
  });

  it('supports full signup -> me -> logout -> login lifecycle', async () => {
    const signupRes = await signupPost(
      makeJsonRequest('http://localhost:3000/api/v1/auth/signup', 'POST', {
        name: 'Alex Rivera',
        email: 'alex@example.com',
        password: 'Password123!',
      })
    );
    expect(signupRes.status).toBe(202);
    const signupBody = (await signupRes.json()) as {
      ok: boolean;
      message: string;
      devVerificationToken?: string;
    };
    expect(signupBody.ok).toBe(true);

    const sessionCookie = signupRes.cookies.get(SESSION_COOKIE_NAME);
    expect(sessionCookie?.value).toBeTruthy();
    const cookieHeader = `${SESSION_COOKIE_NAME}=${sessionCookie?.value}`;

    // Duplicate signup returns the same generic response without issuing a session
    const dupRes = await signupPost(
      makeJsonRequest('http://localhost:3000/api/v1/auth/signup', 'POST', {
        name: 'Alex Rivera',
        email: 'ALEX@example.com',
        password: 'Password123!',
      })
    );
    expect(dupRes.status).toBe(202);
    const dupBody = (await dupRes.json()) as { ok: boolean; message: string };
    expect(dupBody.ok).toBe(true);
    expect(dupBody.message).toBe(signupBody.message);
    expect(dupRes.cookies.get(SESSION_COOKIE_NAME)).toBeUndefined();

    // /me returns current user with valid cookie
    const meRes = await meGet(
      makeJsonRequest(
        'http://localhost:3000/api/v1/auth/me',
        'GET',
        undefined,
        cookieHeader
      )
    );
    expect(meRes.status).toBe(200);
    const meBody = (await meRes.json()) as { user: { email: string } };
    expect(meBody.user.email).toBe('alex@example.com');

    // Logout revokes session
    const logoutRes = await logoutPost(
      makeJsonRequest(
        'http://localhost:3000/api/v1/auth/logout',
        'POST',
        undefined,
        cookieHeader
      )
    );
    expect(logoutRes.status).toBe(200);

    const meAfterLogout = await meGet(
      makeJsonRequest(
        'http://localhost:3000/api/v1/auth/me',
        'GET',
        undefined,
        cookieHeader
      )
    );
    expect(meAfterLogout.status).toBe(401);

    // Wrong password returns generic 401
    const badLogin = await loginPost(
      makeJsonRequest('http://localhost:3000/api/v1/auth/login', 'POST', {
        email: 'alex@example.com',
        password: 'WrongPassword!',
      })
    );
    expect(badLogin.status).toBe(401);

    // Correct password issues new session
    const goodLogin = await loginPost(
      makeJsonRequest('http://localhost:3000/api/v1/auth/login', 'POST', {
        email: 'alex@example.com',
        password: 'Password123!',
        rememberDevice: true,
      })
    );
    expect(goodLogin.status).toBe(200);
    expect(goodLogin.cookies.get(SESSION_COOKIE_NAME)?.value).toBeTruthy();
  });

  it('supports email verification and password reset with single-use tokens', async () => {
    const signupRes = await signupPost(
      makeJsonRequest('http://localhost:3000/api/v1/auth/signup', 'POST', {
        name: 'Jordan Lee',
        email: 'jordan@example.com',
        password: 'InitialPassword1!',
      })
    );
    const signupBody = (await signupRes.json()) as {
      devVerificationToken?: string;
    };
    const verifyToken = signupBody.devVerificationToken;
    expect(verifyToken).toBeTruthy();

    const verifyRes = await verifyEmailPost(
      makeJsonRequest('http://localhost:3000/api/v1/auth/verify-email', 'POST', {
        token: verifyToken,
      })
    );
    expect(verifyRes.status).toBe(200);

    // Reusing verification token fails
    const reuseVerify = await verifyEmailPost(
      makeJsonRequest('http://localhost:3000/api/v1/auth/verify-email', 'POST', {
        token: verifyToken,
      })
    );
    expect(reuseVerify.status).toBe(400);

    // Forgot password -> Reset password
    const forgotRes = await forgotPasswordPost(
      makeJsonRequest(
        'http://localhost:3000/api/v1/auth/forgot-password',
        'POST',
        { email: 'jordan@example.com' }
      )
    );
    expect(forgotRes.status).toBe(200);
    const forgotBody = (await forgotRes.json()) as { devResetToken?: string };
    expect(forgotBody.devResetToken).toBeTruthy();

    const resetRes = await resetPasswordPost(
      makeJsonRequest(
        'http://localhost:3000/api/v1/auth/reset-password',
        'POST',
        {
          token: forgotBody.devResetToken,
          password: 'NewStrongPassword2!',
        }
      )
    );
    expect(resetRes.status).toBe(200);

    // Old password no longer works; new password works
    const oldLogin = await loginPost(
      makeJsonRequest('http://localhost:3000/api/v1/auth/login', 'POST', {
        email: 'jordan@example.com',
        password: 'InitialPassword1!',
      })
    );
    expect(oldLogin.status).toBe(401);

    const newLogin = await loginPost(
      makeJsonRequest('http://localhost:3000/api/v1/auth/login', 'POST', {
        email: 'jordan@example.com',
        password: 'NewStrongPassword2!',
      })
    );
    expect(newLogin.status).toBe(200);
  });

  it('rate limits repeated login attempts', async () => {
    for (let i = 0; i < 10; i += 1) {
      await loginPost(
        makeJsonRequest('http://localhost:3000/api/v1/auth/login', 'POST', {
          email: 'nobody@example.com',
          password: 'password123',
        })
      );
    }
    const blocked = await loginPost(
      makeJsonRequest('http://localhost:3000/api/v1/auth/login', 'POST', {
        email: 'nobody@example.com',
        password: 'password123',
      })
    );
    expect(blocked.status).toBe(429);
  });

  it('propagates parse errors on corrupted local store files', async () => {
    const badPath = join(tempDir, 'corrupt.json');
    writeFileSync(badPath, '{not-valid-json', 'utf8');
    const corruptStore = createLocalFileAuthStore(badPath);
    await expect(corruptStore.findUserByEmail('a@example.com')).rejects.toThrow();
  });
});
