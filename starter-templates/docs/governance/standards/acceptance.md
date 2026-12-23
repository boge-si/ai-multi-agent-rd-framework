# 阶段 5 执行标准：业务预验收、终验交付包与规则归档（Acceptance Standard）

> 主责角色：`{{PM_AGENT}}`（PM 预验收） / `{{OWNER_NAME}}`（Gate 2 最终拍板与唯一授权） | 模板：[`delivery-pack.md`](../../../specs/_templates/delivery-pack.md)

## 1. 业务预验收 6 大必检项

`待审查` 与 `待测试` 均独立准出后，`{{PM_AGENT}}` 逐项核验：
1. `spec.md` 全部 `AC-xxx` 已 100% 映射 `TC-xxx`、双 40 位 Commit SHA 一致、断言复核全通过、0 未关闭 P0/P1；
2. 新增/变更 `BR-xxx` 草案与代码实测口径 100% 一致；
3. 文档与手册同步完备（`{{UI_GUIDE_SYNC_NOTE}}`）；
4. 生产 6 条硬红线零违背，Harness 校验返回 `exit code 0`；
5. 一键回滚方案与最终提交一致且可执行；
6. `🟢 已通过` 与 `🟡 未验证` 边界透明，无任何隐瞒或伪装。

---

## 2. Gate 2 五段式终验交付包（面向 `{{OWNER_NAME}}`）

使用 [`specs/_templates/delivery-pack.md`](../../../specs/_templates/delivery-pack.md) 汇总为一页纸五段式：
1. **一页纸交付摘要**（编号、风险等级、分支与冻结 SHA、核心交付、明确未改范围、文档同步状态）；
2. **业务规则变更对照**（请 `{{OWNER_NAME}}` 确认生效的 `BR-xxx` 清单）；
3. **质量门禁与验证证据摘要**（Review/QA 结论、自动化门禁结果、`🟢/🟡` 显式分区）；
4. **已知限制、P1 豁免申请与一键回滚预案**；
5. **三项独立唯一授权拍板清单**（验收与规则生效 / 合入主分支 / 迁库与发布上线）。

---

## 3. 获批后 4 步归档闭环

获 `{{OWNER_NAME}}` 书面批准并完成分支处置后，PM 执行 4 步闭环使任务进入 `已完成`：
1. **规则入库**：将确认的新/改规则写入 `docs/business-rules/modules/<MOD>.md` 转 `🟢 已确认`，刷新 [`INDEX.md`](../../business-rules/INDEX.md) 并在 [`CHANGELOG.md`](../../business-rules/CHANGELOG.md) 顶部追加变更记录；
2. **固化四件套**：确认 `specs/<REQ-ID>-<short-name>/` 下 `spec.md`、`plan.md`、`verification.md`、`delivery-pack.md` 齐全且签核栏完整；
3. **刷新三看板**：同步更新 [`PROJECT_BOARD.md`](../../pm/PROJECT_BOARD.md)、[`BOT_WORKLOAD.md`](../../pm/BOT_WORKLOAD.md) 与 [`MILESTONES.md`](../../pm/MILESTONES.md)；
4. **累计轻量效能指标**：记录本需求 Review 一次通过情况、P0/P1 拦截数、规则冲突前置发现数与上线后回归缺陷数。
