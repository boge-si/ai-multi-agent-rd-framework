# Enterprise Reference System 4-Bot 分工与负载看板（BOT_WORKLOAD）

> 定位：团队成员负载与任务派发单一视图 | 维护人：`PM-Agent` | 更新日期：`2026-12-23`
> 配合文档：[`PROJECT_BOARD.md`](PROJECT_BOARD.md) · [`MILESTONES.md`](MILESTONES.md) · [`TEAM.md`](../governance/TEAM.md)

## 1. 当前 4-Bot 状态总览

| Bot 成员 | 固定角色 | 当前负载状态 | 正在执行的任务 | 下一步待派发任务 |
| --- | --- | :---: | --- | --- |
| **`PM-Agent`** | 产品经理 + 项目统筹（PM） | ⚪ 待命（已交 Gate 2） | 已完成 `REQ-2026-001` 业务预验收与 [`delivery-pack.md`](../../specs/REQ-2026-001/delivery-pack.md) 归档，当前 `待验收` 主责已移交 `Owner` | 待 `Owner` 批准合入 PR `#1` 后归档 `M1` 并启动 `M2` |
| **`TechLead-Agent`** | 技术负责人 + 主力开发（Tech Lead） | ⚪ 待命（已交付） | 已交付冻结代码 `08c2aa9f`（38/38 单测、4/4 Gates 与 6/6 CI 全绿）并获阶段 B 与独立 QA 双签通过 | 待命承接 `v1.2.0` 与非阻断优化 `OPT-V11-P2-01` |
| **`Reviewer-Agent`** | 独立技术评审 + 复杂模块开发（Reviewer） | ⚪ 待命（已签出） | 已完成 `REQ-2026-001` 阶段 B 独立盲审（`CR-REQ-2026-001-R5`：`🟢 通过`，0 P0 / 0 P1） | 待命承接后续需求阶段 A/B 审查 |
| **`QA-Agent`** | 独立测试 + 边界质量把关（QA） | ⚪ 待命（已签出） | 已完成 `REQ-2026-001` 独立破坏性测试与断言复核（`🟢 通过 / 建议放行`，0 P0 / 0 P1） | 待命承接后续需求独立测试验证 |

---

## 2. 派单与负载平衡原则

1. **高风险编码串行保护**：同一时间每名开发 Bot 至多并行 1 个高风险编码需求，避免分支冲突与上下文污染。
2. **交叉审查显式登记**：当 `Reviewer-Agent` 承担复杂模块主开发时，必须在本看板与 [`PROJECT_BOARD.md`](PROJECT_BOARD.md) 中将独立 Reviewer 栏显式标注为 `TechLead-Agent`。
3. **随状态同步刷新**：每当任务跨状态交接、分支提交或出现 `⛔ 已阻塞` 时，由 `PM-Agent` 同步更新本看板与 [`PROJECT_BOARD.md`](PROJECT_BOARD.md)。
