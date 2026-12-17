import { describe, expect, it } from 'vitest';
import {
  CORRELATION_ID_HEADER,
  InMemoryTransport,
  StdoutTransport,
  attachCorrelationToPayload,
  createCorrelationContext,
  createLogger,
  extractCorrelationFromPayload,
  extractCorrelationId,
  getCorrelationId,
  injectCorrelationHeader,
  isPiiKey,
  isRedactedKey,
  isSensitiveKey,
  redactLogContext,
  redactString,
  redactUrlPassword,
  runWithCorrelationContext,
  type LogTransport,
  type StructuredLogRecord,
} from '../index';

describe('structured JSON logging (CORE-004)', () => {
  it('emits single-line structured JSON via StdoutTransport with required fields', () => {
    const lines: string[] = [];
    const transport = new StdoutTransport({
      writer: (line) => {
        lines.push(line);
      },
    });
    const fixedDate = new Date('2026-12-07T14:00:00.000Z');
    const logger = createLogger({
      app: 'whatsapp-automation',
      env: 'production',
      transport,
      now: () => fixedDate,
    });

    logger.info('Message dispatched', {
      correlationId: 'corr-123',
      outcome: 'success',
      context: { templateName: 'order_confirmation', attempt: 1 },
    });

    expect(lines).toHaveLength(1);
    const rawLine = lines[0];
    expect(rawLine).toBeDefined();
    expect(rawLine?.endsWith('\n')).toBe(true);

    const parsed = JSON.parse(rawLine as string) as StructuredLogRecord;
    expect(parsed).toEqual({
      timestamp: '2026-12-07T14:00:00.000Z',
      app: 'whatsapp-automation',
      env: 'production',
      level: 'info',
      message: 'Message dispatched',
      correlationId: 'corr-123',
      outcome: 'success',
      context: {
        templateName: 'order_confirmation',
        attempt: 1,
      },
    });
  });

  it('respects minLevel and supports child loggers and custom swappable transports', () => {
    const captured: StructuredLogRecord[] = [];
    const customTransport: LogTransport = {
      write(record) {
        captured.push(record);
      },
    };

    const parent = createLogger({
      app: 'email-automation',
      env: 'staging',
      minLevel: 'warn',
      transport: customTransport,
      defaultContext: { service: 'mailer' },
    });

    parent.debug('ignored debug');
    parent.info('ignored info');

    const child = parent.child({ workerId: 'worker-7' });
    child.warn('Rate limit approaching', { outcome: 'retried', context: { retryAfterMs: 500 } });
    parent.error('Dispatch failed', { outcome: 'failure' });

    expect(captured).toHaveLength(2);
    expect(captured[0]?.level).toBe('warn');
    expect(captured[0]?.context).toEqual({
      service: 'mailer',
      workerId: 'worker-7',
      retryAfterMs: 500,
    });
    expect(captured[1]?.level).toBe('error');
    expect(captured[1]?.context).toEqual({
      service: 'mailer',
    });
  });
});

describe('PII and secret redaction', () => {
  it('shares sensitive key rules with @pathixo/configuration and masks PII fields', () => {
    expect(isSensitiveKey('META_ACCESS_TOKEN')).toBe(true);
    expect(isSensitiveKey('WEBHOOK_SECRET')).toBe(true);
    expect(isSensitiveKey('DB_PASSWORD')).toBe(true);
    expect(isSensitiveKey('API_KEY')).toBe(true);
    expect(isPiiKey('recipientPhone')).toBe(true);
    expect(isPiiKey('customerEmail')).toBe(true);
    expect(isRedactedKey('Authorization')).toBe(true);
    expect(isRedactedKey('templateName')).toBe(false);

    expect(redactUrlPassword('postgres://pathixo:supersecret@localhost:5432/flow')).toBe(
      'postgres://pathixo:[REDACTED]@localhost:5432/flow'
    );

    const circular: Record<string, unknown> = { name: 'node' };
    circular['self'] = circular;

    const redacted = redactLogContext({
      apiKey: 'test-key-value',
      emptySecret: '',
      databaseUrl: 'redis://default:pass123@redis.internal:6379',
      recipientPhone: '+12025550101',
      customerEmail: 'customer@example.com',
      authorization: 'Bearer sample-jwt-token',
      nested: {
        webhookSecret: 'whsec_test_123',
        safeCount: 42,
      },
      circular,
      err: new Error('Failed for customer@example.com with Bearer abc.def.ghi'),
    });

    expect(redacted['apiKey']).toBe('[REDACTED]');
    expect(redacted['emptySecret']).toBe('[UNSET]');
    expect(redacted['databaseUrl']).toBe('redis://default:[REDACTED]@redis.internal:6379');
    expect(redacted['recipientPhone']).toBe('[REDACTED]');
    expect(redacted['customerEmail']).toBe('[REDACTED]');
    expect(redacted['authorization']).toBe('[REDACTED]');
    expect(redacted['nested']).toEqual({
      webhookSecret: '[REDACTED]',
      safeCount: 42,
    });
    expect((redacted['circular'] as Record<string, unknown>)['self']).toBe('[Circular]');
    expect(redacted['err']).toEqual({
      name: 'Error',
      message: 'Failed for [REDACTED_EMAIL] with Bearer [REDACTED]',
    });
  });

  it('scrubs inline PII and credentials from log messages and contexts', () => {
    const transport = new InMemoryTransport();
    const logger = createLogger({
      app: 'web',
      env: 'test',
      transport,
    });

    logger.info('Sending to +12025550199 and user@example.com with Bearer tok123', {
      context: {
        rawNote: 'Contact +12025550142 or admin@example.com',
        password: 'my-secret-password',
      },
    });

    expect(transport.records).toHaveLength(1);
    const record = transport.records[0];
    expect(record?.message).toBe(
      'Sending to [REDACTED_PHONE] and [REDACTED_EMAIL] with Bearer [REDACTED]'
    );
    expect(record?.context).toEqual({
      rawNote: 'Contact [REDACTED_PHONE] or [REDACTED_EMAIL]',
      password: '[REDACTED]',
    });
    expect(redactString('plain message')).toBe('plain message');
  });
});

describe('correlation ID propagation (CORE-005) & ingest-queue-worker simulation', () => {
  it('isolates concurrent correlation contexts across async execution', async () => {
    const transport = new InMemoryTransport();
    const logger = createLogger({ app: 'api', env: 'test', transport });

    const ctxA = createCorrelationContext({ trigger: 'webhook-a', clientId: 'client-a' });
    const ctxB = createCorrelationContext({ trigger: 'webhook-b', clientId: 'client-b' });

    await Promise.all([
      runWithCorrelationContext(ctxA, async () => {
        await new Promise((resolve) => setTimeout(resolve, 15));
        logger.info('step A1');
        expect(getCorrelationId()).toBe(ctxA.correlationId);
      }),
      runWithCorrelationContext(ctxB, async () => {
        await new Promise((resolve) => setTimeout(resolve, 5));
        logger.info('step B1');
        expect(getCorrelationId()).toBe(ctxB.correlationId);
      }),
    ]);

    const logA = transport.records.find((r) => r.message === 'step A1');
    const logB = transport.records.find((r) => r.message === 'step B1');
    expect(logA?.correlationId).toBe(ctxA.correlationId);
    expect(logB?.correlationId).toBe(ctxB.correlationId);
    expect(ctxA.correlationId).not.toBe(ctxB.correlationId);
  });

  it('proves one correlation ID appears in every log line across an ingest-queue-worker simulation', async () => {
    const transport = new InMemoryTransport();
    const ingestLogger = createLogger({ app: 'ingest-api', env: 'production', transport });
    const queueLogger = createLogger({ app: 'queue', env: 'production', transport });
    const workerLogger = createLogger({ app: 'whatsapp-worker', env: 'production', transport });

    const simulatedQueue: Array<Record<string, unknown>> = [];
    const dispatchedRequests: Array<{ headers: Record<string, string>; body: unknown }> = [];

    // 1. Trigger arrives at ingest boundary (creates one correlation ID)
    const incomingHeaders = { 'Content-Type': 'application/json' };
    const triggerContext = createCorrelationContext({
      correlationId: extractCorrelationId(incomingHeaders),
      trigger: 'webhook.inbound',
      clientId: 'client-acme',
    });

    await runWithCorrelationContext(triggerContext, async () => {
      ingestLogger.info('Inbound trigger received', {
        outcome: 'pending',
        context: { phone: '+12025550155' },
      });

      // 2. Enqueue job payload with propagated correlation ID
      const jobPayload = attachCorrelationToPayload({
        clientId: 'client-acme',
        template: 'invoice_ready',
        recipient: '+12025550155',
      });
      simulatedQueue.push(jobPayload);

      queueLogger.info('Job enqueued', {
        outcome: 'success',
        context: { queue: 'whatsapp-outbound' },
      });
    });

    // Outside trigger context, no active correlation ID remains
    expect(getCorrelationId()).toBeUndefined();

    // 3. Worker dequeues job in a separate async execution and restores correlation context
    const dequeuedJob = simulatedQueue.shift();
    expect(dequeuedJob).toBeDefined();

    const workerCorrelationId = extractCorrelationFromPayload(
      dequeuedJob as Record<string, unknown>
    );
    expect(workerCorrelationId).toBe(triggerContext.correlationId);

    const workerContext = createCorrelationContext({
      ...(workerCorrelationId !== undefined ? { correlationId: workerCorrelationId } : {}),
      trigger: 'worker.consume',
      clientId: 'client-acme',
    });

    await runWithCorrelationContext(workerContext, async () => {
      workerLogger.info('Worker started job execution', {
        outcome: 'pending',
      });

      // 4. Outbound provider dispatch call carries x-correlation-id header
      const dispatchHeaders = injectCorrelationHeader({
        Authorization: 'Bearer provider-secret-token',
      });
      dispatchedRequests.push({
        headers: dispatchHeaders,
        body: { template: 'invoice_ready' },
      });

      workerLogger.info('Provider dispatch completed', {
        outcome: 'success',
        context: { statusCode: 200 },
      });
    });

    // Acceptance assertions:
    // - 4 log lines emitted across ingest -> queue -> worker -> dispatch
    // - Every single log line carries the exact same correlationId
    // - No raw PII or secret values leaked into any log line
    expect(transport.records).toHaveLength(4);
    for (const record of transport.records) {
      expect(record.correlationId).toBe(triggerContext.correlationId);
      const serialized = JSON.stringify(record);
      expect(serialized).not.toContain('+12025550155');
      expect(serialized).not.toContain('provider-secret-token');
    }

    expect(dispatchedRequests).toHaveLength(1);
    expect(dispatchedRequests[0]?.headers[CORRELATION_ID_HEADER]).toBe(
      triggerContext.correlationId
    );
  });

  it('redacts embedded URL passwords, serializes BigInt context, normalizes blank correlationId, deduplicates mixed-case headers, and guards transport failures', async () => {
    expect(
      redactString('Connection failed: postgres://pathixo:supersecret@localhost:5432/flow')
    ).toBe('Connection failed: postgres://pathixo:[REDACTED]@localhost:5432/flow');

    const lines: string[] = [];
    const stdoutLogger = createLogger({
      app: 'db-worker',
      env: 'test',
      transport: new StdoutTransport({
        writer: (line) => {
          lines.push(line);
        },
      }),
    });

    const ctx = createCorrelationContext({ correlationId: 'corr-active-1' });
    runWithCorrelationContext(ctx, () => {
      stdoutLogger.info('Processed batch', {
        correlationId: '   ',
        context: {
          recordId: 9007199254740993n,
          err: new Error('Dialed redis://default:pass123@redis.internal:6379'),
        },
      });
    });

    expect(lines).toHaveLength(1);
    const parsed = JSON.parse(lines[0] as string) as StructuredLogRecord;
    expect(parsed.correlationId).toBe('corr-active-1');
    expect(parsed.context?.['recordId']).toBe('9007199254740993');
    expect((parsed.context?.['err'] as Record<string, unknown>)['message']).toBe(
      'Dialed redis://default:[REDACTED]@redis.internal:6379'
    );

    const injected = injectCorrelationHeader(
      { 'X-Correlation-Id': 'stale-id', 'Content-Type': 'application/json' },
      ctx
    );
    expect(injected).toEqual({
      'Content-Type': 'application/json',
      [CORRELATION_ID_HEADER]: 'corr-active-1',
    });

    const failingAsyncTransport: LogTransport = {
      write() {
        return Promise.reject(new Error('sink unavailable'));
      },
    };
    const stderrSpy = process.stderr.write.bind(process.stderr);
    const stderrChunks: string[] = [];
    process.stderr.write = ((chunk: string | Uint8Array) => {
      stderrChunks.push(typeof chunk === 'string' ? chunk : chunk.toString());
      return true;
    }) as typeof process.stderr.write;

    try {
      const resilientLogger = createLogger({
        app: 'resilient',
        env: 'test',
        transport: failingAsyncTransport,
      });
      resilientLogger.error('Should not throw unhandled rejection');
      await new Promise((resolve) => setTimeout(resolve, 10));
      expect(stderrChunks.some((c) => c.includes('sink unavailable'))).toBe(true);
    } finally {
      process.stderr.write = stderrSpy;
    }
  });
});
