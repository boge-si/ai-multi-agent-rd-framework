# Enterprise AI Multi-Agent R&D Standard & Starter Framework (V1.0)

> **《企业级 AI 多智能体协同研发标准规范与启动框架 V1.0》**
>
> `Version: 1.0` · `Zero Dependencies` · `Node.js >= 18` · `Tech-Stack Agnostic` · `MIT License`

一套面向**企业真实生产系统**的 **100% 业务解耦、开箱即用**的多智能体协同研发工程标准、全生命周期治理体系、跨 Agent 共享技能库（Skills）、配置驱动确定性只读门禁引擎（Harness）与 30 分钟项目启动模板包。

> **核心理念**：**权责分明 · 规则单源 · 契约驱动 · 门禁自检 · 老板省心**

---

## 为什么需要这套标准框架？

在企业真实生产仓库中引入多个 AI 编码智能体时，团队最常陷入五大工程失控陷阱：

1. **职责交叉与自写自审**：同一个 Agent 既写代码又写评审和自测，缺陷在“自说自话”中流入主分支；
2. **业务口径多头漂移**：长期业务规则散落在聊天记录、旧文档与各个需求单中，AI 每次开发都靠猜测重写；
3. **存量生产逻辑被顺手破坏**：AI 在开发新功能时顺手重构无关代码、修改历史 SQL 迁移或触碰已知生产风险区；
4. **浅层“假绿测试”掩盖缺陷**：自动化测试只断言 HTTP 200 或用过度 Mock 架空核心逻辑，真实业务断言缺失；
5. **群聊刷屏消耗负责人精力**：过程性排查噪声淹没真正需要人类 Owner 拍板的高价值决策。

本仓库提供**双重价值**：
- **定位 A · 行业标准规范总库 & 在线活样板**：开箱可读的出版级白皮书、新功能研发规范总册、治理章程、四大工作流、五大执行细则与完整四件套标杆案例；克隆后在根目录直接运行 `node scripts/harness/check-governance-and-specs.mjs` 即可 **4/4 Gates 全绿（`exit code 0`）**。
- **定位 B · 30 分钟跨项目启动模板包**：既支持全新项目通过 `Use this template` 或一键脚本 `node scripts/init-project.mjs` 快速起盘，也支持存量生产系统将 `starter-templates/` 下 **35 份零后缀文件**无侵入接入隔离分支。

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

团队采用 **1 名人类最终拍板人（`Owner`）+ 4 名职责彻底解耦的 AI 专职角色**，严禁越权与自写自审：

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

## 企业生产系统 6 条最高安全红线

1. **主分支与生产环境绝对隔离**：严禁直改受保护主分支（如 `main`）或直连写入生产库；已发布历史 SQL 迁移（`V1~V<N>`）永久只读，新增迁移须递增版本并附可验证回滚脚本。
2. **全分支隔离、先审后合**：一切改动（含文档）均在独立 `worktree` / 功能分支完成，经非作者审查、独立测试验证并获 `Owner` 批准后方可合入主分支。
3. **存量生产逻辑零破坏保护**：线上模块与既有业务规则受最高优先级保护；凡触及存量接口契约、表结构、核心公式、权限或外部写回的变更一律定级为**高风险**。
4. **严禁顺手重构与擅自引依赖**：绝不借需求顺手重构范围外代码，绝不未经专项立项擅改 `INDEX.md §6` 已知生产风险备查区，绝不擅自引入未审批依赖。
5. **敏感凭证与企业数据红线**：严禁打印、外传或提交密钥/Token/明文口令，严禁在测试中污染企业真实业务数据。
6. **唯一授权制**：合入主分支、执行生产数据库变更、打包与发布上线，**唯一授权人只有人类 `Owner`**。

---

## 4 道确定性只读门禁（Zero-Dependency Harness）

无需安装任何 `node_modules`，克隆本仓库后直接在根目录运行即可体验全套确定性只读门禁（零子进程、零网络、零磁盘写入）：

```bash
# 全仓执行 Gate 1 ~ Gate 4
node scripts/harness/check-governance-and-specs.mjs

# 针对标杆案例执行专项契约与追溯检查
node scripts/harness/check-governance-and-specs.mjs --spec specs/_examples/REQ-2026-EXAMPLE-01

# 输出结构化 JSON 报告（适用于 CI/CD 或 Agent 解析）
node scripts/harness/check-governance-and-specs.mjs --json
```

| 门禁 | 校验目标 | 拦截典型违规 |
| :---: | --- | --- |
| **Gate 1** | 生产红线保护 | 历史冻结 SQL 篡改/同号增补、受保护参考文件 SHA-256 偏离、明文私钥/API Key/Token/JDBC 口令泄露 |
| **Gate 2** | 全仓零死链 | 全仓 `.md` 文件的行内链接、引用式链接与 HTML `<a href>` 死链、大小写不匹配、失效 `#gfm-anchor` |
| **Gate 3** | 规则库 SSOT 一致性 | `BR-<MOD>-<NNN>` 模块前缀错配、跨文件重号、`modules/*.md` 与 `INDEX.md` 索引不同步 |
| **Gate 4** | Spec 契约与追溯完整性 | 缺失四件套核心文件、全文幽灵 `BR-xxx` 引用、`AC-xxx` 未映射到结构化 `TC-...`、缺失双 40 位 Commit SHA 或正式需求使用占位 SHA |

---

## 30 分钟快速接入（双模式）

### 模式 1：一键接入存量生产项目或新仓库（推荐）

从你的业务仓库主分支切出独立分支 `m0-ai-framework-init`，执行零依赖一键初始化脚本（自动拷贝 `starter-templates/` 全部 35 份零后缀文件 + 只读 Harness 引擎，批量替换 20 项标准模板占位变量；若目标仓库已有 `AGENTS.md`，自动保留原文并仅在末尾安全追加框架入口）：

```bash
# 1. 预览将部署的文件与变量（零写入）
node scripts/init-project.mjs --target /path/to/your-repo --dry-run

# 2. 一键初始化目标项目
node scripts/init-project.mjs --target /path/to/your-repo \
  --set PROJECT_NAME="企业订单履约平台" \
  --set REPO_NAME="order-platform" \
  --set MAIN_BRANCH="main" \
  --set OWNER_NAME="Owner" \
  --set TECH_STACK="Spring Boot 3 + Vue 3 + MySQL 8 + Redis"

# 3. 在目标项目根目录跑通首日门禁（4/4 Gates 全绿, exit code 0）
cd /path/to/your-repo
node scripts/harness/check-governance-and-specs.mjs
```

### 模式 2：新项目直接基于本仓库模板起步

1. 点击 GitHub `Use this template` 或克隆本仓库建立全新独立仓库；
2. 保留根目录已开箱可用的治理体系、四大工作流、五大执行标准、4 个共享 Skill 与只读 Harness；
3. 按 [`docs/standard/STARTER_KIT_GUIDE.md`](docs/standard/STARTER_KIT_GUIDE.md) 定制项目名、技术栈命令与首批业务域 `docs/business-rules/modules/<MOD>.md`；
4. 运行 `node scripts/harness/check-governance-and-specs.mjs` 确认 4/4 Gates 全绿后启动首个正式需求 `REQ-001`。

---

## 全库权威阅读导航

| 模块分类 | 核心文档入口 | 说明 |
| --- | --- | --- |
| **核心出版标准总册** | [`AI_MULTI_AGENT_FRAMEWORK_PLAYBOOK_V1.md`](docs/standard/AI_MULTI_AGENT_FRAMEWORK_PLAYBOOK_V1.md)<br>[`NEW_FEATURE_SPEC_HANDBOOK_V1.md`](docs/standard/NEW_FEATURE_SPEC_HANDBOOK_V1.md)<br>[`STARTER_KIT_GUIDE.md`](docs/standard/STARTER_KIT_GUIDE.md) | 五层架构白皮书与 M0–M4 五步冷启动 SOP<br>企业级新功能研发标准规范总册（含 15 项投产核对单）<br>30 分钟接入指南、35 份模板清单与 20 项占位变量表 |
| **AI 入口与组织治理** | [`AGENTS.md`](AGENTS.md) · [`CLAUDE.md`](CLAUDE.md)<br>[`TEAM.md`](docs/governance/TEAM.md) · [`RACI.md`](docs/governance/RACI.md) · [`SKILLS_GUIDE.md`](docs/governance/SKILLS_GUIDE.md)<br>[`roles/`](docs/governance/roles/product-manager.md)（4 角色章程） | 统一 AI 入口、6 条生产红线、七条协作铁律、11 状态 RACI 矩阵与 4 角色边界卡 |
| **四大研发工作流** | [`feature.md`](docs/governance/workflows/feature.md) · [`bugfix.md`](docs/governance/workflows/bugfix.md)<br>[`change.md`](docs/governance/workflows/change.md) · [`release.md`](docs/governance/workflows/release.md) | 新功能、缺陷/Hotfix 双轨、C1~C3 变更冲击评估、三重授权发布与人工回退 SOP |
| **五大环节执行标准** | [`specification.md`](docs/governance/standards/specification.md) · [`development.md`](docs/governance/standards/development.md)<br>[`review.md`](docs/governance/standards/review.md) · [`testing.md`](docs/governance/standards/testing.md) · [`acceptance.md`](docs/governance/standards/acceptance.md) | 立项三查、生产编码约束、A/B 两阶段审查、五维测试与断言有效性独立复核、终验归档 |
| **单一规则库 & 看板** | [`docs/business-rules/INDEX.md`](docs/business-rules/INDEX.md) · [`CORE.md`](docs/business-rules/modules/CORE.md) · [`CHANGELOG.md`](docs/business-rules/CHANGELOG.md)<br>[`MILESTONES.md`](docs/pm/MILESTONES.md) · [`PROJECT_BOARD.md`](docs/pm/PROJECT_BOARD.md) · [`BOT_WORKLOAD.md`](docs/pm/BOT_WORKLOAD.md) | 示范 `BR-CORE-001/002` 与 `§6` 已知生产风险备查台账；M0–M4 里程碑与双看板单一进度源 |
| **Spec 模板 & 标杆案例** | [`specs/README.md`](specs/README.md) · [`_templates/`](specs/_templates/spec.md)<br>[`specs/_examples/REQ-2026-EXAMPLE-01/`](specs/_examples/REQ-2026-EXAMPLE-01/spec.md) | 标准四件套模板与完整行业标杆案例（「企业审计与计量账本按月度导出 CSV 报表」） |
| **跨 Agent 共享技能** | [`spec-review`](skills/spec-review/SKILL.md) · [`code-review`](skills/code-review/SKILL.md)<br>[`testcase-and-verify`](skills/testcase-and-verify/SKILL.md) · [`bug-repro-fix`](skills/bug-repro-fix/SKILL.md) | 4 个零业务规则正文复制、可直接供各 AI Agent 加载执行的标准研发技能 |
| **工具与门禁引擎** | [`scripts/init-project.mjs`](scripts/init-project.mjs)<br>[`scripts/harness/check-governance-and-specs.mjs`](scripts/harness/check-governance-and-specs.mjs) · [`harness.config.json`](scripts/harness/harness.config.json) · [`README.md`](scripts/harness/README.md) | 纯 Node 零依赖一键初始化脚本与 4 道确定性只读治理门禁引擎 |
| **零后缀启动模板树** | [`starter-templates/`](starter-templates/AGENTS.md)（全量 35 份零后缀文件） | 完整保留 20 项标准模板占位变量，供外部项目一键或直拷接入 |

---

## License

本项目基于 [MIT License](LICENSE) 开源发布。
