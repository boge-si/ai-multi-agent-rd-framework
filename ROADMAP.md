# Roadmap

This roadmap tracks the planned evolution of **`ai-multi-agent-rd-framework`** while preserving our core promises: **zero external dependencies**, **read-only deterministic governance gates**, and **strict separation of duties for production repositories**.

---

## `v1.0` — Governance Standard & Starter Foundation (Completed)

- [x] Five-layer multi-agent collaborative R&D architecture (`L5`–`L1`)
- [x] 6 Production Safety Redlines, 7 Iron Laws, 11-State RACI matrix, and 4 Role Charters
- [x] 4 Workflows (`feature`, `bugfix`, `change`, `release`) & 5 Stage Standards
- [x] Single Source of Truth (`BR-<MOD>-<NNN>`) Business Rules library & Known Production Risk Ledger
- [x] Four-piece Spec contract templates (`spec.md`, `plan.md`, `verification.md`, `delivery-pack.md`) + `REQ-2026-EXAMPLE-01` benchmark
- [x] 4 Cross-Agent Shared Skills (`spec-review`, `code-review`, `testcase-and-verify`, `bug-repro-fix`)
- [x] Zero-dependency read-only 4-Gate Harness engine & 35-file `starter-templates/`

---

## `v1.1` — Open-Source Engineering, Unified CLI & Multi-IDE Bridges (Current · `REQ-2026-001`)

- [x] Unified zero-dependency `ai-rd` CLI (`init`, `verify`, `doctor`, `upgrade`) runnable via `npx github:boge-si/ai-multi-agent-rd-framework`
- [x] Three governance tiers (`enterprise`, `standard`, `lite`) and five thin-bridge IDE adapters (`claude`, `codex`, `cursor`, `copilot`, `gemini`)
- [x] Bilingual (`en` / `zh`) initialization, idempotent `AGENTS.md` append, and safe `upgrade` protecting user rules/boards/specs
- [x] Harness `--github` Actions PR annotations & 36-test `node:test` positive/negative regression suite
- [x] Cross-platform GitHub Actions CI (`ubuntu-latest` + `windows-latest` × Node `18/20/22`)
- [x] 100% GitHub community health files (`CONTRIBUTING`, `CODE_OF_CONDUCT`, `SECURITY`, `CHANGELOG`, `ROADMAP`, Issue Forms, PR Template)
- [x] International bilingual `README.md` / `README.zh-CN.md` + `BUGFIX-2026-EXAMPLE-01` reference example

---

## `v1.2` — Tech-Stack Presets & Extended Governance Adapters (Planned)

- [ ] Optional tech-stack variable presets (`--stack java-spring`, `node-ts`, `python-fastapi`, `go-service`) for faster zero-config onboarding
- [ ] Optional read-only `ai-rd init-sql-baseline` helper to generate frozen historical SQL SHA-256 manifests (`V1~V<N>`) for legacy databases
- [ ] Additional reference examples for `change` (C1–C3 rule modification) and `release` checklists
- [ ] English editions of core role charters and workflow quick-reference cards alongside full Chinese handbooks

---

## `v2.0` — Policy Plugins & Enterprise Multi-Repo Governance (Exploring)

- [ ] Declarative custom Gate rules in `harness.config.json` (still pure read-only, zero external dependencies)
- [ ] Multi-repo / monorepo workspace support (`ai-rd verify --workspace`) for organizations governing multiple microservices under a shared `BR-xxx` catalog
- [ ] Machine-readable SARIF export (`--sarif`) for GitHub Code Scanning & enterprise compliance dashboards

---

Have a proposal? Open a **Standard / Governance RFC** issue via [`.github/ISSUE_TEMPLATE/standard_rfc.yml`](.github/ISSUE_TEMPLATE/standard_rfc.yml).
