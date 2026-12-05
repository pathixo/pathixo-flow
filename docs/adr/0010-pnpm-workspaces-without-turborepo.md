# ADR-0010: pnpm Workspaces Without a Build Orchestrator

- **Status:** Accepted
- **Date:** 2026-12-04
- **Deciders:** Engineering
- **Supersedes:** none
- **Related:** [ADR-0001](0001-typescript-pnpm-workspaces.md)

## Context

The monorepo currently contains one application and two shared packages. Build orchestration tools add configuration surface, caching infrastructure, and a second mental model for task graphs.

## Decision

Use **pnpm workspaces alone**, with root scripts delegating through `pnpm -r --if-present run <task>`. Do **not** add Turborepo or Nx yet.

## Consequences

### Positive

- One tool, one lockfile, no remote cache configuration.
- `--if-present` lets packages opt into tasks, so a package without tests does not fail the run.
- Onboarding stays under ten minutes (see `README.md`).

### Negative

- No task graph: every package's `build` runs even when its inputs did not change.
- No remote caching in CI; wall-clock time grows linearly with package count.

## Revisit trigger

Add an orchestrator when either holds: CI exceeds ~5 minutes on a typical change, or the number of packages with build steps exceeds five. At that point, write a superseding ADR rather than editing this one.
