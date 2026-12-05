# ADR-0002: PostgreSQL as the Persistence Layer

- **Status:** Accepted (ORM selection still open)
- **Date:** 2026-11-05 (migrated from `docs/DECISION.md`, 2026-12-04)
- **Deciders:** Engineering
- **Supersedes:** none
- **Related:** [ADR-0003](0003-redis-bullmq-queue.md)

## Context

The financial ledger, idempotency keys, and workflow state require ACID compliance, relational integrity, and performant indexing. Ledger rows are append-only and must be auditable per client.

## Decision

Use **PostgreSQL** as the primary relational database.

**Open question:** the ORM is not decided. `docs/DECISION.md` recorded "Drizzle ORM (or Prisma)" without resolving the choice. No persistence code exists yet, so this is not yet load-bearing. A follow-up ADR must fix the ORM before the first migration is written.

## Consequences

### Positive

- Strong relational guarantees for financial ledgers and idempotency keys.
- Mature operational tooling: point-in-time recovery, logical replication, row-level security.
- Schema-as-code with TypeScript type safety, whichever ORM is chosen.

### Negative

- Requires hosting, backup automation, and upgrade discipline per client/cluster.
- Carrying an unresolved ORM decision into implementation will cause churn if not settled early.

## Alternatives considered

- **Document store (MongoDB)** — rejected: ledger integrity and cross-entity queries are relational problems.
- **SQLite per client** — rejected: no concurrent worker access at the scale the queue design implies.
