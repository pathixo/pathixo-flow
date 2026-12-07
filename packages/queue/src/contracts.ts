import { z } from 'zod';

export const QUEUE_NAMES = [
  'whatsapp-inbound',
  'whatsapp-outbound',
  'email-outbound',
  'billing-events',
] as const;

export type QueueName = (typeof QUEUE_NAMES)[number];

export const queueNameSchema = z.enum(QUEUE_NAMES);

export const jobEnvelopeSchema = z.object({
  correlationId: z.string().min(1, 'correlationId is required.'),
  clientId: z.string().min(1, 'clientId is required.'),
  idempotencyKey: z.string().min(1, 'idempotencyKey is required.'),
  enqueuedAt: z.string().datetime(),
  payload: z.record(z.unknown()),
});

export interface JobEnvelope<TPayload extends Record<string, unknown> = Record<string, unknown>> {
  readonly correlationId: string;
  readonly clientId: string;
  readonly idempotencyKey: string;
  readonly enqueuedAt: string;
  readonly payload: TPayload;
}

export interface QueueLogEntry {
  readonly level: 'debug' | 'info' | 'warn' | 'error';
  readonly message: string;
  readonly correlationId?: string;
  readonly outcome?: string;
  readonly context?: Record<string, unknown>;
}

export interface QueueLogger {
  log(entry: QueueLogEntry): void;
}

export const defaultQueueLogger: QueueLogger = {
  log(entry: QueueLogEntry): void {
    process.stdout.write(
      `${JSON.stringify({
        timestamp: new Date().toISOString(),
        app: 'queue',
        ...entry,
      })}\n`
    );
  },
};
