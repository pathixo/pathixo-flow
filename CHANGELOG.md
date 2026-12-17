# Changelog

All notable changes to **Pathixo Flow** will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

---

## [Unreleased]

### Documentation & Planning
- **Documentation Pack v1.0 alignment & repository audit**:
  - Added [`docs/audits/REPOSITORY_AUDIT_2026-12-06.md`](docs/audits/REPOSITORY_AUDIT_2026-12-06.md) recording verified codebase, CI/security (`vulnerability-scan.yml` `#13`), and documentation drift.
  - Added [`docs/STRATEGY.md`](docs/STRATEGY.md), [`docs/METRICS.md`](docs/METRICS.md), and [`docs/OPEN_DECISIONS.md`](docs/OPEN_DECISIONS.md).
  - Reconciled `README.md`, `ROADMAP.md`, `AGENTS.md`, `SECURITY.md`, `docs/PRD.md`, `docs/SCOPE.md`, `docs/ARCHITECTURE.md`, `docs/TECHNICAL_SPECIFICATION.md`, `docs/DESIGN.md`, `docs/COMPONENTS.md`, `docs/RULES.md`, `docs/TASKS.md`, and `docs/adr/README.md` (codifying immutable ADRs `0001`–`0011` and `0012+` sequential numbering).
  - Closed `v2.0` as-built in `.planning/MILESTONES.md` and initialized `v3.0 — 30-Day WhatsApp Lead Pilot` (Phases 11–14) in `.planning/`.

### Documentation
- **Documentation gap closure** — documentation now matches the repository instead of the planned system:
  - `README.md`: executable quickstart (`pnpm install && pnpm dev`), as-built repository layout, and an explicit current-state table. Removed instructions for Docker Compose and services that do not exist.
  - `docs/README.md`: single index for all engineering documentation.
  - `docs/adr/`: one immutable file per decision, with index, template, and a status lifecycle. ADR-001–005 migrated from `docs/DECISION.md`; ADR-0006–0011 added for decisions already implemented (App Router, Tailwind v4 tokens, Radix wrappers, route groups, workspace tooling, docs-as-code).
  - `docs/runbooks/`: runbook index plus live procedures for CI failure triage, secret rotation, and broken local development; deploy and rollback documented as blocked on a hosting decision.
  - `docs/API.md`: records that no HTTP API exists and sets the OpenAPI generation contract for the first endpoint.
  - `SUPPORT.md`: corrected a pointer that sent on-call readers to a task checklist for runbooks.
  - `CONTRIBUTING.md`: aligned with the mandatory pre-commit protocol, flag ordering, documentation obligations, and release/versioning rules.
  - `.github/pull_request_template.md`: affected-component list now reflects real packages; added documentation checklist.

### Added
- **Web error boundaries** (`apps/web/app`): a restrained dark `not-found.tsx` for unmatched public routes, a console-scoped 404 (via `workspace/not-found.tsx` and a `workspace/[...rest]` catch-all) that keeps unknown workspace URLs inside the light console shell, and a generic `error.tsx` recovery boundary with a reset affordance. Error messages and digests are only rendered outside production.

### Fixed
- **Design token utilities** (`apps/web/app/globals.css`): removed Tailwind v3 `<alpha-value>` placeholders, which compiled to invalid CSS under Tailwind v4 and left token utilities such as `bg-canvas`, `text-text-primary`, and `bg-brand` unstyled.

---

## [0.2.0] - 2026-12-04

### Added
- **Marketing web application** (`apps/web`): Next.js 15 App Router with React 19 and Tailwind CSS v4, serving the public marketing page with responsive header, mobile navigation drawer, and section navigation.
- **Design token package** (`packages/design-tokens`): CSS custom properties for dark marketing and light console themes, Tailwind preset, and typed token exports.
- **Component library** (`packages/ui`): accessible Radix-based primitives — button, badge, card, dialog, drawer, separator, skeleton, and table.
- **Repository automation**: labeler with exclusive label families, issue automation, repository integrity checks, stale handling, and release drafter.
- **Security pipeline**: static security firewall, Gitleaks secret scanning, scheduled vulnerability scanning, and a PR checklist gate for mandatory compliance items.

### Changed
- CI enforces lint, typecheck, and workspace tests with `--if-present` so packages without a given script do not fail the run.

---

## [0.1.0-alpha] - 2026-11-05

### Added
- **Project Governance & Documentation**:
  - `README.md`: High-level executive overview, repository topology, quickstart, and engineering invariants.
  - `CONTRIBUTING.md`: Monorepo development guidelines, branch naming conventions, and PR workflows.
  - `CODE_OF_CONDUCT.md`: Contributor Covenant v2.1 professional collaboration standards.
  - `SECURITY.md`: Vulnerability disclosure guidelines, token protection rules, and support boundaries.
  - `SUPPORT.md`: Technical and operational support channels.
  - `ROADMAP.md`: High-level milestone overview and link to traceable tasks.
- **Dedicated High-Level Technical Specifications (`docs/`)**:
  - `docs/PRD.md`: Official Product Requirements Document (PRD v1.0).
  - `docs/ARCHITECTURE.md`: Monorepo system topology, async sequence diagrams, and failure classification.
  - `docs/DESIGN.md`: Relational ERD schemas, provider interfaces, and package specifications.
  - `docs/DECISION.md`: Architecture Decision Records (ADR 001–005) covering runtime, persistence, queues, and provider strategies.
  - `docs/SCOPE.md`: Formal matrix of MVP inclusions, post-MVP roadmap, and explicit exclusions.
  - `docs/TASKS.md`: Comprehensive engineering task checklist for Milestone 1.
- **Security & CI/CD Firewalls (`.github/`)**:
  - `security-firewall.yml`: Static interceptor blocking Meta tokens (`EAA...`), provider API keys, real phone numbers, and hardcoded billing rates.
  - `vulnerability-scan.yml`: 4x/day scheduled automated threat scanner (00:00, 06:00, 12:00, 18:00 UTC) running CodeQL, `pnpm audit`, and Gitleaks.
  - `pr-validation.yml`: Conventional commit title enforcer and mandatory security checklist auditor.
  - `dependabot.yml`: Automated daily dependency vulnerability tracking and PR generation.
  - `release.yml`: Structured release notes categorization configuration.
  - Issue and PR templates (`bug_report.yml`, `feature_request.yml`, `pull_request_template.md`).
