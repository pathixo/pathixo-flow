# Pathixo Flow — Metrics and Analytics

**Version:** 1.0  
**Date:** 2026-12-05

---

## 1. North Star Proposal

Accepted production workflows delivered per engineering hour:

```text
Delivery efficiency = accepted production workflows / engineering hours
```

An **accepted workflow** is live, usable by its intended client, observable, and meets agreed acceptance criteria. Do **not** count merged PRs, packages, mock demos, or incomplete deployments. Interpret alongside reliability, customer outcomes, and margin.

---

## 2. KPI Groups

### Delivery
- Engineering hours per accepted workflow
- Time from approved scope to verified production
- Reuse ratio, with documented calculation
- Client-specific customization effort

Establish a baseline before setting improvement targets.

### Reliability
- Eligible execution success rate (previously proposed target: $\ge 99.5\%$)
- Webhook acknowledgement p95 (existing target: $< 2\text{s}$ p95)
- Queue depth and oldest job age
- Retry rate and dead-letter rate
- Mean time to recovery (MTTR)

Define denominator and time window before reporting.

### Financial
- Provider cost recovery (target: $100\%$)
- Unbilled usage at monthly close (target: $₹0$)
- Implementation gross margin (target: $\ge 40\%$)
- Recurring contribution margin (target: $\ge 50\%$)
- Cost per successful execution

Targets are **not** measured results.

### Product / Operations
- Active deployments
- Production workflows per client
- Execution volume
- Operator interventions per 100 executions
- Failure categories and resolution time
- Configuration vs. custom-code effort

### Engineering
- CI pass rate
- Change failure rate
- PR cycle time and review latency
- Deployment frequency
- Critical-path test coverage
- Age of high/critical findings

Do **not** use lines of code or issue count as primary productivity metrics.

### Security
- Cross-client access incidents (target: $0$)
- Secret exposure incidents (target: $0$)
- Unresolved critical vulnerabilities and remediation time
- Privileged actions missing audit records (target: $0$)

---

## 3. Data Sources

GitHub / GitHub Actions, PostgreSQL, Redis / BullMQ, structured logs, provider reports/invoices, time tracking, and commercial records. Do not build separate analytics infrastructure prematurely.

---

## 4. Measurement Rules

- Every metric requires a definition, owner, source, and cadence.
- Preserve numerator and denominator.
- Separate **target** from **actual**.
- Segment by client, workflow, provider, and deployment where useful.
- Record missing data as **missing**, not zero.
- Avoid personal data in metric labels.

---

## 5. Cadence

- **Daily:** runtime health
- **Weekly:** delivery / pilot review
- **Monthly:** usage and financial close
- **Per-release:** CI / deployment / rollback review

---

## 6. Initial Console Analytics

Execution list/detail, failed/delayed/dead-letter jobs, provider delivery status, queue health, client usage/cost, and reconciliation exceptions. Avoid vanity dashboards before event data is trustworthy.
