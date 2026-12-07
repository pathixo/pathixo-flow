# Pathixo Flow — Engineering Tasks & Action Items

**Synchronized with:** Documentation Pack v1.0 (2026-12-05) and `v3.0 — 30-Day WhatsApp Lead Pilot`

---

## Completed Foundation (`v1.0` & `v2.0`)

- [x] Project charter, governance, CI/CD, and security firewall workflows (`.github/workflows/`).
- [x] Immutable ADRs `0001`–`0011` and operational runbooks (`docs/adr/`, `docs/runbooks/`).
- [x] Root monorepo tooling (`package.json`, `pnpm-workspace.yaml`, `tsconfig.base.json`).
- [x] `packages/design-tokens` (dual-theme light/dark tokens) and `packages/ui` (11 exported primitives).
- [x] `apps/web` `(marketing)` dark landing page and 3-stage `PreviewSimulator`.
- [x] `apps/web` `(app)` internal console shell with typed fixture views (`/workspace*`, PR `#70`).

---

## Active Milestone: `v3.0` — 30-Day WhatsApp Lead Pilot (Phases 11–14)

### Phase 11 (Week 1): Reset, Audit & Scope Freeze
- [x] Complete read-only repository audit (`docs/audits/REPOSITORY_AUDIT_2026-12-06.md`).
- [ ] Resolve M0 security scan failures (`#13`: high/critical CVEs & Gitleaks license) and close `#39`.
- [ ] Triage in-waiting PRs (`#56`, `#72`, `#73`).
- [ ] Lock P0 open decisions (`docs/OPEN_DECISIONS.md`: pilot segment, customer, lead source, WhatsApp provider/ownership, consent/opt-out, follow-up rules).
- [ ] Approve foundational ADRs (`0012` hybrid deployment, ORM confirmation for `0002`, WhatsApp adapter, lead ingestion/idempotency).

### Phase 12 (Week 2): Core Lead Vertical Slice
- [ ] Define lead ingestion contract and payload validation.
- [ ] Implement client context resolution and tenant isolation checks.
- [ ] Implement deduplication/idempotency and lead + execution persistence.
- [ ] Implement queue/worker path, explicit state transitions, correlation IDs, and structured logging.
- [ ] Add unit and integration tests for ingestion, duplicates, isolation, and failure states.

### Phase 13 (Week 3): WhatsApp Messaging, Operations & Usage Metering
- [ ] Implement decoupled `WhatsAppProvider` adapter (with fakes & contract tests).
- [ ] Verify approved templates and consent/opt-out enforcement for pilot.
- [ ] Dispatch follow-up and persist provider message IDs and delivery status events.
- [ ] Handle timeouts, rate limits, bounded retries, ambiguous outcomes, and DLQ state.
- [ ] Add internal operator execution inspection and idempotent, rate-card-driven usage attribution.

### Phase 14 (Week 4): Pilot Deployment & Learning
- [ ] Deploy selected hybrid profile and verify production configuration/secrets.
- [ ] Run controlled pilot traffic with appropriate consent.
- [ ] Monitor delivery, failures, queue health, and latency; reconcile provider usage.
- [ ] Record engineering hours and KPIs (`docs/METRICS.md`), finalize runbooks, and review pilot.

---

## Deferred Backlog (P1 & P2)

### P1 (Post-Pilot)
- [ ] `(auth)` route group (`/login`, `/forgot-password`, `/reset-password`, `/verify-email` — issue `#18`) and auth guard on `(app)/layout.tsx`.
- [ ] Internal operator RBAC roles and immutable audit trail for privileged actions.
- [ ] Marketing accessibility remediation (`docs/ACCESSIBILITY_AUDIT.md`, `A11Y-01`..`A11Y-07`) and Phase 10 web closeout (`#24`).
- [ ] Hosting target ADR & `deploy-web.md` / `rollback-web.md` completion.
- [ ] Email automation service (`apps/email-automation`, SES/Resend adapters, suppression checks) where validated.
- [ ] Repeatable deployment packs and reconciliation exports.

### P2 (Future / Conditional — Out of MVP Scope)
- [ ] Evaluate client-facing SaaS (only if customer evidence and unit economics justify).
- [ ] Visual workflow canvas (`UI-005` / `@xyflow/react`) — **explicitly excluded from MVP and P1**.
- [ ] Self-service onboarding, marketplace, broad CRM, advanced analytics.
