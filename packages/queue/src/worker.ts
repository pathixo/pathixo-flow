import { randomUUID } from 'node:crypto';
import { UnrecoverableError, Worker, type ConnectionOptions, type Job } from 'bullmq';
import {
  DEFAULT_RETRY_POLICY,
  classifyFailure,
  computeBackoffMs,
  type DeadLetterStore,
  type RetryPolicy,
} from '@pathixo/retry';
import {
  defaultQueueLogger,
  jobEnvelopeSchema,
  queueNameSchema,
  type JobEnvelope,
  type QueueLogger,
  type QueueName,
} from './contracts';
import {
  DEFAULT_IDEMPOTENCY_TTL_MS,
  acquireIdempotencyLock,
  buildIdempotencyRedisKey,
  markIdempotencyState,
  releaseIdempotencyLock,
  type RedisIdempotencyClient,
} from './idempotency';

export interface WorkerHandlerContext<
  TPayload extends Record<string, unknown> = Record<string, unknown>,
> {
  readonly jobId: string;
  readonly queueName: QueueName;
  readonly envelope: JobEnvelope<TPayload>;
  readonly attemptsMade: number;
}

export type WorkerJobHandler<TPayload extends Record<string, unknown> = Record<string, unknown>> = (
  ctx: WorkerHandlerContext<TPayload>
) => Promise<void>;

export interface CreateWorkerOptions {
  readonly concurrency?: number;
  readonly idempotencyTtlMs?: number;
  readonly retryPolicy?: Partial<RetryPolicy>;
  readonly deadLetterStore?: DeadLetterStore;
  readonly logger?: QueueLogger;
  readonly runWithCorrelation?: <R>(correlationId: string, fn: () => Promise<R>) => Promise<R>;
}

const SENSITIVE_KEY_PATTERN = /(?:token|secret|password|passwd|key)/i;

function sanitizePayload(payload: Record<string, unknown>): Record<string, unknown> {
  const sanitized: Record<string, unknown> = {};
  for (const [k, v] of Object.entries(payload)) {
    sanitized[k] = SENSITIVE_KEY_PATTERN.test(k) ? '[REDACTED]' : v;
  }
  return sanitized;
}

export function createWorker<TPayload extends Record<string, unknown> = Record<string, unknown>>(
  name: QueueName,
  connection: ConnectionOptions,
  redisIdempotency: RedisIdempotencyClient,
  handler: WorkerJobHandler<TPayload>,
  options?: CreateWorkerOptions
): Worker<JobEnvelope<TPayload>> {
  const validatedName = queueNameSchema.parse(name);
  const logger = options?.logger ?? defaultQueueLogger;
  const ttlMs = options?.idempotencyTtlMs ?? DEFAULT_IDEMPOTENCY_TTL_MS;
  const maxAttempts = options?.retryPolicy?.maxAttempts ?? DEFAULT_RETRY_POLICY.maxAttempts;
  const runCorrelated =
    options?.runWithCorrelation ?? ((_correlationId: string, fn: () => Promise<void>) => fn());

  const processJob = async (job: Job<JobEnvelope<TPayload>>): Promise<void> => {
    const parsedEnvelope = jobEnvelopeSchema.safeParse(job.data);
    if (!parsedEnvelope.success) {
      throw new UnrecoverableError('Invalid job envelope payload.');
    }

    const envelope = parsedEnvelope.data as JobEnvelope<TPayload>;
    const jobId = String(job.id ?? randomUUID());
    const lockKey = buildIdempotencyRedisKey(
      validatedName,
      envelope.clientId,
      envelope.idempotencyKey
    );

    return runCorrelated(envelope.correlationId, async () => {
      const lockState = await acquireIdempotencyLock(redisIdempotency, lockKey, ttlMs);

      if (lockState === 'duplicate') {
        logger.log({
          level: 'info',
          message: 'Duplicate job skipped by idempotency guard.',
          correlationId: envelope.correlationId,
          outcome: 'duplicate_skipped',
          context: {
            queueName: validatedName,
            jobId,
            clientId: envelope.clientId,
            idempotencyKey: envelope.idempotencyKey,
          },
        });
        return;
      }

      const attemptsMade = job.attemptsMade + 1;

      try {
        await handler({
          jobId,
          queueName: validatedName,
          envelope,
          attemptsMade,
        });
        await markIdempotencyState(redisIdempotency, lockKey, 'completed', ttlMs);
        logger.log({
          level: 'info',
          message: 'Job processed successfully.',
          correlationId: envelope.correlationId,
          outcome: 'completed',
          context: { queueName: validatedName, jobId, attemptsMade },
        });
      } catch (err) {
        const failureKind = classifyFailure(err);
        const errorMessage = err instanceof Error ? err.message : 'Unknown worker error';
        const configuredAttempts = job.opts.attempts ?? maxAttempts;

        if (failureKind === 'permanent') {
          await markIdempotencyState(redisIdempotency, lockKey, 'failed_permanent', ttlMs);
          if (options?.deadLetterStore) {
            await options.deadLetterStore.record({
              id: randomUUID(),
              queueName: validatedName,
              jobId,
              correlationId: envelope.correlationId,
              clientId: envelope.clientId,
              idempotencyKey: envelope.idempotencyKey,
              failureKind: 'permanent',
              errorMessage,
              attemptsMade,
              sanitizedPayload: sanitizePayload(envelope.payload),
              failedAt: new Date().toISOString(),
            });
          }
          logger.log({
            level: 'error',
            message: 'Permanent job failure; halting retries.',
            correlationId: envelope.correlationId,
            outcome: 'failed_permanent',
            context: { queueName: validatedName, jobId, errorMessage },
          });
          throw new UnrecoverableError(errorMessage);
        }

        if (attemptsMade < configuredAttempts) {
          await releaseIdempotencyLock(redisIdempotency, lockKey);
          logger.log({
            level: 'warn',
            message: 'Transient job failure; scheduling bounded retry.',
            correlationId: envelope.correlationId,
            outcome: 'retrying',
            context: {
              queueName: validatedName,
              jobId,
              attemptsMade,
              configuredAttempts,
            },
          });
        } else {
          await markIdempotencyState(redisIdempotency, lockKey, 'exhausted', ttlMs);
          if (options?.deadLetterStore) {
            await options.deadLetterStore.record({
              id: randomUUID(),
              queueName: validatedName,
              jobId,
              correlationId: envelope.correlationId,
              clientId: envelope.clientId,
              idempotencyKey: envelope.idempotencyKey,
              failureKind: 'transient',
              errorMessage,
              attemptsMade,
              sanitizedPayload: sanitizePayload(envelope.payload),
              failedAt: new Date().toISOString(),
            });
          }
          logger.log({
            level: 'error',
            message: 'Transient retries exhausted; routed to dead-letter.',
            correlationId: envelope.correlationId,
            outcome: 'exhausted',
            context: { queueName: validatedName, jobId, attemptsMade },
          });
        }

        throw err;
      }
    });
  };

  return new Worker<JobEnvelope<TPayload>>(validatedName, processJob, {
    connection,
    concurrency: options?.concurrency ?? 5,
    settings: {
      backoffStrategy: (attemptsMade: number) =>
        computeBackoffMs(attemptsMade, options?.retryPolicy),
    },
  });
}
