import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { Pool } from 'pg';

/**
 * Applies the idempotent auth DDL (`apps/web/drizzle/0000_auth_tables.sql`)
 * against the provided PostgreSQL pool.
 */
export async function applyAuthMigrations(pool: Pool): Promise<void> {
  const directPath = join(process.cwd(), 'drizzle', '0000_auth_tables.sql');
  const sqlPath = existsSync(directPath)
    ? directPath
    : join(process.cwd(), 'apps', 'web', 'drizzle', '0000_auth_tables.sql');
  const ddl = readFileSync(sqlPath, 'utf8');
  await pool.query(ddl);
}
