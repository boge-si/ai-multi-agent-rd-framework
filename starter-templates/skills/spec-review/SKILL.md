---
name: spec-review
description: 执行新功能或变更需求的立项三查、Spec 契约编写与阶段 A（A-01~A-14）方案预审，确保只引用 BR-xxx 不复制正文且具备确定性 AC-xxx。
---

# `spec-review`：立项三查、Spec 编写与阶段 A 方案预审技能

> 定位：跨 Agent 共享研发技能（`{{PM_AGENT}}` / `{{TECH_LEAD_AGENT}}` / `{{REVIEWER_AGENT}}` / `{{QA_AGENT}}` 通用）
> 铁律：**只写执行步骤与检查清单，只引用 `BR-xxx` 与权威规范路径，严禁硬编码复制任何业务规则正文。**

## 1. 适用触发场景

1. 新功能需求进入 `待分析` → `需求分析中` → `方案设计中` → `待方案确认（Gate 1）`；
2. 在途需求或存量业务规则触发 `C1 / C2 / C3` 变更（见 [`docs/governance/workflows/change.md`](../../docs/governance/workflows/change.md)）；
3. 独立 Reviewer 执行编码前**阶段 A 方案预审（`A-01` ~ `A-14`）**，或 QA 执行前置可测性复核。

---

## 2. 必读前置规范与输入

执行前必须实时读取以下权威文件（不凭记忆操作）：
- **生产红线与流程总纲**：[`docs/governance/TEAM.md`](../../docs/governance/TEAM.md) · [`docs/governance/workflows/feature.md`](../../docs/governance/workflows/feature.md) · [`docs/governance/workflows/change.md`](../../docs/governance/workflows/change.md)
- **专项执行标准**：[`specification.md`](../../docs/governance/standards/specification.md) · [`development.md`](../../docs/governance/standards/development.md) · [`review.md`](../../docs/governance/standards/review.md) · [`testing.md`](../../docs/governance/standards/testing.md)
- **单一业务规则库（SSOT）与风险台账**：[`docs/business-rules/INDEX.md`](../../docs/business-rules/INDEX.md)（重点核查 §5 模块目录与 [§6 已知生产风险备查总表](../../docs/business-rules/INDEX.md#6-已知生产风险备查与终审裁决总表)）及对应 `docs/business-rules/modules/<MOD>.md`
- **待检输入产物**：目标需求目录下的 `specs/<REQ-ID>-<short-name>/spec.md` 与 `plan.md`

---

## 3. 分步执行清单

### 步骤 1：立项必做「三查」核验（缺一不可）
1. **第一查（查 SSOT 规则库与历史基线）**：在 [`docs/business-rules/INDEX.md`](../../docs/business-rules/INDEX.md) 定位主模块及上下游联动模块，打开对应 `modules/<MOD>.md` 核对现行 `BR-xxx` 与 `⚪ 已废弃` 历史归档；凡遇口径矛盾或未确认边界，立即标 `🔴 存在冲突` / `🟡 待确认` 上报 `{{OWNER_NAME}}`，**严禁自行拍板**。
2. **第二查（查已知生产风险备查台账）**：逐项对照 [`INDEX.md` §6](../../docs/business-rules/INDEX.md#6-已知生产风险备查与终审裁决总表) 确认交集并写明避坑约束；核验是否存在未经 `{{OWNER_NAME}}` 专项立项顺手修改备查代码的风险（发现即拦回）。
3. **第三查（查手册与权限/菜单字典）**：确认是否新增/改动权限码、菜单项或前端交互（影响 `{{UI_GUIDE_SYNC_NOTE}}`）。

### 步骤 2：Spec 契约 8 项质量核查
1. 目标可衡量，`In Scope` 与 `Out of Scope`（明确不做）清晰完整；
2. `spec.md §3` 三表分离：既有 `BR-xxx` **仅引用编号不复制正文**；纯新增规则预占序号标 `🟡 待确认（草案）`；拟修改/废弃既有规则单列冲突影响表并自动升 **`高风险`**；
3. 权限矩阵完整（功能权限 + 数据范围 + 越权禁止项），接口与数据库字段中英对齐；
4. 每条 `AC-xxx` 采用「当 `<前置>`，执行 `<动作>`，系统应 `<可观测结果>` + 确定性验证方式」句式，覆盖边界、空值、异常、幂等与越权 403；
5. 变更风险等级（`低风险 / 中风险 / 高风险`，严禁与 `P0/P1/P2` 混用）符合就高不就低原则，文档同步影响声明完整。

### 步骤 3：阶段 A（`A-01` ~ `A-14`）独立方案预审
对照 [`review.md` §2](../../docs/governance/standards/review.md#2-阶段-a方案前置预审a-01--a-14) 逐项核查 `spec.md` + `plan.md`：
- [ ] `A-01` ~ `A-04`：需求边界不越界、风险等级不低报、`BR-xxx` 编号与状态真实一致、`AC-xxx` 可 1:1 映射 `TC-xxx`；
- [ ] `A-05` ~ `A-07`：存量契约零破坏；历史 SQL（`{{FROZEN_SQL_RANGE}}`）严守只读，新增迁移含审计字段与独立回滚脚本；跨模块耦合与补偿明确；
- [ ] `A-08`：[`INDEX.md` §6](../../docs/business-rules/INDEX.md#6-已知生产风险备查与终审裁决总表) 逐项核查留痕，零未立项顺手修改备查区；
- [ ] `A-09` ~ `A-12`：前后端权限对称、事务内零远程调用、敏感脱敏合规、复用优先且零未审批依赖；
- [ ] `A-13` ~ `A-14`：QA 已确认隔离验证边界与 `🟡 未验证` 补验清单；发布与一键回滚方案可执行；
- [ ] **高风险 / 规则变更硬门禁**：整理一页纸 Gate 1 决策包提请 **`{{OWNER_NAME}}` 书面签核** 后方可进入 `开发中`。

---

## 4. 标准输出模板引用

- 需求规格与方案模板：[`specs/_templates/spec.md`](../../specs/_templates/spec.md) · [`specs/_templates/plan.md`](../../specs/_templates/plan.md)
- 变更冲击评估模板：[`change.md` §3](../../docs/governance/workflows/change.md#3-五维冲击评估表c2--c3-类变更必填模板)

---

## 5. 确定性验证命令

提交阶段 A 评审结论前，运行只读治理与 Spec 门禁脚本确认退出码为 `0`：

```bash
node scripts/harness/check-governance-and-specs.mjs
node scripts/harness/check-governance-and-specs.mjs --spec specs/<REQ-ID>-<short-name>
```
