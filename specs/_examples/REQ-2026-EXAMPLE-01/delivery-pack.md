# Gate 2 终验交付包：`REQ-2026-EXAMPLE-01` 企业审计与计量账本按月度导出 CSV 报表

> ⚠️ **【行业通用规范演示样板 · 非待开发任务】**
> 本文件示范 [`acceptance.md` §2](../../../docs/governance/standards/acceptance.md#2-gate-2-五段式终验交付包面向-owner) 定义的「面向 `Owner` 的 Gate 2 五段式终验交付包」标准写法，与 [`spec.md`](spec.md)、[`plan.md`](plan.md)、[`verification.md`](verification.md) 共同构成完整交付四件套。

---

## 1. 一页纸交付摘要

- **需求编号与名称**：`REQ-2026-EXAMPLE-01` — 企业审计与计量账本按月度导出 CSV 报表
- **风险等级**：`中风险`（零存量接口契约变更、零 DDL 变更、零触碰已知生产风险备查代码）
- **功能分支与冻结 SHA（样例）**：`feat/req-2026-example-01-ledger-monthly-export` @ `f2d9b48c6e1a7350c8b2e4d9a6f1307b5c9e2a8f`（基线 `a7c4e91f3b8d2065e4a1f9c8b2d7053e6a8c1f4d`）
- **核心交付内容**：
  1. 新增后端只读聚合接口 `GET /api/audit/ledger/monthly-export`，按「标准时区自然月 × 业务模块 × 资源类别 × 计量类型 × 币种」导出 UTF-8 BOM 防公式注入 CSV；
  2. 在审计账本页工具栏新增「导出月度汇总 CSV」按钮（仅 `audit:ledger:export` 权限可见，带 loading 防重复点击）；
  3. 严格落实分币种隔离不混加、纯未知费用输出空串不记零、12 个月/10,000 行硬上限与 `@AuditLog` 审计留痕。
- **明确未改动范围**：未修改历史 `@AuditLog` 切面（`RISK-CORE-01`）、未改动历史冻结 SQL 迁移（`V1~V<N>`）、未改动既有分页明细浏览逻辑、未新增菜单或独立权限码。
- **手册与工程文档同步状态**：`🟢 已同步`（用户操作手册、接口文档与 `CHANGELOG.md` 已同步更新）。

---

## 2. 业务规则变更对照（请 `Owner` 确认生效）

| 规则编号 | 变更类型 | 变更摘要（原口径 → 新口径） | 归档落点 | 拟生效状态 |
| --- | :---: | --- | --- | :---: |
| `BR-CORE-003` | 新增 | 审计与计量账本支持按标准时区自然月（单次 ≤ 12 个月、上限 10,000 汇总行）导出分币种聚合 CSV，纯 `UNKNOWN` 组已知金额列输出空串不记 `0`，受 `audit:ledger:export` 权限、多租户隔离、`CsvExportUtil.write()` 防注入与 `@AuditLog` 审计保护 | [`docs/business-rules/modules/CORE.md`](../../../docs/business-rules/modules/CORE.md) + [`CHANGELOG.md`](../../../docs/business-rules/CHANGELOG.md) | 获批后转 `🟢 已确认` |

> 说明：本次引用的 2 条既有规则（`BR-CORE-001`、`BR-CORE-002`）保持原口径不变；关联已知生产风险备查项 `RISK-CORE-01` 已通过 `ResponseEntity<byte[]>` 方案主动避坑，未顺手改动存量审计切面代码。

---

## 3. 质量门禁与验证证据摘要（详单见 [`verification.md`](verification.md)）

- **独立 Code Review（`Reviewer-Agent`）**：`CR-REQ-2026-EXAMPLE-01-R2` 结论 **`通过`**（首轮检出 1 个 P1 `CR-001`「纯未知金额误输出 0」与 1 个 P2 `CR-002`，均已修复并在 `R2` 复审关闭，`B-01~B-08` 全通过，最终 **0 P0 / 0 P1**）。
- **独立五维测试（`QA-Agent`）**：结论 **`🟢 建议放行`**（5/5 条 `AC-001~005` 100% 映射 `TC-REQ-2026-EXAMPLE-01-001~006`，测试断言有效性 5/5 维度复核 `🟢 已通过`，0 未关闭缺陷）。
- **自动化门禁实测**：
  - 后端：`mvn test`（`🟢 exit 0`）｜ `mvn package -DskipTests`（`🟢 exit 0`，仅校验装配产物）
  - 前端：`npm run test:unit`（`🟢 exit 0`）｜ `npm run build`（`🟢 exit 0`）
  - Harness 只读门禁：`node scripts/harness/check-governance-and-specs.mjs --spec specs/_examples/REQ-2026-EXAMPLE-01`（`🟢 exit 0`）
- **显式边界分区**：
  - **`🟢 已实测确认（L1/L2/L4）`**：分月分币种聚合、纯未知留空、12 月/10,000 行上限、公式注入转义、`@AuditLog` 无流序列化异常、`audit:ledger:export` 403 与多租户隔离、前端按钮防重与文档同步。
  - **`🟡 未验证（L3 实机补验项）`**：`TC-REQ-2026-EXAMPLE-01-006` 真实 MySQL 8.0 实例 `ONLY_FULL_GROUP_BY` 语法与执行计划验证。**补验步骤**：在预发/测试 MySQL 8.0 环境执行 1 次真实导出并确认 `EXPLAIN` 命中时间索引、电子表格打开无乱码。

---

## 4. 已知限制、P1 豁免申请与一键回滚预案

- **已知限制**：当部分账本记录费用状态为 `UNKNOWN` 时，报表第 8 列保持空串并通过第 9 列 `unknownCount` 提示未知条数，最终财务核算仍以源账单为准。
- **P1 豁免申请**：**无**（0 未关闭 P0/P1）。
- **一键回滚预案**：本需求零数据库变更（零 DDL），若上线后需回退，经 `Owner` 授权直接 `git revert` 合入 Commit 并重新构建发布即可完全恢复至发布前状态，零数据损失风险。

---

## 5. 请 `Owner` 唯一授权拍板（三项独立授权示范）

1. **业务验收与规则生效**：是否同意 `REQ-2026-EXAMPLE-01` 验收通过，并批准将 `BR-CORE-003` 正式转为 `🟢 已确认` 写入 `docs/business-rules/modules/CORE.md` 与 `CHANGELOG.md`？
2. **代码合入主分支授权**：
   - [ ] 完成 `TC-REQ-2026-EXAMPLE-01-006` MySQL 8.0 实机补验后，批准合入 `main` 主分支
   - [ ] 暂保留于隔离分支，延后合入
3. **数据库变更与发布上线授权**：
   - [x] 无数据库变更（不适用）
   - [ ] 批准按标准运维手册执行打包与正式发布（随后完成实机冒烟补验）
