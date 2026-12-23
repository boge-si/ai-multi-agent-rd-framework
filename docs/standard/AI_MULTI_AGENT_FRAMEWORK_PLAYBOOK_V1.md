# 企业级 AI 多智能体协同研发框架白皮书与新项目接入总册（V1.0）

---

## 出版扉页与框架总览

| 出版要素 | 正式登记内容 |
| --- | --- |
| **文档编号** | `AI-MAF-KIT-V1.0` |
| **正式版本** | **V1.0（跨项目通用出版版 · 零业务耦合）** |
| **发布日期** | `2026-12-23` |
| **适用对象** | 企业内任意**已在正式环境运行的存量生产系统**，以及准备采用多智能体协同研发的**全新业务系统** |
| **技术栈兼容性** | 技术栈无关（支持 Java/Spring Boot、Node.js/TypeScript、Python、Go、Vue/React 等任意前后端或全栈仓库） |
| **配套规范总册** | [`NEW_FEATURE_SPEC_HANDBOOK_V1.md`](NEW_FEATURE_SPEC_HANDBOOK_V1.md)（《企业级生产系统·AI多智能体新功能研发标准规范总册 V1.0》） |
| **配套模板包与接入指南** | [`STARTER_KIT_GUIDE.md`](STARTER_KIT_GUIDE.md)（`starter-templates/` 下 **35 份**零后缀开箱模板 + 一键初始化脚本 [`init-project.mjs`](../../scripts/init-project.mjs)） |
| **配套只读门禁引擎** | [`check-governance-and-specs.mjs`](../../scripts/harness/check-governance-and-specs.mjs) + [`harness.config.json`](../../starter-templates/scripts/harness/harness.config.json) |

### 设计目标与核心价值

本框架旨在解决多 AI 智能体在企业真实生产项目协作中的五大典型顽疾：**角色职责交叉扯皮、业务口径散落漂移、AI 臆测改动破坏存量生产逻辑、浅层“假绿测试”掩盖缺陷、以及频繁在群里刷屏干扰负责人决策**。

通过一套**与具体业务完全解耦的五层协同工程体系**，让 4 个异构 AI 智能体在 1 名人类产品负责人（Owner）的最小干预下，达成以下核心目标：

> **权责分明 · 规则单源 · 契约驱动 · 门禁自检 · 老板省心**

- **权责分明**：1 名人类 Owner 掌管终极拍板与唯一授权，4 名 AI 专职成员（`PM-Agent` / `TechLead-Agent` / `Reviewer-Agent` / `QA-Agent`）执行严格的四权分立与交叉审查，彻底杜绝自写自审、以自测代 QA。
- **规则单源（SSOT）**：全项目长期业务规则唯一沉淀在 `docs/business-rules/` 下并以 `BR-<MOD>-<NNN>` 编号管理；所有 Spec、Plan、测试用例与 Skill 仅引用编号，严禁多头复制正文。
- **契约驱动**：先定 `spec.md` 与 `plan.md`、过 Gate 1，再进隔离分支受控编码，杜绝“边猜边写”“顺手重构”。
- **门禁自检**：通过零外部依赖、纯只读的通用 Harness 引擎（`check-governance-and-specs.mjs`）以确定性代码拦截历史 SQL 篡改、受保护基线被改、明文凭据泄露、文档死链、`BR-xxx` 重号/幽灵引用及 `AC -> TC` 漏测。
- **老板省心**：内部对齐全部在点对点协作通道消化，Owner 主群仅在 **Gate 1 方案确认、重大阻塞/冲突升级、Gate 2 终验交付** 三个高价值决策节点接收结构化大盘与决策选项。

---

## 第 1 章 五层协同工程架构

企业级多智能体协同研发不是“把几个大模型拉进一个群”，而是由 **L5 至 L1 逐层夯实、上下闭环** 的五层工程架构：

```mermaid
flowchart TD
    L5["L5 可视化管控层\n三层联动：待办决策卡 + 群内交互大盘 + Git 三看板"]
    L4["L4 组织治理与安全红线层\n1 Owner + 4-Agent 角色章程 + 企业生产 6 条最高红线"]
    L3["L3 知识与契约层（SSOT）\n单一 BR-xxx 业务规则库 + 已知风险备查台账 + Spec 四件套"]
    L2["L2 流程与技能执行层\n11 状态单主责流水线 + 四大工作流 + 跨 Agent 共享 skills/"]
    L1["L1 确定性只读门禁层（Harness）\n配置驱动纯内置引擎：Gate 1 生产红线 / Gate 2 零死链 / Gate 3 规则唯一 / Gate 4 契约追溯"]

    L5 --> L4
    L4 --> L3
    L3 --> L2
    L2 --> L1
    L1 -. 确定性退出码 0/1/2 反馈 .-> L2
    L2 -. 证据化状态刷新与决策摘要 .-> L5
```

### 1.1 L5：三层联动可视化管控

1. **待办决策卡（Needs-You / 决策清单）**：将需要 Owner 拍板的规则冲突、高风险方案、唯一授权申请提炼为「一题一决策」卡片（含现状对比、可选方案、利弊分析与团队推荐），避免 Owner 翻阅冗长过程对话。
2. **群内交互大盘**：在关键里程碑节点于主群输出一页纸汇总（当前里程碑进度、已完成项、待决策项、阻塞预警与下一步动作），让管理视角 30 秒掌握全局。
3. **Git 仓库三看板（单一进度源）**：
   - `docs/pm/MILESTONES.md`：阶段性里程碑与准出标准（DoD）；
   - `docs/pm/PROJECT_BOARD.md`：任务级单一状态源（已完成 / 进行中 / 审查测试中 / 待启动 / 拍板与阻塞）；
   - `docs/pm/BOT_WORKLOAD.md`：4-Agent 角色负载、交叉评审关系与任务派发视图。

### 1.2 L4：组织治理与企业生产 6 条最高安全红线

凡接入本框架的企业生产系统，以下 **6 条安全红线** 拥有高于一切研发提效约定的最高优先级（详见模板 [`TEAM.md`](../../starter-templates/docs/governance/TEAM.md)）：

1. **主分支与生产环境绝对隔离**：严禁直接修改主分支（如 `main`）；严禁直连写入生产数据库；已发布的历史数据库迁移脚本（`V1~V<N>`）永久只读；新增表结构必须采用递增版本迁移（`V<N+1>__<desc>.sql`）并附独立可验证回滚脚本。
2. **全分支隔离、先审后合**：一切改动（含治理与规范文档）必须在独立 `worktree` / 功能分支完成，经非作者独立审查、独立测试验证并获 Owner 批准后方可合入主分支（纯文档且零代码与配置改动的提交，独立测试按规范标注 `⚪ 不适用`，合入主分支仍须 Owner 唯一授权）。
3. **存量生产逻辑零破坏保护**：线上已运行模块与历史生产规则基线受最高优先级保护；凡触及存量接口契约、表结构、核心计算公式、权限或外部系统写回的变更，一律定级为**高风险**并强制执行影响评估、兼容回归与回滚预案。
4. **严禁顺手重构与擅自引依赖**：绝不借需求开发进行范围外顺手重构，绝不未经专项立项擅自改动已登记的存量风险备查区，绝不未经审批引入新框架、新工具链或第三方依赖。
5. **敏感凭证与企业数据红线**：严禁打印、外传或提交任何私钥、API Key、Token、Webhook 密钥或数据库明文口令；严禁在测试过程中污染企业真实生产业务数据。
6. **唯一授权制**：合入主分支、执行生产数据库变更、打包与发布上线，**唯一授权人只有人类 Owner**。

### 1.3 L3：单一 `BR-xxx` 业务规则库与 Spec 契约

- **单一业务规则库（`docs/business-rules/`）**：
  - 所有长期生效的业务规则按业务域拆分为 `modules/<MOD>.md`（如 `CORE`、`AUTH`、`ORDER`、`AUDIT`），统一采用全局唯一且永不复用的三段式编号 **`BR-<MOD>-<NNN>`**，并通过 `INDEX.md` 与 `CHANGELOG.md` 统一索引和留痕。
  - 每条规则卡片固定记录四态：`🟢 已确认`（唯一可作为正式编码依据）、`🟡 待确认`（边界待定或需 Owner 签核）、`🔴 存在冲突`（文档/代码/预期存在差异，或已登记为 `⚠️ 已知生产风险备查`）、`⚪ 已废弃`（历史归档，编号永久保留不复用）。
- **单次需求 Spec 四件套（`specs/<REQ-ID>-<short-name>/`）**：
  - `spec.md`（需求范围、明确不做、立项三查、引用 `BR-xxx` 不复制正文、中英字段契约与可测试 `AC-xxx`）；
  - `plan.md`（架构复用评估、变更文件清单、数据/接口设计、`BR/AC` 实现映射、风险与一键回滚预案、自测计划）；
  - `verification.md`（双 40 位冻结 Commit SHA、阶段 B 独立 Code Review 报告、QA 五维 `BR/AC → TC` 追溯矩阵、测试断言有效性独立复核、`🟢/🟡` 显式边界声明）；
  - `delivery-pack.md`（面向 Owner 的 Gate 2 五段式终验交付包与唯一授权拍板清单）。

### 1.4 L2：11 状态单主责流水线、四大工作流与共享 `skills/`

- **11 状态单主责流水线**：`待分析` → `需求分析中` → `方案设计中` → `待方案确认 (Gate 1)` → `开发中` → `待审查` → `待测试` → `待修复`（双向回流至 `待审查`）→ `待业务验收` → `待最终确认 (Gate 2)` → `已完成`。
  - **关键设计**：`待审查` 与 `待测试` 拆分为两个独立主责状态，`待测试` 严格以代码审查结论「通过」为唯一准入前提，杜绝“边审边测糊涂账”。
- **四大标准工作流**：
  1. `feature`（新功能端到端研发与风险分级裁剪）；
  2. `bugfix`（只读根因分析 RCA + Fail-before-fix 失败测试先行 + 常规/紧急 Hotfix 双轨）；
  3. `change`（C1 轻量补充 / C2 范围变更 / C3 存量规则与契约修订的五维冲击评估）；
  4. `release`（5 项准入硬门槛 + Owner 合入/迁库/上线三项独立唯一授权 + 冒烟补验与人工回退 SOP）。
- **4 个跨 Agent 共享研发 Skill（`skills/`）**：
  - `spec-review`（立项三查、Spec 编写与阶段 A 预审）；
  - `code-review`（非作者阶段 B 审查、`P0/P1/P2` 与 40 位冻结 SHA 绑定）；
  - `testcase-and-verify`（QA 五维 `TC-xxx`、断言有效性复核与 L1~L4 隔离验证）；
  - `bug-repro-fix`（只读 RCA、失败测试先行与最小化零副作用修复）。
  - 所有 Skill 仅沉淀操作方法与检查清单，只引用 `BR-xxx` 编号与规范路径，不复制任何业务规则正文。

### 1.5 L1：零侵入确定性 Harness 门禁

通过配置驱动的纯内置 Node.js 只读引擎 [`check-governance-and-specs.mjs`](../../scripts/harness/check-governance-and-specs.mjs) 与仓库级配置文件 `harness.config.json`，提供四道零侵入、零子进程、零网络、零写盘的自动化硬门禁：

- **Gate 1（生产红线保护）**：历史 SQL 冻结基线 SHA-256 校验 + 受保护参考文件完整性/前 N 行前缀 SHA-256 校验 + 全仓高风险明文凭据扫描；
- **Gate 2（全仓零死链）**：校验所有 `.md` 文件中的行内链接 `[text](path)`、引用式链接 `[id]: path` 与 HTML `<a href="path">` 本地相对路径、大小写精确匹配及 GFM 标题锚点；
- **Gate 3（规则库 SSOT 一致性）**：校验 `BR-<MOD>-<NNN>` 模块前缀匹配、全局唯一零重号及与 `INDEX.md` 双向完整索引；
- **Gate 4（Spec 契约与追溯完整性）**：校验 `spec.md`/`plan.md`/`verification.md` 齐备、全文 `BR-xxx` 引用与「现行规则库 ∪ 草案 BR」对账、转义竖线安全切分的结构化 `AC -> TC` 100% 覆盖、以及基线 + 被审双 40 位 Commit SHA（正式需求自动拦截全零/重复占位 SHA）。

---

## 第 2 章 4-Agent 标准角色编制与防刷屏通信协议

### 2.1 黄金四权分立模型（1 Owner + 4-Agent）

团队将研发全生命周期解耦为 **制定（PM）→ 实现（Tech Lead）→ 审查（Reviewer）→ 测试（QA）→ 拍板（Owner）** 五个互不越权的职能：

| 角色编制 | 建议配置模型特长 | 唯一主责阶段 | 核心交付物 | 绝对禁区（红线边界） |
| --- | --- | --- | --- | --- |
| **Owner（人类）** | 业务决策与风险担责 | `待方案确认`（高风险/新规则）、`待最终确认` | 需求目标、规则签核、合入/迁库/上线唯一授权 | 不需要陷入逐行代码细节，仅在三大高价值节点拍板 |
| **PM-Agent（产品经理 + 项目统筹）** | 长上下文收敛、结构化文档、跨角色编排 | `待分析`、`需求分析中`、`待业务验收`、`已完成` | `spec.md`、`BR-xxx` 规则库、PM 三看板、`delivery-pack.md` | **不修改业务源码/SQL**；不擅自拍板业务规则；不替技术选型；不绕过质量门禁 |
| **TechLead-Agent（技术负责人 + 主力开发）** | 架构设计、工程实现、构建调试 | `方案设计中`、`开发中`（常规）、`待审查`（交叉审查） | `plan.md`、业务代码与单测、工程文档同步、自测证据 | **不自写自审**；不猜测业务口径；不以自测代 QA；不顺手重构或擅引依赖 |
| **Reviewer-Agent（独立技术评审 + 复杂攻坚）** | 深度静态推理、安全/并发漏洞识别、复杂模块实现 | `待审查`（默认唯一主责）、`开发中`（复杂高风险模块） | 阶段 A 方案复核、`verification.md §1` 阶段 B 独立审查报告 | **不自写自审**（承担开发时必须切换 TechLead-Agent 交叉审查）；不替作者改代码；不给无证据 LGTM |
| **QA-Agent（独立测试 + 边界质量把关）** | 边界枚举、负向破坏性测试、断言严密性审计 | `待测试`（唯一主责，以阶段 B「通过」为准入前提） | `BR/AC → TC` 追溯矩阵、断言复核、`verification.md §2~§4` | **不主写被测业务代码**；不自改 `BR/AC`；不把代码阅读当实测；绝不将 `🟡 未验证` 冒充 `🟢 已通过` |

> **职责动态互换机制**：当复杂/高风险模块指派给 `Reviewer-Agent` 担任主开发时，必须在 `plan.md`、`PROJECT_BOARD.md` 与 `BOT_WORKLOAD.md` 中显式将独立 Reviewer 栏切换为 `TechLead-Agent`，确保任何一行生产代码都 100% 满足“非作者独立审查”。

### 2.2 内部点对点对齐协议

为兼顾深度工程协作与高效交付，4-Agent 之间的一切过程性互动必须在**内部点对点任务通道**完成：

1. **派单契约化**：`PM-Agent` 向其他角色派发任务时，必须携带明确的输入文件路径、关联 `BR-xxx` 编号、风险等级、冻结基线 SHA 与期望准出物，禁止模糊口头派单。
2. **往返闭环留痕**：`CR-xxx` 审查退回、`BUG-xxx` 测试退回与修复复审的往返沟通在内部通道完成，结构化结论最终落盘至 `specs/<REQ-ID>-<name>/verification.md`，不向主群外溢中间噪声。
3. **冲突即停规则**：任何成员在编码、审查或测试中遇到业务规则缺失或文档与代码矛盾，必须立即停止猜测实现，向 `PM-Agent` 提交结构化冲突事实（代码现状 vs 文档口径 vs 可选方案），由 `PM-Agent` 收敛后统一升级。

### 2.3 群聊防刷屏铁律（仅三节点发汇总大盘）

Owner 所在的业务主群严格执行**干净通道纪律（Clean Channel Discipline）**，群内仅允许发送以下三类高信噪比消息：

| 触发节点 | 发起人 | 群内消息结构（一屏读完） | Owner 预期动作 |
| :---: | :---: | --- | --- |
| **节点 1：Gate 1 方案审批大盘** | `PM-Agent` | 需求目标摘要 + 风险定级依据 + 新增/变更 `BR-xxx` 草案对照 + 阶段 A 复核结论 + 回滚预案摘要 + 明确拍板选项 | 批准进入开发 / 退回修订 |
| **节点 2：重大阻塞或规则冲突升级** | `PM-Agent` | 标明 `⛔ 已阻塞` 或 `🔴 存在冲突` + 精准事实对比 + 2~3 个备选方案及利弊 + 团队推荐方案（**一题一决策**） | 拍板裁决口径或解除阻塞 |
| **节点 3：Gate 2 终验交付大盘** | `PM-Agent` | 五段式终验交付包摘要（核心交付 + 规则生效对照 + Review/QA 证据与 `🟢/🟡` 透明分区 + 回滚预案 + 唯一授权清单） | 签署业务验收、规则生效、合入/迁库/上线授权 |

---

## 第 3 章 存量生产项目 / 新项目 5 步冷启动 SOP（M0 → M4 实战方法论）

无论是已在企业正式运行多年的存量生产系统，还是从零起步的新项目，均可按以下 **5 步里程碑路线图（M0 → M4）** 平滑落地本框架：

```mermaid
flowchart LR
    M0["Step 1 · M0 基建\n隔离分支 + 6 红线\n角色章程与模板落盘"] --> M1["Step 2 · M1 规则盘点\n四维只读对账建库\n风险备查不顺手改码"]
    M1 --> M2["Step 3 · M2 规范校准\n固化技术栈硬命令\n两阶段审查与首个实战"]
    M2 --> M3["Step 4 · M3 门禁激活\n配置 Harness + SQL 冻结\n挂载 4 个共享 Skill"]
    M3 --> M4["Step 5 · M4 常态化运转\n四大工作流滚动交付\n效能度量与持续演进"]
```

### Step 1（M0 基建）：隔离建仓、宣贯红线与初始化治理骨架

1. **分支隔离**：从主分支切出独立初始化分支（如 `m0-ai-framework-init`），严禁直接在主分支落地改动。
2. **一键初始化或直拷模板包**：按 [`STARTER_KIT_GUIDE.md`](STARTER_KIT_GUIDE.md) 运行一键脚本 `node scripts/init-project.mjs --target <目标仓库>`（或直接复制 `starter-templates/` 下全部 35 份零后缀文件与 `check-governance-and-specs.mjs` 并替换全部 20 项标准模板占位变量）。
3. **保护既有规范**：若为存量仓库，将多智能体入口追加至现有 `AGENTS.md` 末尾（`init-project.mjs` 自动识别并无损追加，**严禁改动原有工程准则正文**），并同步落盘 `CLAUDE.md` 与 `docs/governance/TEAM.md` 明确 6 条生产红线。
4. **M0 准出**：零业务源码/配置/SQL 改动，经独立 Reviewer 复核并由 Owner 确认基线生效。

### Step 2（M1 规则盘点）：存量项目四维只读对账（新项目可裁剪）

> **新项目裁剪说明**：从零开始的全新项目无存量生产代码，Step 2 只需建立空白 `docs/business-rules/INDEX.md`、`CHANGELOG.md` 及首批规划业务域占位表，即可直接进入 Step 3；规则在后续每个真实需求的 Gate 2 验收闭环中持续沉淀。

对于**存量生产系统**，Step 2 是防止 AI 误伤线上核心逻辑最关键的一步：

1. **划分业务域与批次**：先按「高风险核心业务域（第一批）→ 平台基础底座域（第二批）」分批盘点，每域分配 2~6 位大写模块缩写（如 `CORE`、`AUTH`、`ORDER`、`AUDIT`、`SYS`）。
2. **四维只读实证对账**：严禁只读旧文档或只看代码猜测，必须以**严格只读方式**同时交叉核对四个维度：
   - 历史业务文档 / 需求说明；
   - 前后端真实源码（精确到文件名与行号）；
   - 数据库表结构与历史 SQL 迁移脚本；
   - 既有自动化测试与 QA 边界排查视角。
3. **四态分类建档**：逐条写入 `docs/business-rules/modules/<MOD>.md` 并赋予 `BR-<MOD>-<NNN>`：
   - `🟢 已确认`：代码与业务预期一致，且获 Owner 终审签核；
   - `🟡 待确认`：存在待明确边界或运行假设，等待 Owner 确认口径；
   - `🔴 存在冲突 / ⚠️ 已知生产风险备查`：历史文档与代码矛盾，或源码存在已知缺口；
   - `⚪ 已废弃`：已下线或被替代的旧口径，移入模块归档区保留编号备查。
4. **两条存量铁律（务必向全员宣贯）**：
   - **严禁把存量代码 Bug 当生效规则固化**：发现代码缺陷或逻辑矛盾时必须如实标 `🔴` 上报 Owner 裁决，绝不能用“代码就是这么写的”将其洗白为 `🟢 已确认`；
   - **严禁未经专项立项顺手改动在运行生产风险区**：Owner 裁决暂不修复的存量代码风险统一登记在 `INDEX.md` 的「已知生产风险备查台账」中；后续需求仅允许主动避坑，未经专项立项擅自改动者一律在 Review 判 **P0 阻断**。

### Step 3（M2 规范校准）：技术栈硬命令与两阶段审查落地

1. **固化项目真实构建/测试命令**：在 `plan.md` 与 `verification.md` 模板中替换后端测试、前端测试与前端构建命令占位变量（清单见 [`STARTER_KIT_GUIDE.md`](STARTER_KIT_GUIDE.md)），明确禁止使用 `-DskipTests` 或无断言冒烟冒充测试证据。
2. **固化双阶段审查清单**：
   - **阶段 A（编码前方案复核 `A-01`~`A-14`）**：核查需求边界、风险不低报、`BR-xxx` 引用准确性、存量接口契约零破坏、SQL 幂等与回滚脚本、跨模块耦合、已知风险备查区避坑承诺等；
   - **阶段 B（编码后独立审查 `B-01`~`B-08`）**：先验生产 6 红线，再逐文件核查 `BR/AC` 实现映射、权限对称性、并发锁/事务/幂等、SQL 参数化与审计字段、敏感信息脱敏、帮助/工程文档同步、零范围外夹带及自测断言质量。
3. **首需求端到端演练**：先参考本仓库只读四件套样板 [`specs/_examples/REQ-2026-EXAMPLE-01/`](../../specs/_examples/REQ-2026-EXAMPLE-01/spec.md)，再以首个真实生产需求 `REQ-001` 完整跑通 11 状态流水线。

### Step 4（M3 门禁激活）：配置 Harness 引擎与挂载 4 个共享 Skill

1. **部署通用 Harness**：复制 [`check-governance-and-specs.mjs`](../../scripts/harness/check-governance-and-specs.mjs) 至 `scripts/harness/`（`starter-templates/` 已内置开箱可用的 [`harness.config.json`](../../starter-templates/scripts/harness/harness.config.json) 与 4 个通用共享 Skill）。
2. **冻结存量基线（如适用）**：
   - 对存量生产项目：一次性计算历史 SQL 迁移（`V1~V<N>`）的 LF 归一化 SHA-256 写入只读基线清单 JSON，并在 `harness.config.json` 中登记受保护参考文件的 `sha256` / `prefixLinesSha256` 基准；
   - 对全新绿地项目：先将 `sqlBaselineManifest` 设为 `null`，待首个正式版本上线后再冻结首批 SQL 迁移基线。
3. **挂载 4 个共享 Skill**：将 `skills/{spec-review,code-review,testcase-and-verify,bug-repro-fix}/SKILL.md` 接入仓库，并在 `AGENTS.md` / `CLAUDE.md` 中指明调用时机。
4. **验证门禁全绿**：执行 `node scripts/harness/check-governance-and-specs.mjs`，确认 4 项 Gate 全部 `exit code 0` 通过。

### Step 5（M4 日常运转）：四大标准工作流常态化滚动交付

完成 M0~M3 后，日常研发严格按场景选择对应工作流运转，拒绝“一切按心情自由发挥”：

- **新功能研发（`feature`）**：走完整 11 状态与风险分级裁剪；低风险可合并方案确认但**分支隔离、独立审查、Owner 唯一授权合入三条底线绝不豁免**。
- **缺陷修复与紧急止血（`bugfix`）**：强制「只读根因分析（RCA）→ 失败测试先行（Fail-before-fix）→ 最小化零副作用修复」；生产 P0 紧急止血走受控 Hotfix 通道并须在 24 小时内补齐事后复盘与完整回归。
- **需求与规则变更（`change`）**：按 `C1`（措辞/细节微调）、`C2`（进行中需求范围变更）、`C3`（存量已确认 `BR-xxx` 或接口契约修订）分级执行五维冲击评估，先改契约再改代码。
- **发布与回滚（`release`）**：5 项准入硬门槛全部通过后，由 Owner 分别明确授予「合入主分支 / 执行数据库迁移 / 打包上线」三项独立授权；发布后按 `🟡 未验证` 清单逐项完成实机冒烟补验，异常即按预案执行一键回退。

---

## 第 4 章 核心质量度量与防退化机制

多智能体研发最容易出现的退化不是“写不出代码”，而是**用华丽的报告掩盖未验证的假设**。本框架通过四项刚性防退化机制守住生产质量底线：

### 4.1 三组治理概念严格分离（严禁混用）

| 治理概念 | 标准取值 | 判定时机与主体 | 唯一用途 | 典型混用禁区 |
| --- | --- | --- | --- | --- |
| **变更风险等级** | `低风险` / `中风险` / `高风险` | 立项阶段：PM 初评 → Tech Lead 复核 → Owner 确认 | 决定流程门禁深度与 Gate 1 是否须 Owner 签核 | 严禁写成「高风险（P0）」 |
| **缺陷严重级别** | `P0` / `P1` / `P2` | 审查与测试发现实际问题时：Reviewer / QA 判定 | 决定是否阻断状态流转（P0/P1 阻断，P2 不阻断） | 严禁拿风险等级替代缺陷级别 |
| **五态证据标识** | `🟢 已通过` / `🔴 未通过` / `🟡 未验证` / `⚪ 不适用` / `⛔ 已阻塞` | 每个检查项、用例、环境维度逐项标注 | 客观界定已验证事实与覆盖盲区 | **严禁将 `🟡 未验证` 或 `⚪ 不适用` 冒充为 `🟢 已通过`** |

### 4.2 测试断言有效性人工独立复核（根治“假绿测试”）

AI 编写的自动化测试最常见的隐蔽失效是“**只测 HTTP 200 / 无异常抛出，却不验证核心业务字段、数据库持久态、越权零脏写**”。因此 `verification.md §2.1` 强制要求 QA 执行五维断言有效性独立复核：

1. **核心业务规则与计算口径断言**：是否逐字段断言关键业务计算结果、金额/精度/空值口径与状态流转终态；
2. **负向场景与异常拦截断言**：是否断言精确错误码（如 400/403/409）并验证失败后**零脏写副作用**；
3. **边界极值与格式保留断言**：是否覆盖空值、极值、前导零、时区跨日/跨月、导出防公式注入等边界；
4. **角色与数据权限隔离断言**：是否覆盖无权/跨角色/跨租户直调后端接口 403 且无敏感信息泄露；
5. **Mock / 桩件合理性复核**：是否过度 Mock 导致核心被测逻辑被架空；缺陷回归测试是否具备「去掉修复代码必失败」的证伪性。

### 4.3 审查与测试结论绑定双 40 位冻结 Commit SHA

- **防漂移铁律**：`verification.md` 元信息必须同时登记完整的 40 位**基线 Commit SHA**（切出点）与 40 位**被审 Commit SHA**（审查通过的冻结提交）。
- **单提交证据一致性**：QA 必须在 `待审查` 结论为「通过」后，基于**同一个被审冻结 SHA** 执行测试并出具报告；凡发生 `待修复` 改动，必须重新通过阶段 B 审查后，再基于新的冻结 SHA 复测，严禁拼凑跨 Commit 证据。
- **确定性防占位**：Harness Gate 4 对所有正式需求目录（非 `_examples/`）自动拒绝全零、连续重复字符或极低熵的伪造占位 SHA。

### 4.4 常态化轻量效能度量指标与门禁边界

每次需求完成 `已完成` 归档时，PM 在复盘中累计以下 4 项轻量核心指标（不搞繁琐 KPI，只盯质量与返工）：

| 度量指标 | 计算口径 | 健康目标与治理动作 |
| --- | --- | --- |
| **Review 一次通过率** | 阶段 B 首轮直接「通过」的需求数 ÷ 总交付需求数 | 偏低时反查 `plan.md` 与阶段 A 预审漏检项 |
| **P0/P1 门禁拦截率** | 在 Review + QA 阶段拦截的 P0/P1 缺陷数 ÷（拦截数 + 线上逃逸 P0/P1 数） | 追求 100% 拦截；任何线上逃逸 P0/P1 必须补齐防回归单测与检查项 |
| **规则冲突前置发现率** | 在 Gate 1 前发现并裁决的规则冲突数 ÷ 全部规则冲突数 | 越高说明 `spec-review` 立项三查越有效，编码返工越少 |
| **线上回归缺陷数** | 发布后引发存量功能退化的缺陷数量 | 核心生产安全指标，目标恒为 **0** |

> **Harness 自动化门禁边界声明**：`check-governance-and-specs.mjs` 退出码 `0` 是提审、提测与发布的**必要条件而非充分条件**；它确保文档契约、生产红线与结构化追溯无硬伤，但**绝不替代** Reviewer 的代码语义安全审查与 QA 的断言有效性独立复核。

---

## 第 5 章 标准模板包使用指南与新项目 30 分钟接入核对表

### 5.1 模板包套件组成与 35 份零后缀文件清单

本跨项目交付套件由 **核心出版标准总册**（本白皮书 + [`NEW_FEATURE_SPEC_HANDBOOK_V1.md`](NEW_FEATURE_SPEC_HANDBOOK_V1.md) + [`STARTER_KIT_GUIDE.md`](STARTER_KIT_GUIDE.md)）+ **`starter-templates/` 下 35 份零后缀启动模板文件** + **一键初始化脚本 [`init-project.mjs`](../../scripts/init-project.mjs)** + **通用只读门禁脚本 [`check-governance-and-specs.mjs`](../../scripts/harness/check-governance-and-specs.mjs)** 组成。`starter-templates/` 内部已直接采用新项目根目录的真实目录树与真实文件名，**无需重命名、无需手工修改任何相对链接**：

| 序号组 | 模板分类 | 文件数 | `starter-templates/` 相对路径（即目标项目最终路径） | 所属层级 |
| :---: | --- | :---: | --- | :---: |
| 1–2 | 仓库 AI 入口 | 2 | [`AGENTS.md`](../../starter-templates/AGENTS.md) · [`CLAUDE.md`](../../starter-templates/CLAUDE.md)（存量项目 `AGENTS.md` 追加至原文件末尾） | L4 入口 |
| 3–5 | 治理总纲与 Skill 规范 | 3 | [`docs/governance/TEAM.md`](../../starter-templates/docs/governance/TEAM.md) · [`RACI.md`](../../starter-templates/docs/governance/RACI.md) · [`SKILLS_GUIDE.md`](../../starter-templates/docs/governance/SKILLS_GUIDE.md) | L4 治理 |
| 6–9 | 4 角色章程 | 4 | [`roles/product-manager.md`](../../starter-templates/docs/governance/roles/product-manager.md) · [`tech-lead.md`](../../starter-templates/docs/governance/roles/tech-lead.md) · [`reviewer.md`](../../starter-templates/docs/governance/roles/reviewer.md) · [`qa.md`](../../starter-templates/docs/governance/roles/qa.md) | L4 角色 |
| 10–13 | 四大研发工作流 | 4 | [`workflows/feature.md`](../../starter-templates/docs/governance/workflows/feature.md) · [`bugfix.md`](../../starter-templates/docs/governance/workflows/bugfix.md) · [`change.md`](../../starter-templates/docs/governance/workflows/change.md) · [`release.md`](../../starter-templates/docs/governance/workflows/release.md) | L2 流程 |
| 14–18 | 五大环节执行标准 | 5 | [`standards/specification.md`](../../starter-templates/docs/governance/standards/specification.md) · [`development.md`](../../starter-templates/docs/governance/standards/development.md) · [`review.md`](../../starter-templates/docs/governance/standards/review.md) · [`testing.md`](../../starter-templates/docs/governance/standards/testing.md) · [`acceptance.md`](../../starter-templates/docs/governance/standards/acceptance.md) | L2 标准 |
| 19–22 | 单一业务规则库（SSOT） | 4 | [`docs/business-rules/INDEX.md`](../../starter-templates/docs/business-rules/INDEX.md) · [`CHANGELOG.md`](../../starter-templates/docs/business-rules/CHANGELOG.md) · [`MODULE_TEMPLATE.md`](../../starter-templates/docs/business-rules/MODULE_TEMPLATE.md) · [`modules/CORE.md`](../../starter-templates/docs/business-rules/modules/CORE.md)（含开箱种子 `BR-CORE-001`） | L3 规则 |
| 23–25 | PM 三看板 | 3 | [`docs/pm/MILESTONES.md`](../../starter-templates/docs/pm/MILESTONES.md) · [`PROJECT_BOARD.md`](../../starter-templates/docs/pm/PROJECT_BOARD.md) · [`BOT_WORKLOAD.md`](../../starter-templates/docs/pm/BOT_WORKLOAD.md) | L5 看板 |
| 26–30 | Spec 说明与四件套模板 | 5 | [`specs/README.md`](../../starter-templates/specs/README.md) · [`_templates/spec.md`](../../starter-templates/specs/_templates/spec.md) · [`plan.md`](../../starter-templates/specs/_templates/plan.md) · [`verification.md`](../../starter-templates/specs/_templates/verification.md) · [`delivery-pack.md`](../../starter-templates/specs/_templates/delivery-pack.md) | L3 契约 |
| 31–34 | 跨 Agent 通用 4 Skills | 4 | [`skills/spec-review/SKILL.md`](../../starter-templates/skills/spec-review/SKILL.md) · [`code-review/SKILL.md`](../../starter-templates/skills/code-review/SKILL.md) · [`testcase-and-verify/SKILL.md`](../../starter-templates/skills/testcase-and-verify/SKILL.md) · [`bug-repro-fix/SKILL.md`](../../starter-templates/skills/bug-repro-fix/SKILL.md) | L2 技能 |
| 35 | 只读门禁配置 | 1 | [`scripts/harness/harness.config.json`](../../starter-templates/scripts/harness/harness.config.json)（配套引擎 [`check-governance-and-specs.mjs`](../../scripts/harness/check-governance-and-specs.mjs)） | L1 门禁 |

### 5.2 一键初始化命令与 20 项占位变量替换

```bash
# 方式一（推荐）：使用零依赖一键初始化脚本（自动部署 35 份模板 + Harness 引擎 + 替换 20 个占位符 + 存量 AGENTS.md 无损追加）
node scripts/init-project.mjs --target /path/to/your-repo \
  --set PROJECT_NAME="企业订单履约平台" \
  --set REPO_NAME="order-platform"

# 进入目标仓库运行只读门禁，首日即返回 4/4 Gates PASS（exit code 0）
cd /path/to/your-repo
node scripts/harness/check-governance-and-specs.mjs
```

完整 20 项占位符定义、JSON 配置文件用法与手工三步直拷命令见 [`STARTER_KIT_GUIDE.md`](STARTER_KIT_GUIDE.md)。

### 5.3 新项目 30 分钟冷启动接入核对表

| 阶段耗时 | 实操步骤 | 完成核验标准 |
| :---: | --- | --- |
| **0–5 分钟** | 从主分支切出隔离分支 `m0-ai-framework-init`，运行 `node scripts/init-project.mjs --target <repo>` 或按指南复制 35 份模板与门禁引擎 | [ ] `git status` 显示处于独立分支，主分支零改动，目标目录结构完整 |
| **5–15 分钟** | 核查 20 项标准模板占位变量替换结果；存量项目确认原有 `AGENTS.md` 正文零改动且已末尾追加框架入口 | [ ] 全仓搜索未替换双花括号占位变量残留数为 **`0`** |
| **15–22 分钟** | 核查 `scripts/harness/harness.config.json`：新项目默认开箱即用；存量项目按需填入历史 SQL 冻结清单路径与原 `AGENTS.md` 前 N 行 `prefixLinesSha256` | [ ] JSON 语法合法，受保护路径与实际目录大小写 100% 匹配 |
| **22–27 分钟** | 复核初始种子模块 `docs/business-rules/modules/CORE.md`（`BR-CORE-001`）并按需规划首批真实业务域模块与 `docs/pm/PROJECT_BOARD.md` | [ ] `INDEX.md` 与 `modules/*.md` 双向对应，规则编号符合 `BR-<MOD>-<NNN>` |
| **27–30 分钟** | 运行 `node scripts/harness/check-governance-and-specs.mjs` 与 `--json`；由独立 Reviewer 复核 M0 提交并请 Owner 确认启用 | [ ] Harness 4 项 Gate 全部返回 **`exit code 0`**，0 违规，框架正式投入日常运转 |
