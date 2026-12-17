# Pathixo Flow

> **Internal-first automation delivery and operations platform for SMB business workflows — starting with WhatsApp lead capture and follow-up.**

[![Monorepo: pnpm](https://img.shields.io/badge/Monorepo-pnpm-blue.svg)](https://pnpm.io/)
[![License: Proprietary / Internal](https://img.shields.io/badge/License-Proprietary-red.svg)](LICENSE)

---

## 1. What This Is

**Pathixo Flow** is an internal-first delivery and operations platform developed by **Pathixo Pvt. Ltd.** It makes delivery of business automations repeatable, reliable, observable, secure, and financially measurable.

The platform is **not** initially a standalone public self-serve SaaS product and **not** a visual drag-and-drop workflow builder. Its initial console audience is **Pathixo engineers and internal operations**.

- Product strategy & maturity path: [`docs/STRATEGY.md`](docs/STRATEGY.md)
- Product requirements, MVP scope, and non-goals: [`docs/PRD.md`](docs/PRD.md)

---

## 2. Current State

Be precise about what exists, so nobody debugs a system that was never built.

| Area | Status |
| --- | --- |
| `apps/web` — `(marketing)` site | **Implemented.** Next.js 15 App Router, React 19, Tailwind v4 |
| `apps/web` — `(app)` console shell | **Implemented (fixture-only; session guard active).** `/workspace*` routes guarded by `middleware.ts` + `getCurrentUser()`; internal RBAC pending |
| `apps/web` — `(auth)` route group | **Implemented.** `/login`, `/signup`, `/forgot-password`, `/reset-password`, `/verify-email` wired to `/api/v1/auth/*` |
| `packages/ui` — component library | **Implemented.** 11 Radix/native primitives exported |
| `packages/design-tokens` — themes | **Implemented.** CSS variables and Tailwind preset (light & dark themes) |
| `apps/whatsapp-automation` | Planned (P0 pilot priority) — not yet created |
| `apps/email-automation` | Deferred to P1 — not yet created |
| Queue, billing, observability, retry packages | Planned — not yet created |
| HTTP API & Database | **Auth Implemented.** `/api/v1/auth/*` and PostgreSQL Drizzle auth schema (`users`, `sessions`, `auth_tokens`); domain APIs pending ([`docs/API.md`](docs/API.md)) |
| Automated tests | **Implemented (Auth & Config).** Vitest suites in `apps/web` and `packages/configuration` (`pnpm test`) |

---

## 3. Repository Layout

```text
pathixo-flow/
├── apps/
│   └── web/                      # Next.js 15 marketing site and future console
├── packages/
│   ├── design-tokens/            # CSS variables, Tailwind preset, typed tokens
│   └── ui/                       # Accessible Radix-based component library
├── docs/                         # PRD, architecture, ADRs, runbooks
│   ├── adr/                      # One file per architecture decision
│   └── runbooks/                 # Operational procedures
├── .planning/                    # Requirements, milestones, phase plans
└── .github/                      # CI workflows, templates, labeler config
```

Planned services (`apps/whatsapp-automation`, `apps/email-automation`) and shared packages (`automation-contracts`, `configuration`, `queue`, `retry`, `billing-core`, `observability`) are described in [`docs/ARCHITECTURE.md`](docs/ARCHITECTURE.md) and tracked in [`ROADMAP.md`](ROADMAP.md). They are not present in the repository yet.

---

## 4. Quickstart

Under ten minutes on a clean machine. No Docker, no database, no external services.

### Prerequisites

- **Node.js** `v20.x` or `v22.x` (LTS)
- **pnpm** `9.x` — the repository pins `pnpm@9.15.4`

```bash
corepack enable
corepack prepare pnpm@9.15.4 --activate
```

### Run it

```bash
git clone https://github.com/pathixo/pathixo-flow.git
cd pathixo-flow
pnpm install
pnpm dev
```

Open **http://localhost:3000**. The marketing page renders at the root route.

### Verify the workspace

```bash
pnpm --if-present run typecheck
pnpm --if-present run lint
pnpm --if-present run test      # no test suites yet; exits successfully
pnpm build
```

> **Flag order matters.** Write `pnpm --if-present run lint`, not `pnpm run lint --if-present`. The second form forwards `--if-present` to the underlying tool and fails.

### Useful commands

| Command | Effect |
| --- | --- |
| `pnpm dev` | Start `apps/web` in development mode |
| `pnpm build` | Build every workspace package |
| `pnpm --if-present run lint` | Lint every workspace |
| `pnpm --if-present run typecheck` | Typecheck every workspace |
| `pnpm clean` | Remove build outputs |

If something fails on a working machine, see [`docs/runbooks/local-dev-broken.md`](docs/runbooks/local-dev-broken.md).

---

## 5. Engineering Invariants

These are non-negotiable and enforced in review and CI:

- **Zero committed secrets** — no provider tokens, API keys, or client credentials in source, fixtures, or history.
- **No real phone numbers** — use `+12025550100`–`+12025550199` for every fixture and example.
- **Idempotency first** — every webhook ingestion and outbound dispatch has persistent duplicate suppression.
- **Financial metering** — billable events emit traceable usage records; rates come from a dynamic rate card, never hardcoded.
- **Client isolation** — one client's failure or deployment never affects another.
- **Strict types** — `strict` and `noUncheckedIndexedAccess` are on; `any` requires justification.

Full operating rules for humans and AI agents: [`AGENTS.md`](AGENTS.md).

---

## 6. Documentation

Start at [`docs/README.md`](docs/README.md). The documents most people need first:

| Document | Purpose |
| --- | --- |
| [`docs/README.md`](docs/README.md) | Index of all engineering documentation |
| [`docs/STRATEGY.md`](docs/STRATEGY.md) | Product strategy, target SMB segments, maturity path |
| [`docs/PRD.md`](docs/PRD.md) | Product requirements, MVP scope, non-goals |
| [`docs/ARCHITECTURE.md`](docs/ARCHITECTURE.md) | System shape, hybrid deployment, and data flow |
| [`docs/METRICS.md`](docs/METRICS.md) | North Star metric, KPIs, and measurement rules |
| [`docs/OPEN_DECISIONS.md`](docs/OPEN_DECISIONS.md) | P0/P1/Commercial open decisions & ADR backlog |
| [`docs/adr/`](docs/adr/README.md) | Immutable architecture decision records (`0001`–`0011`+) |
| [`CONTRIBUTING.md`](CONTRIBUTING.md) | Branching, testing, and pull request workflow |
| [`docs/runbooks/`](docs/runbooks/README.md) | What to do when something breaks |
| [`CHANGELOG.md`](CHANGELOG.md) | What changed per release |
| [`ROADMAP.md`](ROADMAP.md) | Milestones and 30-day pilot delivery phases |

---

## 7. Support, Security, and Ownership

- **Questions and handover:** [`SUPPORT.md`](SUPPORT.md)
- **Vulnerability disclosure:** [`SECURITY.md`](SECURITY.md) — report privately to `security@pathixo.com`, never in a public issue
- **Decision rights:** [`GOVERNANCE.md`](GOVERNANCE.md)

Copyright © 2026 **Pathixo Pvt. Ltd.** All rights reserved. This software and its documentation are proprietary. Unauthorized distribution or copying is prohibited.
