# Pathixo Flow — Project Roadmap

This document provides the high-level delivery roadmap synchronized with the **Pathixo Flow Documentation Pack (v1.0, 5 December 2026)**.

For detailed requirement traceability, execution gates, and granular tasks, refer to:
* **[.planning/ROADMAP.md](.planning/ROADMAP.md)**: GSD milestone phases and verification gates.
* **[.planning/REQUIREMENTS.md](.planning/REQUIREMENTS.md)**: Traceable P0/P1/P2 requirements matrix.
* **[docs/OPEN_DECISIONS.md](docs/OPEN_DECISIONS.md)**: P0/P1/Commercial open decisions and ADR backlog.
* **[docs/TASKS.md](docs/TASKS.md)**: Actionable engineering checklist.

---

## Milestone Overview

```mermaid
flowchart LR
    V1["v1.0: Platform Inception & Foundations (Done)"] --> V2["v2.0: Web App, Design System & Console Shell (Closed)"]
    V2 --> V3["v3.0: 30-Day WhatsApp Lead Pilot (Active — Phases 11–14)"]
    V3 --> P1["Post-Pilot P1: Internal Ops RBAC, Email, Deployment Packs"]
```

---

## Completed Milestones

### v1.0: Platform Inception & Technical Foundations
* Project charter, CI/CD pipelines, security firewalls, governance docs, and initial ADRs (`0001`–`0005`).

### v2.0: Application Foundation, Marketing Site & Console Shell (Closed As-Built)
* `packages/design-tokens` and `packages/ui` Radix primitives (Phases 6).
* Live synthetic React `PreviewSimulator` (Phase 7).
* Dark-themed `(marketing)` landing page (Phase 8).
* Light-themed `(app)` console shell with typed fixture views (`Phase 9 part 1`, PR `#70`) and documentation-as-code migration (`PR #71`).
* *Carried over / deferred:* `(auth)` route group (`#18`), marketing accessibility remediation (`docs/ACCESSIBILITY_AUDIT.md`), and Phase 10 closeout (`#24`).

---

## Current Milestone: v3.0 — 30-Day WhatsApp Lead Pilot (Phases 11–14)

**Objective:** Validate and deliver **one complete WhatsApp lead capture and follow-up workflow** for an SMB pilot, operated by Pathixo engineers and internal operations.

### Phase 11 (Week 1): Reset, Audit & Scope Freeze
* Complete repository audit (`docs/audits/REPOSITORY_AUDIT_2026-12-06.md`).
* Resolve M0 CI/security scan failures (`#13`, `#39`) and triage pending PRs (`#56`, `#72`, `#73`).
* Lock P0 pilot decisions (pilot segment/customer, first lead source, WhatsApp provider & ownership, consent rules) and approve foundational ADRs (`0012`+ for hybrid deployment, ORM, lead schema, WhatsApp adapter).

### Phase 12 (Week 2): Core Lead Vertical Slice
* Lead ingestion contract, client context resolution, deduplication/idempotency, and lead/execution persistence.
* Queue/worker execution path, explicit state transitions, correlation IDs, structured logging, and unit/integration tests.

### Phase 13 (Week 3): WhatsApp Messaging, Operations & Usage Metering
* Decoupled WhatsApp provider adapter, template & consent enforcement, delivery status recording, bounded retries/DLQ.
* Internal operator execution inspection and idempotent, rate-card-driven usage attribution.

### Phase 14 (Week 4): Pilot Deployment & Learning
* Deploy selected hybrid topology, verify production config/secrets, run controlled pilot traffic.
* Monitor delivery/latency/queue health, reconcile provider usage, record engineering hours/KPIs, and finalize runbooks.

---

## Post-Pilot Roadmap (P1 & P2)

* **P1 (After First Workflow Stabilizes):** Accessible internal operations RBAC & audit trail, `(auth)` route group & `(app)` auth guard, repeatable deployment packs, reconciliation export, **Email automation** where validated, and additional lead sources.
* **P2 (Future / Conditional):** Client-facing SaaS evaluation (only if customer evidence and unit economics justify), self-service onboarding, visual workflow builder, broad CRM, advanced analytics.
