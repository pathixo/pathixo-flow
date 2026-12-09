import Fastify, { type FastifyInstance } from 'fastify';
import { registerHealthRoutes, type HealthDependencies } from './routes/health';

export interface CreateServerOptions extends HealthDependencies {
  readonly logger?: boolean;
}

export function createServer(options: CreateServerOptions): FastifyInstance {
  const app = Fastify({
    logger: options.logger ?? false,
  });

  registerHealthRoutes(app, {
    checkDb: options.checkDb,
    checkRedis: options.checkRedis,
    ...(options.probeTimeoutMs !== undefined ? { probeTimeoutMs: options.probeTimeoutMs } : {}),
  });

  return app;
}
