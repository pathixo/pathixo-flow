# Pathixo Flow — Milestone v3.0 Requirements

**Milestone:** `v3.0 — 30-Day WhatsApp Lead Pilot`  
**Source:** Pathixo Flow Documentation Pack v1.0 (`Requirements and MVP Scope`, `30-Day Execution Plan`, `Open Decisions`)

---

## P0 Requirements (v3.0 Pilot Scope)

### Governance, Audit & Decisions (`GOV`)
- [x] **GOV-01**: Repository state, CI/security status, and documentation drift are audited read-only and recorded in `docs/audits/REPOSITORY_AUDIT_2026-12-06.md`.
- [ ] **GOV-02**: P0 open decisions (pilot segment/customer, first lead source, WhatsApp provider/ownership, lead fields, consent/opt-out, follow-up rules, inbound replies, staff assignment) and foundational ADRs (`0012`+) are approved by project owner.
- [ ] **GOV-03**: Controlled pilot traffic runs with consent; engineering hours, KPIs (`docs/METRICS.md`), and pilot review are recorded.

### Client & Configuration (`CONF`)
- [ ] **CONF-01**: System resolves and authorizes client context before processing client data and validates required configuration at startup/deployment.
- [ ] **CONF-02**: Secrets are separated from ordinary configuration, never committed or logged, and cross-client credential or data references are blocked.

### Lead Ingestion (`INGEST`)
- [ ] **INGEST-01**: System accepts leads from the selected first source only, validates required fields, records source/timestamp/client/state, and acknowledges webhooks under 2 seconds p95 without slow synchronous provider calls.
- [ ] **INGEST-02**: System assigns a stable event/idempotency key so duplicate inputs do not duplicate business effects or billable dispatches.

### Persistence & Execution (`EXEC`)
- [ ] **EXEC-01**: System persists accepted leads before async processing, executes via durable queue/worker with explicit state transitions (`accepted`, `queued`, `sent`, `delivered`, `failed`, `unknown`), propagates correlation IDs end-to-end, and is verified by unit/integration tests.

### WhatsApp Messaging (`WA`)
- [ ] **WA-01**: Decoupled `WhatsAppProvider` adapter dispatches approved follow-up templates/messages, handles timeouts/rate limits/ambiguous outcomes, and passes contract tests with provider fakes.
- [ ] **WA-02**: Workflows enforce approved templates, consent, and opt-out rules, and persist provider message IDs and delivery status events without logging secrets or unnecessary sensitive data.

### Operations & Reliability (`OPS`)
- [ ] **OPS-01**: Runtime emits structured JSON logs with correlation IDs, exposes health checks, surfaces queue depth and job age, and enforces bounded retries with dead-letter state.
- [ ] **OPS-02**: Internal operators and engineers can inspect execution details/failures and trigger permission-controlled, audited retry/replay through the `(app)` console protected by both the implemented session guard and role-based authorization controls. Keep `(app)` fixture-only until authorization/RBAC guards are implemented—never connect real client data, execution records, or retry/replay controls to an unguarded interface.
- [ ] **OPS-03**: Selected hybrid deployment profile is deployed with verified production config/secrets and documented, tested deployment, backup/restore, and rollback/recovery runbooks.

### Financial Metering (`FIN`)
- [ ] **FIN-01**: Each billable provider event is idempotently attributed to exactly one client and one immutable `UsageEvent` priced against a versioned, date-effective rate card (capturing provider, category, unit/quantity, event time, client, pricing basis, and billable vs. non-billable status).
- [ ] **FIN-02**: Usage is reconciled against provider reports/invoices, with any corrections recorded as auditable adjustment/reversal entries.

### Security & CI Gates (`SEC`)
- [ ] **SEC-01**: M0 CI and scheduled security scan failures (`#13`: CVEs and Gitleaks; `#39`) are resolved and all required CI gates pass without weakening controls.
- [ ] **SEC-02**: Negative security tests verify zero cross-client data/credential access across APIs, queues, logs, and exports, and privileged operations are audited.

---

## P1 Requirements (Deferred Post-Pilot)

- Internal operator RBAC roles and expanded console audit views.
- Internal operator RBAC roles, authorization guard for real client data, and expanded console audit views (`(auth)` pages and workspace session guard are implemented; console remains fixture-only until RBAC/authorization lands).
- Marketing accessibility remediation (`docs/ACCESSIBILITY_AUDIT.md`) and Phase 10 web closeout (`#24`).
- Repeatable client deployment packs, usage/cost reporting, and reconciliation exports.
- Email automation service (`apps/email-automation`) where validated.
- Additional lead sources after the first source stabilizes.

## P2 / Out of Scope (Explicitly Excluded)

- Client-facing SaaS portal, self-service onboarding, or client billing portal.
- Visual drag-and-drop workflow builder (`UI-005`), marketplace, broad CRM / shared inbox, AI-generated workflow logic, or unsolicited bulk messaging.

---

## Traceability

| Requirement | Phase | Status |
| :--- | :--- | :--- |
| GOV-01, GOV-02, SEC-01 | Phase 11 | In Progress (`GOV-01` done) |
| CONF-01, CONF-02, INGEST-01, INGEST-02, EXEC-01 | Phase 12 | Pending |
| WA-01, WA-02, OPS-01, OPS-02, FIN-01 | Phase 13 | Pending |
| OPS-03, FIN-02, SEC-02, GOV-03 | Phase 14 | Pending |
