# ADR-0012: Idempotency Lock TTL and Dead-Letter Retention Contract

- **Status:** Accepted
- **Date:** 2026-12-07
- **Deciders:** Engineering Lead
- **Supersedes:** none
- **Related:** [ADR-0003](0003-redis-bullmq-queue.md), [Issue #21](https://github.com/pathixo/pathixo-flow/issues/21)

## Context

`ADR-0003` establishes Redis and BullMQ for durable asynchronous job processing, where delivery semantics are at-least-once. Providers (such as Meta Cloud API and Amazon SES) also replay webhooks across network retries. Without an atomic deduplication window and clear lock-release rules for transient retries, workers could either send duplicate messages or permanently block legitimate retries after a transient `429`/`5xx` error.

## Decision

1. **24-Hour Redis Idempotency Lock TTL (`CORE-007`)**:
   - Every job acquires an atomic Redis lock (`SET idempotency:<queue>:<clientId>:<idempotencyKey> processing PX 86400000 NX`) prior to executing side effects.
   - The 24-hour (`86,400,000 ms`) default retention window covers standard provider webhook retry windows while bounding Redis memory growth.
2. **Retry-Safe Lock Lifecycle (`CORE-008`)**:
   - **Duplicate**: If `SET NX` fails, the worker logs `duplicate_skipped` with the `correlationId` and exits with zero side effects.
   - **Success or Permanent Failure**: The lock key is updated to `completed` or `failed_permanent` with the 24-hour TTL preserved so late replays stay blocked.
   - **Transient Failure (Retries Remaining)**: The lock key is explicitly deleted (`DEL`) before rethrowing to BullMQ so subsequent exponential-backoff attempts can re-acquire and execute.
3. **Dead-Letter Persistence Contract (`CORE-009`)**:
   - Permanent failures (`UnrecoverableError`) and exhausted transient retries emit a validated `DeadLetterRecord` (including `correlationId`, `clientId`, `idempotencyKey`, `failureKind`, and secret-sanitized payload) to `DeadLetterStore`.

## Consequences

### Positive

- Guarantees zero duplicate outbound messages for identical idempotency keys within the 24-hour window.
- Prevents transient `429`/`5xx` retries from being misclassified as duplicates.
- Establishes a uniform DLQ record contract before PostgreSQL persistence (`#23`) and replay CLI (`#40`) land.

### Negative

- Replays arriving *more than* 24 hours after initial processing rely on PostgreSQL unique constraints (`UsageEvent.idempotency_key`) rather than Redis cache.

## Revisit trigger

Revisit if a provider introduces retry windows exceeding 24 hours or if Redis memory sizing requires shorter TTLs backed by PostgreSQL lookup.
