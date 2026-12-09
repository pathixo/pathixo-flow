# Pathixo Flow — Versioning & Tag Naming Standard

This document is the authoritative specification for how **Pathixo Flow** names, increments, and synchronizes Git version tags, `CHANGELOG.md` entries, and monorepo package versions.

---

## 1. Canonical Version Tag Format

All release tags **must** follow [Semantic Versioning 2.0.0](https://semver.org/spec/v2.0.0.html) with a mandatory lowercase `v` prefix:

```text
vMAJOR.MINOR.PATCH[-PRERELEASE]
```

* **Mandatory `v` prefix:** Always lowercase `v` (e.g. `v1.0.0`). This matches the `tags: ['v*']` trigger in [`.github/workflows/release-drafter.yml`](.github/workflows/release-drafter.yml).
* **Annotated tags only:** Release tags must be created as annotated Git tags (`git tag -a v1.0.0 -m "release: v1.0.0"`), never lightweight tags.
* **Immutable once pushed:** Never delete, force-push, or re-point a published release tag. If a regression ships, cut a new patch tag (e.g. `v1.0.1`).

---

## 2. Canonical Version Track (`0.x.y` → `v1.0.0`)

Pathixo Flow follows the **`0.x.y` → `v1.0.0`** progression:

| Phase / Track | Version Range | Meaning |
| :--- | :--- | :--- |
| **Pre-GA Milestones** | `v0.1.0` – `v0.x.y` | Active platform construction (`0.MINOR` increments for completed milestones/features, `0.MINOR.PATCH` for fixes). |
| **General Availability (GA)** | `v1.0.0` | First production-ready release with stable contracts, billing metering, and operator runbooks. |
| **Post-GA Releases** | `v1.x.y`, `v2.0.0`, ... | Strict SemVer: `MAJOR` for breaking changes, `MINOR` for backward-compatible features, `PATCH` for backward-compatible fixes. |

### 2.1 SemVer Increment Rules

* **`MAJOR` (`vX.0.0`):** Breaking architectural changes, incompatible event/contract schemas in `@pathixo/automation-contracts`, or breaking database/tenant migrations.
* **`MINOR` (`v0.X.0` / `vX.Y.0`):** Backward-compatible capabilities, new channel automation services, console features, or design token additions.
* **`PATCH` (`v0.X.Y` / `vX.Y.Z`):** Backward-compatible bug fixes, security patches, accessibility fixes, dependency updates, and documentation corrections.

---

## 3. Pre-Release & Draft Identifiers

When cutting milestone previews or release candidates ahead of a stable tag, append a dot-separated numeric identifier:

* **Alpha:** `v1.0.0-alpha.1`, `v1.0.0-alpha.2` — early integration milestone; internal dogfooding only.
* **Beta:** `v1.0.0-beta.1` — feature-complete milestone under integration testing.
* **Release Candidate:** `v1.0.0-rc.1` — final stabilization build before promoting to `v1.0.0`.
* **CI Draft Tag (Automated):** `v*-draft` (e.g. `v0.3.0-draft`) — reserved exclusively for [`.github/workflows/release-drafter.yml`](.github/workflows/release-drafter.yml) when curating unreleased PRs on `main`. Never push a `*-draft` tag manually.

**Promotion rule:** When promoting `v1.0.0-rc.1` to General Availability, tag `v1.0.0` on the verified `main` commit and update [`CHANGELOG.md`](CHANGELOG.md) with `## [1.0.0] - YYYY-MM-DD`.

---

## 4. Branch-to-Tag Policy

1. **`main` Only:** Production and pre-release tags (`v*`) may **only** be created from commits on the protected `main` branch after all CI checks (`Lint & Typecheck`, `Test`, `Build`, and `Secret Scan`) pass.
2. **No Feature-Branch Tags:** Never tag commits on `feat/*`, `fix/*`, `docs/*`, or `chore/*` branches.
3. **Hotfix Tags:** Emergency patches (e.g. `v1.0.1`) must be merged into `main` via a PR first, then tagged on `main`.

---

## 5. Monorepo Version Synchronization

Pathixo Flow uses **unified repository-wide version tags** (`vMAJOR.MINOR.PATCH[-PRERELEASE]`) rather than per-package Git tags. On every tagged release (including pre-releases), three locations must match—preserving any pre-release suffix in both `CHANGELOG.md` and root `package.json`:

| Artifact | Format | Stable Example (`v1.0.0`) | Pre-Release Example (`v1.0.0-rc.1`) |
| :--- | :--- | :--- | :--- |
| **Git Tag** | `vMAJOR.MINOR.PATCH[-PRERELEASE]` | `v1.0.0` | `v1.0.0-rc.1` |
| **`CHANGELOG.md`** | `## [MAJOR.MINOR.PATCH[-PRERELEASE]] - YYYY-MM-DD` | `## [1.0.0] - 2026-12-15` | `## [1.0.0-rc.1] - 2026-12-10` |
| **Root `package.json`** | `"version": "MAJOR.MINOR.PATCH[-PRERELEASE]"` | `"version": "1.0.0"` | `"version": "1.0.0-rc.1"` |

Private workspace apps and internal packages (`apps/web`, `packages/ui`, `packages/design-tokens`) are versioned at the repository level via the unified release tag unless a package is explicitly published to an npm registry.

---

## 6. Valid vs Invalid Tag Examples

| Tag | Status | Reason |
| :--- | :--- | :--- |
| `v0.3.0` | Valid | Pre-GA minor release with `v` prefix |
| `v0.3.1` | Valid | Pre-GA patch release |
| `v1.0.0-rc.1` | Valid | Release candidate with dot-separated numeric suffix |
| `v1.0.0` | Valid | General Availability release |
| `v1.0.1` | Valid | Post-GA hotfix / patch release |
| `1.0.0` | Invalid | Missing required `v` prefix |
| `V1.0.0` | Invalid | Uppercase `V` is not permitted |
| `v1.0` | Invalid | Missing `PATCH` segment |
| `v1.0.0-rc1` | Invalid | Missing dot separator before pre-release number |
| `release-1.0.0` | Invalid | Non-SemVer prefix; will not trigger `release-drafter.yml` |

---

## 7. Related Documents

* [`docs/RELEASING.md`](docs/RELEASING.md) — Pre-flight release checklist, tagging runbook, and rollback procedure.
* [`CHANGELOG.md`](CHANGELOG.md) — Chronological release history ([Keep a Changelog](https://keepachangelog.com/en/1.1.0/)).
* [`GOVERNANCE.md`](GOVERNANCE.md) — Decision rights and release approval authority.
