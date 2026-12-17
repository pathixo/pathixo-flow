# Pathixo Flow — Project Charter & Context

## 1. What This Is

**Pathixo Flow** is Pathixo's **internal-first automation delivery and operations platform**. It makes delivery of SMB business automations repeatable, reliable, observable, secure, and financially measurable. It is **not** initially a standalone public SaaS product and **not** a visual drag-and-drop workflow builder.

**Maturity Path:**
1. **Phase 1: Internal delivery** — engineer-operated, configuration-first delivery, reusable infrastructure, observability, usage/cost attribution, internal console.
2. **Phase 2: Accessible operations** — internal non-engineers can inspect approved workflows, monitor executions, handle permitted failures, and access reports with RBAC and auditability.
3. **Phase 3: Evaluate client-facing SaaS** — proceed only if customer evidence, support capacity, security posture, and unit economics justify it (not a current commitment).

**Target Market:** SMBs, with priority segments: coaching institutes/education, schools, real estate, retail, and e-commerce. First pilot segment remains **open** pending Week 1 selection.

**Initial Console Audience:** Pathixo engineers and internal operations.

---

## 2. Core Principles & Non-Negotiables

1. **One complete outcome first:** Deliver WhatsApp lead capture and follow-up end-to-end before broadening scope (Email automation is P1, post-pilot).
2. **Configuration over client forks:** Prefer validated configuration schemas when safe; avoid abstractions without concrete use cases.
3. **Hybrid deployment per client:** Select shared or dedicated topology per client without building a premature deployment control plane.
4. **Strict client isolation:** Resolve and authorize client context at ingress; enforce scoping across DB, queues, caches, logs, and exports.
5. **Effectively-once business effects:** Stable idempotency keys, explicit state transitions, bounded retries with jitter, and dead-letter handling.
6. **Immutable financial ledger:** Separate event identity from pricing; resolve versioned, date-effective rate cards; never silently rewrite history (use auditable adjustments/reversals).
7. **Immutable ADRs (`0001`–`0011`) & Sequential `0012+`:** Accepted ADRs `0001`–`0011` are never edited or renumbered; all new ADRs start at `0012`.
8. **Human approval for material changes:** Agents never invent pilot customers, segments, ingestion sources, providers, hosting, or schema/tenancy changes.

---

## Current Milestone: v3.0 30-Day WhatsApp Lead Pilot

**Goal:** Validate and deliver one real **WhatsApp lead capture and follow-up** workflow for an SMB pilot within a 30-day cycle (Phases 11–14), operated by Pathixo engineers and internal operations.

**Target capabilities:**
- Week 1 (Phase 11): Repo audit, M0 security/CI greening (`#13`/`#39`), P0 pilot decisions & ADRs (`0012`+).
- Week 2 (Phase 12): Lead ingestion contract, client resolution, deduplication/idempotency, persistence, queue/worker slice, tests.
- Week 3 (Phase 13): Decoupled WhatsApp adapter, template/consent checks, delivery tracking, operator execution inspection, idempotent rate-card usage ledger.
- Week 4 (Phase 14): Hybrid deployment, controlled pilot traffic, provider reconciliation, KPI/hours tracking, operational runbooks.

---

## Previous Milestones

### v1.0 Platform Inception & Technical Foundations
- **Status:** Complete (`2026-11-05`) — Charter, CI/CD, security firewalls, governance, initial ADRs `0001`–`0005`.

### v2.0 Application Foundation, Marketing Site & Console Shell
- **Status:** Closed As-Built (`2026-12-06`) — `packages/design-tokens`, `packages/ui`, `PreviewSimulator`, `(marketing)` landing page, `(app)` fixture console shell, ADRs `0006`–`0011`, and runbooks. `(auth)` (`#18`), A11Y fixes, and Phase 10 closeout (`#24`) carried to P1 backlog.

---

## Evolution

This document evolves at phase transitions and milestone boundaries.

**After each phase transition** (via `/gsd-transition`):
1. Requirements invalidated? → Move to Out of Scope with reason
2. Requirements validated? → Move to Validated with phase reference
3. New requirements emerged? → Add to Active
4. Decisions to log? → Add to Key Decisions
5. "What This Is" still accurate? → Update if drifted

**After each milestone** (via `/gsd-complete-milestone`):
1. Full review of all sections
2. Core Value check — still the right priority?
3. Audit Out of Scope — reasons still valid?
4. Update Context with current state

---

*Last updated: 2026-12-06*
