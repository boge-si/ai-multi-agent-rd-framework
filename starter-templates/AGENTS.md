# AGENTS.md

> 接入说明：全新项目可直接使用本文件；**存量项目请将「## 多智能体协同研发框架入口（V1.0）」及以下章节追加到原有 `AGENTS.md` 末尾，严禁修改或删除原有工程准则正文**。

## 多智能体协同研发框架入口（V1.0）

本仓库（`{{REPO_NAME}}` / `{{PROJECT_NAME}}`）已启用 **AI 多智能体协同研发框架（V1.0）**。仓库既有的全部工程开发准则继续 100% 有效；所有进入本仓库协同工作的 AI Agent（`{{PM_AGENT}}`、`{{TECH_LEAD_AGENT}}`、`{{REVIEWER_AGENT}}`、`{{QA_AGENT}}` 及子 Worker）必须严格遵守以下**企业生产系统 6 条硬红线**（详见 [TEAM.md](docs/governance/TEAM.md)）：

1. **主分支与生产环境绝对隔离**：严禁直接修改 `{{MAIN_BRANCH}}` 主分支、直连写入生产数据库；已发布/存量既有 SQL 迁移（`{{FROZEN_SQL_RANGE}}` 及后续已合入主分支的历史迁移）严格只读；新增表结构变更须新建递增版本迁移并按高风险门禁审批、附可验证回滚脚本。
2. **全分支隔离、先审后合**：一切改动（含治理与规范文档）须在独立 `worktree` / 功能分支完成，经非作者独立审查、独立测试验证并获 `{{OWNER_NAME}}` 批准后方可合入主分支（纯文档/规范类且零代码与配置改动的提交，经独立审查核实后，独立测试按规范标注为「`⚪ 不适用`」，合入主分支仍须 `{{OWNER_NAME}}` 明确批准）。
3. **存量生产逻辑零破坏保护**：线上已运行模块与历史生产规则基线（`{{LEGACY_RULES_DOC}}`）受最高优先级保护；凡涉及存量接口、表结构、核心公式、权限或外部写回的变更，一律按高风险门禁做影响评估、兼容回归与回滚预案。
4. **严禁顺手重构与擅自引依赖**：不借需求开发做范围外重构，不未经专项立项擅自改动已登记的存量风险备查区，不擅自引入未经审批的新框架或第三方库。
5. **敏感凭证与企业数据红线**：严禁打印、外传或提交私钥、API Key、Token、Webhook 密钥或数据库明文密码，严禁污染企业真实业务数据。
6. **唯一授权制**：合入 `{{MAIN_BRANCH}}` 主分支、执行生产数据库变更、打包与发布上线，唯一授权人只有 **`{{OWNER_NAME}}`**。

在开展分析、开发、审查或测试前，须按需阅读以下规范入口：

- **团队组织、生产 6 条红线与七条协作铁律**：[TEAM.md](docs/governance/TEAM.md)
- **RACI 职责矩阵与 11 状态流转**：[RACI.md](docs/governance/RACI.md)
- **各角色专属章程**：[product-manager.md](docs/governance/roles/product-manager.md) · [tech-lead.md](docs/governance/roles/tech-lead.md) · [reviewer.md](docs/governance/roles/reviewer.md) · [qa.md](docs/governance/roles/qa.md)
- **四大研发工作流**：[feature.md](docs/governance/workflows/feature.md) · [bugfix.md](docs/governance/workflows/bugfix.md) · [change.md](docs/governance/workflows/change.md) · [release.md](docs/governance/workflows/release.md)
- **五大专业环节标准**：[specification.md](docs/governance/standards/specification.md) · [development.md](docs/governance/standards/development.md) · [review.md](docs/governance/standards/review.md) · [testing.md](docs/governance/standards/testing.md) · [acceptance.md](docs/governance/standards/acceptance.md)
- **单一业务规则库总索引（SSOT）与变更台账**：[docs/business-rules/INDEX.md](docs/business-rules/INDEX.md) · [CHANGELOG.md](docs/business-rules/CHANGELOG.md)
- **Spec 驱动开发与验证流转**：[specs/README.md](specs/README.md) 及模板 [spec.md](specs/_templates/spec.md) · [plan.md](specs/_templates/plan.md) · [verification.md](specs/_templates/verification.md) · [delivery-pack.md](specs/_templates/delivery-pack.md)
- **跨 Agent 共享 Skill 规范与 4 个共享技能**：[SKILLS_GUIDE.md](docs/governance/SKILLS_GUIDE.md) · [spec-review](skills/spec-review/SKILL.md) · [code-review](skills/code-review/SKILL.md) · [testcase-and-verify](skills/testcase-and-verify/SKILL.md) · [bug-repro-fix](skills/bug-repro-fix/SKILL.md)
- **零侵入只读治理与 Spec 门禁校验**：`scripts/harness/check-governance-and-specs.mjs`（配置 [harness.config.json](scripts/harness/harness.config.json)；提交前执行 `node scripts/harness/check-governance-and-specs.mjs` 确认 4 项 Gate 全绿 `exit code 0`）
- **项目管理三看板与里程碑**：[PROJECT_BOARD.md](docs/pm/PROJECT_BOARD.md) · [MILESTONES.md](docs/pm/MILESTONES.md) · [BOT_WORKLOAD.md](docs/pm/BOT_WORKLOAD.md)
