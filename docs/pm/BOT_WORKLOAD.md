# Enterprise Reference System 4-Bot 分工与负载看板（BOT_WORKLOAD）

> 定位：团队成员负载与任务派发单一视图 | 维护人：`PM-Agent` | 更新日期：`2026-12-23`
> 配合文档：[`PROJECT_BOARD.md`](PROJECT_BOARD.md) · [`MILESTONES.md`](MILESTONES.md) · [`TEAM.md`](../governance/TEAM.md)

## 1. 当前 4-Bot 状态总览

| Bot 成员 | 固定角色 | 当前负载状态 | 正在执行的任务 | 下一步待派发任务 |
| --- | --- | :---: | --- | --- |
| **`PM-Agent`** | 产品经理 + 项目统筹（PM） | ⚪ 待命 | 已完成 `REQ-2026-001` `spec.md`、`BR-CORE-003~005` 规则登记与双看板更新 | 待独立 QA 建议放行后执行业务预验收并提交 Gate 2 交付包请 `Owner` 拍板 |
| **`TechLead-Agent`** | 技术负责人 + 主力开发（Tech Lead） | ⚪ 待命（已提审） | 已完成 `REQ-2026-001` 冻结代码 `08c2aa9f`（38/38 单测与 4/4 Gates 全绿）并提交 PR `#1` 进入 `待审查` | 若复审或 QA 检出新缺陷则负责修复并重新提审 |
| **`Reviewer-Agent`** | 独立技术评审 + 复杂模块开发（Reviewer） | 🟢 主责中 | 当前唯一主责 `REQ-2026-001`（PR `#1` `待审查` · 冻结代码 `08c2aa9f`）阶段 B 复审（`B-01~B-08`） | 复审签出后移交 `QA-Agent` 执行终轮双签 |
| **`QA-Agent`** | 独立测试 + 边界质量把关（QA） | ⚪ 待命 | 等待 `REQ-2026-001` 冻结代码 `08c2aa9f` 阶段 B 复审签出后准入执行终轮复测 | 对 `08c2aa9f` 与 6/6 CI 矩阵完成终轮验证并签核放行建议 |

---

## 2. 派单与负载平衡原则

1. **高风险编码串行保护**：同一时间每名开发 Bot 至多并行 1 个高风险编码需求，避免分支冲突与上下文污染。
2. **交叉审查显式登记**：当 `Reviewer-Agent` 承担复杂模块主开发时，必须在本看板与 [`PROJECT_BOARD.md`](PROJECT_BOARD.md) 中将独立 Reviewer 栏显式标注为 `TechLead-Agent`。
3. **随状态同步刷新**：每当任务跨状态交接、分支提交或出现 `⛔ 已阻塞` 时，由 `PM-Agent` 同步更新本看板与 [`PROJECT_BOARD.md`](PROJECT_BOARD.md)。
