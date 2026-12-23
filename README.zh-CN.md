<p align="center">
  <a href="./README.md">English</a> | <strong>简体中文</strong>
</p>

# Enterprise AI Multi-Agent R&D Standard & Starter Framework（`V1.1.0`）

> **《企业级 AI 多智能体协同研发标准规范与启动框架 V1.1》**

[![CI](https://github.com/boge-si/ai-multi-agent-rd-framework/actions/workflows/ci.yml/badge.svg)](https://github.com/boge-si/ai-multi-agent-rd-framework/actions/workflows/ci.yml)
[![Version](https://img.shields.io/badge/version-v1.1.0-blue.svg)](./CHANGELOG.md)
[![License: MIT](https://img.shields.io/badge/License-MIT-green.svg)](./LICENSE)
[![Node.js >= 18](https://img.shields.io/badge/node-%3E%3D18.0.0-brightgreen.svg)](./package.json)
[![Zero Dependencies](https://img.shields.io/badge/dependencies-0-success.svg)](./package.json)
[![PRs Welcome](https://img.shields.io/badge/PRs-welcome-orange.svg)](./CONTRIBUTING.md)

一套面向**企业真实生产系统**的 **100% 业务解耦、零外部依赖、开箱即用**的多智能体协同研发工程标准、全生命周期治理体系、跨 Agent 共享技能库（Skills）、统一多 IDE 桥接 CLI（`ai-rd`）与配置驱动确定性只读门禁引擎（Harness）。

> **核心理念**：**权责分明 · 规则单源 · 契约驱动 · 门禁自检 · 老板省心**

---

## 清晰定位：它是什么 & 它不是什么

### 它是什么（What This Is）
- **企业级多智能体协同研发治理标准**：定义 1 名人类最终拍板人（`Owner`）+ 4 名职责彻底解耦的 AI 专职角色（`PM-Agent` / `TechLead-Agent` / `Reviewer-Agent` / `QA-Agent`）、企业生产 6 条硬红线、七条协作铁律、11 状态 RACI 矩阵、四大研发工作流与五大环节执行标准。
- **规则单源（SSOT）与 Spec 契约启动包**：内置 `BR-<MOD>-<NNN>` 单一业务规则库、已知生产风险备查台账、四件套 Spec 契约模板（`spec.md` / `plan.md` / `verification.md` / `delivery-pack.md`）与 4 个跨 Agent 共享 Skill。
- **零外部依赖统一 CLI 与确定性只读门禁**：纯 Node.js >= 18 标准库打造，支持一条 `npx` 命令完成 **Claude Code / Codex / Cursor / GitHub Copilot / Gemini** 五大工具薄桥接初始化、安全升级与 4 道门禁 CI 自动阻断。

### 它不是什么（What This Is NOT）
- **不是 LangGraph / CrewAI / AutoGen 类的运行时 Agent 编排 SDK**：本仓库不包含任何大模型 API 封装、向量库或常驻后台服务。
- **不绑定特定编程语言、云厂商或单一 AI IDE**：因为完全零侵入地工作在仓库契约、规则库与只读门禁层，可直接叠加在 Java、TypeScript、Python、Go 或大型 Monorepo 存量生产仓库之上。

---

## 与其他开源规范/多 Agent 框架横向对比

| 对比维度 | `ai-multi-agent-rd-framework` | `github/spec-kit` | `Fission-AI/OpenSpec` | `BMAD-METHOD` |
| --- | --- | --- | --- | --- |
| **核心定位** | 企业生产级安全治理、多 Agent 四权分立与确定性 CI 门禁 | 轻量级 Spec 驱动新功能脚手架 | 轻量级变更提案与 Spec Delta 工作流 | 基于敏捷人设 Prompt 的故事协作流 |
| **存量生产红线保护** | 原生内置：历史冻结 SQL SHA-256、受保护文件哈希/前缀锁、凭据泄露扫描、风险备查台账 | 未内置 | 未内置 | 仅 Prompt 约束 |
| **独立审查与防“假绿测试”** | 强制非作者 A/B 双阶段审查 + 五维 `AC -> TC` 追溯 + QA 断言有效性独立复核 | 可选/人工 | 可选/人工 | 人设交接 Prompt |
| **确定性只读 CI 门禁** | 内置 4 道门禁纯 Node 引擎（`0/1/2` 退出码、`--json`、`--github` PR 报错注解） | 仅 CLI 模板 | CLI 校验 | Prompt/脚本校验 |
| **运行时/开发依赖** | **0 依赖**（100% Node.js >= 18 标准库） | Python / CLI 包 | npm 第三方依赖 | npm 第三方依赖 |
| **多 IDE 单源薄桥接** | `CLAUDE.md`、`AGENTS.md`（安全追加）、`.cursor/rules/*.mdc`、Copilot、`GEMINI.md` | 多 Agent Prompt | 多 Agent Prompt | 多 IDE Prompt 包 |
| **存量仓库安全升级** | `ai-rd upgrade` 永久保护用户规则库、看板与正式 `specs/REQ-*` 绝不覆盖 | 手工/覆盖 | Delta 归档 | 安装器覆盖 |

---

## 一条命令极速接入（`npx`）

无需安装任何第三方依赖，Node.js >= 18 环境直接运行：

```bash
# 1. 预览将部署的文件与变量（严格零磁盘写入）
npx github:boge-si/ai-multi-agent-rd-framework init --target . --ide all --tier enterprise --lang zh --dry-run

# 2. 一键初始化治理体系 + 五大 AI 工具薄桥接
npx github:boge-si/ai-multi-agent-rd-framework init \
  --target . \
  --tier enterprise \
  --ide all \
  --lang zh \
  --project-name "企业订单履约平台"

# 3. 执行 4 道确定性只读门禁（4/4 Gates 全绿，exit code 0）
npx github:boge-si/ai-multi-agent-rd-framework verify --target .

# 4. 执行环境与治理健康诊断
npx github:boge-si/ai-multi-agent-rd-framework doctor --target .
```

> **存量仓库保护与 `--lang` 范围说明（`BR-CORE-004`）**：若目标目录已有 `AGENTS.md`，`init` 会 100% 保留原文并在末尾通过成对受管标记（`<!-- ai-rd-framework:managed:begin -->` ... `<!-- ai-rd-framework:managed:end -->`）幂等追加框架入口；`--lang en|zh` 控制默认变量字典、全部 5 类 AI 工具桥接入口文案、`harness.config.json` 免责声明与 `TEAM.md` 治理分级横幅语言（核心深度治理细则模板当前提供中文母版，完整英文治理模板列入 [`ROADMAP.md`](ROADMAP.md)）。后续升级执行 `ai-rd upgrade --dry-run` 与 `ai-rd upgrade`，系统**永远保护**用户自定义的 `docs/business-rules/modules/*`、`docs/pm/*`、`specs/REQ-*` 绝不覆盖（仅在显式变更 `--tier`/`--lang` 时对 `harness.config.json` 做无损字段级同步）。

### 统一 CLI 子命令速查

| 命令 | 作用 | 常用参数 |
| --- | --- | --- |
| `ai-rd init` | 一键初始化治理模板、门禁引擎与多 IDE 桥接 | `--target <dir>`、`--tier enterprise\|standard\|lite`、`--ide claude,codex,cursor,copilot,gemini\|all`、`--lang en\|zh`、`--project-name <name>`、`--config <vars.json>`、`--set KEY=VALUE`、`--dry-run`、`--force` |
| `ai-rd verify` | 运行 4 道确定性只读门禁（`exit 0/1/2`） | `--target <dir>`、`--config <path>`、`--spec <dir>`、`--json`、`--github` |
| `ai-rd doctor` | 检查 Node 版本、安装元数据、IDE 桥接与 4 门禁健康度 | `--target <dir>`、`--json` |
| `ai-rd upgrade` | 安全升级框架核心模板与门禁，永久保护用户业务资产 | `--target <dir>`、`--tier`、`--ide`、`--lang`、`--dry-run`、`--force` |

---

## 5 分钟互动故障注入体验（验证门禁不“假绿”）

克隆本仓库后，只需 5 分钟即可亲手验证门禁会真实拦截违规并在修复后转绿：

```bash
# 1. 克隆仓库并验证基线 4/4 Gates 全绿 + 36 条零依赖单测全通过
git clone https://github.com/boge-si/ai-multi-agent-rd-framework.git
cd ai-multi-agent-rd-framework
npm run verify
npm test

# 2. 故障注入 A（Gate 4 · 拦截漏测 AC）：
#    向 specs/_examples/REQ-2026-EXAMPLE-01/spec.md 临时追加 "- **AC-099**：未映射测试用例的验收标准"
#    再带 --github 参数运行：
npm run verify -- --spec specs/_examples/REQ-2026-EXAMPLE-01 --github
#    -> 观察 exit code 1 + [AC_NOT_COVERED_IN_TC_TABLE] + ::error file=... 注解

# 3. 故障注入 B（Gate 2 · 拦截 Markdown 断链）：
#    在任意 .md 文件写入 [断链测试](not-found.md) 后执行：
npm run verify -- --github
#    -> 观察 exit code 1 + [BROKEN_LINK] 精确定位文件与行号

# 4. 还原测试改动并确认门禁恢复全绿（exit code 0）：
git checkout -- .
npm run verify
```

---

## 五层协同工程架构（L5 → L1）

```mermaid
flowchart TD
    L5["L5 可视化管控层\n待办决策卡 + 群内三节点大盘 + Git 三看板 (MILESTONES / PROJECT_BOARD / BOT_WORKLOAD)"]
    L4["L4 组织治理与安全红线层\n1 人类 Owner + 4-Agent 角色章程 + 企业生产系统 6 条最高红线"]
    L3["L3 知识与契约层 (SSOT)\n单一 BR-xxx 业务规则库 + 已知生产风险备查台账 + Spec 四件套契约"]
    L2["L2 流程与技能执行层\n11 状态单主责流水线 + 四大工作流 (feature/bugfix/change/release) + 跨 Agent 4 Skills"]
    L1["L1 确定性只读门禁层 (Harness)\n纯 Node 内置零依赖引擎：Gate 1 生产红线 / Gate 2 零死链 / Gate 3 规则唯一 / Gate 4 契约追溯"]

    L5 --> L4
    L4 --> L3
    L3 --> L2
    L2 --> L1
    L1 -. 确定性退出码 0 / 1 / 2 反馈 .-> L2
    L2 -. 证据化状态刷新与决策摘要 .-> L5
```

---

## 4-Agent 黄金四权分立与 11 状态流水线

| 角色编制 | 唯一主责阶段 | 核心交付物 | 绝对红线禁区 |
| --- | --- | --- | --- |
| **`Owner`（人类）** | `待方案确认`（Gate 1）、`待最终确认`（Gate 2） | 规则最终口径签核、合入/迁库/上线唯一授权 | 仅在三大高价值节点拍板，不被过程噪声打扰 |
| **`PM-Agent`** | `待分析`、`需求分析中`、`待业务验收`、`已完成` | `spec.md`、`BR-xxx` 规则库、三看板、`delivery-pack.md` | 不改业务源码/SQL；不擅定业务口径；不绕过门禁 |
| **`TechLead-Agent`** | `方案设计中`、`开发中`（常规）、`待审查`（交叉） | `plan.md`、业务代码与单测、文档同步、提审自测证据 | 不自写自审；不以自测代 QA；不顺手重构或擅引依赖 |
| **`Reviewer-Agent`** | `待审查`（默认）、`开发中`（复杂高风险模块） | 阶段 A 方案复核（`A-01~A-14`）、阶段 B 代码审查（`B-01~B-08`） | 不自写自审（写码时切换 TechLead 交叉审）；不给无证据 LGTM |
| **`QA-Agent`** | `待测试`（严格以阶段 B「通过」为准入前提） | 五维 `BR/AC → TC` 追溯矩阵、断言有效性复核、`🟢/🟡` 透明证据 | 不主写被测业务代码；不把 `🟡 未验证` 冒充 `🟢 已通过` |

```mermaid
flowchart LR
    S1["1. 待分析"] --> S2["2. 需求分析中"]
    S2 --> S3["3. 方案设计中"]
    S3 --> S4["4. 待方案确认\n[Gate 1]"]
    S4 --> S5["5. 开发中"]
    S5 --> S6["6. 待审查\n(独立 Reviewer)"]
    S6 -- 通过 --> S7["7. 待测试\n(独立 QA)"]
    S6 -- 退回 --> S8["8. 待修复"]
    S7 -- 缺陷/浅层断言 --> S8
    S8 -- 修复后必先复审 --> S6
    S7 -- 建议放行 --> S9["9. 待业务验收"]
    S9 --> S10["10. 待最终确认\n[Gate 2]"]
    S10 -- Owner 唯一授权 --> S11["11. 已完成"]
```

---

## 全库权威阅读导航

| 模块分类 | 核心文档入口 | 说明 |
| --- | --- | --- |
| **核心出版标准总册** | [`AI_MULTI_AGENT_FRAMEWORK_PLAYBOOK_V1.md`](docs/standard/AI_MULTI_AGENT_FRAMEWORK_PLAYBOOK_V1.md)<br>[`NEW_FEATURE_SPEC_HANDBOOK_V1.md`](docs/standard/NEW_FEATURE_SPEC_HANDBOOK_V1.md)<br>[`STARTER_KIT_GUIDE.md`](docs/standard/STARTER_KIT_GUIDE.md) | 五层架构白皮书与 M0–M4 冷启动 SOP<br>新功能研发标准规范总册（含 15 项投产核对单）<br>30 分钟接入指南、35 份模板清单与 20 项占位变量表 |
| **AI 入口与组织治理** | [`AGENTS.md`](AGENTS.md) · [`CLAUDE.md`](CLAUDE.md)<br>[`TEAM.md`](docs/governance/TEAM.md) · [`RACI.md`](docs/governance/RACI.md) · [`SKILLS_GUIDE.md`](docs/governance/SKILLS_GUIDE.md)<br>[`roles/`](docs/governance/roles/product-manager.md)（4 角色章程） | 统一 AI 入口、6 条生产红线、七条协作铁律、11 状态 RACI 矩阵与 4 角色边界卡 |
| **四大研发工作流** | [`feature.md`](docs/governance/workflows/feature.md) · [`bugfix.md`](docs/governance/workflows/bugfix.md)<br>[`change.md`](docs/governance/workflows/change.md) · [`release.md`](docs/governance/workflows/release.md) | 新功能、缺陷/Hotfix 双轨、C1~C3 变更冲击评估、三重授权发布与人工回退 SOP |
| **五大环节执行标准** | [`specification.md`](docs/governance/standards/specification.md) · [`development.md`](docs/governance/standards/development.md)<br>[`review.md`](docs/governance/standards/review.md) · [`testing.md`](docs/governance/standards/testing.md) · [`acceptance.md`](docs/governance/standards/acceptance.md) | 立项三查、生产编码约束、A/B 两阶段审查、五维测试与断言有效性复核、终验归档 |
| **单一规则库 & 看板** | [`docs/business-rules/INDEX.md`](docs/business-rules/INDEX.md) · [`CORE.md`](docs/business-rules/modules/CORE.md) · [`CHANGELOG.md`](docs/business-rules/CHANGELOG.md)<br>[`MILESTONES.md`](docs/pm/MILESTONES.md) · [`PROJECT_BOARD.md`](docs/pm/PROJECT_BOARD.md) · [`BOT_WORKLOAD.md`](docs/pm/BOT_WORKLOAD.md) | `BR-CORE-001`~`005` 已确认规则、`§6` 已知生产风险备查台账与 M0–M4 实时三看板 |
| **Spec 标杆 & 实战自举** | [`REQ-2026-EXAMPLE-01`](specs/_examples/REQ-2026-EXAMPLE-01/spec.md)（新功能样板）<br>[`BUGFIX-2026-EXAMPLE-01`](specs/_examples/BUGFIX-2026-EXAMPLE-01/spec.md)（缺陷修复 Fail-before-fix 样板）<br>[`REQ-2026-001`](specs/REQ-2026-001/spec.md)（V1.1 正式自举四件套） | 覆盖新功能、缺陷修复与仓库自身 V1.1 工程化升级的完整 Gate 4 四件套闭环 |
| **跨 Agent 共享技能** | [`spec-review`](skills/spec-review/SKILL.md) · [`code-review`](skills/code-review/SKILL.md)<br>[`testcase-and-verify`](skills/testcase-and-verify/SKILL.md) · [`bug-repro-fix`](skills/bug-repro-fix/SKILL.md) | 4 个零业务规则正文复制、可直接供各 AI Agent 加载执行的标准研发技能 |
| **统一 CLI、门禁与测试** | [`bin/ai-rd.mjs`](bin/ai-rd.mjs) · [`scripts/init-project.mjs`](scripts/init-project.mjs)<br>[`check-governance-and-specs.mjs`](scripts/harness/check-governance-and-specs.mjs) · [`harness.config.json`](scripts/harness/harness.config.json) · [`README.md`](scripts/harness/README.md)<br>[`tests/harness.test.mjs`](tests/harness.test.mjs) · [`tests/cli.test.mjs`](tests/cli.test.mjs) | 零依赖统一 CLI（5 IDE 桥接 / 3 级预设 / 安全升级）、4 道只读门禁与 36 条自动化单测 |
| **开源社区与治理文档** | [`CONTRIBUTING.md`](CONTRIBUTING.md) · [`CODE_OF_CONDUCT.md`](CODE_OF_CONDUCT.md)<br>[`SECURITY.md`](SECURITY.md) · [`CHANGELOG.md`](CHANGELOG.md) · [`ROADMAP.md`](ROADMAP.md) | 贡献规范、行为准则、安全漏洞上报策略、版本变更日志与演进路线图 |

---

## License

本项目基于 [MIT License](LICENSE) 开源发布。
