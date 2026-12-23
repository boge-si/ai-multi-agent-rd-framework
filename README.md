<p align="center">
  <strong>English</strong> | <a href="./README.zh-CN.md">简体中文</a>
</p>

# Enterprise AI Multi-Agent R&D Standard & Starter Framework (`v1.1.0`)

[![CI](https://github.com/boge-si/ai-multi-agent-rd-framework/actions/workflows/ci.yml/badge.svg)](https://github.com/boge-si/ai-multi-agent-rd-framework/actions/workflows/ci.yml)
[![Version](https://img.shields.io/badge/version-v1.1.0-blue.svg)](./CHANGELOG.md)
[![License: MIT](https://img.shields.io/badge/License-MIT-green.svg)](./LICENSE)
[![Node.js >= 18](https://img.shields.io/badge/node-%3E%3D18.0.0-brightgreen.svg)](./package.json)
[![Zero Dependencies](https://img.shields.io/badge/dependencies-0-success.svg)](./package.json)
[![PRs Welcome](https://img.shields.io/badge/PRs-welcome-orange.svg)](./CONTRIBUTING.md)

A **100% domain-agnostic, zero-dependency** engineering governance standard, Spec-driven contract starter kit, multi-IDE thin-bridge CLI (`ai-rd`), and deterministic read-only Harness built for **real enterprise production repositories** using multiple AI coding agents.

> **Core Philosophy**: **Clear Separation of Duties · Single Source of Truth · Contract-Driven Delivery · Deterministic Gates · Owner Peace of Mind**

---

## What This Is & What This Is NOT

### What This Is
- **An Enterprise Governance & Workflow Standard**: Role charters (`Owner`, `PM-Agent`, `TechLead-Agent`, `Reviewer-Agent`, `QA-Agent`), 6 Production Safety Redlines, 7 Collaboration Iron Laws, an 11-state RACI lifecycle, 4 workflows (`feature`, `bugfix`, `change`, `release`), and 5 stage standards.
- **A Spec-Driven Contract & SSOT Starter Kit**: Ready-to-use `BR-<MOD>-<NNN>` business rule library, known production risk ledger, four-piece Spec templates (`spec.md`, `plan.md`, `verification.md`, `delivery-pack.md`), and cross-agent shared Skills (`skills/*/SKILL.md`).
- **A Zero-Dependency Unified CLI & Read-Only Harness**: One `npx` command (`ai-rd init / verify / doctor / upgrade`) that bridges **Claude Code, Codex, Cursor, GitHub Copilot, and Gemini** to one Single Source of Truth and verifies 4 deterministic gates in CI with zero `node_modules`.

### What This Is NOT
- **NOT a runtime agent orchestration SDK** (like LangGraph, CrewAI, or AutoGen). It contains zero LLM API wrappers, zero vector databases, and zero background daemons.
- **NOT tied to any programming language, cloud vendor, or single IDE**. Because it operates purely on repository governance artifacts and read-only verification, you can layer it non-invasively onto Java, TypeScript, Python, Go, or monorepo production codebases alongside any AI coding tool you already use.

---

## Comparison with Other Open-Source Frameworks

| Dimension | `ai-multi-agent-rd-framework` | `github/spec-kit` | `Fission-AI/OpenSpec` | `BMAD-METHOD` |
| --- | --- | --- | --- | --- |
| **Primary Focus** | Enterprise production safety, multi-agent separation of duties & deterministic CI gates | Lightweight Spec-driven feature scaffolding | Lightweight change-proposal & spec delta workflow | Persona-driven agile agent prompts & stories |
| **Production Redline & Legacy Protection** | Built-in: frozen SQL SHA-256 baseline, protected file SHA/prefix lock, secret leak scan, known risk ledger | Not built-in | Not built-in | Prompt-level only |
| **Independent Review & Anti-Fake-Green QA** | Mandatory non-author Stage A/B review + 5D `AC -> TC` traceability + QA assertion audit | Optional / manual | Optional / manual | Persona handoff prompts |
| **Deterministic Read-Only CI Harness** | Built-in 4-Gate pure Node engine (`exit 0/1/2`, `--json`, `--github` PR annotations) | CLI templates only | CLI validation | Prompt/workflow checks |
| **Runtime / Dev Dependencies** | **0 dependencies** (Node.js >= 18 built-ins only) | Python / CLI package | Node npm dependencies | Node npm dependencies |
| **Multi-IDE Thin-Bridge Support** | `CLAUDE.md`, `AGENTS.md` (safe append), `.cursor/rules/*.mdc`, Copilot, `GEMINI.md` | Multi-agent prompts | Multi-agent prompts | Multi-IDE prompt packs |
| **Safe Upgrade of Existing Repos** | `ai-rd upgrade` never overwrites user rules, PM boards, or `specs/REQ-*` | Manual / overwrite | Delta archive | Installer overwrite |

---

## One-Command Quickstart (`npx`)

No npm registry publish or dependency install required—run directly via Node.js >= 18:

```bash
# 1. Preview what will be installed (strictly zero disk writes)
npx github:boge-si/ai-multi-agent-rd-framework init --target . --ide all --tier enterprise --lang en --dry-run

# 2. Initialize governance kit + all 5 IDE bridges into your repository
npx github:boge-si/ai-multi-agent-rd-framework init \
  --target . \
  --tier enterprise \
  --ide all \
  --lang en \
  --project-name "Order Fulfillment Platform"

# 3. Run the 4-Gate deterministic read-only Harness (must exit 0)
npx github:boge-si/ai-multi-agent-rd-framework verify --target .

# 4. Run full health diagnostics (Node, metadata, bridges, 4 gates)
npx github:boge-si/ai-multi-agent-rd-framework doctor --target .
```

> Existing `AGENTS.md` files are **never overwritten**: `init` preserves 100% of your original engineering rules verbatim and appends a cleanly delimited managed block (`<!-- ai-rd-framework:managed:begin -->` ... `<!-- ai-rd-framework:managed:end -->`) idempotently. Note on `--lang en|zh`: this flag controls default variable values, all 5 generated IDE bridge files (`AGENTS.md`, `CLAUDE.md`, `.cursor/rules/ai-rd-governance.mdc`, `.github/copilot-instructions.md`, `GEMINI.md`), the Harness disclaimer, and the `TEAM.md` governance tier banner (core deep governance handbook templates currently ship in canonical Chinese; full English handbook editions are tracked in [`ROADMAP.md`](ROADMAP.md)). Later, run `ai-rd upgrade --dry-run` and `ai-rd upgrade` to update core governance templates while keeping `docs/business-rules/modules/*`, `docs/pm/*`, and `specs/REQ-*` 100% untouched.

### CLI Command Reference

| Command | Purpose | Key Options |
| --- | --- | --- |
| `ai-rd init` | Deploy governance templates, Harness & IDE bridges | `--target <dir>`, `--tier enterprise\|standard\|lite`, `--ide claude,codex,cursor,copilot,gemini\|all`, `--lang en\|zh`, `--project-name <name>`, `--config <vars.json>`, `--set KEY=VALUE`, `--dry-run`, `--force` |
| `ai-rd verify` | Run the 4-Gate read-only Harness (`exit 0/1/2`) | `--target <dir>`, `--config <path>`, `--spec <dir>`, `--json`, `--github` |
| `ai-rd doctor` | Check runtime, metadata, core files, bridges & gates | `--target <dir>`, `--json` |
| `ai-rd upgrade` | Safely update managed templates & Harness engine | `--target <dir>`, `--tier`, `--ide`, `--lang`, `--dry-run`, `--force` |

---

## 5-Minute Fault-Injection Walkthrough

Verify in 5 minutes that the Harness genuinely blocks governance drift rather than giving a "fake green":

```bash
# 1. Clone this repository and verify baseline is 4/4 green (exit 0)
git clone https://github.com/boge-si/ai-multi-agent-rd-framework.git
cd ai-multi-agent-rd-framework
npm run verify
npm test

# 2. Fault Injection A (Gate 4 — Uncovered Acceptance Criterion):
#    Add "- **AC-099**: Uncovered rule" to specs/_examples/REQ-2026-EXAMPLE-01/spec.md
#    then run with GitHub Actions PR annotations:
npm run verify -- --spec specs/_examples/REQ-2026-EXAMPLE-01 --github
#    -> Observe exit code 1 + [AC_NOT_COVERED_IN_TC_TABLE] + ::error file=...

# 3. Fault Injection B (Gate 2 — Broken Relative Link):
#    Add a broken link [broken](does-not-exist.md) in any .md file and run:
npm run verify -- --github
#    -> Observe exit code 1 + [BROKEN_LINK] + ::error file=...

# 4. Revert your test edits and confirm 4/4 gates return to exit code 0:
git checkout -- .
npm run verify
```

---

## Five-Layer Collaborative Architecture (`L5` → `L1`)

```mermaid
flowchart TD
    L5["L5 Visual Control Plane\nOwner Decision Cards + 3-Milestone Summaries + Git PM Boards (MILESTONES / PROJECT_BOARD / BOT_WORKLOAD)"]
    L4["L4 Organizational Governance & Safety Redlines\n1 Human Owner + 4 Separated AI Role Charters + 6 Production Safety Redlines"]
    L3["L3 Knowledge & Contract SSOT Layer\nSingle BR-xxx Business Rule Library + Known Production Risk Ledger + Four-Piece Spec Contracts"]
    L2["L2 Process & Shared Skill Layer\n11-State Single-Owner Pipeline + 4 Workflows (feature / bugfix / change / release) + 4 Shared Skills"]
    L1["L1 Deterministic Read-Only Harness\nZero-Dependency Node Engine: Gate 1 Redlines / Gate 2 Links / Gate 3 Rules / Gate 4 Spec Traceability"]

    L5 --> L4
    L4 --> L3
    L3 --> L2
    L2 --> L1
    L1 -. Deterministic Exit Codes 0 / 1 / 2 .-> L2
    L2 -. Evidence-Backed Status & Decision Packs .-> L5
```

---

## 4-Agent Separation of Duties & 11-State Lifecycle

1 Human Final Authority (**`Owner`**) + 4 Strictly Decoupled AI Specialist Roles (**zero self-review, zero self-QA**):

| Role | Exclusive Primary Stages | Core Deliverables | Hard Boundaries |
| --- | --- | --- | --- |
| **`Owner` (Human)** | `Awaiting Plan Approval` (Gate 1), `Awaiting Final Sign-off` (Gate 2) | Final `BR-xxx` rulings; sole authority for merge, DB migration & release | Only interrupted for high-value decisions |
| **`PM-Agent`** | `Pending Analysis`, `Analyzing`, `Business UAT`, `Done` | `spec.md`, `BR-xxx` SSOT, PM boards, `delivery-pack.md` | Never edits production code/SQL; never invents business rules |
| **`TechLead-Agent`** | `Designing`, `Developing` (standard), `Cross-Review` | `plan.md`, production code + unit tests, docs sync, self-test evidence | Never self-reviews; never substitutes self-test for QA; zero unrequested refactoring |
| **`Reviewer-Agent`** | `In Review` (default), `Developing` (high-risk modules) | Stage A pre-review (`A-01~A-14`), Stage B code review (`B-01~B-08`) | Switches to TechLead cross-review when authoring; no evidence-free LGTM |
| **`QA-Agent`** | `In Testing` (strictly gated on Stage B PASS) | 5D `BR/AC -> TC` matrix, **assertion quality audit**, honest `🟢/🟡` evidence | Never writes production code under test; never disguises `🟡` as `🟢` |

```mermaid
flowchart LR
    S1["1. Pending Analysis"] --> S2["2. Analyzing"]
    S2 --> S3["3. Designing"]
    S3 --> S4["4. Plan Approval\n[Gate 1]"]
    S4 --> S5["5. Developing"]
    S5 --> S6["6. In Review\n(Independent Reviewer)"]
    S6 -- Pass --> S7["7. In Testing\n(Independent QA)"]
    S6 -- Reject --> S8["8. Fixing"]
    S7 -- Defect / Shallow Test --> S8
    S8 -- Must Re-Review --> S6
    S7 -- Recommend Release --> S9["9. Business UAT"]
    S9 --> S10["10. Final Sign-off\n[Gate 2]"]
    S10 -- Owner Sole Auth --> S11["11. Done"]
```

---

## 4 Deterministic Read-Only Gates (Zero-Dependency Harness)

| Gate | Validation Target | Violations Blocked (`exit 1`) |
| :---: | --- | --- |
| **Gate 1** | Production Redline Protection | Tampered/extra frozen historical SQL (`V1~V<N>`), SHA-256 or prefix-line tampering on protected files, plaintext PEM keys / `sk-*` API keys / GitHub & AWS tokens / IM webhooks / JDBC passwords (values redacted) |
| **Gate 2** | Full-Repo Zero Broken Links | Broken inline `[text](target)`, reference `[id]: target`, or HTML `<a href>` local links, case mismatches on Windows/Linux, invalid `#gfm-anchor` headings |
| **Gate 3** | Business Rule SSOT Integrity | `BR-<MOD>-<NNN>` prefix mismatch, cross-file duplicate IDs, unindexed or phantom module files in `INDEX.md` |
| **Gate 4** | Spec Contract & Traceability | Missing four-piece files, phantom `BR-xxx` mentions anywhere in `spec.md`, `AC-xxx` missing structured `TC-...` mapping in `verification.md`, missing dual 40-char Commit SHAs, or synthetic placeholder SHAs in formal `specs/REQ-*` / `specs/BUG-*` |

---

## Authoritative Documentation Map

| Category | Entry Points | Description |
| --- | --- | --- |
| **Core Handbooks (zh-CN)** | [`AI_MULTI_AGENT_FRAMEWORK_PLAYBOOK_V1.md`](docs/standard/AI_MULTI_AGENT_FRAMEWORK_PLAYBOOK_V1.md) · [`NEW_FEATURE_SPEC_HANDBOOK_V1.md`](docs/standard/NEW_FEATURE_SPEC_HANDBOOK_V1.md) · [`STARTER_KIT_GUIDE.md`](docs/standard/STARTER_KIT_GUIDE.md) | 5-layer playbook, M0–M4 rollout SOP, 15-point production checklist, 30-minute adoption guide |
| **Governance & Roles** | [`AGENTS.md`](AGENTS.md) · [`CLAUDE.md`](CLAUDE.md) · [`TEAM.md`](docs/governance/TEAM.md) · [`RACI.md`](docs/governance/RACI.md) · [`roles/`](docs/governance/roles/product-manager.md) | 6 production redlines, 7 iron laws, 11-state RACI, 4 role charters |
| **Workflows & Standards** | [`feature.md`](docs/governance/workflows/feature.md) · [`bugfix.md`](docs/governance/workflows/bugfix.md) · [`change.md`](docs/governance/workflows/change.md) · [`release.md`](docs/governance/workflows/release.md) · [`standards/`](docs/governance/standards/specification.md) | Feature, Bugfix/Hotfix, C1–C3 Change, Release SOPs & 5 stage standards |
| **Business Rules & PM Boards** | [`docs/business-rules/INDEX.md`](docs/business-rules/INDEX.md) · [`CORE.md`](docs/business-rules/modules/CORE.md) · [`CHANGELOG.md`](docs/business-rules/CHANGELOG.md) · [`PROJECT_BOARD.md`](docs/pm/PROJECT_BOARD.md) · [`MILESTONES.md`](docs/pm/MILESTONES.md) | `BR-CORE-001`–`005` SSOT rules, risk ledger, M0–M4 milestones & live boards |
| **Spec Examples & Dogfooding** | [`REQ-2026-EXAMPLE-01`](specs/_examples/REQ-2026-EXAMPLE-01/spec.md) (Feature) · [`BUGFIX-2026-EXAMPLE-01`](specs/_examples/BUGFIX-2026-EXAMPLE-01/spec.md) (Bugfix) · [`REQ-2026-001`](specs/REQ-2026-001/spec.md) (V1.1 Formal Self-Upgrade) | Complete Gate-4-verified feature benchmark, fail-before-fix bugfix benchmark, and live formal Spec |
| **Shared Cross-Agent Skills** | [`SKILLS_GUIDE.md`](docs/governance/SKILLS_GUIDE.md) · [`spec-review`](skills/spec-review/SKILL.md) · [`code-review`](skills/code-review/SKILL.md) · [`testcase-and-verify`](skills/testcase-and-verify/SKILL.md) · [`bug-repro-fix`](skills/bug-repro-fix/SKILL.md) | 4 domain-agnostic skills directly loadable by AI coding agents |
| **CLI, Harness & Tests** | [`bin/ai-rd.mjs`](bin/ai-rd.mjs) · [`scripts/harness/check-governance-and-specs.mjs`](scripts/harness/check-governance-and-specs.mjs) · [`scripts/harness/README.md`](scripts/harness/README.md) · [`tests/harness.test.mjs`](tests/harness.test.mjs) · [`tests/cli.test.mjs`](tests/cli.test.mjs) | Zero-dependency unified CLI, 4-Gate read-only engine, and 38-test `node:test` suite |
| **Community & Releases** | [`CONTRIBUTING.md`](CONTRIBUTING.md) · [`CODE_OF_CONDUCT.md`](CODE_OF_CONDUCT.md) · [`SECURITY.md`](SECURITY.md) · [`CHANGELOG.md`](CHANGELOG.md) · [`ROADMAP.md`](ROADMAP.md) | Contribution workflow, security policy, version history & roadmap |

---

## License

Released under the [MIT License](LICENSE).
