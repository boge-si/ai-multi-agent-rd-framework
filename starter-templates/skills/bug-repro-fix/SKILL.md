---
name: bug-repro-fix
description: 执行生产缺陷只读 RCA 根因定位、防回归失败测试先行（Fail-before-fix）、最小化零副作用修复与邻近模块自测，严禁顺手重构或触碰 INDEX.md §6 未立项风险区。
---

# `bug-repro-fix`：生产缺陷只读 RCA、失败测试先行与最小化修复技能

> 定位：跨 Agent 共享研发技能（`{{TECH_LEAD_AGENT}}` / 开发者主责定位与修复，`{{QA_AGENT}}` 协同复现，`{{REVIEWER_AGENT}}` 审零副作用）
> 铁律：**只读 RCA 先行、严禁生产重放与真实外发、失败测试先行（Fail-before-fix）、最小爆炸半径修复、零触碰 `INDEX.md §6` 未立项风险区、只引用 `BR-xxx` 不复制规则正文。**

## 1. 适用触发场景

1. 线上运行环境或隔离测试阶段发现功能缺陷、数据口径偏差、越权漏洞或性能退化，需走常规缺陷修复流；
2. 发生满足 [`bugfix.md` §2](../../docs/governance/workflows/bugfix.md#2-双轨分流机制常规缺陷修复流-vs-生产紧急故障止血hotfix流) 严格限定条件的生产 P0 故障，完成 `{{OWNER_NAME}}` 授权应急止血后进入永久修复；
3. `待审查` / `待测试` 退回 `CR-xxx` 或 `BUG-xxx` 进入 **`待修复`** 状态执行整改闭环。

---

## 2. 必读前置规范与输入

执行前必须实时读取以下权威规范与故障输入：
- **生产红线与缺陷工作流**：[`TEAM.md`](../../docs/governance/TEAM.md) · [`bugfix.md`](../../docs/governance/workflows/bugfix.md) · [`change.md`](../../docs/governance/workflows/change.md) · [`development.md`](../../docs/governance/standards/development.md)
- **规则与风险禁区**：[`docs/business-rules/INDEX.md`](../../docs/business-rules/INDEX.md)（含 [§6 已知生产风险备查总表](../../docs/business-rules/INDEX.md#6-已知生产风险备查与终审裁决总表)）、对应 `docs/business-rules/modules/<MOD>.md`、[`AGENTS.md`](../../AGENTS.md)
- **故障输入**：脱敏报错日志、复现触发条件、线上版本号/配置/迁移状态、关联 `CR-xxx` / `BUG-xxx` 缺陷单

---

## 3. 分步执行清单

### 步骤 1：纯只读根因定位（RCA）与分流判定（严禁先改代码）
1. **严格只读排查**：仅通过只读方式比对代码版本、配置、SQL 迁移历史、脱敏日志与后台任务状态，**严禁在生产环境执行重放、探测写入或触发真实外部发送**；
2. **锁定源码根因与规则归因**：精确定位 `file:line` 调用链，对照对应 `modules/<MOD>.md` 做二选一归因：
   - **违背 `🟢 已确认` `BR-xxx`**：确认属代码实现错误，可继续最小化修复；
   - **规则空白（`🟡`）/ 冲突（`🔴`）/ 预期行为不明 / 命中 `INDEX.md §6` 已知生产风险备查项**：**立即停止编码并标 `⛔ 已阻塞`**，上报 `{{PM_AGENT}}` 与 `{{OWNER_NAME}}`（改规则转 [`change.md`](../../docs/governance/workflows/change.md)，修备查项须 `{{OWNER_NAME}}` 专项立项）；
3. **判定是否属 P0 Hotfix**：仅当满足「核心流程中断 / 持续错写或数据丢失 / 越权泄露 / 不可控重复外发且无法安全绕行」时，先向 `{{OWNER_NAME}}` 申请最小可逆应急止血授权（关开关/停任务/降级），止血后永久修复仍严格执行以下步骤。

### 步骤 2：防回归失败测试先行（Red — Fail-before-fix）
1. 从核准基线切出独立 `worktree` 分支（`fix/bug-<id>-<short-name>` 或 `hotfix/p0-<date>-<short-name>`），**严禁直接修改 `{{MAIN_BRANCH}}` 分支**；
2. 在修改任何业务源码前，先编写稳定复现该缺陷的自动化测试（标注 `[BUG-<ID>][BR-xxx]`），真实运行并确认其**因预期业务缺陷精确失败**；
3. 若极少数场景确仅能人工复现，必须在隔离环境保留完全同步骤的修复前/后双份脱敏证据，并提前取得 **`{{OWNER_NAME}}` 对自动化例外的书面批准**。

### 步骤 3：最小化手术式修复（Green）与零副作用自测
1. 仅改动与根因直接相关的最少代码行，**严禁顺手重构无关代码、严禁改历史冻结 SQL（`{{FROZEN_SQL_RANGE}}`）、严禁引入未经审批依赖、严禁削弱或篡改断言强行转绿**；
2. 核查同源公共工具与邻近业务分支无连带副作用；
3. 按需同步工程文档与操作手册（`{{UI_GUIDE_SYNC_NOTE}}`）；
4. 复跑新增防回归测试（Red → Green）及受影响前后端全量自动化测试（`{{BACKEND_TEST_CMD}}` / `{{FRONTEND_TEST_CMD}}`），保留完整 40 位基线 SHA 与修复 SHA 提交**非作者独立 Reviewer** 执行阶段 B 审查（含 `BF-1~BF-5` 副作用核查）。

---

## 4. 标准输出模板引用

- 缺陷修复规格与验证报告模板：[`specs/_templates/spec.md`](../../specs/_templates/spec.md) · [`specs/_templates/plan.md`](../../specs/_templates/plan.md) · [`specs/_templates/verification.md`](../../specs/_templates/verification.md)
- 缺陷修复闭环工作流与 `BF-1~BF-5` 清单：[`bugfix.md`](../../docs/governance/workflows/bugfix.md)

---

## 5. 确定性验证命令

提交修复分支进入 `待审查` 前，除执行受影响前后端自动化测试外，必须运行只读治理门禁脚本确认退出码 `0`：

```bash
node scripts/harness/check-governance-and-specs.mjs
node scripts/harness/check-governance-and-specs.mjs --spec specs/<BUG-ID>-<short-name>
```
