# ADR-0003: Redis and BullMQ for Durable Job Processing

- **Status:** Accepted
- **Date:** 2026-11-05 (migrated from `docs/DECISION.md`, 2026-12-04)
- **Deciders:** Engineering
- **Supersedes:** none
- **Related:** [ADR-0002](0002-postgresql-persistence.md)

## Context

Inbound webhooks must be acknowledged within 2 seconds; outbound messages require bounded retries, delayed scheduling, and dead-letter handling. Processing therefore has to be asynchronous and durable across worker restarts.

## Decision

Use **Redis** with **BullMQ** for durable distributed job queueing.

## Consequences

### Positive

- High-throughput FIFO and delayed queueing with per-job state isolation.
- Built-in exponential backoff, retries, and dead-letter inspection.
- Workers scale horizontally without changing application code.

### Negative

- Redis must be configured with persistence (AOF/RDB) or in-flight jobs are lost on restart.
- Queue semantics are at-least-once, so every consumer must remain idempotent (see the idempotency guard in `AGENTS.md`).

## Alternatives considered

- **PostgreSQL-backed queues (e.g. pg-boss)** — rejected: adds write load to the ledger database and offers weaker delayed-job ergonomics.
- **Cloud-native queues (SQS)** — deferred: viable later, but local development and provider independence favour self-hosted Redis.
