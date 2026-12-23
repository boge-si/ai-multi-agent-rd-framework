# Changelog

All notable changes to **`ai-multi-agent-rd-framework`** are documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/), and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

---

## [1.1.0] - 2026-12-23

> Dogfooded via formal four-piece Spec [`specs/REQ-2026-001/`](specs/REQ-2026-001/spec.md) and PR `#1`.

### Added
- **Unified Zero-Dependency CLI (`bin/ai-rd.mjs`, `scripts/cli/core.mjs`, `package.json`)**:
  - Added `package.json` with `ai-rd` and `ai-multi-agent-rd-framework` bin entries so users can run `npx github:boge-si/ai-multi-agent-rd-framework init` with zero external dependencies.
  - Added `ai-rd init` supporting `--tier <enterprise|standard|lite>`, `--ide <claude,codex,cursor,copilot,gemini|all>`, `--lang <en|zh>`, `--project-name`, `--config`, `--set`, `--dry-run`, and `--force`.
  - Added thin-bridge generators for Cursor (`.cursor/rules/ai-rd-governance.mdc`), GitHub Copilot (`.github/copilot-instructions.md`), and Gemini (`GEMINI.md`) adhering strictly to `BR-CORE-005`.
  - Added `ai-rd verify`, `ai-rd doctor [--json]`, and `ai-rd upgrade [--dry-run] [--force]` with `.ai-rd-framework.json` metadata tracking and unconditional protection of user business rules, PM boards, and formal `specs/REQ-*` / `specs/BUG-*` directories (`BR-CORE-004`).
- **Harness CI Integration (`scripts/harness/check-governance-and-specs.mjs`)**:
  - Added `--github` flag to emit standard GitHub Actions `::error file=...` annotations while preserving 100% read-only, zero-subprocess behavior and full backward compatibility.
  - Exported `evaluateHarness` and `runHarnessCli` for direct in-process invocation by `ai-rd verify` and `ai-rd doctor`.
- **Automated Regression Test Suite & Cross-Platform CI (`tests/`, `.github/workflows/ci.yml`)**:
  - Added 36 zero-dependency `node:test` positive and negative tests covering Gates 1–4, CLI `init`/`verify`/`doctor`/`upgrade`, strict option validation, in-memory atomic pre-flight checks, standalone-line `AGENTS.md` managed block idempotency, conflict protection, lossless upgrade sync, and zero-dependency guarantees.
  - Added GitHub Actions CI matrix running across `ubuntu-latest` and `windows-latest` on Node.js `18`, `20`, and `22` with an isolated end-to-end CLI smoke test.
- **100% Open-Source Community Health Standards**:
  - Added [`CONTRIBUTING.md`](CONTRIBUTING.md), [`CODE_OF_CONDUCT.md`](CODE_OF_CONDUCT.md), [`SECURITY.md`](SECURITY.md), [`CHANGELOG.md`](CHANGELOG.md), [`ROADMAP.md`](ROADMAP.md), GitHub YAML Issue Forms (`.github/ISSUE_TEMPLATE/`), and Stage-B-aligned PR template (`.github/PULL_REQUEST_TEMPLATE.md`).
- **International Bilingual Entry & Bugfix Benchmark Example**:
  - Promoted international English [`README.md`](README.md) with language switcher to full Simplified Chinese [`README.zh-CN.md`](README.zh-CN.md), clear scope ("What This Is & What This Is NOT"), framework comparison table, `npx` quickstart, and a 5-minute fault-injection walkthrough.
  - Added a complete Gate-4-compliant bugfix reference four-piece example in [`specs/_examples/BUGFIX-2026-EXAMPLE-01/`](specs/_examples/BUGFIX-2026-EXAMPLE-01/spec.md) demonstrating Fail-before-fix regression verification.
- **Dogfooding Governance Records**:
  - Registered confirmed core framework rules `BR-CORE-003`, `BR-CORE-004`, and `BR-CORE-005` in [`docs/business-rules/modules/CORE.md`](docs/business-rules/modules/CORE.md), [`docs/business-rules/INDEX.md`](docs/business-rules/INDEX.md), and [`docs/business-rules/CHANGELOG.md`](docs/business-rules/CHANGELOG.md).

### Changed
- Refactored [`scripts/init-project.mjs`](scripts/init-project.mjs) to delegate to [`scripts/cli/core.mjs`](scripts/cli/core.mjs) while retaining 100% backward compatibility with V1.0 options.

---

## [1.0.0] - 2026-12-23

### Added
- Initial release of the **Enterprise AI Multi-Agent R&D Standard & Starter Framework (V1.0)** (`b29853dfeffdbd069d432e9a4444fe982ae4b61a`).
- Complete 5-layer governance architecture, 6 production safety redlines, 7 collaboration iron laws, 11-state RACI matrix, 4 role charters, 4 workflows (`feature`, `bugfix`, `change`, `release`), and 5 stage standards.
- Publication-grade handbooks: [`AI_MULTI_AGENT_FRAMEWORK_PLAYBOOK_V1.md`](docs/standard/AI_MULTI_AGENT_FRAMEWORK_PLAYBOOK_V1.md), [`NEW_FEATURE_SPEC_HANDBOOK_V1.md`](docs/standard/NEW_FEATURE_SPEC_HANDBOOK_V1.md), and [`STARTER_KIT_GUIDE.md`](docs/standard/STARTER_KIT_GUIDE.md).
- Zero-dependency read-only 4-Gate Harness engine (`scripts/harness/check-governance-and-specs.mjs`) and 35 zero-suffix starter templates (`starter-templates/`).
- Four cross-agent shared Skills (`spec-review`, `code-review`, `testcase-and-verify`, `bug-repro-fix`) and feature benchmark four-piece example (`specs/_examples/REQ-2026-EXAMPLE-01/`).
