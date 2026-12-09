import { describe, expect, it } from 'vitest';
import { loadRuntimeConfig } from '../config';
import { createServer } from '../server';

describe('@pathixo/whatsapp-automation health & config', () => {
  it('validates runtime config and fails fast on missing keys', () => {
    expect(() => loadRuntimeConfig({})).toThrow();
    const cfg = loadRuntimeConfig({
      DATABASE_URL: 'postgresql://pathixo:local@localhost:5432/pathixo_flow',
      REDIS_URL: 'redis://localhost:6379',
      PORT: '4010',
    });
    expect(cfg.PORT).toBe(4010);
  });

  it('returns 200 on /health/live and /health/ready when dependencies are up', async () => {
    const app = createServer({
      checkDb: async () => true,
      checkRedis: async () => true,
    });

    const liveRes = await app.inject({ method: 'GET', url: '/health/live' });
    expect(liveRes.statusCode).toBe(200);
    expect(liveRes.json()).toMatchObject({
      status: 'ok',
      service: 'whatsapp-automation',
    });

    const readyRes = await app.inject({ method: 'GET', url: '/health/ready' });
    expect(readyRes.statusCode).toBe(200);
    expect(readyRes.json()).toMatchObject({
      status: 'ready',
      checks: { postgres: 'up', redis: 'up' },
    });

    await app.close();
  });

  it('returns 503 on /health/ready when postgres or redis is down or times out', async () => {
    const downDbApp = createServer({
      checkDb: async () => false,
      checkRedis: async () => true,
    });
    const res1 = await downDbApp.inject({ method: 'GET', url: '/health/ready' });
    expect(res1.statusCode).toBe(503);
    expect(res1.json()).toMatchObject({
      status: 'not_ready',
      checks: { postgres: 'down', redis: 'up' },
    });
    await downDbApp.close();

    const hungRedisApp = createServer({
      checkDb: async () => true,
      checkRedis: () => new Promise(() => undefined),
      probeTimeoutMs: 50,
    });
    const res2 = await hungRedisApp.inject({
      method: 'GET',
      url: '/health/ready',
    });
    expect(res2.statusCode).toBe(503);
    expect(res2.json()).toMatchObject({
      status: 'not_ready',
      checks: { postgres: 'up', redis: 'down' },
    });
    await hungRedisApp.close();
  });
});
