---
name: code-review
description: 执行非作者独立 Reviewer 阶段 B（前置红线 + B-01~B-08 + P0/P1/P2 裁决 + 双 40 位冻结 SHA 留痕）代码审查，守住企业生产 6 条硬红线。
---

# `code-review`：独立 Reviewer 阶段 B 代码审查技能

> 定位：跨 Agent 共享研发技能（`{{REVIEWER_AGENT}}` 默认主责；主开发为其本人时强制切换为 `{{TECH_LEAD_AGENT}}` 交叉审查）
> 铁律：**绝不自写自审、只审不改、不越权定业务口径、不给无证据 LGTM、只引用 `BR-xxx` 与规范路径不复制规则正文。**

## 1. 适用触发场景

1. 新功能需求自测完成进入 **`待审查`** 状态（[`feature.md`](../../docs/governance/workflows/feature.md)）；
2. 缺陷修复或 P0 Hotfix 提交最小化修复补丁与防回归测试进入 **`待审查`**（[`bugfix.md`](../../docs/governance/workflows/bugfix.md)）；
3. `待修复` 退回整改后提交新 Commit，重新回流 **`待审查`** 执行增量复审（`R2/R3...`）。

---

## 2. 必读前置规范与输入

执行审查前必须实时读取以下权威文档与送审材料：
- **生产红线与审查标准**：[`TEAM.md`](../../docs/governance/TEAM.md) · [`review.md`](../../docs/governance/standards/review.md) · [`reviewer.md`](../../docs/governance/roles/reviewer.md) · [`AGENTS.md`](../../AGENTS.md)
- **需求与方案基准**：`specs/<REQ-ID>-<short-name>/spec.md`、`plan.md`、关联模块 `docs/business-rules/modules/<MOD>.md` 及 [`INDEX.md` §6](../../docs/business-rules/INDEX.md#6-已知生产风险备查与终审裁决总表)
- **送审冻结信息**：独立工作分支名、40 位完整基线 SHA、40 位完整被审 Commit SHA、完整 `git diff <base>..<head>`、自测命令完整输出及既有 `verification.md`

---

## 3. 分步执行清单

### 步骤 1：审查独立性与前置红线一票否决核验（任一违背直接判 P0 退回）
1. **核验独立性**：确认本次 Reviewer 与该分支代码作者不是同一成员；
2. **核验冻结 SHA 与变更范围**：核对被审 40 位完整 Commit SHA 与当前分支 `HEAD` 一致，且 `git diff <base>..<head> --stat` 严格落在 `plan.md §2` 声明范围内；
3. **核验生产 6 条硬红线**：
   - `{{MAIN_BRANCH}}` 主分支零直接改动、无直连写入生产库痕迹；
   - 历史只读迁移（`{{FROZEN_SQL_RANGE}}`）零改动，受保护基准文件完整未篡改；
   - 零明文密钥/Token/Webhook/密码入库或进日志，零未经 `{{OWNER_NAME}}` 审批的新增依赖，零企业真实敏感数据入测试夹具。

### 步骤 2：逐文件核查阶段 B 八项硬清单（`B-01` ~ `B-08`）
逐一打开真实变更代码 `file:line` 核验（对齐 [`review.md` §3](../../docs/governance/standards/review.md#3-阶段-b独立代码审查b-01--b-08)）：
- [ ] **`B-01` `BR-xxx` 与 `AC-xxx` 逐条映射**：对照 `spec.md` 核实每条 `AC-xxx` 已落地、关联 `BR-xxx` 未违背；
- [ ] **`B-02` 权限对称性与数据隔离**：后端接口鉴权与前端显隐对称、无仅前端隐藏后端放行、数据范围隔离正确；
- [ ] **`B-03` 并发锁 / 事务 / 外部调用幂等**：事务内零远程调用、防重复提交与锁顺序一致、超时/未知态不盲目重试；
- [ ] **`B-04` SQL 与数据一致性**：全参数化防注入、分页/导出上限保护齐全；如有新增 DDL 含审计字段与独立回滚脚本；
- [ ] **`B-05` 敏感信息不落日志不回显**：DTO 最小化输出、导出防公式注入、敏感字段脱敏；
- [ ] **`B-06` 文档与用户手册同步**：核实已落实 `{{UI_GUIDE_SYNC_NOTE}}`（无交互变更须显式声明无需更新）；
- [ ] **`B-07` 零范围外夹带修改**：零顺手重构/无关格式化，**零未经 `{{OWNER_NAME}}` 专项立项修改 [`INDEX.md` §6](../../docs/business-rules/INDEX.md#6-已知生产风险备查与终审裁决总表) 已知生产风险备查区**（Bugfix 额外核查 `bugfix.md` `BF-1~BF-5`）；
- [ ] **`B-08` 自测证据与断言强度核对**：双 40 位 SHA、命令、退出码齐全；单测真实校验业务字段与负向零脏写（非浅层 HTTP 200）；未测外部链路如实标 `🟡 未验证`。

### 步骤 3：`P0 / P1 / P2` 定级与三态结论签发
严格按 [`review.md` §4](../../docs/governance/standards/review.md#4-p0--p1--p2-缺陷定级与三态结论) 分配 `CR-xxx`、精确 `file:line` 与修改建议，记录轮次 `CR-<REQ-ID>-R<n>` 并签发三态结论：
- **`退回`**：存在任意 `P0`，或逻辑/权限/SQL/测试/文档类 `P1` → 流转回 `待修复`；
- **`有条件通过`**：仅限 ≤ 2 项纯文字/注释类 `P1`，**仍停留于 `待审查` 不得进入 `待测试`**，待复核修订 Diff 后显式转为 `通过`；
- **`通过`**：0 未闭环 `P0`、0 未闭环 `P1`，绑定冻结 40 位 Commit SHA 正式准出移交 `{{QA_AGENT}}` 进入 `待测试`。

---

## 4. 标准输出模板引用

- 独立审查报告落点：[`specs/_templates/verification.md`](../../specs/_templates/verification.md)（元信息、第 1 节与第 5 节签核栏）

---

## 5. 确定性验证命令

签发阶段 B 审查结论前，运行只读门禁脚本辅助核验生产红线、零死链与规则库完整性：

```bash
node scripts/harness/check-governance-and-specs.mjs
node scripts/harness/check-governance-and-specs.mjs --spec specs/<REQ-ID>-<short-name>
```
