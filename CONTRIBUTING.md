# Contributing to Pathixo Flow

Welcome to **Pathixo Flow**! This document provides engineering standards, workflow rules, and guidelines for contributing to our internal automation platform.

---

## 1. Development Principles

Before writing code, internalize our core project invariants:

1. **Reuse the stable parts, customize the business logic**: Build the reusable 70–80% once in shared packages; keep client customizations scoped to configuration and isolated modules.
2. **One repository does not mean one runtime**: WhatsApp and Email services must be independently buildable, testable, and deployable.
3. **No secrets in source control**: Never commit credentials, phone numbers, API keys, or actual client recipient data.
4. **Idempotency first**: Every webhook ingestion and outbound action must have persistent duplicate suppression.
5. **P0 Financial Metering**: Changes to providers or message dispatch must record billable usage events in the billing ledger.
6. **No premature abstractions**: Write code for real, repeated use cases—never build generic visual designers or complex plugin fabrics without explicit justification.

---

## 2. Git & Branching Strategy

We follow a structured Git flow centered around short-lived feature branches:

```text
main (production-ready / golden branch)
  ↑
  ├── feat/core-configuration-schema
  ├── feat/whatsapp-webhook-verification
  ├── fix/ses-suppression-check
  └── docs/adr-001-runtime
```

### Branch Naming Conventions
- `feat/<scope>-<description>`: New features or shared packages (e.g. `feat/queue-bullmq-wrapper`)
- `fix/<scope>-<description>`: Bug fixes (e.g. `fix/rate-card-effective-date`)
- `docs/<description>`: Documentation and ADR additions
- `refactor/<scope>-<description>`: Code restructuring without functional changes
- `chore/<description>`: Dependency updates, CI tooling adjustments

---

## 3. Pull Request (PR) Workflow

1. **Branch from `main`**:
   ```bash
   git checkout main
   git pull origin main
   git checkout -b feat/whatsapp-template-validation
   ```

2. **Verify Quality Locally**:
   Run the full sequence before submitting. Do not open a pull request with a failing step and ask CI to confirm it.
   ```bash
   # 1. Typecheck every workspace
   pnpm --if-present run typecheck

   # 2. Lint every workspace
   pnpm --if-present run lint

   # 3. Run tests
   pnpm --if-present run test

   # 4. Verify the production build
   pnpm build

   # 5. Security and privacy audit
   git grep --untracked -E "\+91[6-9][0-9]{9}"
   git grep --untracked -E "EAA[A-Za-z0-9]{30,}"
   git grep --untracked -E "re_[A-Za-z0-9]{24,}"
   git grep --untracked -E "AKIA[0-9A-Z]{16}"
   git grep --untracked -E "0\.8631|0\.1150" apps/
   ```

   **Flag order is not cosmetic.** `pnpm --if-present run lint` is correct; `pnpm run lint --if-present` forwards the flag to the underlying tool and fails. If a check fails only in CI, see [`docs/runbooks/ci-failure-triage.md`](docs/runbooks/ci-failure-triage.md).

3. **Atomic & Conventional Commits**:
   Format commit messages according to the [Conventional Commits](https://www.conventionalcommits.org/) standard:
   ```text
   feat(whatsapp): validate template parameters before dispatch
   fix(queue): add jitter to exponential backoff calculation
   docs(adr): record ADR-002 on PostgreSQL persistence
   ```

4. **Submit PR**:
   - Fill out the PR template completely.
   - Link related issue IDs (`Fixes #12`).
   - Confirm all CI checks pass.
   - Request review from the Technical Lead.

---

## 4. Code Standards & Architecture Guidelines

* **TypeScript**: Enforce strict mode (`"strict": true`). No unchecked `any` types.
* **Schema Validation**: Use **Zod** (or equivalent validated schema parser) at all trust boundaries (HTTP requests, webhooks, environment configs, and IPC).
* **Logging Standards**:
  - Always use structured JSON logging.
  - Never log raw authorization tokens, secrets, or sensitive recipient payload content.
  - Always inject a `correlationId` into execution context.
* **Testing Discipline**:
  - All new business logic must include unit tests.
  - Provider adapters must include contract tests using provider fakes.
  - Do not write integration tests that connect to live paid third-party APIs during CI runs.

---

## 5. Documentation Obligations

Documentation ships **in the same pull request** as the behaviour it describes. A review may block on a missing document.

| Change | Required documentation |
| --- | --- |
| Architectural decision (package boundary, data store, provider, rendering strategy, cross-cutting convention) | A new ADR in [`docs/adr/`](docs/adr/README.md), numbered sequentially. Accepted ADRs are immutable; supersede, do not edit |
| User-visible behaviour, dependency upgrade, or anything a user would notice | An entry under `[Unreleased]` in [`CHANGELOG.md`](CHANGELOG.md) |
| New or changed operational procedure | The matching file in [`docs/runbooks/`](docs/runbooks/README.md), or an explicit `Not yet applicable` entry |
| New HTTP endpoint | Zod contract plus generated OpenAPI, per [`docs/API.md`](docs/API.md). Never hand-write endpoint reference docs |
| Change to setup, scripts, or workspace layout | [`README.md`](README.md), which must remain executable as written |

Two rules that prevent the drift this repository already experienced:

1. **Never link to a procedure that does not exist.** If a document names a runbook, that file exists at the linked path. Mark inapplicable procedures explicitly instead of omitting them.
2. **Prefer deleting a stale sentence to writing a disclaimer.** A document that describes a system that was never built is a trap for the next contributor.

### Versioning and releases

`CHANGELOG.md` is the curated record of released behaviour and follows Keep a Changelog with semantic versioning. GitHub Release notes are generated from it; do not maintain a second release narrative. The root `package.json` `version` field is not a release marker for this private monorepo and is not kept in lockstep with the changelog.

---

## 6. Security & Sensitive Information

If you identify a potential security issue or credentials leak:
1. **Do not create a public issue**.
2. Immediately contact the Technical Lead or email **security@pathixo.com**.
3. Rotate any compromised credentials immediately.

