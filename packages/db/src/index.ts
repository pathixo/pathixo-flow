import { sql } from 'drizzle-orm';
import { drizzle, type NodePgDatabase } from 'drizzle-orm/node-postgres';
import { migrate } from 'drizzle-orm/node-postgres/migrator';
import { Pool } from 'pg';
import * as schema from './schema/index';

export * from './schema/index';

export type PathixoDb = NodePgDatabase<typeof schema>;

export function createDbPool(connectionString: string): {
  pool: Pool;
  db: PathixoDb;
} {
  const pool = new Pool({ connectionString });
  const db = drizzle(pool, { schema });
  return { pool, db };
}

export async function pingDb(db: PathixoDb): Promise<boolean> {
  try {
    await db.execute(sql`SELECT 1`);
    return true;
  } catch {
    return false;
  }
}

export async function applyMigrations(db: PathixoDb, migrationsFolder: string): Promise<void> {
  await migrate(db, { migrationsFolder });
}
