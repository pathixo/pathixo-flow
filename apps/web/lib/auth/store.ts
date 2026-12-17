import { randomUUID } from 'node:crypto';
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { and, eq, gt, isNull } from 'drizzle-orm';
import { drizzle } from 'drizzle-orm/node-postgres';
import { Pool } from 'pg';
import { authTokens, sessions, users } from '../db/schema';
import { applyAuthMigrations } from '../db/migrate';
import type { PublicUser, UserRole } from './schemas';

export type AuthTokenPurpose = 'password_reset' | 'email_verify';

export interface StoredUser extends PublicUser {
  passwordHash: string;
}

export interface StoredSession {
  id: string;
  userId: string;
  tokenHash: string;
  rememberDevice: boolean;
  expiresAt: string;
  createdAt: string;
}

export interface StoredAuthToken {
  id: string;
  userId: string;
  purpose: AuthTokenPurpose;
  tokenHash: string;
  expiresAt: string;
  usedAt: string | null;
  createdAt: string;
}

export interface AuthStore {
  findUserByEmail(email: string): Promise<StoredUser | null>;
  findUserById(id: string): Promise<StoredUser | null>;
  createUser(input: {
    name: string;
    email: string;
    passwordHash: string;
    role?: UserRole;
  }): Promise<StoredUser>;
  markEmailVerified(userId: string): Promise<void>;
  updateUserPassword(userId: string, passwordHash: string): Promise<void>;
  createSessionIfPasswordMatches(input: {
    userId: string;
    expectedPasswordHash: string;
    tokenHash: string;
    rememberDevice: boolean;
    expiresAt: Date;
  }): Promise<StoredSession | null>;
  findValidSession(
    tokenHash: string
  ): Promise<{ session: StoredSession; user: StoredUser } | null>;
  deleteSessionByTokenHash(tokenHash: string): Promise<void>;
  deleteUserSessions(userId: string): Promise<void>;
  createAuthToken(input: {
    userId: string;
    purpose: AuthTokenPurpose;
    tokenHash: string;
    expiresAt: Date;
  }): Promise<StoredAuthToken>;
  resetPasswordWithToken(
    tokenHash: string,
    nextPasswordHash: string
  ): Promise<boolean>;
  verifyEmailWithToken(tokenHash: string): Promise<boolean>;
}

export function toPublicUser(user: StoredUser): PublicUser {
  return {
    id: user.id,
    name: user.name,
    email: user.email,
    role: user.role,
    emailVerifiedAt: user.emailVerifiedAt,
    createdAt: user.createdAt,
  };
}

function normalizeRole(role: string): UserRole {
  if (role === 'admin' || role === 'lead' || role === 'operator') {
    return role;
  }
  return 'operator';
}

class PostgresAuthStore implements AuthStore {
  private readonly db;
  private readonly pool: Pool;
  private readyPromise: Promise<void> | null = null;

  constructor(databaseUrl: string) {
    this.pool = new Pool({ connectionString: databaseUrl });
    this.db = drizzle(this.pool);
  }

  private ensureSchema(): Promise<void> {
    if (!this.readyPromise) {
      this.readyPromise = applyAuthMigrations(this.pool).catch((err) => {
        this.readyPromise = null;
        throw err;
      });
    }
    return this.readyPromise;
  }

  async findUserByEmail(email: string): Promise<StoredUser | null> {
    await this.ensureSchema();
    const rows = await this.db
      .select()
      .from(users)
      .where(eq(users.email, email.toLowerCase()))
      .limit(1);
    const row = rows[0];
    if (!row) return null;
    return {
      id: row.id,
      name: row.name,
      email: row.email,
      passwordHash: row.passwordHash,
      role: normalizeRole(row.role),
      emailVerifiedAt: row.emailVerifiedAt ? row.emailVerifiedAt.toISOString() : null,
      createdAt: row.createdAt.toISOString(),
    };
  }

  async findUserById(id: string): Promise<StoredUser | null> {
    await this.ensureSchema();
    const rows = await this.db
      .select()
      .from(users)
      .where(eq(users.id, id))
      .limit(1);
    const row = rows[0];
    if (!row) return null;
    return {
      id: row.id,
      name: row.name,
      email: row.email,
      passwordHash: row.passwordHash,
      role: normalizeRole(row.role),
      emailVerifiedAt: row.emailVerifiedAt ? row.emailVerifiedAt.toISOString() : null,
      createdAt: row.createdAt.toISOString(),
    };
  }

  async createUser(input: {
    name: string;
    email: string;
    passwordHash: string;
    role?: UserRole;
  }): Promise<StoredUser> {
    await this.ensureSchema();
    const now = new Date();
    const id = randomUUID();
    const role = input.role ?? 'operator';
    const inserted = await this.db
      .insert(users)
      .values({
        id,
        name: input.name,
        email: input.email.toLowerCase(),
        passwordHash: input.passwordHash,
        role,
        createdAt: now,
        updatedAt: now,
      })
      .returning();

    const row = inserted[0];
    if (!row) {
      throw new Error('Failed to insert user.');
    }
    return {
      id: row.id,
      name: row.name,
      email: row.email,
      passwordHash: row.passwordHash,
      role: normalizeRole(row.role),
      emailVerifiedAt: row.emailVerifiedAt ? row.emailVerifiedAt.toISOString() : null,
      createdAt: row.createdAt.toISOString(),
    };
  }

  async markEmailVerified(userId: string): Promise<void> {
    await this.ensureSchema();
    const now = new Date();
    await this.db
      .update(users)
      .set({ emailVerifiedAt: now, updatedAt: now })
      .where(eq(users.id, userId));
  }

  async updateUserPassword(userId: string, passwordHash: string): Promise<void> {
    await this.ensureSchema();
    await this.db
      .update(users)
      .set({ passwordHash, updatedAt: new Date() })
      .where(eq(users.id, userId));
  }

  async createSessionIfPasswordMatches(input: {
    userId: string;
    expectedPasswordHash: string;
    tokenHash: string;
    rememberDevice: boolean;
    expiresAt: Date;
  }): Promise<StoredSession | null> {
    await this.ensureSchema();
    return this.db.transaction(async (tx) => {
      const userRows = await tx
        .select({ passwordHash: users.passwordHash })
        .from(users)
        .where(eq(users.id, input.userId))
        .limit(1);
      const userRow = userRows[0];
      if (!userRow || userRow.passwordHash !== input.expectedPasswordHash) {
        return null;
      }

      const id = randomUUID();
      const now = new Date();
      const inserted = await tx
        .insert(sessions)
        .values({
          id,
          userId: input.userId,
          tokenHash: input.tokenHash,
          rememberDevice: input.rememberDevice,
          expiresAt: input.expiresAt,
          createdAt: now,
        })
        .returning();
      const row = inserted[0];
      if (!row) {
        throw new Error('Failed to create session.');
      }
      return {
        id: row.id,
        userId: row.userId,
        tokenHash: row.tokenHash,
        rememberDevice: row.rememberDevice,
        expiresAt: row.expiresAt.toISOString(),
        createdAt: row.createdAt.toISOString(),
      };
    });
  }

  async findValidSession(
    tokenHash: string
  ): Promise<{ session: StoredSession; user: StoredUser } | null> {
    await this.ensureSchema();
    const rows = await this.db
      .select({ session: sessions, user: users })
      .from(sessions)
      .innerJoin(users, eq(sessions.userId, users.id))
      .where(
        and(eq(sessions.tokenHash, tokenHash), gt(sessions.expiresAt, new Date()))
      )
      .limit(1);

    const row = rows[0];
    if (!row) return null;

    return {
      session: {
        id: row.session.id,
        userId: row.session.userId,
        tokenHash: row.session.tokenHash,
        rememberDevice: row.session.rememberDevice,
        expiresAt: row.session.expiresAt.toISOString(),
        createdAt: row.session.createdAt.toISOString(),
      },
      user: {
        id: row.user.id,
        name: row.user.name,
        email: row.user.email,
        passwordHash: row.user.passwordHash,
        role: normalizeRole(row.user.role),
        emailVerifiedAt: row.user.emailVerifiedAt
          ? row.user.emailVerifiedAt.toISOString()
          : null,
        createdAt: row.user.createdAt.toISOString(),
      },
    };
  }

  async deleteSessionByTokenHash(tokenHash: string): Promise<void> {
    await this.ensureSchema();
    await this.db.delete(sessions).where(eq(sessions.tokenHash, tokenHash));
  }

  async deleteUserSessions(userId: string): Promise<void> {
    await this.ensureSchema();
    await this.db.delete(sessions).where(eq(sessions.userId, userId));
  }

  async createAuthToken(input: {
    userId: string;
    purpose: AuthTokenPurpose;
    tokenHash: string;
    expiresAt: Date;
  }): Promise<StoredAuthToken> {
    await this.ensureSchema();
    const id = randomUUID();
    const now = new Date();
    const inserted = await this.db
      .insert(authTokens)
      .values({
        id,
        userId: input.userId,
        purpose: input.purpose,
        tokenHash: input.tokenHash,
        expiresAt: input.expiresAt,
        createdAt: now,
      })
      .returning();
    const row = inserted[0];
    if (!row) {
      throw new Error('Failed to create auth token.');
    }
    return {
      id: row.id,
      userId: row.userId,
      purpose: input.purpose,
      tokenHash: row.tokenHash,
      expiresAt: row.expiresAt.toISOString(),
      usedAt: row.usedAt ? row.usedAt.toISOString() : null,
      createdAt: row.createdAt.toISOString(),
    };
  }

  async resetPasswordWithToken(
    tokenHash: string,
    nextPasswordHash: string
  ): Promise<boolean> {
    await this.ensureSchema();
    return this.db.transaction(async (tx) => {
      const now = new Date();
      const updated = await tx
        .update(authTokens)
        .set({ usedAt: now })
        .where(
          and(
            eq(authTokens.purpose, 'password_reset'),
            eq(authTokens.tokenHash, tokenHash),
            isNull(authTokens.usedAt),
            gt(authTokens.expiresAt, now)
          )
        )
        .returning();

      const row = updated[0];
      if (!row) return false;

      await tx
        .update(users)
        .set({ passwordHash: nextPasswordHash, updatedAt: now })
        .where(eq(users.id, row.userId));
      await tx.delete(sessions).where(eq(sessions.userId, row.userId));
      return true;
    });
  }

  async verifyEmailWithToken(tokenHash: string): Promise<boolean> {
    await this.ensureSchema();
    return this.db.transaction(async (tx) => {
      const now = new Date();
      const updated = await tx
        .update(authTokens)
        .set({ usedAt: now })
        .where(
          and(
            eq(authTokens.purpose, 'email_verify'),
            eq(authTokens.tokenHash, tokenHash),
            isNull(authTokens.usedAt),
            gt(authTokens.expiresAt, now)
          )
        )
        .returning();

      const row = updated[0];
      if (!row) return false;

      await tx
        .update(users)
        .set({ emailVerifiedAt: now, updatedAt: now })
        .where(eq(users.id, row.userId));
      return true;
    });
  }
}

interface LocalDevData {
  users: StoredUser[];
  sessions: StoredSession[];
  tokens: StoredAuthToken[];
}

class LocalFileAuthStore implements AuthStore {
  private readonly filePath: string;

  constructor(filePath: string) {
    this.filePath = filePath;
  }

  private read(): LocalDevData {
    if (!existsSync(this.filePath)) {
      return { users: [], sessions: [], tokens: [] };
    }
    const raw = readFileSync(this.filePath, 'utf8');
    const parsed = JSON.parse(raw) as Partial<LocalDevData>;
    return {
      users: Array.isArray(parsed.users) ? parsed.users : [],
      sessions: Array.isArray(parsed.sessions) ? parsed.sessions : [],
      tokens: Array.isArray(parsed.tokens) ? parsed.tokens : [],
    };
  }

  private write(data: LocalDevData): void {
    const dir = dirname(this.filePath);
    if (!existsSync(dir)) {
      mkdirSync(dir, { recursive: true });
    }
    writeFileSync(this.filePath, JSON.stringify(data, null, 2), 'utf8');
  }

  async findUserByEmail(email: string): Promise<StoredUser | null> {
    const normalized = email.toLowerCase();
    return this.read().users.find((u) => u.email === normalized) ?? null;
  }

  async findUserById(id: string): Promise<StoredUser | null> {
    return this.read().users.find((u) => u.id === id) ?? null;
  }

  async createUser(input: {
    name: string;
    email: string;
    passwordHash: string;
    role?: UserRole;
  }): Promise<StoredUser> {
    const data = this.read();
    const normalized = input.email.toLowerCase();
    if (data.users.some((u) => u.email === normalized)) {
      throw new Error('User with this email already exists.');
    }
    const user: StoredUser = {
      id: randomUUID(),
      name: input.name,
      email: normalized,
      passwordHash: input.passwordHash,
      role: input.role ?? 'operator',
      emailVerifiedAt: null,
      createdAt: new Date().toISOString(),
    };
    data.users.push(user);
    this.write(data);
    return user;
  }

  async markEmailVerified(userId: string): Promise<void> {
    const data = this.read();
    const user = data.users.find((u) => u.id === userId);
    if (user) {
      user.emailVerifiedAt = new Date().toISOString();
      this.write(data);
    }
  }

  async updateUserPassword(userId: string, passwordHash: string): Promise<void> {
    const data = this.read();
    const user = data.users.find((u) => u.id === userId);
    if (user) {
      user.passwordHash = passwordHash;
      this.write(data);
    }
  }

  async createSessionIfPasswordMatches(input: {
    userId: string;
    expectedPasswordHash: string;
    tokenHash: string;
    rememberDevice: boolean;
    expiresAt: Date;
  }): Promise<StoredSession | null> {
    const data = this.read();
    const user = data.users.find((u) => u.id === input.userId);
    if (!user || user.passwordHash !== input.expectedPasswordHash) {
      return null;
    }
    const session: StoredSession = {
      id: randomUUID(),
      userId: input.userId,
      tokenHash: input.tokenHash,
      rememberDevice: input.rememberDevice,
      expiresAt: input.expiresAt.toISOString(),
      createdAt: new Date().toISOString(),
    };
    data.sessions.push(session);
    this.write(data);
    return session;
  }

  async findValidSession(
    tokenHash: string
  ): Promise<{ session: StoredSession; user: StoredUser } | null> {
    const data = this.read();
    const nowMs = Date.now();
    const session = data.sessions.find(
      (s) => s.tokenHash === tokenHash && Date.parse(s.expiresAt) > nowMs
    );
    if (!session) return null;
    const user = data.users.find((u) => u.id === session.userId);
    if (!user) return null;
    return { session, user };
  }

  async deleteSessionByTokenHash(tokenHash: string): Promise<void> {
    const data = this.read();
    data.sessions = data.sessions.filter((s) => s.tokenHash !== tokenHash);
    this.write(data);
  }

  async deleteUserSessions(userId: string): Promise<void> {
    const data = this.read();
    data.sessions = data.sessions.filter((s) => s.userId !== userId);
    this.write(data);
  }

  async createAuthToken(input: {
    userId: string;
    purpose: AuthTokenPurpose;
    tokenHash: string;
    expiresAt: Date;
  }): Promise<StoredAuthToken> {
    const data = this.read();
    const token: StoredAuthToken = {
      id: randomUUID(),
      userId: input.userId,
      purpose: input.purpose,
      tokenHash: input.tokenHash,
      expiresAt: input.expiresAt.toISOString(),
      usedAt: null,
      createdAt: new Date().toISOString(),
    };
    data.tokens.push(token);
    this.write(data);
    return token;
  }

  async resetPasswordWithToken(
    tokenHash: string,
    nextPasswordHash: string
  ): Promise<boolean> {
    const data = this.read();
    const nowMs = Date.now();
    const token = data.tokens.find(
      (t) =>
        t.purpose === 'password_reset' &&
        t.tokenHash === tokenHash &&
        t.usedAt === null &&
        Date.parse(t.expiresAt) > nowMs
    );
    if (!token) return false;
    const user = data.users.find((u) => u.id === token.userId);
    if (!user) return false;

    token.usedAt = new Date(nowMs).toISOString();
    user.passwordHash = nextPasswordHash;
    data.sessions = data.sessions.filter((s) => s.userId !== token.userId);
    this.write(data);
    return true;
  }

  async verifyEmailWithToken(tokenHash: string): Promise<boolean> {
    const data = this.read();
    const nowMs = Date.now();
    const token = data.tokens.find(
      (t) =>
        t.purpose === 'email_verify' &&
        t.tokenHash === tokenHash &&
        t.usedAt === null &&
        Date.parse(t.expiresAt) > nowMs
    );
    if (!token) return false;
    const user = data.users.find((u) => u.id === token.userId);
    if (!user) return false;

    const nowIso = new Date(nowMs).toISOString();
    token.usedAt = nowIso;
    user.emailVerifiedAt = nowIso;
    this.write(data);
    return true;
  }
}

let cachedStore: AuthStore | null = null;
let overrideStore: AuthStore | null = null;

export function setAuthStoreForTests(store: AuthStore | null): void {
  overrideStore = store;
}

export function getAuthStore(): AuthStore {
  if (overrideStore) return overrideStore;
  if (cachedStore) return cachedStore;

  const databaseUrl = process.env.DATABASE_URL?.trim();
  if (databaseUrl) {
    cachedStore = new PostgresAuthStore(databaseUrl);
    return cachedStore;
  }

  if (process.env.NODE_ENV === 'production') {
    throw new Error(
      'Missing required environment variable: DATABASE_URL must be configured in production.'
    );
  }

  const devStorePath = join(process.cwd(), 'data', 'auth-dev-store.json');
  cachedStore = new LocalFileAuthStore(devStorePath);
  return cachedStore;
}

export function createLocalFileAuthStore(filePath: string): AuthStore {
  return new LocalFileAuthStore(filePath);
}
