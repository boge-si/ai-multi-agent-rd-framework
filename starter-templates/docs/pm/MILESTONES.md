# {{PROJECT_NAME}} 多智能体研发里程碑路线图（M0–M4）

> 版本：V1.0 | 适用仓库：`{{REPO_NAME}}`（`{{PROJECT_NAME}}`） | 维护人：`{{PM_AGENT}}` | 更新日期：`{{INIT_DATE}}`

## 1. 里程碑总览

| 里程碑 | 名称 | 核心目标 | 牵头人 | 当前状态 |
| :---: | --- | --- | :---: | :---: |
| **M0** | AI 研发框架与治理基线初始化 | 搭建团队总则、6 条生产红线、RACI、4 角色章程、规则库基线、Spec 模板、PM 三看板、4 个共享 Skill 与只读 Harness | `{{PM_AGENT}}` | 🟡 进行中 |
| **M1** | 存量业务规则盘点与基线确认（新项目可裁剪） | 对存量模块执行四维只读对账，建档 `BR-xxx` 规则库与已知生产风险备查台账，获 `{{OWNER_NAME}}` 签核 | `{{PM_AGENT}}` 统筹，全员协作 | ⚪ 待启动 |
| **M2** | 规范校准与首个标准 Spec 生产需求闭环 | 固化技术栈硬命令与两阶段审查清单，跑通 `REQ-001` 11 状态全链路闭环 | 全员协同 | ⚪ 待启动 |
| **M3** | 存量 SQL 冻结基线硬化与全流程自动化校验 | 冻结已发布历史 SQL SHA-256 与受保护基线配置，将 Harness 与四大工作流纳入每次提审必检 | 全员协同 | ⚪ 待启动 |
| **M4** | 常态化多需求滚动交付与效能持续度量 | 按四大工作流常态化交付并跟踪 Review 一次通过率、P0/P1 拦截率、规则冲突率与线上零回归 | `{{PM_AGENT}}` + `{{OWNER_NAME}}` | ⚪ 待启动 |

---

## 2. 各里程碑准出标准（DoD）

### M0：治理基线初始化
- [ ] `docs/governance/`、`docs/business-rules/`、`specs/_templates/`、`docs/pm/`、`skills/`、`scripts/harness/`、`AGENTS.md`、`CLAUDE.md` 全部就位
- [ ] 零生产业务源码、零依赖配置、零历史 SQL 改动
- [ ] 运行 `node scripts/harness/check-governance-and-specs.mjs` 4 项 Gate 全部 `exit code 0`
- [ ] 通过独立 Reviewer 复核并获 `{{OWNER_NAME}}` 确认基线启用

### M1：业务规则基线确认
- [ ] 核心业务域与平台底座域完成只读对账建档，冲突与存量代码风险均按 `{{OWNER_NAME}}` 裁决登记
- [ ] 零“把存量代码 Bug 洗白为正式规则”、零未经立项顺手改生产代码

### M2：规范校准与首需求闭环
- [ ] `REQ-001` 完整交付四件套（`spec.md` / `plan.md` / `verification.md` / `delivery-pack.md`）
- [ ] 全程零自写自审、零以自测代 QA、零伪装 `🟡 未验证`

### M3：冻结基线硬化与门禁常态化
- [ ] 已发布 SQL 迁移（如适用）与受保护参考文件均纳入 [`harness.config.json`](../../scripts/harness/harness.config.json) 确定性 SHA-256 保护
- [ ] 四大工作流与 4 个跨 Agent 共享 Skill 投入常态化使用

### M4：常态化效能度量
- [ ] 连续交付 ≥ 3 个标准 Spec 需求且线上 P0 回归缺陷数为 0
- [ ] 规则库、三看板与工程文档保持同步零漂移
