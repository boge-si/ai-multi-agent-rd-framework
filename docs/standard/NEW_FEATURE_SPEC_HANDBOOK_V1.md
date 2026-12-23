# 企业级生产系统 · AI 多智能体新功能研发标准规范总册（V1.0 通用行业出版版）

---

## 出版扉页与版本元信息

| 出版要素 | 正式登记内容 |
| --- | --- |
| **文档编号** | `GOV-HB-V1.0` |
| **正式版本** | **V1.0（行业通用出版版 · 100% 业务解耦）** |
| **发布日期** | `2026-12-23` |
| **适用范围** | 任意已在正式环境运行的企业生产系统（Java/Spring Boot、Node.js/TypeScript、Go、Python、Vue/React 等任意前后端或全栈架构） |
| **参考演进基线** | 存量历史 SQL 冻结基线 `V1~V<N>`（新增变更递增 `V<N+1>__<desc>.sql`）/ 单一业务规则库 `docs/business-rules/`（如 `CORE / AUTH / ORDER / AUDIT` 等域） |
| **最终审批与唯一授权人** | **Owner**（人类产品/业务负责人） |
| **协同角色编制（1 Owner + 4-Agent）** | • **`PM-Agent`（产品经理 + 项目统筹）**：总册编排、[`feature.md`](../governance/workflows/feature.md)、[`specification.md`](../governance/standards/specification.md)、[`acceptance.md`](../governance/standards/acceptance.md)、标杆案例 [`REQ-2026-EXAMPLE-01`](../../specs/_examples/REQ-2026-EXAMPLE-01/spec.md)<br>• **`TechLead-Agent`（技术负责人 + 主力开发）**：[`development.md`](../governance/standards/development.md)（技术方案 `plan.md`、六大生产编码约束与提审自测门禁）<br>• **`Reviewer-Agent`（独立技术评审 + 复杂模块开发）**：[`review.md`](../governance/standards/review.md)（两阶段审查 `A-01~A-14` / `B-01~B-08` 与 `P0/P1/P2` 裁决标准）<br>• **`QA-Agent`（独立测试 + 边界把关）**：[`testing.md`](../governance/standards/testing.md)（前置可测性、五维测试矩阵、断言复核与 L1~L4 隔离验证标准） |

### 权威文件体系地图（SSOT 导航）

```text
docs/standard/                         ← 【核心出版标准总册】
├─ AI_MULTI_AGENT_FRAMEWORK_PLAYBOOK_V1.md ← 五层工程架构白皮书与 5 步冷启动 SOP（M0–M4）
├─ NEW_FEATURE_SPEC_HANDBOOK_V1.md     ← 【本总册】一册通读：总纲 + 权责 + 流程 + 五大标准精要 + 防雷方法论 + 样板导读 + 15项核对单
└─ STARTER_KIT_GUIDE.md                ← 新项目 30 分钟快速接入指南、35 份零后缀模板清单与 20 项占位变量表

docs/governance/                       ← 【组织治理、工作流与五大标准活样板】
├─ TEAM.md                             ← 团队组织总则、企业生产 6 条硬红线、七条协作铁律与争议升级
├─ RACI.md                             ← 全生命周期 RACI 职责矩阵与 11 状态标准流转定义
├─ SKILLS_GUIDE.md                     ← 跨 Agent 共享 Skill 规范与零业务规则正文复制铁律
├─ roles/                              ← 4 角色章程（product-manager / tech-lead / reviewer / qa）
├─ workflows/                          ← 四大研发工作流全家桶（新功能 / 缺陷修复 / 变更 / 发布回滚）
│  ├─ feature.md                       ← 新功能端到端 11 状态编排规范与风险分级裁剪细则
│  ├─ bugfix.md                        ← 缺陷只读 RCA、防回归失败测试先行、常规/Hotfix 双轨修复规范
│  ├─ change.md                        ← 需求变更（C1/C2/C3）五维冲击评估与存量规则修订受控规范
│  └─ release.md                       ← 5 项准入硬门槛、Owner 三项独立唯一授权、冒烟补验与人工回退 SOP
└─ standards/                          ← 五大专业环节执行标准全文
   ├─ specification.md                 ← 阶段 1：立项三查、规则冲突核查与 Spec 编写标准
   ├─ development.md                   ← 阶段 2：plan.md 四要素、六大生产编码约束与提审自测标准
   ├─ review.md                        ← 阶段 3：两阶段独立审查（A-01~A-14 / B-01~B-08）与 P0/P1/P2 裁决标准
   ├─ testing.md                       ← 阶段 4：Shift-Left QA、五维用例、断言复核与 L1~L4 证据规范
   └─ acceptance.md                    ← 阶段 5：业务预验收、Gate 2 终验交付包与规则归档闭环标准

skills/                                ← 跨 Agent 共享研发技能（零业务规则正文复制）
├─ spec-review/SKILL.md                ← 立项三查、Spec 编写与阶段 A（A-01~A-14）预审技能
├─ code-review/SKILL.md                ← 非作者阶段 B（B-01~B-08 + P0/P1/P2 + 40 位 SHA）审查技能
├─ testcase-and-verify/SKILL.md        ← QA 五维 TC-xxx、断言复核与 L1~L4 隔离验证技能
└─ bug-repro-fix/SKILL.md              ← 只读 RCA、Fail-before-fix 失败测试先行与最小化修复技能

scripts/
├─ init-project.mjs                    ← 纯 Node 内置零依赖一键项目初始化脚本
└─ harness/                            ← 零侵入纯内置 Node 配置驱动只读治理与契约门禁引擎
   ├─ check-governance-and-specs.mjs   ← Gate 1~4 通用只读校验引擎（零硬编码、零子进程、支持 --config / --spec / --json）
   ├─ harness.config.json              ← 仓库级只读门禁配置（受保护基线 SHA-256、SQL 基线路径与凭据正则）
   └─ README.md                        ← 门禁契约、退出码（0/1/2）、安全放置警告与边界免责声明

docs/business-rules/                   ← 单一业务规则库（SSOT）
├─ INDEX.md                            ← 全站业务域总索引与 §6 已知生产风险备查总表
├─ CHANGELOG.md                        ← 业务规则变更审计台账
├─ MODULE_TEMPLATE.md                  ← 新建业务域规则文件标准模板
└─ modules/CORE.md                     ← 通用企业参考规则模块（BR-CORE-001 / BR-CORE-002）

specs/
├─ README.md & _templates/             ← 单次需求 Spec / Plan / Verification / Delivery-Pack 标准模板
└─ _examples/REQ-2026-EXAMPLE-01/      ← 【通用行业标杆四件套】企业审计与计量账本按月度导出 CSV 报表
```

> **快速跳转入口**：
> - 工作流全家桶：[`feature.md`](../governance/workflows/feature.md) · [`bugfix.md`](../governance/workflows/bugfix.md) · [`change.md`](../governance/workflows/change.md) · [`release.md`](../governance/workflows/release.md)
> - 共享研发技能：[`spec-review`](../../skills/spec-review/SKILL.md) · [`code-review`](../../skills/code-review/SKILL.md) · [`testcase-and-verify`](../../skills/testcase-and-verify/SKILL.md) · [`bug-repro-fix`](../../skills/bug-repro-fix/SKILL.md)
> - 只读治理与 Spec 校验引擎：[`check-governance-and-specs.mjs`](../../scripts/harness/check-governance-and-specs.mjs)（说明 [`README.md`](../../scripts/harness/README.md)）
> - 跨项目通用白皮书与 30 分钟接入指南：[`AI_MULTI_AGENT_FRAMEWORK_PLAYBOOK_V1.md`](AI_MULTI_AGENT_FRAMEWORK_PLAYBOOK_V1.md) · [`STARTER_KIT_GUIDE.md`](STARTER_KIT_GUIDE.md)

---

## 第一篇：总纲与企业生产系统 6 条最高安全红线

本总册针对**已在企业正式环境运行的生产系统**制定。任何提效约定与个人习惯均不得凌驾于以下 **6 条最高生产红线**（详见 [`TEAM.md` §2](../governance/TEAM.md#2-企业生产系统-6-条硬红线最高优先级)）：

1. **主分支与生产环境绝对隔离**：严禁直接改动受保护主分支（如 `main`）；严禁直连写入生产数据库；已合入主分支的历史 SQL 迁移脚本（`V1~V<N>`）**永久只读**；新增表结构必须新建递增版本迁移（`V<N+1>__<desc>.sql`）并附可验证独立回滚脚本。
2. **全分支隔离、先审后合**：一切改动（含治理与规范文档）必须在独立 `worktree` / 功能分支完成，经非作者独立审查、独立测试验证并获 `Owner` 批准后方可合入主分支（纯文档且零代码与配置改动的提交，独立测试按规范标 `⚪ 不适用`，合入主分支仍须 `Owner` 唯一授权）。
3. **存量生产逻辑零破坏保护**：线上运行模块、[`docs/business-rules/INDEX.md`](../business-rules/INDEX.md) 既有规则及历史只读生产规则基线受最高优先级保护；凡触及存量接口契约、表结构、核心业务公式、权限或外部系统写回的变更一律按**高风险**门禁管控。
4. **严禁顺手重构与擅自引依赖**：绝不借新功能开发顺手重构范围外代码，绝不未经 `Owner` 专项立项顺手修改 [`INDEX.md` §6](../business-rules/INDEX.md#6-已知生产风险备查与终审裁决总表) 已知生产风险备查点，绝不擅自引入未经审批的新框架或第三方库。
5. **敏感凭证与企业数据红线**：严禁打印、提交或外传任何密钥/Token/Webhook/明文密码；严禁在测试环境写入或污染企业真实生产业务数据。
6. **唯一授权制**：合入主分支、执行生产数据库迁移、打包与正式上线，**唯一授权人只有人类 `Owner`**。

### 三组核心治理概念严格区分（严禁混用）

| 治理概念 | 标准取值 | 判定主体与时机 | 唯一用途 | 严禁出现的混用错误 |
| --- | --- | --- | --- | --- |
| **变更风险等级** | `低风险` / `中风险` / `高风险` | 立项阶段：PM 初评 → Tech Lead 复核 → Owner 确认 | 决定流程门禁深度与是否须 Owner Gate 1 签核 | 禁止写成「高风险（P0）」或用 P0/P1/P2 标需求风险 |
| **缺陷严重级别** | `P0` / `P1` / `P2` | 审查/测试发现实际问题时：Reviewer / QA 判定 | 决定是否阻断流转（P0/P1 阻断，P2 不阻断） | 禁止用风险等级替代缺陷级别 |
| **五态证据标识** | `🟢 已通过` / `🔴 未通过` / `🟡 未验证` / `⚪ 不适用` / `⛔ 已阻塞` | 每一测试项、核验项逐条标注 | 客观界定已验证事实与覆盖盲区 | **严禁将 `🟡 未验证` 或 `⚪ 不适用` 冒充为 `🟢 已通过`** |

---

## 第二篇：多智能体组织权责（4 角色边界与 RACI 核心矩阵）

团队实行 **1 名人类最终拍板人（`Owner`）+ 4 名职责解耦的 AI 专职成员** 五权分立机制（完整章程见 [`roles/`](../governance/roles/product-manager.md) 与 [`RACI.md`](../governance/RACI.md)）：

### 2.1 四角色核心边界卡

| 角色编制 | 唯一主责阶段 | 核心交付物 | 绝对禁区（明确不做） |
| --- | --- | --- | --- |
| **`PM-Agent`**<br>产品经理 + 项目统筹（PM） | `待分析`、`需求分析中`、`待业务验收`、`已完成` | `spec.md`、业务规则库 `BR-xxx`、PM 三看板、Gate 2 终验交付包 | 不改业务源码与 SQL；不擅自拍板业务规则；不替技术选型；不绕过审查与测试门禁 |
| **`TechLead-Agent`**<br>技术负责人 + 主力开发（Tech Lead） | `方案设计中`、`开发中`（常规）、`待审查`（交叉审 Reviewer 代码） | `plan.md`、规范源码与单测、用户手册与工程文档同步、提审自测证据 | 不自写自审；不猜测业务口径；不以自测替代 QA；不顺手重构或擅引依赖 |
| **`Reviewer-Agent`**<br>独立技术评审 + 复杂模块开发（Reviewer） | `待审查`（默认唯一主责）、`开发中`（复杂高风险模块攻坚） | 阶段 A 方案复核、`verification.md §1` 阶段 B 独立审查报告 | 不自写自审（写代码时由 `TechLead-Agent` 交叉审查）；不替作者改代码；不给无证据 LGTM |
| **`QA-Agent`**<br>独立测试 + 边界把关（QA） | `待测试`（唯一主责，以阶段 B「通过」为准入前提） | `BR/AC → TC` 追溯矩阵、断言有效性独立复核、`verification.md §2~§4` | 不主写被测业务代码；不自改 `BR/AC`；不把代码阅读当实测；不隐瞒 `🟡 未验证` |

### 2.2 关键决策点 RACI 速查矩阵

| 关键活动 | Owner | `PM-Agent` | `TechLead-Agent` | `Reviewer-Agent` | `QA-Agent` |
| --- | :---: | :---: | :---: | :---: | :---: |
| 需求立项与 `spec.md`（含 `AC-xxx`、风险评级） | **A** | **R** | C | C | C |
| `BR-xxx` 业务规则最终口径确认（`🟢`/`⚪`） | **A / R** | C | I | I | I |
| 技术方案 `plan.md` 与阶段 A 复核（Gate 1） | **A**（高风险/新规则） | C（中低统筹） | **R**（方案提交） | **R**（阶段 A 复核） | C（可测性预判） |
| 隔离分支受控编码与提审自测 | I | I | **R / A**（常规） | **R / A**（复杂） | I |
| 阶段 B 独立 Code Review（`待审查`） | I | I | C（交叉时 **R/A**） | **R / A**（默认） | I |
| 五维独立测试与断言复核（`待测试`） | I | C | C | I | **R / A** |
| 业务预验收与 Gate 2 交付包汇总 | I | **R / A** | C | I | C |
| 最终验收、P1 豁免、合入主分支与发布上线 | **A / R** | C | I | I | C |

---

## 第三篇：新功能 11 状态端到端工作流与风险分级裁剪

完整逐节点细则见 [`docs/governance/workflows/feature.md`](../governance/workflows/feature.md)。

### 3.1 11 状态标准流水线与双 Owner 关口（Gate 1 / Gate 2）

```mermaid
flowchart LR
    S1["1. 待分析\n(PM-Agent)"] --> S2["2. 需求分析中\n(PM-Agent)"]
    S2 --> S3["3. 方案设计中\n(TechLead-Agent)"]
    S3 --> S4["4. 待方案确认\n[Owner Gate 1]"]
    S4 -- 冲突/退回 --> S2
    S4 -- 方案退回 --> S3
    S4 -- 签核通过 --> S5["5. 开发中\n(TechLead / Reviewer)"]
    S5 --> S6["6. 待审查\n(独立 Reviewer)"]
    S6 -- Review 退回(P0/P1) --> S8["8. 待修复\n(原代码作者)"]
    S6 -- 结论=通过 --> S7["7. 待测试\n(QA-Agent)"]
    S7 -- 检出 P0/P1 或断言无效 --> S8
    S8 -- 修复+复跑自测 --> S6
    S7 -- 建议放行 --> S9["9. 待业务验收\n(PM-Agent)"]
    S9 -- 业务偏差 --> S8
    S9 -- 预验收通过 --> S10["10. 待最终确认\n[Owner Gate 2]"]
    S10 -- Owner 退回整改 --> S8
    S10 -- Owner 唯一授权 --> S11["11. 已完成\n(PM 归档闭环)"]
```

### 3.2 11 状态准入 / 准出硬门禁速查表

| 序号 | 状态 | 唯一主责 | 核心准入条件 | 核心硬性准出条件（Exit Gate） |
| :---: | --- | --- | --- | --- |
| 1 | `待分析` | `PM-Agent` | Owner 提出目标并录入看板 | 分配 `REQ-ID`，识别前置依赖 |
| 2 | `需求分析中` | `PM-Agent` | 创建 `specs/<REQ-ID>-<name>/` | 「三查」留痕完成、`spec.md` 满足 8 项标准、技术/QA 预审闭环 |
| 3 | `方案设计中` | `TechLead-Agent` | `spec.md` 通过内部预审 | `plan.md` 四要素齐备、100% 映射 `BR/AC`、含可验证回滚方案 |
| 4 | `待方案确认` | **`Owner`（Gate 1）** / PM | `spec.md` + `plan.md` 齐备 | 阶段 A（`A-01~A-14`）通过；高风险或含新/改 `BR-xxx` 获 **`Owner` 书面签核** |
| 5 | `开发中` | `TechLead-Agent` / `Reviewer-Agent` | Gate 1 签核 + 独立 `worktree` 分支 | 变更 ⊆ `plan.md`、自测命令全 `🟢`、工程与用户文档同步、附双 40 位 SHA |
| 6 | `待审查` | 独立 Reviewer | `开发中` 准出 + 完整自测证据 | 阶段 B（`B-01~B-08`）0 P0 / 0 P1，显式签发结论为 **`通过`** |
| 7 | `待测试` | `QA-Agent` | **阶段 B 结论「通过」** + 冻结 SHA | 五维 `TC-xxx` 与断言复核完成、0 未闭环 P0/P1、五态证据完整、出具 `🟢 建议放行` |
| 8 | `待修复` | 原代码作者 | 携带 `CR-xxx`/`BUG-xxx` 退回 | 全部阻断项修复 + 补防回归单测 + 复跑自测 → **必先回流 `待审查` 复审** |
| 9 | `待业务验收` | `PM-Agent` | `待审查` 与 `待测试` 均独立准出 | 6 大业务预验收核验全部通过，生成 Gate 2 终验交付包与规则入库草案 |
| 10 | `待最终确认` | **`Owner`（Gate 2）** | PM 提交 Gate 2 终验交付包 | Owner 书面批准验收、规则生效及分支合入/迁库/发布指令（唯一授权） |
| 11 | `已完成` | `PM-Agent` | Owner Gate 2 批准并完成处置 | `BR-xxx` 入库转 `🟢` + `CHANGELOG.md` + 归档四件套 + 刷新 PM 三看板 |

### 3.3 风险分级裁剪与不可豁免底线

- **就高不就低定级**：凡涉及**存量接口契约、SQL DDL 迁移、核心业务公式与联动、权限/多租户数据隔离、外部系统集成写回、修改/废弃既有 `BR-xxx` 或触及 `INDEX.md §6` 风险区**，一律定为 **`高风险`**；不触碰上述红线的独立局部新增为 **`中风险`**；纯文档/文案/静态微调为 **`低风险`**。
- **三条绝对不可豁免底线**（低/中/高风险一律强制执行）：① 独立 `worktree` / 功能分支隔离（禁改主分支）；② 非作者独立 Code Review（禁自写自审）；③ **`Owner` 唯一授权合入主分支与发布上线**。

### 3.4 4-Agent 内部协同与群内三节点汇报纪律
- **内部对齐不上群**：代码排查、字段核对、`CR/BUG` 往返在内部点对点渠道完成，严禁向 Owner 主群刷屏。
- **群内只发三件事**：① **Gate 1 方案确认决策包**；② **无法内部化解的 `⛔ 已阻塞` / `🔴 存在冲突` 升级预警**（一题一决策，附选项利弊与推荐）；③ **Gate 2 终验交付包与唯一授权申请**。

---

## 第四篇：五大专业环节执行标准精要与索引

### 4.1 需求分析与 Spec 契约标准（`PM-Agent` 主责）
> 全文规范：[`docs/governance/standards/specification.md`](../governance/standards/specification.md)

| 硬性条款 | 核心执行要求 |
| --- | --- |
| **立项必做「三查」** | ① 查 [`INDEX.md`](../business-rules/INDEX.md) 既有 `BR-xxx` 与存量只读规则文档；② 查 [`INDEX.md` §6](../business-rules/INDEX.md#6-已知生产风险备查与终审裁决总表) 已知生产风险备查台账并定避坑约束；③ 查用户操作手册、接口文档与现有菜单/权限字典影响面 |
| **规则受控分表** | 既有规则**只引编号不复制正文**；纯新增规则预占序号标 `🟡 待确认（草案）`；修改/废弃既有规则单列冲突影响表并自动升为高风险报 `Owner` Gate 1 先行拍板 |
| **好 Spec 8 项标准** | 可衡量目标 · 必含「明确不做」 · 角色与数据多维权限 · 中英对齐字段契约 · 三查与 `BR` 严密引用 · 边界/异常/幂等定义 · 每条 `AC-xxx` 绑定确定性验证方式 · 风险依据与文档同步声明 |

### 4.2 技术方案设计与编码自测标准（`TechLead-Agent` 主责）
> 全文规范：[`docs/governance/standards/development.md`](../governance/standards/development.md)

| 硬性条款 | 核心执行要求 |
| --- | --- |
| **`plan.md` 四大必含要素** | ① 基准 SHA、范围外事项与前后端组件/接口复用清单；② 接口契约（中英对齐）、事务/缓存与外部调用容错；③ 对照 `INDEX.md §6` 逐项记录已知风险适用性、规避措施与回归用例；④ 实施顺序、兼容性、可验证回退与高风险 `Owner` 预签 |
| **生产编码六大约束** | ① 独立分支禁顺手重构与擅引依赖；② 方法级后端鉴权与前端权限控件同码对称 + 数据范围隔离；③ 外部集成与异步写入须做幂等与写后状态核验；④ 审计注解方法签名禁放不可序列化原生响应流对象且主动脱敏个人敏感字段；⑤ 历史 SQL 迁移 `V1~V<N>` 永久只读，新增 `V<N+1>__<desc>.sql` 附独立回滚脚本并在隔离库验证；⑥ UI 交互或接口变动同步更新用户手册、接口文档与 `CHANGELOG.md` |
| **提审最低自测门禁** | 按项目实际技术栈执行后端单元测试、前端单元测试、类型检查与构建、以及 `node scripts/harness/check-governance-and-specs.mjs`；仅打包跳过测试（如 `-DskipTests`）**绝不可充当测试证据** |

### 4.3 两阶段独立架构评审与代码审查标准（`Reviewer-Agent` 主责）
> 全文规范：[`docs/governance/standards/review.md`](../governance/standards/review.md)

| 硬性条款 | 核心执行要求 |
| --- | --- |
| **独立性铁律** | 绝不自写自审（`Reviewer-Agent` 主开发时切换 `TechLead-Agent` 交叉审查）；只审不改；不越权定业务口径；结论绑定双 40 位冻结 Commit SHA；禁无证据 LGTM |
| **两阶段门禁不可合并** | • **阶段 A（编码前 `A-01`~`A-14`）**：严查需求边界、风险不低报、`BR` 引用、存量契约零破坏、SQL 幂等与回滚、跨模块耦合、`INDEX.md §6` 风险备查区禁顺手修复等 14 项；<br>• **阶段 B（编码后 `B-01`~`B-08`）**：先验生产 6 红线，再逐文件核查 `BR/AC` 映射、权限对称与数据隔离、并发锁/事务/幂等、SQL 参数化与审计字段、敏感脱敏与防注入、文档手册同步、零夹带、自测断言与五态证据 |
| **`P0/P1/P2` 与三态签发** | 任意 P0（含仅前端隐藏后端无鉴权、擅改历史冻结 SQL 或未立项风险备查区、未审批依赖）或逻辑/权限/SQL/测试类 P1 一律 **`退回`**；「有条件通过」仅限 ≤2 项纯文字/注释类 P1 且停留在当前状态待复核转为 **`通过`** 后方可进入 `待测试`；留痕编号 `CR-<REQ-ID>-R<n>` |

### 4.4 独立测试、断言复核与生产隔离验证标准（`QA-Agent` 主责）
> 全文规范：[`docs/governance/standards/testing.md`](../governance/standards/testing.md)

| 硬性条款 | 核心执行要求 |
| --- | --- |
| **前置介入与独立红线** | QA 不主写业务代码、不自改 `BR/AC`、不把代码阅读当实测；阶段 A 提前拦回不可测 `AC-xxx`；`待测试` 仅在阶段 B 结论「通过」后基于同一冻结 40 位 SHA 签发 |
| **编号与五维必测矩阵** | 用例编号 `TC-<REQ-ID>-<三位序号>`，测试代码注释携带 `[BR-xxx][AC-xxx]` 标签；必测五维：① 正向主路径；② 负向与极值（空值/前导零/精度/未知禁记零/CSV 公式注入 `= + @ - \t \r`）；③ 权限对称与多租户/数据范围隔离；④ 幂等、并发锁与外部超时不盲目重发；⑤ 存量规则与 `INDEX.md §6` 风险区回归 |
| **断言有效性独立复核** | 正向必须断言核心字段、持久态/审计记录与写回载荷；负向/越权必须断言精确错误码（400/403）与**零脏写副作用**；缺陷回归单测须具备「去修复必失败」证伪性；浅层 HTTP 200 测试直接判 P1 退回 |
| **L1~L4 隔离验证与复测闭环** | 严禁连生产库或触发真实外部发送；按 L1（单测）→ L2（Mock 集成）→ L3（本地隔离库）→ L4（无头浏览器/界面）分层留证，未触达项必标 `🟡 未验证` 与实机补验步骤；缺陷编号 `BUG-<REQ-ID>-<序号>`，修复后须**重新通过阶段 B 审查**再基于新冻结 SHA 复测，禁跨 Commit 拼证据 |

### 4.5 业务预验收、唯一授权发布与规则归档标准（`PM-Agent` 主责 / `Owner` 终裁）
> 全文规范：[`docs/governance/standards/acceptance.md`](../governance/standards/acceptance.md)

| 硬性条款 | 核心执行要求 |
| --- | --- |
| **6 大业务预验收必检** | ① `AC-xxx` 100% 映射且冻结 SHA 一致、断言复核全通过、0 未闭环 P0/P1；② 新增/变更 `BR-xxx` 与代码实测 100% 一致；③ 用户手册、接口文档与变更日志已同步；④ 生产 6 条红线零违背；⑤ 回滚方案可执行；⑥ `🟢/🟡` 边界透明无伪装 |
| **Gate 2 终验交付包** | 固定五段式：一页纸交付摘要 + 业务规则变更对照 + 审查与测试证据摘要（含 `🟢/🟡` 分区） + 已知限制与一键回滚预案 + 请 `Owner` 三项独立唯一授权拍板清单 |
| **4 步归档闭环** | 获 `Owner` 书面批准并完成处置后：① 规则入库 `modules/<MOD>.md` 转 `🟢 已确认` + 刷新 `INDEX.md` + 顶部追加 `CHANGELOG.md`；② 固化 `specs/<REQ-ID>-<name>/` 四件套；③ 刷新 `docs/pm/{PROJECT_BOARD,BOT_WORKLOAD,MILESTONES}.md`；④ 记录 4 项轻量效能复盘指标 |

---

## 第五篇：存量业务规则建库与已知生产风险防雷方法论

### 5.1 业务域拆分与 SSOT 编号治理示范

企业项目接入时，按「高风险核心业务域 → 平台基础底座域」切分 `docs/business-rules/modules/<MOD>.md`，以下为通用参考域划分示例（本仓库活样板已内置 `CORE` 域）：

| 典型业务域分类 | 推荐模块缩写 | 典型规则覆盖范围 |
| :---: | :---: | --- |
| **公共底座域** | `CORE` | 权限对称、敏感脱敏、防公式注入导出、统一错误处理与审计留痕（本仓库示范：[`modules/CORE.md`](../business-rules/modules/CORE.md)） |
| **认证与权限域** | `AUTH` | 登录态/Token 生命周期、多租户与组织数据范围隔离、RBAC 鉴权策略 |
| **核心交易域** | `ORDER` / `PAY` | 状态机流转、金额精度、库存/幂等锁、对账与跨系统回调规则 |
| **审计与运维域** | `AUDIT` / `SYS` | 计量账本、操作审计、参数字典、任务调度与限流降级口径 |

### 5.2 已知生产风险备查台账（`INDEX.md §6`）防雷铁律

在存量生产系统中，经常存在“已识别出历史代码缺口或框架边界，但经 Owner 权衡风险后裁决**暂不改动在线运行代码、仅作长期备查**”的情况。本框架通过 [`INDEX.md` §6](../business-rules/INDEX.md#6-已知生产风险备查与终审裁决总表) 建立统一防雷机制：

1. **只读登记、不洗白**：凡历史代码与文档矛盾或存在已知缺口，必须如实标 `🔴` 或 `⚠️ 已知生产风险备查` 并记录精确源码位置与 Owner 裁决结论，严禁将其粉饰为 `🟢 已确认` 正常规则。
2. **需求三查必核、方案必写规避**：每次新需求在 `spec.md §0` 与 `plan.md §1` 必须逐项核查 `INDEX.md §6`（例如本仓库示范项 `RISK-CORE-01`：历史审计切面禁止传入原生 HTTP Response 流对象，因此所有新增导出接口须统一返回 `ResponseEntity<byte[]>`）。
3. **禁顺手改码红线**：未经 `Owner` 专项立项审批，任何角色**严禁在普通需求中顺手修复 `INDEX.md §6` 备查区代码**；违者在阶段 A/B 审查中一律直接判 **P0 阻断**。

---

## 第六篇：新功能标准交付四件套行业标杆案例导读

为了让人类负责人与所有 AI Agent 拥有开箱可参照的完整写法，本总册配套一套 100% 通用脱敏的**只读标准演示四件套**（`REQ-2026-EXAMPLE-01`「企业审计与计量账本按月度导出 CSV 报表」，可通过 `node scripts/harness/check-governance-and-specs.mjs --spec specs/_examples/REQ-2026-EXAMPLE-01` 实测 4/4 Gates 全绿）：

| 四件套文件 | 演示阶段与主责 | 重点示范内容 |
| --- | --- | --- |
| [`spec.md`](../../specs/_examples/REQ-2026-EXAMPLE-01/spec.md) | 需求分析（`PM-Agent`） | 立项「三查」留痕（含 `RISK-CORE-01` 避坑约束）、只引 `BR-CORE-001/002` 不复制正文、预占草案 `BR-CORE-003`、中英对齐 10 列 CSV 契约与 5 条可测试 `AC-001~005` |
| [`plan.md`](../../specs/_examples/REQ-2026-EXAMPLE-01/plan.md) | 方案设计（`TechLead-Agent`） | 复用 `CsvExportUtil.write()` 与 `ResponseEntity<byte[]>`（精准规避 `RISK-CORE-01`）、零 DDL、`BR/AC` 实现映射、一键回滚预案与阶段 A 评审通过记录 |
| [`verification.md`](../../specs/_examples/REQ-2026-EXAMPLE-01/verification.md) | 独立审查与测试（`Reviewer-Agent` + `QA-Agent`） | 双 40 位参考冻结 SHA、阶段 B 审查 `CR-REQ-2026-EXAMPLE-01-R1/R2`（`B-01~B-08` 矩阵 + P1 `CR-001` 退回与复审闭环）、QA `TC-REQ-2026-EXAMPLE-01-001~006` 100% 覆盖 `AC-001~005`、五维断言复核与 `TC-006` 真实 MySQL 8.0 如实标 `🟡 未验证` |
| [`delivery-pack.md`](../../specs/_examples/REQ-2026-EXAMPLE-01/delivery-pack.md) | 业务预验收与 Gate 2（`PM-Agent` → `Owner`） | 一页纸交付摘要、`BR-CORE-003` 规则入库对照、审查/测试证据与 `🟢/🟡` 透明分区、一键回滚预案与 `Owner` 三项独立唯一授权拍板清单 |

---

## 附录：新功能投产前 15 项一页纸总核对单（Master Go-Live Checklist）

> 任何新功能提交 `Owner` Gate 2 终验与申请合入受保护主分支前，PM 须逐项确认以下 15 项全部过关（任一亮红即拦截）：

| 编号 | 核对领域 | 投产前硬核对项 | 责任核验人 |
| :---: | --- | --- | :---: |
| **01** | 分支隔离 | 全程在独立 `worktree` / 功能分支开发，主分支零直接改动，`git diff <base>..<head> --stat` ⊆ `plan.md` 声明清单 | Reviewer / PM |
| **02** | 立项与规则 | `spec.md` 已完成立项「三查」、既有 `BR-xxx` 仅引用不复制正文、无未裁决的 `🟡/🔴` 口径被擅自写死 | PM / Reviewer |
| **03** | 风险台账 | 已逐项核查 `INDEX.md §6` 已知生产风险备查总表，**零未经 `Owner` 专项立项的顺手修改** | Tech Lead / Reviewer |
| **04** | Gate 1 签核 | 阶段 A（`A-01~A-14`）已通过；高风险或涉及新增/修改 `BR-xxx` 已获 `Owner` 书面签核方案 | Reviewer / PM |
| **05** | 权限与隔离 | 后端方法级鉴权与前端权限控件同码对称、多租户/数据范围隔离已通过越权 403 实测且零数据泄露 | Tech Lead / QA |
| **06** | 审计与安全 | 关键写/导出操作挂方法级审计注解（禁放原生响应流参数）、密钥/Token/个人敏感字段零明文泄露、CSV 导出防公式注入 | Reviewer / QA |
| **07** | SQL 与数据 | 历史冻结迁移（`V1~V<N>`）零改动；若含新增迁移（`V<N+1>__<desc>.sql`），审计字段齐全、附独立可验证回滚脚本并已在隔离库完成升/回滚验证 | Tech Lead / Reviewer |
| **08** | 并发与外部 | 事务内无远程调用、防重复提交与并发锁有序、外部超时/未知态不盲目重发、外部写入有状态核验 | Reviewer / QA |
| **09** | 零夹带依赖 | 零范围外顺手重构、零未经审批的新增依赖或框架引入 | Reviewer |
| **10** | 手册与文档 | UI 交互或接口变动已同批同步用户操作手册、接口文档与变更日志；无变动已显式声明「手册无需更新」 | Tech Lead / PM |
| **11** | 独立审查 | 阶段 B（`B-01~B-08`）由**非作者独立 Reviewer** 完成并显式签发 **`通过`**（0 P0 / 0 P1），记录于 `verification.md §1` | Reviewer |
| **12** | 独立测试 | QA 基于**审查通过的同一 40 位冻结 SHA** 完成五维 `TC-xxx` 与**断言有效性独立复核**（0 未闭环 P0/P1），出具 `🟢 建议放行` | QA |
| **13** | 证据透明 | `verification.md §4` 严格区分 `🟢 已通过` 与 `🟡 未验证`，绝无把内存库/Mock 冒充真实生产同构环境或外部送达 | QA / PM |
| **14** | 回滚预案 | 一键回滚方案（代码 `git revert` 与 SQL 保数据回滚预案）与最终提交一致且可执行 | Tech Lead / PM |
| **15** | 唯一授权 | 已提交标准 Gate 2 终验交付包，获 **`Owner` 书面批准**后再执行合入主分支、数据库迁移、打包上线与规则/看板归档闭环 | **`Owner`** / PM |
