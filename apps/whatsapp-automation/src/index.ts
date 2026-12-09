import Redis from 'ioredis';
import { createDbPool, pingDb } from '@pathixo/db';
import { loadRuntimeConfig } from './config';
import { createServer } from './server';

async function main() {
  const config = loadRuntimeConfig();
  const { pool, db } = createDbPool(config.DATABASE_URL);
  const redis = new Redis(config.REDIS_URL, {
    maxRetriesPerRequest: null,
    lazyConnect: true,
  });

  const server = createServer({
    logger: config.NODE_ENV !== 'test',
    checkDb: () => pingDb(db),
    checkRedis: async () => {
      try {
        const res = await redis.ping();
        return res === 'PONG';
      } catch {
        return false;
      }
    },
  });

  const shutdown = async () => {
    await server.close();
    await redis.quit().catch(() => undefined);
    await pool.end();
    process.exit(0);
  };

  process.on('SIGTERM', () => void shutdown());
  process.on('SIGINT', () => void shutdown());

  await server.listen({ port: config.PORT, host: '0.0.0.0' });
}

main().catch((err: unknown) => {
  process.stderr.write(`${String(err)}\n`);
  process.exit(1);
});
