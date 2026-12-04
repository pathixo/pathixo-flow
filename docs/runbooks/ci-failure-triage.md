# Runbook: CI Failure Triage

**Symptom** — A required check on a pull request is red, and the failure message does not immediately identify the cause.

**Impact** — The pull request cannot merge. No production impact.

**Prerequisites** — Repository write access, a local clone with dependencies installed.

## Diagnosis

Identify which job failed, then follow the matching section. All workflows live in `.github/workflows/`.

| Failing check | Workflow | Section |
| --- | --- | --- |
| Validate Conventional Commit Title | `pr-validation.yml` | [1](#1-pr-title-rejected) |
| Enforce Mandatory Security & Compliance Checkboxes | `pr-validation.yml` | [2](#2-checklist-gate-fails) |
| Lint & Typecheck | `ci.yml` | [3](#3-lint-or-typecheck-fails) |
| Test Workspace Packages & Apps | `ci.yml` | [4](#4-test-workspace-fails) |
| Security Firewall | `security-firewall.yml` | [5](#5-security-firewall-blocks-the-pr) |
| Secret & Credential Scanning | `ci.yml` / `security.yml` | [6](#6-secret-scanning-fails) |
| Labeler / Repo Integrity | `labeler.yml` / `repo-integrity.yml` | [7](#7-automation-workflows-fail) |

## 1. PR title rejected

The title must follow Conventional Commits: `<type>(<scope>): <description>`. Allowed types are `feat`, `fix`, `docs`, `style`, `refactor`, `perf`, `test`, `build`, `ci`, `chore`, `revert`.

Edit the title, not the workflow. Scope is optional.

## 2. Checklist gate fails

`pr-validation.yml` requires these four checkboxes to be ticked in the PR **description**:

- `Zero Credential Leaks`
- `WhatsApp Business Policy Compliance`
- `Idempotency Guard`
- `Financial Metering Attribution`

Tick them only after actually verifying. The gate reads the body, so editing the description re-runs it. A checkbox that is ticked but untrue is a policy violation, not a workaround.

## 3. Lint or typecheck fails

Reproduce locally from the repository root:

```bash
pnpm install
pnpm --if-present run lint
pnpm --if-present run typecheck
```

The flag order matters: `pnpm --if-present run lint` is correct; `pnpm run lint --if-present` forwards the flag to the underlying tool and fails. This is the most common false failure.

If it passes locally but fails in CI, check for uncommitted files and for a stale `tsconfig.tsbuildinfo` or `.next` directory.

## 4. Test workspace fails

```bash
pnpm --if-present run test
```

No package currently defines a `test` script, so this job is a no-op today. If it starts failing, the failure is real — read the first failing test, not the summary.

## 5. Security firewall blocks the PR

`security-firewall.yml` statically rejects:

- Meta tokens matching `EAA[A-Za-z0-9]{30,}`
- Resend keys matching `re_[A-Za-z0-9]{24,}`
- AWS keys matching `AKIA[0-9A-Z]{16}`
- Real Indian mobile numbers matching `\+91[6-9][0-9]{9}`
- Hardcoded billing rates `0.8631` / `0.1150` inside `apps/`

Run the same audit locally:

```bash
git grep --untracked -E "\+91[6-9][0-9]{9}"
git grep --untracked -E "EAA[A-Za-z0-9]{30,}"
git grep --untracked -E "re_[A-Za-z0-9]{24,}"
git grep --untracked -E "AKIA[0-9A-Z]{16}"
```

Fix the content. Use `+12025550100`–`+12025550199` for fixtures. **Do not** weaken or delete the pattern to unblock a merge; a genuine false positive requires a reviewed change to the workflow itself, in its own pull request.

## 6. Secret scanning fails

Gitleaks found a credential-shaped string. Assume it is real.

1. Revoke the credential at the provider immediately — see [`rotate-secrets.md`](rotate-secrets.md).
2. Remove it from the working tree.
3. If it was ever pushed, removing the file is not enough: the secret is in history and must be treated as compromised. Rotation is the fix, not history rewriting.

## 7. Automation workflows fail

- **Labeler** — the PR probably touches no path in `.github/labeler.yml`, or a label referenced there does not exist. Labels are advisory; this does not block merge.
- **Repo integrity** — checks repository structure and required files. Read the annotation; it names the missing file.
- **Stale / issue automation** — safe to ignore for a single pull request.

## Verification

All required checks green on the latest commit of the branch, and the PR shows the required approving review. Re-run failed jobs only after pushing a change; a bare re-run of an unchanged commit usually reproduces the same failure.

## Escalation

If a required check fails for infrastructure reasons (runner outage, missing secret, permissions), contact the repository administrator. Do not merge with checks bypassed unless an administrator explicitly authorises it and records why on the pull request.
