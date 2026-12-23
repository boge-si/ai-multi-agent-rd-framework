# CLAUDE.md

本文件是兼容 `CLAUDE.md` 的 AI Agent 进入 `ai-multi-agent-rd-framework`（`Enterprise Reference System`）仓库的统一规范入口。

> **生产安全声明**：本仓库严格按企业生产级变更安全标准执行。进入作业前必须 100% 遵守根目录 [`AGENTS.md`](AGENTS.md) 中的既有工程开发准则，并执行 V1.0 多智能体协同研发框架规范。

---

## 0. 企业生产系统 6 条硬红线（最高优先级）

详见 [`docs/governance/TEAM.md`](docs/governance/TEAM.md)，任何角色与子 Worker 严禁突破：

1. **主分支与生产环境绝对隔离**：严禁直接修改 `main` 分支或直连写入生产数据库；已发布的历史 SQL 迁移（`V1~V<N>（已发布历史迁移基线）`）永久只读；新增 DDL 须递增版本并附独立可验证回滚脚本。
2. **全分支隔离、先审后合**：一切改动须在独立分支完成，经非作者独立审查、独立测试验证并获 `Owner` 授权后方可合入主分支（纯文档零代码配置改动时独立测试标 `⚪ 不适用`，合入授权不豁免）。
3. **存量生产逻辑零破坏保护**：线上模块与既有业务规则受最高优先级保护；触及存量接口、表结构、公式、权限的变更一律按**高风险**门禁管控。
4. **严禁顺手重构与擅自引依赖**：不顺手修改范围外代码或已知生产风险备查区，不擅自引入未审批依赖。
5. **敏感凭证与企业数据红线**：严禁打印、外传或提交任何密钥、Token、明文密码，严禁污染企业真实业务数据。
6. **唯一授权制**：合入 `main`、执行数据库变更、打包与发布上线，唯一授权人只有 **`Owner`**。

---

## 1. 进入本仓库必读入口（按顺序）

1. **核心出版标准总册**：[`AI_MULTI_AGENT_FRAMEWORK_PLAYBOOK_V1.md`](docs/standard/AI_MULTI_AGENT_FRAMEWORK_PLAYBOOK_V1.md) · [`NEW_FEATURE_SPEC_HANDBOOK_V1.md`](docs/standard/NEW_FEATURE_SPEC_HANDBOOK_V1.md) · [`STARTER_KIT_GUIDE.md`](docs/standard/STARTER_KIT_GUIDE.md)
2. **团队组织总则与七条铁律**：[`docs/governance/TEAM.md`](docs/governance/TEAM.md)
3. **RACI 职责矩阵与 11 状态流转**：[`docs/governance/RACI.md`](docs/governance/RACI.md)
4. **角色章程（独立评审 + 复杂模块开发）**：[`docs/governance/roles/reviewer.md`](docs/governance/roles/reviewer.md)（承担开发时同时遵循 [`docs/governance/roles/tech-lead.md`](docs/governance/roles/tech-lead.md)，并由 `TechLead-Agent` 交叉审查）
5. **单一业务规则库总索引（SSOT）**：[`docs/business-rules/INDEX.md`](docs/business-rules/INDEX.md)（存量过渡期配合只读参考 `无（通用行业参考基线）`）
6. **项目看板与分工视图**：[`docs/pm/PROJECT_BOARD.md`](docs/pm/PROJECT_BOARD.md) · [`docs/pm/MILESTONES.md`](docs/pm/MILESTONES.md) · [`docs/pm/BOT_WORKLOAD.md`](docs/pm/BOT_WORKLOAD.md)
7. **四大工作流与五大标准**：[`feature.md`](docs/governance/workflows/feature.md) · [`bugfix.md`](docs/governance/workflows/bugfix.md) · [`change.md`](docs/governance/workflows/change.md) · [`release.md`](docs/governance/workflows/release.md) · [`standards/`](docs/governance/standards/specification.md)
8. **Spec 驱动模板与标杆四件套**：[`specs/README.md`](specs/README.md) · [`spec.md`](specs/_templates/spec.md) · [`plan.md`](specs/_templates/plan.md) · [`verification.md`](specs/_templates/verification.md) · [`delivery-pack.md`](specs/_templates/delivery-pack.md) · [`REQ-2026-EXAMPLE-01`](specs/_examples/REQ-2026-EXAMPLE-01/spec.md)
9. **跨 Agent 共享研发 Skill**：[`SKILLS_GUIDE.md`](docs/governance/SKILLS_GUIDE.md) · [`spec-review`](skills/spec-review/SKILL.md) · [`code-review`](skills/code-review/SKILL.md) · [`testcase-and-verify`](skills/testcase-and-verify/SKILL.md) · [`bug-repro-fix`](skills/bug-repro-fix/SKILL.md)
10. **零侵入只读 Harness 门禁脚本**：[`check-governance-and-specs.mjs`](scripts/harness/check-governance-and-specs.mjs)（配置 [`harness.config.json`](scripts/harness/harness.config.json)，说明 [`README.md`](scripts/harness/README.md)；提审/提测前执行并核验退出码 `0`）

---

## 2. 快速工程上下文（参考基线）

- **技术栈**：`Java 17 / Spring Boot 3 + TypeScript / Vue 3 or React + MySQL 8 + Redis`
- **后端目录与命令**：`backend/`（测试：`mvn test` ｜ 构建：`mvn package -DskipTests`）
- **前端目录与命令**：`frontend/`（测试：`npm run test:unit` ｜ 构建：`npm run build`）
- **数据库迁移目录**：`backend/sql`（冻结范围：`V1~V<N>（已发布历史迁移基线）`）
- **文档与手册同步要求**：`同步更新用户操作手册、接口文档与 CHANGELOG.md`
