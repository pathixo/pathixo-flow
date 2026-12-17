# Pathixo Flow — Repository Audit Report

**Audit Date:** 2026-12-06  
**Auditor:** AI Coding Agent (per Repository Audit Checklist)  
**Repository:** `pathixo/pathixo-flow`  
**Audit Mode:** Verified against repository state & GitHub CLI (`gh`) outputs prior to documentation synchronization

---

## 1. Executive Summary

Pathixo Flow currently consists of a **frontend-only pnpm monorepo** (`apps/web`, `packages/ui`, `packages/design-tokens`) with a production-built dark marketing landing page (`(marketing)`), a light-themed operational console shell (`(app)`) backed by static typed fixtures, and GitHub Actions CI/security workflows.

**No backend services, database schemas, queues, billing ledgers, provider adapters, authentication guards, or automated test suites exist in the repository today.** Several existing documents (`.planning/STATE.md`, `docs/PRD.md`, `docs/TASKS.md`, `docs/TECHNICAL_SPECIFICATION.md`) had drifted from both actual code and the updated **Pathixo Flow Documentation Pack (v1.0, 5 December 2026)**. Meanwhile, PR-time CI (`CI Pipeline`, `WhatsApp & Financial Security Firewall`, `Repository Integrity`) is green on `main`, but the scheduled 4x-daily `Continuous Security & Vulnerability Scan` (`vulnerability-scan.yml`) is continuously failing on dependency CVEs and a missing `GITLEAKS_LICENSE` organization secret.

---

## 2. Exact Branch and Commit

- **Current Working Branch:** `update_project_documentation_plan`
- **Base / Target Branch:** `main` (`origin/main`)
- **Latest Commit SHA:** `e7dde75` (`Merge pull request #55 from pathixo/feat/ci-cd-and-release-standards`, 2026-12-05)
- **Previous Notable Merges:**
  - `700efdb` — PR `#70` (`feat: add core web console layout, navigation, and workspace views`, including `eec05bb` theme/modular refactor)
  - `c94afcb` — PR `#69` (`15-improve-navbar-spacing`)
  - `168b6a3` — PR `#71` (`docs: close documentation gaps across README, ADRs, runbooks, and changelog`, tag `v0.1.1`)
- **Working Tree:** Clean prior to documentation synchronization.

---

## 3. Implemented vs. Documented Capabilities

| Capability / Component | Status | Evidence in Repository |
| :--- | :--- | :--- |
| `apps/web` — `(marketing)` dark landing page | **Implemented** | `apps/web/app/(marketing)/` + `apps/web/components/preview/` (`PreviewSimulator` 3-stage React mockup) |
| `apps/web` — `(app)` console shell (`/workspace*`) | **Implemented (Fixture-only)** | `apps/web/app/(app)/` (7 routes using `fixtures.ts`; light theme fixed in `eec05bb`; no auth guard, no `loading.tsx`/`error.tsx`) |
| `packages/design-tokens` | **Implemented** | `packages/design-tokens/tokens.css`, `src/tokens.ts`, `src/preset.ts` |
| `packages/ui` | **Implemented** | 11 exports in `packages/ui/src/index.ts` (`utils`, `Button`/`IconButton`, `Badge`/`StatusBadge`, `Card`, `Dialog`, `Drawer`, `EmptyState`, `Separator`, `Skeleton`, `Table`) |
| `apps/web` — `(auth)` route group | **Absent (Planned)** | No `apps/web/app/(auth)/` directory; tracked in open issue `#18` |
| `apps/web/app/api/` (HTTP API / webhooks) | **Absent** | No route handlers exist (`docs/API.md` accurately reflects this) |
| `apps/whatsapp-automation`, `apps/email-automation` | **Absent (Documented-only)** | Directories do not exist |
| `packages/automation-contracts`, `configuration`, `queue`, `retry`, `billing-core`, `observability`, `testing` | **Absent (Documented-only)** | Directories do not exist |
| PostgreSQL schema / ORM / migrations | **Absent (Documented-only)** | Zero DB code; `ADR-0002` leaves ORM (`Drizzle` vs. `Prisma`) open |
| Redis / BullMQ workers | **Absent (Documented-only)** | Zero queue/worker code |
| Docker / hosting deployment manifests | **Absent** | Zero `Dockerfile`, `docker-compose.yml`, or `vercel.json` |
| Automated unit / integration tests | **Absent** | `pnpm --if-present run test` is a no-op across all 4 workspace projects |

---

## 4. CI & Security Status (With Run Evidence)

### 4.1 Passing Workflows on `main` (`e7dde75`, 2026-12-05)
- **`CI Pipeline` (`ci.yml`)** — **Success** (Run [`47554903072`](https://github.com/pathixo/pathixo-flow/actions/runs/47554903072)): `Lint & Typecheck`, `Test Workspace Packages & Apps` (no-op), `Build Workspace Production Bundle`, and `Secret & Credential Scanning` (`continue-on-error: true` on Gitleaks).
- **`WhatsApp & Financial Security Firewall` (`security-firewall.yml`)** — **Success** (Run [`47554903235`](https://github.com/pathixo/pathixo-flow/actions/runs/47554903235)).
- **`Repository Integrity & Baseline Checks` (`repo-integrity.yml`)** — **Success** (Run [`47554903115`](https://github.com/pathixo/pathixo-flow/actions/runs/47554903115)).

### 4.2 Failing Scheduled Workflow on `main`
- **`Continuous Security & Vulnerability Scan (4x Daily)` (`vulnerability-scan.yml`)** — **Failing** (Latest Run [`47533450381`](https://github.com/pathixo/pathixo-flow/actions/runs/47533450381), 2026-12-05T14:57:56Z; tracked in open issue `#13`):
  1. **`CodeQL Semantic Code Analysis`**: **Passing** (fixed now that JS/TS source exists).
  2. **`Dependency Vulnerability Audit (4x Daily)`**: **Failing** (`pnpm audit --audit-level high` detects high/critical CVEs; Dependabot PRs `#61`, `#68`, etc. remain open).
  3. **`Deep Secret & Configuration Scan`**: **Failing** (`gitleaks/gitleaks-action@v2` errors with `missing gitleaks license` for GitHub organization `pathixo`).

### 4.3 Open M0 & CI Issues
- `#39` (`M0 Epic: restore green CI and security gates before new implementation work`) — **OPEN**
- `#13` (`[CI][SEC] Continuous Security & Vulnerability Scan (4x Daily)`) — **OPEN** (75 comments; genuinely still failing)
- `#36` (`[CI][SEC] WhatsApp & Financial Security Firewall (run #20)`) — **OPEN** (historical failure from `+91` example in `PITFALLS.md`; `git grep` confirms zero matches on `main` today)
- `#37` (`[CI] CI Pipeline (run #21)`) — **OPEN** (historical `pnpm test` failure; `ci.yml` passes on `main` today)

---

## 5. Architecture & Data-Model Findings

1. **Missing Lead & Consent Entities:** `docs/TECHNICAL_SPECIFICATION.md` models `Client`, `ClientDeployment`, `Contract`, `UsageEvent`, `CostEntry`, `WorkflowDefinition`, `WorkflowExecution`, `Job`, `MessageRecord`, and `RateCard`, but contains **no Lead, IngestionSource, or Consent/OptOut entities** required for the WhatsApp lead capture & follow-up MVP.
2. **Tenancy Conflict (`ADR-0004` vs. New Strategy):** Accepted `ADR-0004` mandates deployment-per-client and explicitly rejects shared multi-tenant runtimes. The new Product Strategy & Architecture Principles establish **Hybrid deployment selected per client**, requiring a new superseding ADR (`0012+`).
3. **ORM Ambiguity:** `ADR-0002` states ORM selection (`Drizzle` vs. `Prisma`) is open, while `.planning/MILESTONES.md`, `.planning/STATE.md`, and open issue `#23` already assume Drizzle ORM.
4. **Hardcoded Pricing & Wallet Assumptions:** `docs/TECHNICAL_SPECIFICATION.md` §2.3 hardcodes Meta/SES rates in prose, and `Contract.prepaid_balance` / `FIN-007` assume prepaid wallet auto-pause logic that is now classified as an open commercial decision.

---

## 6. Security, Accessibility & Tenant-Isolation Risks

1. **Unprotected Console Route Group (`(app)`):** `apps/web/app/(app)/layout.tsx` has `robots: { index: false, follow: false }` but **no authentication or authorization guard**. Safe today only because `/workspace*` renders static fixtures, but **blocking before any real client data or API is wired**.
2. **Scheduled Security Scan Failure (`#13`):** High/critical dependency CVEs and unconfigured `GITLEAKS_LICENSE` leave `vulnerability-scan.yml` red.
3. **Unresolved Marketing Accessibility Findings (`docs/ACCESSIBILITY_AUDIT.md`):** `A11Y-01` (nested `<button>` inside `<a>`) remains present in `apps/web/app/(marketing)/_components/hero-section.tsx` and `final-cta.tsx`.
4. **Mock Phone Format Drift:** `channel-showcase.tsx` and `ingest-stage.tsx` use `+1 (555) 019-2048` instead of `AGENTS.md` §3.2's `+1 (202) 555-0100`–`+1 (202) 555-0199` range (does not trip the `+91` firewall regex, but inconsistent with policy).

---

## 7. Documentation Inconsistencies Found

- **`.planning/STATE.md` & `.planning/MILESTONES.md`**: Claimed `Phase 8 Complete -> Ready for Phase 9` (`2026-11-06`), missing PR `#70` (`(app)` shell) and PR `#71` (`docs/adr/`, `docs/runbooks/`).
- **`docs/adr/` vs. New ADR Backlog**: `docs/adr/0001`–`0011` are Accepted and immutable (`ADR-0011`), colliding with the new pack's 3-digit `ADR-001`–`ADR-010` numbering. Resolved by preserving `0001`–`0011` immutable and numbering all new ADRs from `0012` onward.
- **Scope Drift**: `docs/PRD.md`, `docs/SCOPE.md`, `ROADMAP.md`, and `.planning/REQUIREMENTS.md` treated Email as P0 MVP; `docs/TASKS.md` (`UI-005`) and `docs/DESIGN.md` (§5.5) specified a visual workflow canvas (`@xyflow/react`) despite explicit non-goals.
- **`docs/COMPONENTS.md`**: Documented 10 primitives, omitting `EmptyState` exported by `packages/ui/src/index.ts`.
- **`SECURITY.md`**: Listed only `0.1.x` as supported while `CHANGELOG.md` reached `0.2.0` and `package.json` is `2.0.0`.
- **Stale Open PR `#56` (`docs/reconcile-m0-m5-milestones`)**: From 2026-11-09; merging it would delete 4,253 lines of newer work (`docs/adr/`, `docs/runbooks/`, `(app)`).

---

## 8. P0 / P1 / P2 Blockers

### P0 Blockers (Must Resolve Before Pilot Backend Implementation)
1. Resolve M0 security scan failures (`#13`: dependency CVEs via Dependabot/audit + `GITLEAKS_LICENSE` or sanctioned alternative) and formally close `#36`/`#37`/`#39`.
2. Human decisions on the 10 P0 open product/operational questions (pilot segment, pilot customer, first lead source, WhatsApp provider & account ownership, required lead fields, consent/opt-out capture, follow-up timing/escalation, inbound replies in MVP, staff assignment).
3. Human architectural approvals for ORM choice (`ADR-0002`), Hybrid deployment profile (`0012`), WhatsApp provider adapter (`0013`), Auth/RBAC (`0014`), and Lead ingestion/idempotency schema (`0015`).

### P1 Blockers (Needed for Pilot Operations & Console)
- Authentication guard on `(app)/layout.tsx` and `(auth)` route group (`#18`).
- Hosting target decision for `apps/web` (unblocks `docs/runbooks/deploy-web.md` and `rollback-web.md`).
- Triage of in-waiting PRs `#56`, `#72`, `#73`.

### P2 Blockers (Post-Pilot)
- Email automation (`P1` after WhatsApp pilot stabilizes), `A11Y-01`..`A11Y-07` marketing remediation, Phase 10 web closeout (`#24`).

---

## 9. Remediation Sequence

1. **Documentation & GSD Milestone Sync (Current Bounded Task):** Publish this audit, synchronize `docs/` and `AGENTS.md`, close `v2.0` as-built in `.planning/MILESTONES.md`, and initialize `v3.0 — 30-Day WhatsApp Lead Pilot` (Phases 11–14).
2. **Week 1 / Phase 11 (M0 & Decisions):** Triage PRs `#56`/`#72`/`#73`, resolve `#13` (`pnpm audit` + Gitleaks license), close M0 `#39`, and lock P0 pilot decisions + ADRs `0012`–`0015`.
3. **Week 2 / Phase 12 (Core Lead Vertical Slice):** Scaffold persistence/ORM, lead ingestion contract, client context resolution, idempotency, queue/worker path, and unit/integration tests.
4. **Week 3 / Phase 13 (WhatsApp Adapter, Inspection & Ledger):** Implement WhatsApp provider adapter, consent/template checks, delivery status recording, operator execution inspection, and rate-card usage ledger.
5. **Week 4 / Phase 14 (Pilot & Operations):** Deploy chosen profile, run controlled pilot traffic, reconcile provider usage, record engineering hours/KPIs, and finalize operational runbooks.

---

## 10. Human Decisions Required & Bounded Next Proposal

- **Required Decisions:** All 10 P0 open decisions and P1/Commercial open decisions cataloged in [`docs/OPEN_DECISIONS.md`](../OPEN_DECISIONS.md), plus triage of **in-waiting** PRs `#56`, `#72`, and `#73`.
- **Bounded Next Proposal:** Approve Week 1 M0 remediation (triage Dependabot CVEs and Gitleaks license on `#13`) and lock the first pilot segment, ingestion source, and WhatsApp provider before writing any backend schema or adapter code.
