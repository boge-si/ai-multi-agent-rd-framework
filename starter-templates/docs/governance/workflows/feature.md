# 新功能端到端研发工作流（Feature Workflow）

> 版本：V1.0 | 适用仓库：`{{REPO_NAME}}`（`{{PROJECT_NAME}}`） | 配合阅读：[`TEAM.md`](../TEAM.md) · [`RACI.md`](../RACI.md)

## 1. 适用范围与不可豁免底线

本工作流覆盖 `{{PROJECT_NAME}}` 所有新功能与功能增强需求，严格按 [`RACI.md`](../RACI.md) 的 **11 个标准状态** 与 **双 Owner 关口（Gate 1 / Gate 2）** 流转。

无论风险等级为低、中、高，以下三条底线**绝不豁免**：
1. 独立 `worktree` / 功能分支隔离开发（严禁直接修改 `{{MAIN_BRANCH}}`）；
2. 非作者独立 Code Review（绝不自写自审）；
3. `{{OWNER_NAME}}` 唯一授权合入 `{{MAIN_BRANCH}}` 主分支、数据库变更与发布上线。

---

## 2. 端到端 11 状态流水线执行细则

1. **`待分析` → `需求分析中`（主责：`{{PM_AGENT}}`）**：建需求目录 `specs/<REQ-ID>-<short-name>/`，按 [`specification.md`](../standards/specification.md) 完成立项三查与 `spec.md`，严禁复制既有 `BR-xxx` 正文。
2. **`方案设计中`（主责：`{{TECH_LEAD_AGENT}}`）**：按 [`development.md`](../standards/development.md) 编写 `plan.md`，落实复用评估、中英字段契约、风险备查规避、SQL 回滚方案与自测清单。
3. **`待方案确认`（Gate 1 · 主责：`{{OWNER_NAME}}` / `{{PM_AGENT}}`）**：由 `{{REVIEWER_AGENT}}` 执行阶段 A（`A-01~A-14`）预审、`{{QA_AGENT}}` 复核可测性；高风险或涉及新增/变更 `BR-xxx` 必须由 `{{OWNER_NAME}}` 书面签核。
4. **`开发中`（主责：`{{TECH_LEAD_AGENT}}` / `{{REVIEWER_AGENT}}`）**：在独立分支受控编码，实跑 `{{BACKEND_TEST_CMD}}`、`{{FRONTEND_TEST_CMD}}`、`{{FRONTEND_BUILD_CMD}}` 与 `node scripts/harness/check-governance-and-specs.mjs`，同步工程文档后附 40 位 Commit SHA 移交审查。
5. **`待审查`（主责：非作者独立 Reviewer）**：按 [`review.md`](../standards/review.md) 执行前置红线核验与阶段 B（`B-01~B-08`），在 `verification.md §1` 签发三态结论；仅当显式签发 **`通过`**（0 P0 / 0 P1）方可移交 `待测试`。
6. **`待测试`（主责：`{{QA_AGENT}}`）**：基于审查通过的同一 40 位冻结 SHA，按 [`testing.md`](../standards/testing.md) 执行五维测试、测试断言有效性独立复核与 L1~L4 隔离留证，严格区分 `🟢 已通过` 与 `🟡 未验证`。
7. **`待修复`（主责：原代码作者）**：携带 `CR-xxx`/`BUG-xxx` 最小化修复并补防回归单测，**必须先回流 `待审查` 复审通过**后再进入 `待测试` 复测。
8. **`待业务验收` → `待最终确认`（Gate 2） → `已完成`（主责：`{{PM_AGENT}}` / `{{OWNER_NAME}}`）**：按 [`acceptance.md`](../standards/acceptance.md) 完成预验收与五段式 `delivery-pack.md`，获 `{{OWNER_NAME}}` 唯一授权后执行规则入库（[`INDEX.md`](../../business-rules/INDEX.md) + [`CHANGELOG.md`](../../business-rules/CHANGELOG.md)）与三看板归档。

---

## 3. 风险分级裁剪表

| 风险等级 | 典型场景 | 裁剪与强化要求 |
| :---: | --- | --- |
| **低风险** | 纯文档、文案、无逻辑微调 | 可轻量合并方案确认；纯文档零代码配置改动时独立测试标 `⚪ 不适用`，合入 `{{MAIN_BRANCH}}` 仍须 `{{OWNER_NAME}}` 授权 |
| **中风险** | 独立增量接口/页面（不碰存量契约/表结构/核心公式/权限/外部写回） | 完整 11 状态；若含新增 `BR-xxx` 草案，Gate 1 须 `{{OWNER_NAME}}` 确认规则口径 |
| **高风险** | 存量契约/SQL DDL/核心公式/权限认证/外部写回/修改或废弃既有 `BR-xxx` | 完整 11 状态 + Gate 1 & Gate 2 均须 `{{OWNER_NAME}}` 书面签核 + 强制影响评估、兼容回归与可验证回滚预案 |
