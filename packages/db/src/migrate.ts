import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { applyMigrations, createDbPool } from './index';

const migrationsFolder = resolve(dirname(fileURLToPath(import.meta.url)), '../migrations');

async function main() {
  const url = process.env.DATABASE_URL?.trim();
  if (!url) {
    throw new Error('DATABASE_URL is required to run migrations.');
  }

  const { pool, db } = createDbPool(url);
  try {
    await applyMigrations(db, migrationsFolder);
    process.stdout.write('Migrations applied successfully.\n');
  } finally {
    await pool.end();
  }
}

main().catch((err: unknown) => {
  process.stderr.write(`${String(err)}\n`);
  process.exit(1);
});
