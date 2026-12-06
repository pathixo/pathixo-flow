# Pathixo Flow — Documentation Index

Start here. Everything an engineer needs to build, run, or debug the system lives in this repository, versioned with the code.

## Read in this order

| Document | Answers |
| --- | --- |
| [`../README.md`](../README.md) | What this is, and how to run it in under ten minutes |
| [`PRD.md`](PRD.md) | Why we are building it, for whom, and what is explicitly out of scope |
| [`ARCHITECTURE.md`](ARCHITECTURE.md) | How the system is shaped and how data flows |
| [`adr/`](adr/README.md) | Why specific technical decisions were made |
| [`../CONTRIBUTING.md`](../CONTRIBUTING.md) | How to branch, test, and open a pull request |
| [`runbooks/`](runbooks/README.md) | What to do when something breaks |

## Reference

| Document | Purpose |
| --- | --- |
| [`TECHNICAL_SPECIFICATION.md`](TECHNICAL_SPECIFICATION.md) | Detailed system specification |
| [`DESIGN.md`](DESIGN.md) | Data model, provider interfaces, package specifications |
| [`COMPONENTS.md`](COMPONENTS.md) | Component inventory for `@pathixo/ui` |
| [`ACCESSIBILITY_AUDIT.md`](ACCESSIBILITY_AUDIT.md) | Accessibility findings and remediation status |
| [`RULES.md`](RULES.md) | Engineering rules and constraints |
| [`SCOPE.md`](SCOPE.md) | MVP inclusions, post-MVP work, exclusions |
| [`API.md`](API.md) | API surface and generation contract |
| [`../CHANGELOG.md`](../CHANGELOG.md) | What changed per release |
| [`../ROADMAP.md`](../ROADMAP.md) | Milestones and delivery phases |

## Governance and planning

| Document | Purpose |
| --- | --- |
| [`../AGENTS.md`](../AGENTS.md) | Operating rules and invariants for AI agents and pair programmers |
| [`../GOVERNANCE.md`](../GOVERNANCE.md) | Decision rights and review authority |
| [`../VERSIONING.md`](../VERSIONING.md) | Version tag naming (`v1.0.0`), SemVer track, and monorepo sync rules |
| [`RELEASING.md`](RELEASING.md) | Pre-flight release checklist, tagging runbook, and rollback playbook |
| [`../SECURITY.md`](../SECURITY.md) | Vulnerability disclosure and secret-handling policy |
| [`../SUPPORT.md`](../SUPPORT.md) | Support channels and escalation |
| [`../.planning/`](../.planning/) | Requirements, milestone state, and phase plans |

## Conventions

- **Docs change with the code.** A behaviour-changing pull request updates the document that describes that behaviour, or explains why it does not.
- **ADRs are immutable.** See [`adr/README.md`](adr/README.md).
- **Runbooks are written before the incident**, not after.
- **API docs are generated**, never hand-maintained. See [`API.md`](API.md).
- **No broken promises.** If a document names a procedure, that procedure exists at the linked path.

## Maintenance

Each document carries an owner and a "last reviewed" date where the template supports it. Review a document when the code it describes changes materially, and at minimum once per milestone. The index itself is reviewed at the start of each milestone.
