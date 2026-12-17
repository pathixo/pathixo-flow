# Pathixo Flow — Product Strategy

**Version:** 1.0  
**Date:** 2026-12-05  
**Owner:** Pathixo Pvt. Ltd.

---

## 1. Product Definition

Pathixo Flow is Pathixo's **internal-first automation delivery and operations platform**. It makes delivery of business automations repeatable, reliable, observable, secure, and financially measurable. It is **not** initially a standalone public SaaS product.

---

## 2. Problem

Repeated automation delivery creates engineering and operational overhead: provider integrations, webhook handling, client configuration, retries, duplicate events, credentials, isolation, monitoring, support, and provider-cost reconciliation. The core problem is that reliable automations are expensive and inconsistent to deliver and maintain repeatedly.

---

## 3. Target Market

SMBs, with priority segments:
- Coaching institutes and education businesses
- Schools
- Real estate businesses
- Retail businesses
- E-commerce businesses

The first pilot segment remains **open**. Select based on an accessible customer, demonstrated need, process clarity, lead volume, willingness to pilot, and implementation feasibility. Do not assume one workflow fits all segments.

---

## 4. Users and Buyers

- **Pathixo engineer:** configure, build, deploy, debug, maintain.
- **Technical lead:** architecture, reliability, security, quality.
- **Internal operations:** monitor executions and handle permitted operational tasks.
- **Delivery manager:** track implementation and client delivery.
- **Client administrator/operator:** possible future roles, **not** initial console users.
- **SMB customer:** purchases the automation service and receives the outcome.

**Initial console audience:** Pathixo engineers and internal operations. Buyer and operational end user may differ.

---

## 5. Maturity Path

### Phase 1: Internal delivery
Engineer-operated, configuration-first delivery, reusable infrastructure, reliable execution, observability, client-level usage/cost attribution, internal console.

### Phase 2: Accessible operations
Internal non-engineers can inspect approved workflows, monitor executions, handle permitted failures, and access reports with role-based access and auditability.

### Phase 3: Evaluate client-facing SaaS
Proceed only if customer evidence, support capacity, security posture, and unit economics justify it. **Not a current commitment.**

---

## 6. First Use Case

**WhatsApp lead capture and follow-up:**
1. Lead arrives from an approved source.
2. Flow validates payload and resolves client.
3. Flow deduplicates and persists the lead.
4. Workflow rules determine action.
5. Approved WhatsApp message/template is dispatched.
6. Provider and delivery outcomes are recorded.
7. Failures are retried within bounded policy or dead-lettered.
8. Usage and cost are attributed to the client.
9. Internal operators can inspect execution.

The first ingestion source is **undecided** (candidates include website forms, landing pages, approved integrations, or controlled manual entry — do not assume all are MVP scope).

Do not expand this into a CRM, sales pipeline, shared inbox, marketing suite, or visual workflow builder without an explicit decision.

---

## 7. Commercial Model

Pathixo initially sells implementation and ongoing automation services. Flow supports delivery; it is not separately sold as public SaaS. Proposed components: one-time implementation, scoped custom logic, recurring maintenance/managed operations, agreed provider-usage charges, and explicitly scoped support. Exact pricing and contract terms require business approval.

---

## 8. Unit Economics

Existing charter **targets** (not demonstrated performance):
- Implementation gross margin $\ge 40\%$
- Recurring contribution margin $\ge 50\%$
- Provider cost recovery $= 100\%$
- Unbilled usage at monthly close $= ₹0$

Measure engineering labour, provider costs, shared infrastructure allocation, and support.

---

## 9. Intended Moat

Combined operational advantage: reusable foundations, reliable execution and idempotency, client isolation, operational visibility, cost attribution, reusable domain patterns, accumulated implementation knowledge, and lower delivery effort.

---

## 10. Non-Goals

No general-purpose drag-and-drop builder, public self-service onboarding, marketplace, omnichannel CRM/shared inbox, autonomous agent platform, generic marketing suite, or unsolicited bulk messaging / provider-policy evasion unless separately approved.

---

## 11. Principles

Deliver one complete outcome before broadening scope. Prefer configuration over client-specific forks when safe. Avoid abstractions without concrete use cases. Reliability, isolation, and financial attribution are core properties. Ground roadmap decisions in customer evidence.
