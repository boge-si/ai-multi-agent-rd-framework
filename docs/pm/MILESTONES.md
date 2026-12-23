# Enterprise Reference System 多智能体研发里程碑路线图（M0–M4）

> 版本：V1.0 | 适用仓库：`ai-multi-agent-rd-framework`（`Enterprise Reference System`） | 维护人：`PM-Agent` | 更新日期：`2026-12-23`

## 1. 里程碑总览

| 里程碑 | 名称 | 核心目标 | 牵头人 | 当前状态 |
| :---: | --- | --- | :---: | :---: |
| **M0** | AI 研发框架与治理基线初始化（`v1.0.0`） | 搭建团队总则、6 条生产红线、RACI、4 角色章程、规则库基线、Spec 模板、PM 三看板、4 个共享 Skill 与只读 Harness | `PM-Agent` | 🟢 已完成 |
| **M1** | V1.1 开源工程化自举升级（`REQ-2026-001` / `v1.1.0`） | 按 4-Bot 自举流程落地 `BR-CORE-003~005`、统一 `npx` CLI（三级预设/五种 IDE 桥接/安全升级）、`node --test` 单测套件、跨平台 CI、100% 社区健康度与中英双语文档 | `Owner`（当前 `待验收` / Gate 2 主责） | 🟡 待验收（PR #1 双签 `🟢 通过` · 冻结代码 `08c2aa9f`） |
| **M2** | 规范校准与首个标准 Spec 生产需求闭环 | 固化技术栈硬命令与两阶段审查清单，跑通 `REQ-001` 11 状态全链路闭环 | 全员协同 | ⚪ 待启动 |
| **M3** | 存量 SQL 冻结基线硬化与全流程自动化校验 | 冻结已发布历史 SQL SHA-256 与受保护基线配置，将 Harness 与四大工作流纳入每次提审必检 | 全员协同 | ⚪ 待启动 |
| **M4** | 常态化多需求滚动交付与效能持续度量 | 按四大工作流常态化交付并跟踪 Review 一次通过率、P0/P1 拦截率、规则冲突率与线上零回归 | `PM-Agent` + `Owner` | ⚪ 待启动 |

---

## 2. 各里程碑准出标准（DoD）

### M0：治理基线初始化
- [ ] `docs/governance/`、`docs/business-rules/`、`specs/_templates/`、`docs/pm/`、`skills/`、`scripts/harness/`、`AGENTS.md`、`CLAUDE.md` 全部就位
- [ ] 零生产业务源码、零依赖配置、零历史 SQL 改动
- [ ] 运行 `node scripts/harness/check-governance-and-specs.mjs` 4 项 Gate 全部 `exit code 0`
- [ ] 通过独立 Reviewer 复核并获 `Owner` 确认基线启用

### M1：业务规则基线确认
- [ ] 核心业务域与平台底座域完成只读对账建档，冲突与存量代码风险均按 `Owner` 裁决登记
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
