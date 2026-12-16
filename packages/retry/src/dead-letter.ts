import { z } from 'zod';

export const deadLetterRecordSchema = z.object({
  id: z.string().min(1),
  queueName: z.string().min(1),
  jobId: z.string().min(1),
  correlationId: z.string().min(1),
  clientId: z.string().min(1),
  idempotencyKey: z.string().min(1),
  failureKind: z.enum(['transient', 'permanent']),
  errorMessage: z.string().min(1),
  attemptsMade: z.number().int().nonnegative(),
  sanitizedPayload: z.record(z.unknown()),
  failedAt: z.string().datetime(),
});

export type DeadLetterRecord = z.infer<typeof deadLetterRecordSchema>;

export interface DeadLetterStore {
  record(entry: DeadLetterRecord): Promise<void>;
  listByQueue?(queueName: string): Promise<ReadonlyArray<DeadLetterRecord>>;
}

export class InMemoryDeadLetterStore implements DeadLetterStore {
  private readonly entries: DeadLetterRecord[] = [];

  async record(entry: DeadLetterRecord): Promise<void> {
    const validated = deadLetterRecordSchema.parse(entry);
    this.entries.push(validated);
  }

  async listByQueue(queueName: string): Promise<ReadonlyArray<DeadLetterRecord>> {
    return this.entries.filter((e) => e.queueName === queueName);
  }

  getAll(): ReadonlyArray<DeadLetterRecord> {
    return [...this.entries];
  }
}
