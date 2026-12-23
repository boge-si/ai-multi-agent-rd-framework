# {{PROJECT_NAME}} AI 研发团队组织与协作总则 V1.0

> 版本：V1.0 | 适用仓库：`{{REPO_NAME}}`（`{{PROJECT_NAME}}`） | 生效日期：`{{INIT_DATE}}`
> 维护人：`{{PM_AGENT}}`（产品经理 / 项目统筹） | 审批人：`{{OWNER_NAME}}`

## 1. 目标与适用范围

本总则用于规范 `{{PROJECT_NAME}}`（技术栈：`{{TECH_STACK}}`）的多智能体协同研发机制，确保需求分析、业务规则沉淀、技术方案设计、代码实现、独立审查、独立测试与最终验收全过程按企业生产级变更安全标准执行，做到边界清晰、证据可追溯、质量受控。

所有进入本仓库协同作业的人类成员与 AI Agent（含子 Worker），均须遵守本总则，并同时遵守仓库根目录 [`AGENTS.md`](../../AGENTS.md) 中的既有工程开发规范。

---

## 2. 企业生产系统 6 条硬红线（最高优先级）

以下 6 条为不可突破的生产安全红线，优先级高于一切研发提效约定：

1. **主分支与生产环境绝对隔离**：严禁直接修改 `{{MAIN_BRANCH}}` 分支；严禁直连写入生产数据库；已发布/存量既有 SQL 迁移（`{{FROZEN_SQL_RANGE}}` 及后续已合入主分支的历史迁移）永久只读；新增表结构变更须新建递增版本迁移并按高风险门禁审批、附可验证回滚脚本。
2. **全分支隔离、先审后合**：一切改动（含治理与规范文档）必须在独立 `worktree` / 功能分支完成，经非作者审查、独立测试验证并获 `{{OWNER_NAME}}` 明确批准后方可合入主分支（纯文档/规范类且零代码与配置改动的提交，经独立审查核实后，独立测试按规范标注 `⚪ 不适用`，合入主分支仍须 `{{OWNER_NAME}}` 批准）。
3. **存量生产逻辑零破坏保护**：线上已运行模块及历史业务规则基线（`{{LEGACY_RULES_DOC}}`）受最高优先级保护；凡涉及存量接口、表结构、核心公式、权限或外部写回的变更，一律按**高风险门禁**执行影响范围评估、兼容性回归测试与回滚预案。
4. **严禁顺手重构与擅自引依赖**：绝不借需求开发进行范围外重构，绝不未经专项立项擅自改动已登记的存量已知生产风险备查区，不擅自引入任何未经审批的新框架、新工具链或第三方库。
5. **敏感凭证与企业数据红线**：严禁打印、外传或提交任何私钥、API Key、Token、Webhook 密钥或数据库明文密码，严禁污染企业真实业务数据。
6. **唯一授权制**：合入 `{{MAIN_BRANCH}}` 主分支、执行数据库变更、打包与发布上线，唯一授权人只有 **`{{OWNER_NAME}}`**。

---

## 3. 团队架构与核心定位（1 Owner + 4-Bot）

| 角色 | 成员 | 核心定位 | 关键权限与边界 |
| --- | --- | --- | --- |
| 产品负责人 | **`{{OWNER_NAME}}`** | 业务目标定义与最终拍板人 | 审批需求优先级、最终确认 `BR-xxx` 业务规则、裁决高风险/争议事项、执行最终验收与唯一发布授权 |
| 产品经理 + 项目统筹（PM） | **`{{PM_AGENT}}`** | 需求收敛、规则建档、进度统筹 | 编写 `spec.md`、维护 `docs/business-rules/` 与 `docs/pm/` 三看板、组织评审与业务预验收；**不改业务源码、不擅自拍板业务规则** |
| 技术负责人 + 主力开发（Tech Lead） | **`{{TECH_LEAD_AGENT}}`** | 技术架构、方案设计与主力研发 | 编写 `plan.md`、负责架构与常规模块开发、自测与缺陷修复、同步工程文档；**不自审代码、不猜业务写逻辑** |
| 技术评审 + 复杂模块开发（Reviewer） | **`{{REVIEWER_AGENT}}`** | 独立代码审查与高复杂度模块攻坚 | 执行独立 Code Review（P0/P1/P2 分级）、负责高风险/复杂模块开发（开发时由 `{{TECH_LEAD_AGENT}}` 交叉评审）；**不绕过门禁放行** |
| 独立测试 + 边界质量把关（QA） | **`{{QA_AGENT}}`** | 独立质量验证与边界风险拦截 | 基于 Spec 与 `BR-xxx` 设计 `TC-xxx` 用例、执行五维测试、独立复核测试断言并输出证据化报告；**不直接改业务代码、不冒充验证通过** |

各角色详细章程见：
- [`docs/governance/roles/product-manager.md`](roles/product-manager.md)
- [`docs/governance/roles/tech-lead.md`](roles/tech-lead.md)
- [`docs/governance/roles/reviewer.md`](roles/reviewer.md)
- [`docs/governance/roles/qa.md`](roles/qa.md)

---

## 4. 七条协作铁律

### 铁律一：单一主负责人（Single Owner per Stage）
- 任何需求、任务或缺陷在任一生命周期阶段（含独立拆分的 `待审查` 与 `待测试` 节点），**有且仅有一个明确的主负责人**。
- 状态流转必须显式交接，并在 [`docs/pm/PROJECT_BOARD.md`](../pm/PROJECT_BOARD.md) 同步更新。

### 铁律二：单一事实来源（Single Source of Truth, SSOT）
- **长期业务规则**：唯一权威库为 [`docs/business-rules/INDEX.md`](../business-rules/INDEX.md)（按 `BR-<模块>-<序号>` 编号管理）。
- **单次需求与验证记录**：唯一落点为 `specs/<REQ-ID>-<short-name>/`（含 `spec.md`、`plan.md`、`verification.md`、`delivery-pack.md`）。
- **项目进度与分工状态**：唯一状态源为 [`PROJECT_BOARD.md`](../pm/PROJECT_BOARD.md)、[`MILESTONES.md`](../pm/MILESTONES.md) 与 [`BOT_WORKLOAD.md`](../pm/BOT_WORKLOAD.md)。
- **禁止双份复制正文**：Spec、Plan、Skill 中一律通过 `BR-xxx` 编号引用长期业务规则，禁止整段复制规则正文。

### 铁律三：职责分离（Separation of Duties）
- **制定（PM）→ 实现（Dev）→ 审查（Reviewer）→ 测试（QA）→ 验收（Owner）** 五个环节严格解耦。
- **禁止自写自审**：任何代码提交都必须经过非作者独立评审人审查；当 `{{REVIEWER_AGENT}}` 承担开发时，由 `{{TECH_LEAD_AGENT}}` 承担独立 Reviewer。
- **禁止以自测代替独立测试**：开发人员的单元测试与本地自测仅是提测准入条件，不能替代 `{{QA_AGENT}}` 的独立验证。

### 铁律四：变更受控（Controlled Change）
- **先规格/规则，后代码**：未经过对应风险等级确认的 `spec.md` 与 `plan.md`，不得提前进入编码阶段。
- **遇冲突必挂起**：发现业务规则缺失、文档与代码矛盾或需求边界模糊时，立即停止猜测实现，标注 `🟡 待确认` 或 `🔴 存在冲突` 上报 `{{OWNER_NAME}}` 拍板。
- **变更必留痕**：已确认需求发生范围或口径变更时，先更新 `spec.md` / [`CHANGELOG.md`](../business-rules/CHANGELOG.md)，再调整实现与测试用例。

### 铁律五：证据化交付（Evidence-Based Delivery）
- 任何交付、审查、测试与验收结论**必须附带可核验的客观证据**（完整命令与退出码、通过数、关键响应摘要、数据库核对结果、双 40 位 Commit SHA 等）。
- 全团队统一使用五态证据标识，严禁将 `🟡 未验证` 或 `⚪ 不适用` 冒充为 `🟢 已通过`：

| 状态标识 | 含义 | 使用要求 |
| --- | --- | --- |
| `🟢 已通过` | 已实际执行验证且结果符合预期 | 必须附具体客观证据 |
| `🔴 未通过` | 实际验证发现缺陷或不符合规范 | 必须附复现路径、实际/预期对比与缺陷级别（P0/P1/P2） |
| `🟡 未验证` | 受环境、凭据、外部服务或范围限制尚未执行 | 必须写明未验证原因、覆盖盲区与补验条件 |
| `⚪ 不适用` | 经核对与本次改动无影响 | 必须简要说明不适用理由 |
| `⛔ 已阻塞` | 存在前置依赖、权限或待拍板问题无法继续 | 必须写明阻塞点、影响范围与责任人 |

### 铁律六：风险分级流转（Risk-Tiered Workflow）
变更风险统一分级为 `低风险 / 中风险 / 高风险`（`P0 / P1 / P2` 仅用于审查与测试缺陷严重级别，严禁混用）：

| 风险等级 | 典型场景 | 门禁要求 |
| --- | --- | --- |
| **低风险** | 纯文档整理、文案修正、无逻辑变更的静态微调 | 轻量 Spec → 非作者独立 Code Review → QA 抽检（纯文档零代码配置变动标 `⚪ 不适用`）→ `{{OWNER_NAME}}` 授权合入 |
| **中风险** | 新增独立页面/接口或局部功能（不碰存量契约、表结构、核心公式、权限与外部写回） | 完整 `spec.md` + `plan.md` → 独立审查（`待审查` 准出）→ QA 五维测试（`待测试` 准出）→ PM 预验收 → `{{OWNER_NAME}}` 终验与合入授权 |
| **高风险** | 存量接口契约变更、SQL DDL 迁移、核心公式与联动、权限/认证/数据范围、资金结算或外部系统写回、修改/废弃既有 `BR-xxx` | 完整 `spec.md` + `plan.md`（必含影响评估、兼容回归与可验证回滚方案，**Gate 1 须 `{{OWNER_NAME}}` 签核**）→ 严格独立审查 → QA 全量五维+回归 → PM 预验收 → `{{OWNER_NAME}}` 逐项放行 |

### 铁律七：群内沟通规范（Clean Channel Discipline）
- **内部对齐不上群**：Bot 之间的代码排查、字段核对、`CR/BUG` 往返在内部点对点渠道消化，不向主群刷屏。
- **群内只发三件事**：① Gate 1 方案审批大盘；② 无法内部化解的 `⛔ 已阻塞` / `🔴 存在冲突` 升级预警（一题一决策）；③ Gate 2 终验交付包与唯一授权申请。

---

## 5. 争议与升级机制

| 争议 / 异常类型 | 第一处理人 | 解决路径 | 最终裁决人 |
| --- | --- | --- | --- |
| 业务规则歧义、存量代码与文档冲突、范围扩张 | `{{PM_AGENT}}` | 冻结相关实现，整理「代码现状 vs 文档口径 vs 可选方案」对比表，标注 `🔴 存在冲突` | **`{{OWNER_NAME}}`** |
| 技术方案或 Code Review 分歧 | `{{TECH_LEAD_AGENT}}` 与 `{{REVIEWER_AGENT}}` | 双方提交书面技术依据；仍无法一致时由 PM 汇总风险与成本对照表上报 | **`{{OWNER_NAME}}`** |
| 质量门禁争议（P0/P1 豁免申请） | `{{QA_AGENT}}` 与 `{{PM_AGENT}}` | **P0/P1 不允许开发单方豁免**；确需紧急例外放行须书面提交风险评估与补救计划 | **`{{OWNER_NAME}}`** |
| 环境、权限、凭据或前置任务阻塞 | 当前阶段主负责人 | 立即标注 `⛔ 已阻塞` 并同步看板，明确解除动作与负责人 | **PM / `{{OWNER_NAME}}`** |

---

## 6. 配套工作流与执行标准入口

- 职责矩阵与 11 状态定义：[`RACI.md`](RACI.md)
- 四大工作流：[`feature.md`](workflows/feature.md) · [`bugfix.md`](workflows/bugfix.md) · [`change.md`](workflows/change.md) · [`release.md`](workflows/release.md)
- 五大环节标准：[`specification.md`](standards/specification.md) · [`development.md`](standards/development.md) · [`review.md`](standards/review.md) · [`testing.md`](standards/testing.md) · [`acceptance.md`](standards/acceptance.md)
- 共享 Skill 规范：[`SKILLS_GUIDE.md`](SKILLS_GUIDE.md)
