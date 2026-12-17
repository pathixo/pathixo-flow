# ADR-0014: Fastify Backend Runtime, Drizzle ORM, and Shared Persistence Package

- **Status:** Accepted
- **Date:** 2026-12-07
- **Deciders:** Engineering Lead
- **Supersedes:** none
- **Related:** [ADR-0001](0001-typescript-pnpm-workspaces.md), [ADR-0002](0002-postgresql-persistence.md), [ADR-0004](0004-client-isolation.md), [Issue #23](https://github.com/pathixo/pathixo-flow/issues/23)

## Context

`ADR-0002` selected PostgreSQL as the primary persistence layer while leaving the ORM choice (`Drizzle vs. Prisma`) open. Moving into the backend milestone (`M2` / `v3.0` Phase 12) requires locking both the backend HTTP/worker framework (`Fastify vs. NestJS`), the ORM, and the domain schema (including `Lead`, `IngestionSource`, and append-only `ConsentRecord` entities identified in `docs/audits/REPOSITORY_AUDIT_2026-12-06.md`).

## Decision

1. **Backend Service Runtime — Fastify**:
   - Independent backend services (starting with `apps/whatsapp-automation`) use **Fastify** for low-overhead HTTP ingress (meeting Meta's sub-2s webhook acknowledgement SLA), native TypeScript ergonomics, and minimal container footprint.
2. **Database ORM — Drizzle ORM** (resolving `ADR-0002`):
   - **Drizzle ORM** (`drizzle-orm/node-postgres` + `drizzle-kit`) is adopted as the single ORM across the monorepo, eliminating binary query-engine overhead and producing deterministic SQL migrations.
3. **Shared Schema & Migration Package (`packages/db` / `@pathixo/db`)**:
   - Domain tables and SQL migrations live in `packages/db` while each channel app (`apps/whatsapp-automation`, future `apps/email-automation`) remains independently buildable and deployable (`CORE-001`).
   - All monetary micro-unit columns (`*_micros`) use `bigint` (`mode: 'number'`) to prevent 32-bit integer overflow; `rate_cards` uses a composite primary key `(id, version)` referenced by `usage_events`; `consent_records` is strictly append-only.

## Consequences

### Positive

- Closes the open ORM decision in `ADR-0002` with one schema and migration pipeline.
- Fastify keeps webhook ingress latency low and memory usage predictable per client deployment.
- Append-only `consent_records` preserves full opt-in / `STOP` opt-out audit history for Meta/DPDP/TCPA compliance.

### Negative

- Teams familiar with NestJS decorators must follow explicit Fastify plugin/factory composition (`createServer`).

## Revisit trigger

Revisit if a future service requires gRPC-first code generation or multi-region ORM read-replica routing beyond `node-postgres` pooling.
