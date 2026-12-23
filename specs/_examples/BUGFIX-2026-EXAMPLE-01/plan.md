# 缺陷修复技术方案（Bugfix Plan）

> ⚠️ **【行业通用缺陷修复演示样板 · 非待开发任务】**
> 本文件与 [`spec.md`](spec.md) 配套，示范遵循 [`bugfix.md`](../../../docs/governance/workflows/bugfix.md) 与 [`bug-repro-fix`](../../../skills/bug-repro-fix/SKILL.md) 的最小化根因修复计划。

---

## 元信息

| 字段 | 内容 |
| --- | --- |
| **关联 Spec** | [`spec.md`](spec.md)（`BUGFIX-2026-EXAMPLE-01`） |
| **技术负责人 / 主修复人** | `TechLead-Agent` |
| **独立评审人（Reviewer）** | `Reviewer-Agent` |
| **独立测试人（QA）** | `QA-Agent` |
| **基准 Commit 完整 SHA（样例）** | `b29853dfeffdbd069d432e9a4444fe982ae4b61a` |
| **修复分支（演示）** | `fix/bugfix-2026-example-01-csv-tab-cr-escape` |

---

## 1. 根因分析与最小化修复策略

1. **根因**：`CsvExportUtil.escapeCell(String value)` 仅判断首字符属于 `=+-@`，遗漏 `\t`（tab）与 `\r`（CR），违背 `BR-CORE-002`。
2. **修复步骤（严格 Fail-before-fix）**：
   - Step 1：在 `CsvExportUtilTest.java` 新增针对 `\t=CMD|...` 与 `\r+1+1` 的断言单测，运行确认在旧代码上稳定失败（`RED`）；
   - Step 2：仅修改 `CsvExportUtil.escapeCell()` 的前缀判定集合为 `['=', '+', '-', '@', '\t', '\r']`，不改动任何公开方法签名与外部调用方；
   - Step 3：运行全量单测确认新旧用例全部转绿（`GREEN`）。
3. **风险区规避**：零触碰 `RISK-CORE-01`（`@AuditLog` 切面），零 SQL 迁移，零新依赖。

---

## 2. 涉及文件清单（严格最小集 · 共 3 个文件）

| 文件路径（通用示意） | 变更类型 | 说明 |
| --- | :---: | --- |
| `backend/src/main/java/com/enterprise/common/csv/CsvExportUtil.java` | 修改 | 补齐 `\t` 与 `\r` 首字符前置 `'` 转义逻辑（约 +2 行） |
| `backend/src/test/java/com/enterprise/common/csv/CsvExportUtilTest.java` | 修改 | 新增 Fail-before-fix 回归用例覆盖六类危险前缀与正常文本零回归 |
| `CHANGELOG.md` | 修改 | 记录安全修复条目 |

---

## 3. 一键回滚方案

纯无状态工具函数 2 行逻辑修复，零数据库变更；若需回滚，经 `Owner` 授权执行单 Commit `git revert` 并重新发布即可无损回退。
