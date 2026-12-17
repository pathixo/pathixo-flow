# Architecture Decision Records

One file per decision. This index is the only mutable part of the directory.

## Rules

> [!IMPORTANT]
> **Non-Negotiable Constraint for Engineers & AI Agents:** Accepted ADRs `0001`–`0011` are **immutable**. Never edit, delete, or renumber them, and never create conflicting 3-digit `ADR-001`–`ADR-010` files. All new ADRs **must** use 4-digit sequential numbering starting at **`0012` onward** (e.g., superseding `0004` with `0012-hybrid-client-deployment-profiles.md` once approved). When an accepted decision is superseded, keep the original ADR unchanged and record the supersession in this index and in the new ADR.

1. **One decision per file**, named `NNNN-short-slug.md`, numbered sequentially (`0012` onward for new ADRs). Never renumber.
2. **Accepted ADRs are immutable.** Do not edit the Decision or Consequences of an accepted record. If the decision changes, write a new ADR and mark the old one `Superseded by ADR-XXXX`.
3. **Status is one of** `Proposed`, `Accepted`, `Superseded by ADR-XXXX`, `Deprecated`, `Rejected`.
4. **Every architectural change ships with an ADR in the same pull request.** Package boundaries, data stores, providers, rendering strategy, and cross-cutting conventions qualify. Renaming a variable does not.
5. **Record context, not just the answer.** The value of an ADR is the constraint that made the choice obvious — that is what a future reader cannot rediscover.

## Index

| ADR | Title | Status |
| --- | --- | --- |
| [0001](0001-typescript-pnpm-workspaces.md) | TypeScript and pnpm Workspaces | Accepted |
| [0002](0002-postgresql-persistence.md) | PostgreSQL as the Persistence Layer | Accepted (ORM open) |
| [0003](0003-redis-bullmq-queue.md) | Redis and BullMQ for Durable Job Processing | Accepted |
| [0004](0004-client-isolation.md) | Client Isolation and Environment Separation | Accepted |
| [0005](0005-initial-provider-strategy.md) | Initial Provider Strategy for WhatsApp and Email | Accepted |
| [0006](0006-nextjs-app-router.md) | Next.js App Router and React 19 for the Web Surface | Accepted |
| [0007](0007-tailwind-v4-design-tokens.md) | Tailwind CSS v4 with CSS-Variable Design Tokens | Accepted |
| [0008](0008-radix-ui-primitives.md) | Radix Primitives Wrapped in `@pathixo/ui` | Accepted |
| [0009](0009-route-group-segregation.md) | Route-Group Segregation in `apps/web` | Accepted (partial) |
| [0010](0010-pnpm-workspaces-without-turborepo.md) | pnpm Workspaces Without a Build Orchestrator | Accepted |
| [0011](0011-documentation-as-code.md) | Documentation as Code | Accepted |
| [0012](0012-idempotency-ttl-and-dlq-retention.md) | Idempotency Lock TTL and Dead-Letter Retention Contract | Accepted |
| [0013](0013-usage-ledger-and-rate-card-pricing.md) | Usage Ledger Separation, Effective-Dated Rate Cards, and Micro-Unit Pricing | Accepted |
| [0014](0014-fastify-backend-runtime-and-drizzle-orm.md) | Fastify Backend Runtime, Drizzle ORM, and Shared Persistence Package | Accepted |

## Open decisions

| Topic | Why it is open | Blocking |
| --- | --- | --- |
| ORM for PostgreSQL | Resolved in [ADR-0014](0014-fastify-backend-runtime-and-drizzle-orm.md) (Drizzle ORM) | None |
| Hosting target for `apps/web` | No deploy workflow or platform config exists | `docs/runbooks/deploy-web.md` |
| Release versioning scheme | Root `package.json` says `2.0.0`; `CHANGELOG.md` tops out at `0.2.0` | First tagged release |

New ADRs start from [`template.md`](template.md).
