# Pathixo Flow — Product Requirements Document (PRD)

**Document Status:** Authoritative Product Specification (Synchronized with Documentation Pack v1.0)  
**Version:** 1.1  
**Date:** 2026-12-05 (reconciled 2026-12-06)  
**Owner:** Pathixo Pvt. Ltd.  
**Product Type:** Internal-first automation delivery and operations platform

---

## 1. Executive Summary & MVP Objective

Pathixo Flow is Pathixo's internal-first automation delivery and operations platform. It makes delivery of SMB business automations repeatable, reliable, observable, secure, and financially measurable.

**MVP Objective:** Deliver **one real WhatsApp lead capture and follow-up workflow** for an SMB pilot, operated by **Pathixo engineers and internal operations**. Demonstrate ingestion through dispatch, monitoring, failure handling, and usage attribution.

> Strategy & maturity path: [`STRATEGY.md`](STRATEGY.md) · Open decisions: [`OPEN_DECISIONS.md`](OPEN_DECISIONS.md)

---

## 2. Users & Stakeholders

- **Pathixo engineer:** configure, build, deploy, debug, maintain.
- **Technical lead:** architecture, reliability, security, quality.
- **Internal operations:** monitor executions and handle permitted operational tasks.
- **Delivery manager:** track implementation and client delivery.
- **Client administrator / operator:** possible future roles, **not** initial console users.
- **SMB customer:** purchases the automation service and receives the outcome.

**Initial console audience:** Pathixo engineers and internal operations.

---

## 3. P0 Functional Requirements (MVP)

### 3.1 Client / Configuration
- Resolve client context before processing client data.
- Validate configuration at startup/deployment.
- Separate secrets from ordinary configuration.
- Prevent cross-client credential or data references.
- Audit production-relevant configuration changes.

### 3.2 Lead Ingestion
- Support the selected first source only.
- Validate required fields.
- Assign stable event/idempotency key.
- Record source, received timestamp, client, and processing state.
- Webhook acknowledgement target: under 2 seconds p95, to be measured.
- Avoid slow provider calls in synchronous webhook path.

### 3.3 Persistence / Execution
- Persist accepted lead before asynchronous processing.
- Track execution lifecycle and timestamps.
- Use bounded retries and classify retryable/non-retryable errors.
- Duplicate input must not duplicate business effects.
- Propagate correlation IDs across ingress, queue, worker, provider, and usage record.

### 3.4 WhatsApp
- Use approved WhatsApp Business Platform/provider integration.
- Respect templates, consent, opt-out, and provider policy.
- Store provider message identifiers and delivery events.
- Handle timeouts, rate limits, and ambiguous outcomes.
- Avoid logging secrets or unnecessary sensitive content.

### 3.5 Operations / Reliability
- Structured logs, correlation IDs, health checks.
- Queue depth and job-age visibility.
- Bounded retries and dead-letter state.
- Permission-controlled, audited retry/replay.
- Distinguish `accepted`, `queued`, `sent`, `delivered`, `failed`, and `unknown` states where provider supports them.

### 3.6 Financial Metering
- Each billable provider event attributable to exactly one client and one usage record.
- Duplicate inputs must not double-bill.
- Versioned, date-effective rate cards.
- Capture provider, category, unit/quantity, event time, client, pricing basis.
- Separate billable and non-billable events.
- Reconcile against provider reports/invoices.
- Preserve immutable financial history; corrections are auditable adjustments.

### 3.7 Security
- Enforce authorization and client scoping at data boundaries.
- Keep secrets out of logs, source control, and client-visible responses.
- Authenticate provider webhooks.
- Validate external input.
- Audit privileged operations.
- Test cross-client access.
- Document and test backup restoration.

---

## 4. P1 & P2 Scope

- **P1 (Post-MVP):** Internal execution console; operator roles; repeatable deployment packs; usage/cost reporting; reconciliation export; runbooks; **email integration where validated**; additional lead sources after first source stabilizes.
- **P2 / Later:** Client portal, self-service onboarding, visual workflow builder, marketplace, broad CRM, AI-generated workflow logic, advanced analytics.

---

## 5. Non-Functional Requirements

Reliability, bounded retries, idempotency, recoverable failure states; webhook acknowledgement target under 2s p95; zero cross-client leakage; data minimization and retention rules; provider cost attribution; explicit contracts and tests; operational runbooks.

---

## 6. MVP Acceptance Criteria

1. Approved source submits a lead.
2. Lead is validated, persisted, and associated with correct client.
3. Duplicate events do not duplicate business effects or billable dispatch.
4. Eligible lead triggers approved WhatsApp follow-up.
5. Provider response/delivery events are recorded where available.
6. Transient failures retry within bounded policy.
7. Exhausted failures are visible and recoverable through audited process.
8. Internal staff can inspect execution.
9. Usage is attributed and reconciled.
10. Security tests show no cross-client access.
11. Deployment/recovery are documented.
12. Required CI gates pass.

---

## 7. Open Requirements

Pilot customer/segment; ingestion source; provider/account ownership; lead fields; consent/opt-out; follow-up timing and escalation; staff assignment; inbound replies; deployment topology/hosting; support and availability commitments. Tracked in [`OPEN_DECISIONS.md`](OPEN_DECISIONS.md).
