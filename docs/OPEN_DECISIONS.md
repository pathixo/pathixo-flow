# Pathixo Flow — Open Decisions and ADR Backlog

**Version:** 1.0  
**Date:** 2026-12-05 (reconciled against `docs/adr/` 2026-12-06)

---

## 1. Established Decisions

- Internal-first delivery platform; accessible internal operations next; evaluate client-facing SaaS only later.
- Target SMB market (priority segments: coaching institutes/education, schools, real estate, retail, e-commerce).
- First workflow: **WhatsApp lead capture and follow-up** (Email deferred to P1).
- **Hybrid deployment** selected per client (proposed superseding ADR `0012` required to replace `ADR-0004`).
- Initial console audience: Pathixo engineers and internal operations.
- Initial planning horizon: 30-day pilot cycle (`v3.0`).
- `pnpm` monorepo; WhatsApp and email retain independent deployment boundaries where appropriate.

---

## 2. P0 Open Decisions (Pending Human Approval)

1. Which SMB segment is the first pilot?
2. Is a pilot customer accessible now?
3. What is the first lead ingestion source?
4. Which WhatsApp provider and account model?
5. Who owns the WhatsApp Business account and provider charges?
6. What lead fields are required?
7. How are consent and opt-out captured?
8. What are follow-up timing, working hours, and escalation rules?
9. Are inbound WhatsApp replies in MVP?
10. Is lead assignment to staff required?

---

## 3. P1 Open Decisions

- Hosting provider and region (currently blocks `docs/runbooks/deploy-web.md` and `rollback-web.md`).
- Shared vs. dedicated topology for the first pilot.
- Database, queue, and backup ownership per deployment.
- Secret manager and credential rotation tooling.
- Authentication and internal role matrix (`(auth)` pages and `(app)` session guard are implemented; internal role matrix, RBAC, and real-data authorization remain pending).
- Data retention, deletion, and export policy.
- Support hours and incident response SLAs.
- Deployment and rollback strategy.
- Webhook verification and replay protection details.
- Whether email is needed in the first 30-day cycle (currently deferred to P1).

---

## 4. Commercial Open Decisions

- Implementation pricing
- Recurring operations fee
- Provider usage pass-through / markup
- Support and service levels
- Data / account ownership in contracts
- Tax and invoicing treatment (with qualified finance support)

---

## 5. Pending PRs & Console Triage (In-Waiting)

- **PR `#56`** (`docs/reconcile-m0-m5-milestones`) — stale branch from 2026-11-09; conflicts with `main`.
- **PR `#72`** (`feat/logo-marquee`) — marketing landing page logo marquee.
- **PR `#73`** (`dark-toggle`) — Light/Dark/System theme toggle in workspace settings.

---

## 6. ADR Backlog & Immutable Numbering Mapping

> [!IMPORTANT]
> **Permanent Constraint:** Existing Accepted ADRs [`0001`–`0011`](adr/README.md) are **immutable** and **must never be edited or renumbered** by any engineer or AI agent. All new ADRs **must** continue sequentially from **`0012` onward**.

| Backlog Topic | Existing Repo ADR | Status / Action Needed |
| :--- | :--- | :--- |
| Monorepo / runtime boundaries | [`0001`](adr/0001-typescript-pnpm-workspaces.md), [`0010`](adr/0010-pnpm-workspaces-without-turborepo.md) | **Accepted** — verify alignment with future worker boundaries |
| PostgreSQL / ORM | [`0002`](adr/0002-postgresql-persistence.md), [`0014`](adr/0014-fastify-backend-runtime-and-drizzle-orm.md) | **Accepted** — Drizzle ORM and shared `@pathixo/db` persistence locked in `0014` |
| Queue / retry semantics | [`0003`](adr/0003-redis-bullmq-queue.md), [`0012`](adr/0012-idempotency-ttl-and-dlq-retention.md) | **Accepted** — BullMQ workers, SETNX idempotency TTL, and DLQ retention locked in `0012` |
| Client isolation / hybrid deployment profiles | [`0004`](adr/0004-client-isolation.md) | **Conflict** — `0004` is deployment-per-client only; propose **`0015-hybrid-client-deployment-profiles.md`** to supersede `0004` |
| Initial provider strategy | [`0005`](adr/0005-initial-provider-strategy.md) | **Accepted** — verify against P0 WhatsApp provider decision; write `0016+` if adapter/model changes |
| Web surface, tokens, Radix, route groups, docs | [`0006`–`0011`](adr/README.md) | **Accepted** (2026-12-04) — preserve immutable |
| Usage ledger / rate cards | [`0013`](adr/0013-usage-ledger-and-rate-card-pricing.md) | **Accepted** — immutable usage ledger, effective-dated rate cards, and micro-unit pricing locked in `0013` |
| WhatsApp provider adapter & account model | *New (`0016+`)* | **Open** — pending P0 decisions #4 and #5 |
| Authentication & internal RBAC | *New (`0017+`)* | **Partial** — `(auth)` pages & workspace session guard implemented; role matrix & real-data authorization pending |
| Lead ingestion & idempotency | [`0012`](adr/0012-idempotency-ttl-and-dlq-retention.md) | **Partial** — idempotency lock TTL & DLQ retention accepted in `0012`; first source selection pending P0 decision #3 |
| Lead retention & privacy | *New (`0018+`)* | **Open** — pending P1 retention/deletion policy |
| Observability & audit | *New (`0019+`)* | **Open** — `@pathixo/observability` implemented; audit trail policy pending |

---

## 7. Decision Protocol

Every decision record must capture: ID, context, options, evidence, decision/rationale, consequences/risks, owner/date, and required docs/ADR. **An AI agent's selection is not an approved project decision.**
