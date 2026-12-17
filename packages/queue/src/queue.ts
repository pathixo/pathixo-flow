import { Queue, type ConnectionOptions, type JobsOptions } from 'bullmq';
import { DEFAULT_RETRY_POLICY } from '@pathixo/retry';
import { jobEnvelopeSchema, queueNameSchema, type JobEnvelope, type QueueName } from './contracts';

export interface RegisterQueueOptions {
  readonly defaultJobOptions?: JobsOptions;
}

export interface RegisteredQueue<
  TPayload extends Record<string, unknown> = Record<string, unknown>,
> {
  readonly name: QueueName;
  readonly queue: Queue<JobEnvelope<TPayload>>;
  enqueue(
    envelope: Omit<JobEnvelope<TPayload>, 'enqueuedAt'> & {
      enqueuedAt?: string;
    },
    jobOptions?: JobsOptions
  ): Promise<string>;
  close(): Promise<void>;
}

export function registerQueue<TPayload extends Record<string, unknown> = Record<string, unknown>>(
  name: QueueName,
  connection: ConnectionOptions,
  options?: RegisterQueueOptions
): RegisteredQueue<TPayload> {
  const validatedName = queueNameSchema.parse(name);

  const queue = new Queue<JobEnvelope<TPayload>>(validatedName, {
    connection,
    defaultJobOptions: {
      attempts: DEFAULT_RETRY_POLICY.maxAttempts,
      backoff: {
        type: 'pathixo-exponential',
        delay: DEFAULT_RETRY_POLICY.baseDelayMs,
      },
      removeOnComplete: { count: 1000 },
      removeOnFail: false,
      ...options?.defaultJobOptions,
    },
  });

  return {
    name: validatedName,
    queue,
    async enqueue(envelope, jobOptions) {
      const normalized: JobEnvelope<TPayload> = {
        ...envelope,
        enqueuedAt: envelope.enqueuedAt ?? new Date().toISOString(),
      };
      jobEnvelopeSchema.parse(normalized);
      const job = await queue.add(validatedName as never, normalized as never, jobOptions);
      return String(job.id ?? '');
    },
    async close() {
      await queue.close();
    },
  };
}
