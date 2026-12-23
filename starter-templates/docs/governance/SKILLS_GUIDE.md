# 跨 Agent 共享 Skill 规范说明

> 版本：V1.0 | 适用仓库：`{{REPO_NAME}}`（`{{PROJECT_NAME}}`） | 维护人：`{{PM_AGENT}}`

## 1. 核心原则：方法与规则彻底解耦

1. **Skill 只沉淀操作方法与检查流程**：Skill 描述「怎么做、按什么步骤核对、输出什么格式、执行哪些校验命令」，供多个 Agent（`{{PM_AGENT}}`、`{{TECH_LEAD_AGENT}}`、`{{REVIEWER_AGENT}}`、`{{QA_AGENT}}`）复用一致的工作手法。
2. **严禁在 Skill 中硬编码复制业务规则正文**：长期业务规则的唯一事实来源是 [`docs/business-rules/INDEX.md`](../business-rules/INDEX.md) 及其下属 `modules/*.md`。Skill 必须指导 Agent 实时读取规则库与 `spec.md`，严禁把具体字段、阈值或公式写死在 Skill 中。
3. **兼容并保护既有 Skill**：仓库和本地环境既有的成熟技能继续生效，新治理框架不得覆盖或削弱原有工程约束。

---

## 2. 本仓库已落地的 4 个跨 Agent 共享研发 Skill

| 共享 Skill 名称 | 仓库路径 | 主要使用角色 | 核心职责（只含方法论与检查清单） | 预期产出 |
| --- | --- | --- | --- | --- |
| **`spec-review`** | [`skills/spec-review/SKILL.md`](../../skills/spec-review/SKILL.md) | `{{PM_AGENT}}`、`{{TECH_LEAD_AGENT}}`、`{{REVIEWER_AGENT}}`、`{{QA_AGENT}}` | 立项「三查」、`spec.md` 8 项质量核查、`BR-xxx` 引用核验与编码前阶段 A（`A-01~A-14`）方案预审 | 阶段 A 预审与 Gate 1 决策要点 |
| **`code-review`** | [`skills/code-review/SKILL.md`](../../skills/code-review/SKILL.md) | `{{REVIEWER_AGENT}}`（交叉时 `{{TECH_LEAD_AGENT}}`） | 非作者独立 Reviewer 阶段 B 审查：前置生产红线 + `B-01~B-08` 硬清单 + `P0/P1/P2` 与 40 位冻结 SHA 签发 | `verification.md §1` 独立 Code Review 报告 |
| **`testcase-and-verify`** | [`skills/testcase-and-verify/SKILL.md`](../../skills/testcase-and-verify/SKILL.md) | `{{QA_AGENT}}`、`{{PM_AGENT}}` | 五维 `TC-<REQ>-xxx` 用例设计、`BR/AC → TC` 追溯矩阵、测试断言有效性独立复核与 L1~L4 隔离证据 | `verification.md §2~§5` 独立测试报告 |
| **`bug-repro-fix`** | [`skills/bug-repro-fix/SKILL.md`](../../skills/bug-repro-fix/SKILL.md) | `{{TECH_LEAD_AGENT}}`、`{{REVIEWER_AGENT}}`、`{{QA_AGENT}}` | 纯只读 RCA 根因定位、失败测试先行（Fail-before-fix）、最小化零副作用修复与风险备查区避让 | 只读 RCA、防回归测试与最小修复 Diff |

> **与只读 Harness 的协同边界**：4 个共享 Skill 均在末尾挂载 `node scripts/harness/check-governance-and-specs.mjs`（配置见 [`scripts/harness/harness.config.json`](../../scripts/harness/harness.config.json)），该脚本自动检查生产红线、全仓零死链、规则库唯一性与 Spec 结构化 `AC -> TC` 追溯，但**绝不替代 QA 的测试断言有效性人工独立复核与 Reviewer 的语义审查**。
