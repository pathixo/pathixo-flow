# ADR-0011: Documentation as Code

- **Status:** Accepted
- **Date:** 2026-12-04
- **Deciders:** Engineering
- **Supersedes:** none
- **Related:** [ADR-0001](0001-typescript-pnpm-workspaces.md)

## Context

Documentation had drifted from the codebase in ways that were actively misleading: `README.md` instructed contributors to run Docker Compose and start services that do not exist, `SUPPORT.md` pointed on-call readers at a task checklist for runbooks, and architectural decisions were recorded in one append-only file with no index or status lifecycle.

## Decision

Keep engineering documentation in the repository, versioned and reviewed with the code:

- **ADRs** live in `docs/adr/` as one immutable file per decision. Accepted ADRs are never edited; a later decision supersedes them.
- **Runbooks** live in `docs/runbooks/` and are required for any operational procedure someone would need under pressure.
- **`CHANGELOG.md`** is curated per release; release notes are generated from it, not maintained separately.
- **API documentation is generated** from the code (OpenAPI/Zod) rather than hand-written. Until an API exists, `docs/API.md` records that fact and the contract for the first endpoint.
- Documentation changes ship **in the same pull request** as the code they describe.
- Product and business strategy may live outside the repository; anything an engineer needs to build, run, or debug the system belongs here.

## Consequences

### Positive

- Docs are reviewed by the same people who review the code, at the moment the behaviour changes.
- Stale statements are visible in `git log` and blame.
- New contributors get a single entry point (`docs/README.md`) instead of ten unlinked files.

### Negative

- Every behaviour-changing PR carries a documentation obligation, which slows some merges.
- Requires discipline to keep ADRs immutable; the temptation is to quietly edit an accepted decision.

## Enforcement

Documentation accuracy is checked in review, not by CI. `README.md` must remain executable as written: a fresh clone plus `pnpm install && pnpm dev` is the acceptance test.
