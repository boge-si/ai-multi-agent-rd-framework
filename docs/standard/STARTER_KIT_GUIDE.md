# AI 多智能体协同研发框架 V1.0 模板包开箱接入指南（Starter Kit Guide）

> 上级出版白皮书：[《企业级 AI 多智能体协同研发框架白皮书与新项目接入总册 V1.0》](AI_MULTI_AGENT_FRAMEWORK_PLAYBOOK_V1.md)
> 配套研发规范总册：[《企业级生产系统·AI多智能体新功能研发标准规范总册 V1.0》](NEW_FEATURE_SPEC_HANDBOOK_V1.md)
> 套件构成：**核心标准文档** + **`starter-templates/` 下 35 份零后缀启动模板文件** + **一键初始化脚本 [`scripts/init-project.mjs`](../../scripts/init-project.mjs)** + **通用只读门禁引擎 [`scripts/harness/check-governance-and-specs.mjs`](../../scripts/harness/check-governance-and-specs.mjs)**
> 适用范围：企业内任意存量生产项目或全新项目（100% 业务解耦、技术栈无关、内置通用 4 Skills，接入首日即可通过 Harness Gate 1~4 全绿 `exit code 0`）

---

## 1. 两种 30 分钟快速接入方式

### 方式 A（推荐）：一键初始化脚本 `init-project.mjs`（纯 Node 内置，零依赖）

适用于**存量生产项目无侵入冷启动**或**批量初始化多个微服务仓库**。脚本自动部署全部 35 份零后缀模板与通用 Harness 引擎、批量替换 20 个 `{{...}}` 占位符，并在目标仓库已存在 `AGENTS.md` 时**自动保留原文件正文并仅在末尾追加 V1.0 框架入口**：

```bash
# 0. 查看帮助与 20 项占位符默认取值
node scripts/init-project.mjs --help

# 1. 先执行 --dry-run 预览将创建/追加的文件（零磁盘写入）
node scripts/init-project.mjs --target /path/to/your-repo --dry-run

# 2. 正式一键部署（支持通过 --set 逐项覆盖，或通过 --config project-vars.json 批量传入）
node scripts/init-project.mjs --target /path/to/your-repo \
  --set PROJECT_NAME="企业订单履约平台" \
  --set REPO_NAME="order-platform" \
  --set MAIN_BRANCH="main" \
  --set OWNER_NAME="Owner" \
  --set TECH_STACK="Spring Boot 3 + Vue 3 + MySQL 8 + Redis"

# 3. 进入目标仓库运行只读门禁验收（首日即返回 4/4 Gates PASS, exit code 0）
cd /path/to/your-repo
node scripts/harness/check-governance-and-specs.mjs
node scripts/harness/check-governance-and-specs.mjs --json
```

> **`--config <vars.json>` 示例**：可创建一个扁平 JSON 文件，仅写入需要覆盖的键（键名不带 `{{}}`，其余自动回退为合理通用默认值）：
> ```json
> {
>   "PROJECT_NAME": "企业订单履约平台",
>   "REPO_NAME": "order-platform",
>   "TECH_STACK": "Go 1.23 + React 19 + PostgreSQL 16",
>   "BACKEND_DIR": "server/",
>   "FRONTEND_DIR": "web/",
>   "SQL_DIR": "server/migrations",
>   "BACKEND_TEST_CMD": "go test ./...",
>   "BACKEND_BUILD_CMD": "go build ./..."
> }
> ```

### 方式 B：手工三步直拷（零重命名、零改链接）

`starter-templates/` 内部已直接采用新项目根目录的真实相对路径与真实 `.md` / `.json` 文件名（无 `.template` 后缀），且内部互链与 4 个共享 Skill 锚点 100% 自洽闭环：

```powershell
# 约定：$KIT 为本标准框架仓库路径，$NEW_REPO 为目标项目（独立初始化分支）根目录

# 第 1 步：将 starter-templates/ 下全部 35 份文件原样复制到新项目根目录
# （注意：若存量项目已有 AGENTS.md，请先备份原文件，仅将「## 多智能体协同研发框架入口（V1.0）」及以下追加至原文件末尾）
Copy-Item -Path "$KIT\starter-templates\*" -Destination "$NEW_REPO" -Recurse -Force

# 第 2 步：将零硬编码通用只读 Harness 引擎与说明复制到目标项目 scripts/harness/
Copy-Item -Path "$KIT\scripts\harness\check-governance-and-specs.mjs" -Destination "$NEW_REPO\scripts\harness\check-governance-and-specs.mjs" -Force
Copy-Item -Path "$KIT\scripts\harness\README.md" -Destination "$NEW_REPO\scripts\harness\README.md" -Force

# 第 3 步：按第 2 节清单批量替换全部 20 个 {{...}} 占位符后，在目标项目根目录运行只读门禁验收
Set-Location "$NEW_REPO"
node scripts/harness/check-governance-and-specs.mjs
node scripts/harness/check-governance-and-specs.mjs --json
```

> **预期结果**：执行后 **Gate 1、Gate 2、Gate 3、Gate 4 全部 `[PASS]`，返回 `exit code 0`（0 违规、0 死链、0 幽灵模块）**。
> **存量项目加固提示**：首日跑通后，可按 [`AI_MULTI_AGENT_FRAMEWORK_PLAYBOOK_V1.md`](AI_MULTI_AGENT_FRAMEWORK_PLAYBOOK_V1.md#step-4m3-门禁激活配置-harness-引擎与挂载-4-个共享-skill) 为已发布历史 SQL 生成冻结 SHA-256 清单，并在 `scripts/harness/harness.config.json` 中为原 `AGENTS.md` 前 N 行配置 `prefixLinesSha256` 保护。

---

## 2. 占位变量替换清单（共 20 项，替换完毕后 `{{` 残留应为 `0`）

| 序号 | 占位符 | 含义 | 示例取值 |
| :---: | --- | --- | --- |
| 1 | `{{PROJECT_NAME}}` | 项目业务名称 | `企业订单履约平台` |
| 2 | `{{REPO_NAME}}` | 代码仓库名 | `order-platform` |
| 3 | `{{MAIN_BRANCH}}` | 受保护生产主分支名 | `main` |
| 4 | `{{OWNER_NAME}}` | 人类产品负责人（唯一授权人） | `Owner` |
| 5 | `{{PM_AGENT}}` | 产品经理 + 项目统筹 AI 成员名 | `PM-Agent` |
| 6 | `{{TECH_LEAD_AGENT}}` | 技术负责人 + 主力开发 AI 成员名 | `TechLead-Agent` |
| 7 | `{{REVIEWER_AGENT}}` | 独立技术评审 + 复杂模块开发 AI 成员名 | `Reviewer-Agent` |
| 8 | `{{QA_AGENT}}` | 独立测试 + 边界质量把关 AI 成员名 | `QA-Agent` |
| 9 | `{{TECH_STACK}}` | 项目技术栈概要 | `Spring Boot 3 + Vue 3 + MySQL 8 + Redis` |
| 10 | `{{BACKEND_DIR}}` | 后端源码目录 | `backend/` |
| 11 | `{{FRONTEND_DIR}}` | 前端源码目录 | `frontend/` |
| 12 | `{{SQL_DIR}}` | 数据库迁移脚本目录 | `backend/sql` |
| 13 | `{{FROZEN_SQL_RANGE}}` | 存量已冻结历史迁移范围（新项目填 `无`） | `V1~V20` |
| 14 | `{{BACKEND_TEST_CMD}}` | 后端单元测试命令 | `mvn test` |
| 15 | `{{BACKEND_BUILD_CMD}}` | 后端构建打包命令 | `mvn package -DskipTests` |
| 16 | `{{FRONTEND_TEST_CMD}}` | 前端单元测试命令 | `npm run test:unit` |
| 17 | `{{FRONTEND_BUILD_CMD}}` | 前端类型检查与构建命令 | `npm run build` |
| 18 | `{{UI_GUIDE_SYNC_NOTE}}` | 用户手册/接口文档与变更日志同步说明 | `同步更新用户操作手册、接口文档与 CHANGELOG.md` |
| 19 | `{{LEGACY_RULES_DOC}}` | 存量项目既有只读业务规则文档（新项目填 `无`） | `无` |
| 20 | `{{INIT_DATE}}` | 初始化日期 | `2026-12-23` |

---

## 3. `starter-templates/` 全量 35 份零后缀模板文件清单

> 以下 35 份文件的相对路径即为目标新项目根目录下的最终路径，无需重命名或改写内部链接。

| 分类 | 数量 | 模板相对路径（点击查看） | 作用说明 |
| --- | :---: | --- | --- |
| **仓库入口** | 2 | [`AGENTS.md`](../../starter-templates/AGENTS.md) · [`CLAUDE.md`](../../starter-templates/CLAUDE.md) | 统一 AI 入口与企业生产 6 条红线（存量项目 `AGENTS.md` 采用末尾追加） |
| **治理总纲与 Skill 规范** | 3 | [`docs/governance/TEAM.md`](../../starter-templates/docs/governance/TEAM.md) · [`RACI.md`](../../starter-templates/docs/governance/RACI.md) · [`SKILLS_GUIDE.md`](../../starter-templates/docs/governance/SKILLS_GUIDE.md) | 团队组织、6 条红线、七条铁律、11 状态 RACI 与 Skill 治理准则 |
| **4 角色章程** | 4 | [`roles/product-manager.md`](../../starter-templates/docs/governance/roles/product-manager.md) · [`tech-lead.md`](../../starter-templates/docs/governance/roles/tech-lead.md) · [`reviewer.md`](../../starter-templates/docs/governance/roles/reviewer.md) · [`qa.md`](../../starter-templates/docs/governance/roles/qa.md) | PM / Tech Lead / Reviewer / QA 权责边界、红线与 DoD |
| **四大工作流** | 4 | [`workflows/feature.md`](../../starter-templates/docs/governance/workflows/feature.md) · [`bugfix.md`](../../starter-templates/docs/governance/workflows/bugfix.md) · [`change.md`](../../starter-templates/docs/governance/workflows/change.md) · [`release.md`](../../starter-templates/docs/governance/workflows/release.md) | 新功能、缺陷/Hotfix 双轨、C1~C3 变更控制与三重授权发布回退 |
| **五大环节标准** | 5 | [`standards/specification.md`](../../starter-templates/docs/governance/standards/specification.md) · [`development.md`](../../starter-templates/docs/governance/standards/development.md) · [`review.md`](../../starter-templates/docs/governance/standards/review.md) · [`testing.md`](../../starter-templates/docs/governance/standards/testing.md) · [`acceptance.md`](../../starter-templates/docs/governance/standards/acceptance.md) | 立项三查、开发约束、A/B 两阶段审查、五维测试与断言复核、预验收归档 |
| **单一业务规则库（SSOT）** | 4 | [`docs/business-rules/INDEX.md`](../../starter-templates/docs/business-rules/INDEX.md) · [`CHANGELOG.md`](../../starter-templates/docs/business-rules/CHANGELOG.md) · [`MODULE_TEMPLATE.md`](../../starter-templates/docs/business-rules/MODULE_TEMPLATE.md) · [`modules/CORE.md`](../../starter-templates/docs/business-rules/modules/CORE.md) | 总索引、变更台账、顶层模块模板（防 Gate 3 误扫）及开箱种子模块 `BR-CORE-001` |
| **PM 三看板** | 3 | [`docs/pm/MILESTONES.md`](../../starter-templates/docs/pm/MILESTONES.md) · [`PROJECT_BOARD.md`](../../starter-templates/docs/pm/PROJECT_BOARD.md) · [`BOT_WORKLOAD.md`](../../starter-templates/docs/pm/BOT_WORKLOAD.md) | M0–M4 里程碑、单一任务状态源与 4-Agent 负载派单视图 |
| **Spec 说明与四件套模板** | 5 | [`specs/README.md`](../../starter-templates/specs/README.md) · [`_templates/spec.md`](../../starter-templates/specs/_templates/spec.md) · [`plan.md`](../../starter-templates/specs/_templates/plan.md) · [`verification.md`](../../starter-templates/specs/_templates/verification.md) · [`delivery-pack.md`](../../starter-templates/specs/_templates/delivery-pack.md) | Spec 契约、实施计划、审查测试验证报告与 Gate 2 终验交付包模板 |
| **通用 4 共享 Skill** | 4 | [`skills/spec-review/SKILL.md`](../../starter-templates/skills/spec-review/SKILL.md) · [`code-review/SKILL.md`](../../starter-templates/skills/code-review/SKILL.md) · [`testcase-and-verify/SKILL.md`](../../starter-templates/skills/testcase-and-verify/SKILL.md) · [`bug-repro-fix/SKILL.md`](../../starter-templates/skills/bug-repro-fix/SKILL.md) | 内置零业务耦合共享技能，所有链接与锚点 100% 指向目标项目内对应文档 |
| **只读门禁配置** | 1 | [`scripts/harness/harness.config.json`](../../starter-templates/scripts/harness/harness.config.json) | 配套通用引擎 [`check-governance-and-specs.mjs`](../../scripts/harness/check-governance-and-specs.mjs) 开箱即绿 |
| **合计** | **35** | `starter-templates/` 完整零后缀目录树 | 另配一键初始化脚本 `scripts/init-project.mjs` 与引擎脚本 `check-governance-and-specs.mjs` |
