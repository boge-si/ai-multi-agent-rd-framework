# 技术实施计划（Plan）

> ⚠️ **【行业通用规范演示样板 · 非待开发任务】**
> 本文件为 `REQ-2026-EXAMPLE-01` 配套的 `plan.md` 标准示范，展示架构复用评估、已知风险备查对照、`BR/AC` 映射、一键回滚预案及阶段 A 评审闭环；所有路径与分支均为通用参考示意。

---

## 元信息

| 字段 | 内容 |
| --- | --- |
| **关联 Spec** | [`spec.md`](spec.md)（`REQ-2026-EXAMPLE-01`） |
| **技术负责人（Tech Lead）** | `TechLead-Agent` |
| **主开发负责人** | `TechLead-Agent`（中风险常规功能） |
| **独立评审人（Reviewer）** | `Reviewer-Agent`（职责分离：非作者独立审查） |
| **风险等级** | `中风险`（与 `spec.md` 一致） |
| **基准 Commit 完整 SHA（样例）** | `a7c4e91f3b8d2065e4a1f9c8b2d7053e6a8c1f4d` |
| **工作分支名（演示）** | `feat/req-2026-example-01-ledger-monthly-export`（独立 `worktree` 分支，严禁直改 `main`） |
| **创建 / 更新日期** | `2026-12-23` |

---

## 1. 架构影响与复用策略评估

严格遵循根目录 [`AGENTS.md`](../../../AGENTS.md) 与 [`development.md` §1](../../../docs/governance/standards/development.md#1-planmd-四大必含要素) 复用优先级：

1. **前端复用评估**：
   - 直接复用公共权限按钮组件（`PermissionButton`，绑定 `audit:ledger:export`）、统一文件下载客户端与 Toast 错误提示组件；
   - 不引入新第三方依赖、不在前端手工拼接 CSV、不改动既有明细分页视图。
2. **后端复用评估**：
   - 权限校验直接复用方法级鉴权注解 `@RequirePermission("audit:ledger:export")` 与既有租户/数据隔离上下文 `TenantScopeContext`；
   - CSV 序列化与防公式注入直接复用公共工具 `CsvExportUtil.write()`（输出 UTF-8 BOM 并转义 `=`/`+`/`-`/`@`/`\t`/`\r`）；
   - 文件下载响应直接返回 `ResponseEntity<byte[]>`，并挂载 `@AuditLog(module = "审计账本", action = "导出月度汇总报表")`——**精准规避 `RISK-CORE-01`（不向 `@AuditLog` 方法签名传入原生 HTTP Response 对象）**；
   - 业务校验异常统一抛出 `BusinessException`，由全局异常处理器返回标准错误码。
3. **明确不修改范围与风险备查对照（[`INDEX.md` §6](../../../docs/business-rules/INDEX.md#6-已知生产风险备查与终审裁决总表)）**：
   - **`RISK-CORE-01`（适用）**：绝不顺手重构历史 `@AuditLog` 切面代码；通过返回 `ResponseEntity<byte[]>` + 纯 DTO 入参彻底规避序列化异常，由 `TC-REQ-2026-EXAMPLE-01-003` 集成测试锁定。
   - **零范围外改动**：零新增依赖、零 DDL 迁移、零触碰存量明细分页接口契约。

---

## 2. 涉及文件与模块清单（演示规划 · 共 8 个文件）

| 端 / 类别 | 文件路径（通用分层示意） | 变更类型 | 变更说明 |
| --- | --- | :---: | --- |
| 后端 Controller | `backend/src/main/java/com/enterprise/audit/controller/AuditLedgerController.java` | 修改 | 新增 `GET /api/audit/ledger/monthly-export`（`@RequirePermission` + `@AuditLog`，返回 `ResponseEntity<byte[]>`） |
| 后端 Service | `backend/src/main/java/com/enterprise/audit/service/AuditLedgerExportService.java` | 新增 | 参数与 12 个月跨度校验、参数化聚合查询（`LIMIT 10001`）、分币种隔离、纯未知态空串格式化并调用 `CsvExportUtil.write()` |
| 数据库迁移 SQL | 无 | 无 | 零 DDL、零历史冻结迁移 `V1~V<N>` 修改 |
| 前端 API | `frontend/src/api/auditLedger.ts` | 修改 | 新增 `exportMonthlyLedgerCsv(params)` 复用统一 Blob 下载封装 |
| 前端页面 | `frontend/src/views/audit/AuditLedgerPage.vue` | 修改 | 工具栏新增「导出月度汇总 CSV」权限按钮，透传筛选条件并带 loading 防重 |
| 后端自动化测试 | `backend/src/test/java/com/enterprise/audit/AuditLedgerMonthlyExportTest.java`、`AuditLedgerControllerTest.java` | 新增 | 覆盖正向分币种聚合、纯未知禁记零、12 月/10,000 行上限、公式注入转义、`@AuditLog` 留痕、403 与跨租户隔离 |
| 前端自动化测试 | `frontend/src/views/audit/__tests__/AuditLedgerPage.test.ts` | 修改 | 覆盖按钮权限显隐、点击下载、loading 防重与异常 Toast 提示 |
| 工程与用户文档 | `docs/user-guide.md`、`docs/api-reference.md`、`CHANGELOG.md` | 修改 | 同步补充月度汇总 CSV 导出说明与变更日志 |

---

## 3. 数据模型与接口契约设计

### 3.1 数据库变更
- **无数据库变更**（复用存量计量账本表；历史冻结迁移 `V1~V<N>` 严格只读）。

### 3.2 接口契约变更

| 方法与路径 | 权限标识 | 请求关键参数（含中文说明） | 响应关键字段 / 格式（含中文说明） | 幂等 / 防重 / 异常处理 |
| --- | --- | --- | --- | --- |
| `GET /api/audit/ledger/monthly-export` | `audit:ledger:export` | `fromMonth`（开始月份 `YYYY-MM`，缺省当月）<br>`toMonth`（结束月份 `YYYY-MM`，缺省当月）<br>`moduleCode`（业务模块编码，可选）<br>`resourceType`（资源类别，可选）<br>`usageType`（计量类型 `PRODUCTION`/`SANDBOX`，可选）<br>`costStatus`（核算状态枚举，可选） | `200 OK`<br>`Content-Type: text/csv;charset=UTF-8`<br>`Content-Disposition: attachment; filename="audit-ledger-monthly-<from>-<to>.csv"`<br>Body：UTF-8 BOM + 10 列防公式注入 CSV（见 [`spec.md` §5.2](spec.md#52-csv-导出列契约utf-8-bom共-10-列)） | 只读天然幂等；前端按钮 loading 防重；非法月份/跨度 >12 月/白名单外枚举/结果 >10,000 行抛 `BusinessException` 返回 HTTP 400；`@AuditLog` 双向记录成功与失败 |

> **参数化与索引兼容细节**：时间窗口在服务层按统一标准时区计算 `[fromMonth-01 00:00:00, (toMonth+1)-01 00:00:00)` 并通过参数化绑定传入 `event_time >= ? AND event_time < ?`（严禁对时间列做函数包裹导致索引失效，零字符串拼接），同时叠加租户隔离条件 `tenant_id = ?`。

---

## 4. `BR-xxx` 与 `AC-xxx` 实现映射表

| 编号（`BR` / `AC`） | 简述 | 后端实现位置 | 前端实现位置 | 自测覆盖点 |
| --- | --- | --- | --- | --- |
| `BR-CORE-001` / `AC-004` | `audit:ledger:export` 权控对称与跨租户隔离 | `AuditLedgerController#exportMonthly`、`TenantScopeContext` | `AuditLedgerPage.vue`（`PermissionButton`） | `AuditLedgerControllerTest#forbidsWithoutExportPermAndIsolatesTenant`、`AuditLedgerPage.test.ts` |
| `BR-CORE-002` / `BR-CORE-003` / `AC-001` | 分月分币种聚合、纯未知禁记零、已下线资源保留 | `AuditLedgerExportService#exportMonthlyCsv` | `AuditLedgerPage.vue#handleMonthlyExport`、`api/auditLedger.ts` | `AuditLedgerMonthlyExportTest#aggregatesByMonthCurrencyAndLeavesUnknownBlank` |
| `BR-CORE-003` / `AC-002` | 月份校验、12 个月/10,000 行上限与空表头输出 | `AuditLedgerExportService#validateFilter` | `AuditLedgerPage.vue` 错误提示 | `AuditLedgerMonthlyExportTest#rejectsInvalidRangeAndReturnsHeaderOnlyWhenEmpty` |
| `BR-CORE-002` / `AC-003` | `CsvExportUtil.write()` 防注入与 `@AuditLog` 规避 `RISK-CORE-01` | `CsvExportUtil.write()`、`AuditLedgerController#exportMonthly` | — | `AuditLedgerControllerTest#escapesFormulaCellsAndWritesAuditLog` |
| `AC-005` | 文档同步与存量回归零破坏 | 既有 `AuditLedger*Test` 全量回归 | 用户手册 / 接口文档 / `CHANGELOG.md` | `mvn test`、`npm run test:unit`、`npm run build`、Harness 门禁 |

---

## 5. 风险识别、降级与一键回滚方案

| 风险点 | 触发条件与影响 | 预防 / 防御措施 | 可验证回滚方案（代码与 SQL） |
| --- | --- | --- | --- |
| 大跨度查询拖慢数据库或引发 OOM | 导出跨越数年全量账本 | 强制校验跨度 ≤ 12 个自然月；范围过滤命中 `event_time` 索引；`LIMIT 10001` 探针超限即时阻断 | 零 DDL 纯增量代码；经 `Owner` 授权后直接 `git revert` 合入 Commit 并重新发布即可无损回退 |
| `@AuditLog` 序列化异常（`RISK-CORE-01`） | 方法签名误传入原生 HTTP Response 流对象 | 统一返回 `ResponseEntity<byte[]>`，入参仅含纯 DTO；经真实 AOP 代理集成测试验证 | 同上，单 Commit 回退 |
| CSV 公式注入攻击 | 文本字段以 `=`/`+`/`-`/`@`/`\t`/`\r` 开头被电子表格执行 | 全部单元格强制经 `CsvExportUtil.write()` 转义，禁止手工拼逗号串 | 同上 |

---

## 6. 开发提审自测计划（对齐 [`development.md` §3](../../../docs/governance/standards/development.md#3-提审最低自测门禁)）

- [ ] 后端单元测试：`mvn test`
- [ ] 后端构建检查：`mvn package -DskipTests`（仅校验装配产物，不替代测试证据）
- [ ] 前端单元测试：`npm run test:unit`
- [ ] 前端类型检查与构建：`npm run build`
- [ ] 治理与 Spec 只读门禁：`node scripts/harness/check-governance-and-specs.mjs --spec specs/_examples/REQ-2026-EXAMPLE-01`
- [ ] 文档与手册同步核验：`同步更新用户操作手册、接口文档与 CHANGELOG.md`

---

## 7. 阶段 A 方案评审与 Gate 1 确认记录（演示样例）

| 环节 | 角色 / 成员 | 结论 | 日期 | 评审意见 / 备注 |
| --- | --- | :---: | --- | --- |
| 方案提交 | `TechLead-Agent` | 已提交（样板） | 2026-12-23 | 零 DDL、复用 `CsvExportUtil` + `ResponseEntity<byte[]>` |
| 阶段 A 架构与风险复核 | `Reviewer-Agent` | **通过**（样板） | 2026-12-23 | 对照 [`review.md` §2](../../../docs/governance/standards/review.md#2-阶段-a方案前置预审a-01--a-14) 全部 `A-01~A-14` 核验通过，确认规避 `RISK-CORE-01` |
| 业务范围与可测性对齐 | `PM-Agent` / `QA-Agent` | 通过（样板） | 2026-12-23 | 与 `spec.md` `BR-CORE-003`、`AC-001~005` 完全对齐 |
| Gate 1 签核 | `Owner` | **批准进入开发**（样板） | 2026-12-23 | 确认 `BR-CORE-003` 草案口径与 12 月/10,000 行上限 |
