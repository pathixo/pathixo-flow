# Pathixo Flow — Milestone v3.0 Roadmap

**Milestone:** `v3.0 — 30-Day WhatsApp Lead Pilot`  
**Phase Numbering:** Sequential continuation from `v2.0` (`Phases 11–14` mapping to Weeks 1–4 of the 30-Day Execution Plan).

```mermaid
flowchart LR
    P11["Phase 11 (Week 1): Reset, Audit & Scope Freeze"] --> P12["Phase 12 (Week 2): Core Lead Vertical Slice"]
    P12 --> P13["Phase 13 (Week 3): WhatsApp Messaging, Ops & Metering"]
    P13 --> P14["Phase 14 (Week 4): Pilot Deployment & Learning"]
```

---

## Phase 11: Reset, Audit & Scope Freeze (Week 1)

**Goal:** Establish an accurate repository baseline, restore green M0 security/CI gates, and lock P0 pilot scope and architectural decisions with human approval.  
**Requirements Mapped:** `GOV-01`, `GOV-02`, `SEC-01`  
**Exit Criteria (Success Criteria):**
1. Dated repository audit (`docs/audits/REPOSITORY_AUDIT_2026-12-06.md`) and synchronized documentation pack are committed.
2. Scheduled security scan (`#13`) and M0 epic (`#39`) are resolved with all required CI gates green and zero weakened checks.
3. P0 pilot decisions (segment, customer, lead source, WhatsApp provider/ownership, consent/opt-out, follow-up rules) and foundational ADRs (`0012`+ hybrid deployment, ORM, lead schema, WhatsApp adapter) are explicitly approved.

---

## Phase 12: Core Lead Vertical Slice (Week 2)

**Goal:** Build and test the end-to-end lead ingestion, client isolation, deduplication, persistence, and durable queue/worker execution path.  
**Requirements Mapped:** `CONF-01`, `CONF-02`, `INGEST-01`, `INGEST-02`, `EXEC-01`  
**Exit Criteria (Success Criteria):**
1. A test lead from the approved first source traverses ingress, startup-validated config, client resolution, persistence, and queue/worker execution.
2. Duplicate inputs with the same idempotency key do not duplicate business effects.
3. Tenant isolation boundaries, failure classifications, correlation ID propagation, and structured logs pass unit and integration tests.

---

## Phase 13: WhatsApp Messaging, Operations & Usage Metering (Week 3)

**Goal:** Connect the decoupled WhatsApp adapter, enforce templates and consent, surface execution visibility for internal operators, and record idempotent rate-card usage.  
**Requirements Mapped:** `WA-01`, `WA-02`, `OPS-01`, `OPS-02`, `FIN-01`  
**Exit Criteria (Success Criteria):**
1. Approved test lead triggers expected WhatsApp follow-up through the decoupled adapter, persisting provider IDs and delivery states.
2. Timeouts, rate limits, bounded retries, ambiguous outcomes, and DLQ states are handled and inspectable by internal operators with audited retry/replay.
3. Every billable event is idempotently attributed to exactly one client and date-effective rate card, with secrets redacted from all logs.

---

## Phase 14: Pilot Deployment & Learning (Week 4)

**Goal:** Deploy the selected hybrid topology, run controlled pilot traffic, reconcile provider billing, and document operational runbooks and pilot metrics.  
**Requirements Mapped:** `OPS-03`, `FIN-02`, `SEC-02`, `GOV-03`  
**Exit Criteria (Success Criteria):**
1. One complete pilot workflow is live on the deployed profile with verified config/secrets and tested backup/restore/rollback runbooks (if an unresolved blocker prevents live execution, mark Phase 14 blocked or obtain explicit owner approval to amend `GOV-03` before adopting any alternative).
2. Negative security tests confirm zero cross-client access paths and privileged actions are audited.
3. Billable events are attributed and reconciled against provider reports with exceptions explained, and engineering hours/KPIs (`docs/METRICS.md`) are recorded for next-cycle review.
