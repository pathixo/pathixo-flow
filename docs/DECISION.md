# Architecture Decision Records (ADRs)

The ADRs moved to individual files under [`adr/`](adr/README.md) on 2026-12-04.

This file is kept only so existing links resolve. **Do not add decisions here.**

- Index of all decisions: [`adr/README.md`](adr/README.md)
- Template for a new decision: [`adr/template.md`](adr/template.md)

## What moved

| Former section | New location |
| --- | --- |
| ADR-001 Language & Workspace Tooling | [`adr/0001-typescript-pnpm-workspaces.md`](adr/0001-typescript-pnpm-workspaces.md) |
| ADR-002 Persistence Layer & Database ORM | [`adr/0002-postgresql-persistence.md`](adr/0002-postgresql-persistence.md) |
| ADR-003 Queue Engine & Background Workers | [`adr/0003-redis-bullmq-queue.md`](adr/0003-redis-bullmq-queue.md) |
| ADR-004 Client Isolation & Environment Separation | [`adr/0004-client-isolation.md`](adr/0004-client-isolation.md) |
| ADR-005 Initial Provider Strategy | [`adr/0005-initial-provider-strategy.md`](adr/0005-initial-provider-strategy.md) |

Decisions made after the migration are numbered from ADR-0006 onward and recorded only under `adr/`.
