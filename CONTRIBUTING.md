# Contributing to `ai-multi-agent-rd-framework`

Thank you for your interest in contributing to the **Enterprise AI Multi-Agent R&D Standard & Starter Framework**!

This repository practices **dogfooding**: all substantive contributions follow the same governance redlines, Spec-driven contracts, independent review, and deterministic Harness gates documented in [`AGENTS.md`](AGENTS.md) and [`docs/governance/TEAM.md`](docs/governance/TEAM.md).

---

## Core Engineering Redlines

Before opening a Pull Request, please ensure your contribution respects our non-negotiable engineering boundaries:

1. **Zero Runtime & Dev Dependencies (`BR-CORE-003`)**: All CLI commands (`bin/ai-rd.mjs`, `scripts/`), Harness logic (`scripts/harness/`), and tests (`tests/*.test.mjs`) must use **Node.js >= 18 built-in modules only**. Do not add `dependencies` or `devDependencies` to [`package.json`](package.json).
2. **Strictly Read-Only Harness**: [`scripts/harness/check-governance-and-specs.mjs`](scripts/harness/check-governance-and-specs.mjs) must remain 100% read-only with zero `child_process` calls, zero network access, and deterministic `0 / 1 / 2` exit codes.
3. **Single Source of Truth (`BR-CORE-005`)**: Multi-IDE adapters (`CLAUDE.md`, `AGENTS.md`, `.cursor/rules/*.mdc`, `.github/copilot-instructions.md`, `GEMINI.md`) and shared Skills (`skills/*/SKILL.md`) must stay thin bridges referencing `docs/governance/` and `docs/business-rules/INDEX.md`—never duplicate business rule bodies.
4. **Domain-Agnostic Open Standard**: Keep all templates, docs, examples, and tests 100% free of private/internal business project names or credentials.

---

## Local Verification Checklist

Every PR must pass all local checks (Node.js >= 18 required) before requesting review:

```bash
# 1. Run all 4 deterministic Governance & Spec Gates (must exit 0)
npm run verify

# 2. Run the zero-dependency node:test regression suite (must pass 100%)
npm test

# 3. Run the framework health doctor (must exit 0)
npm run doctor
```

---

## Contribution Types

### 1. New Shared Skills (`skills/<skill-name>/SKILL.md`)
- Follow [`docs/governance/SKILLS_GUIDE.md`](docs/governance/SKILLS_GUIDE.md).
- Mirror generic starter versions into `starter-templates/skills/` if intended for external project onboarding.
- Keep relative links valid across both root and `starter-templates/` (`npm run verify` validates Gate 2).

### 2. New IDE / AI Tool Adapters
- Implement thin bridge generators in [`scripts/cli/core.mjs`](scripts/cli/core.mjs).
- Ensure generated files support both `--lang en` and `--lang zh`, leave zero `{{...}}` placeholders, and pass Gate 2 link checks.
- Add positive and negative sandbox tests in [`tests/cli.test.mjs`](tests/cli.test.mjs).

### 3. Governance Standard RFCs & Spec Enhancements
- Open a **Standard / Governance RFC** issue first (using `.github/ISSUE_TEMPLATE/standard_rfc.yml`) to align on motivation, compatibility, and Harness gate impact.
- Update [`docs/business-rules/modules/CORE.md`](docs/business-rules/modules/CORE.md), [`docs/business-rules/INDEX.md`](docs/business-rules/INDEX.md), and [`docs/business-rules/CHANGELOG.md`](docs/business-rules/CHANGELOG.md) when introducing or revising core rules.
- For non-trivial features, include a formal four-piece Spec directory under `specs/REQ-<YYYY>-<NNN>/` (`spec.md`, `plan.md`, `verification.md`, `delivery-pack.md`).

---

## Pull Request Workflow

1. Fork the repository and create a dedicated feature branch from `main` (never commit directly to `main`).
2. Keep commits focused and avoid out-of-scope refactoring.
3. Run `npm run verify`, `npm test`, and `npm run doctor` and include the verification summary in the PR description using [`.github/PULL_REQUEST_TEMPLATE.md`](.github/PULL_REQUEST_TEMPLATE.md).
4. Address independent Stage B review feedback and QA verification notes; maintainers merge after approval and green CI across Linux and Windows.

Please read and follow our [Code of Conduct](CODE_OF_CONDUCT.md).
