# ADR-0005: Initial Provider Strategy for WhatsApp and Email

- **Status:** Accepted
- **Date:** 2026-11-05 (migrated from `docs/DECISION.md`, 2026-12-04)
- **Deciders:** Engineering, Product
- **Supersedes:** none
- **Related:** [ADR-0003](0003-redis-bullmq-queue.md)

## Context

The first two supported channels are WhatsApp and Email. Provider choice affects per-message cost, compliance obligations, and how easily a client can demand a specific vendor.

## Decision

- **WhatsApp:** direct integration with the **Meta Cloud API** (WhatsApp Business Platform), behind a decoupled adapter interface so a BSP can be substituted.
- **Email:** **Amazon SES** for cost efficiency and **Resend** for developer velocity, behind a unified adapter.

## Consequences

### Positive

- Lowest per-message cost with Meta direct; no BSP markup on the dominant cost line.
- A single adapter boundary means provider swaps do not leak into workflow code.
- Email can start on Resend for speed and move to SES for volume without rewriting call sites.

### Negative

- Direct Meta integration means owning template approval, token rotation, and webhook verification ourselves (see `docs/runbooks/rotate-secrets.md`).
- Two email providers doubles the surface that must be contract-tested.

## Alternatives considered

- **BSP-first for WhatsApp** — rejected: recurring per-message markup on every client.
- **Single email provider** — rejected: neither provider is simultaneously cheapest and fastest to integrate.
