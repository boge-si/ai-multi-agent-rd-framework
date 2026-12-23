# {{PROJECT_NAME}} 4-Bot 分工与负载看板（BOT_WORKLOAD）

> 定位：团队成员负载与任务派发单一视图 | 维护人：`{{PM_AGENT}}` | 更新日期：`{{INIT_DATE}}`
> 配合文档：[`PROJECT_BOARD.md`](PROJECT_BOARD.md) · [`MILESTONES.md`](MILESTONES.md) · [`TEAM.md`](../governance/TEAM.md)

## 1. 当前 4-Bot 状态总览

| Bot 成员 | 固定角色 | 当前负载状态 | 正在执行的任务 | 下一步待派发任务 |
| --- | --- | :---: | --- | --- |
| **`{{PM_AGENT}}`** | 产品经理 + 项目统筹（PM） | 🟢 执行中 | `GOV-000`：初始化治理体系、模板包与 PM 三看板 | 提交 M0 审查后启动 M1 规则盘点或 `REQ-001` 需求分析 |
| **`{{TECH_LEAD_AGENT}}`** | 技术负责人 + 主力开发（Tech Lead） | ⚪ 待命 | 复核项目真实构建/测试硬命令与 `harness.config.json` 配置 | 负责首个业务需求的 `plan.md` 与主力编码 |
| **`{{REVIEWER_AGENT}}`** | 独立技术评审 + 复杂模块开发（Reviewer） | ⚪ 待命 | 待命接单对 `GOV-000` 执行 M0 独立审查 | 常态化担任 `待审查` 唯一主责与复杂高风险模块攻坚 |
| **`{{QA_AGENT}}`** | 独立测试 + 边界质量把关（QA） | ⚪ 待命 | 待命复核 Harness 门禁退出码与边界用例模板 | 常态化担任 `待测试` 唯一主责与测试断言有效性复核 |

---

## 2. 派单与负载平衡原则

1. **高风险编码串行保护**：同一时间每名开发 Bot 至多并行 1 个高风险编码需求，避免分支冲突与上下文污染。
2. **交叉审查显式登记**：当 `{{REVIEWER_AGENT}}` 承担复杂模块主开发时，必须在本看板与 [`PROJECT_BOARD.md`](PROJECT_BOARD.md) 中将独立 Reviewer 栏显式标注为 `{{TECH_LEAD_AGENT}}`。
3. **随状态同步刷新**：每当任务跨状态交接、分支提交或出现 `⛔ 已阻塞` 时，由 `{{PM_AGENT}}` 同步更新本看板与 [`PROJECT_BOARD.md`](PROJECT_BOARD.md)。
