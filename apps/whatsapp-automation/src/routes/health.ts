import type { FastifyInstance } from 'fastify';

export interface HealthDependencies {
  readonly checkDb: () => Promise<boolean>;
  readonly checkRedis: () => Promise<boolean>;
  readonly probeTimeoutMs?: number;
}

const DEFAULT_PROBE_TIMEOUT_MS = 2_000;

async function runWithTimeout(probe: () => Promise<boolean>, timeoutMs: number): Promise<boolean> {
  let timer: ReturnType<typeof setTimeout> | undefined;
  try {
    const timeoutPromise = new Promise<boolean>((resolve) => {
      timer = setTimeout(() => resolve(false), timeoutMs);
    });
    const ok = await Promise.race([probe().catch(() => false), timeoutPromise]);
    return ok;
  } finally {
    if (timer !== undefined) {
      clearTimeout(timer);
    }
  }
}

export function registerHealthRoutes(app: FastifyInstance, deps: HealthDependencies): void {
  const timeoutMs = deps.probeTimeoutMs ?? DEFAULT_PROBE_TIMEOUT_MS;

  app.get('/health/live', async () => {
    return {
      status: 'ok',
      service: 'whatsapp-automation',
      uptimeSeconds: Math.floor(process.uptime()),
    };
  });

  app.get('/health/ready', async (_request, reply) => {
    const [postgresOk, redisOk] = await Promise.all([
      runWithTimeout(deps.checkDb, timeoutMs),
      runWithTimeout(deps.checkRedis, timeoutMs),
    ]);

    const ready = postgresOk && redisOk;
    const body = {
      status: ready ? 'ready' : 'not_ready',
      service: 'whatsapp-automation',
      checks: {
        postgres: postgresOk ? 'up' : 'down',
        redis: redisOk ? 'up' : 'down',
      },
    };

    return reply.code(ready ? 200 : 503).send(body);
  });
}
