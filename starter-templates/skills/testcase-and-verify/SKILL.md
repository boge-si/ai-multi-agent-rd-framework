---
name: testcase-and-verify
description: 执行 QA 五维测试用例（TC-<REQ>-xxx）设计、测试断言有效性独立复核与 L1~L4 生产隔离 verification.md 证据生成，严格区分 🟢 已通过 与 🟡 未验证。
---

# `testcase-and-verify`：QA 五维用例设计、断言复核与证据化验证技能

> 定位：跨 Agent 共享研发技能（`{{QA_AGENT}}` 主责，`{{PM_AGENT}}` / `{{REVIEWER_AGENT}}` 辅助复核）
> 铁律：**不主写被测业务代码、不自改 `BR/AC`、不把代码阅读当实测、严禁将 `🟡 未验证` 冒充 `🟢 已通过`、只引用 `BR-xxx` 不复制规则正文。**

## 1. 适用触发场景

1. 阶段 A 预审期：QA 前置介入复核 `spec.md` / `plan.md` 可测性并预判 L1~L4 隔离验证边界；
2. 阶段 B 独立审查显式签发 **`通过`** 后：QA 正式接管 **`待测试`** 状态，基于冻结 40 位 Commit SHA 执行五维独立测试与断言复核；
3. 缺陷修复或变更重测：基于经 Reviewer 复审通过的**新冻结 40 位 SHA** 执行原缺陷复测与关联模块回归。

---

## 2. 必读前置规范与输入

执行前必须实时读取以下权威规范与冻结输入：
- **生产隔离与测试标准**：[`TEAM.md`](../../docs/governance/TEAM.md) · [`testing.md`](../../docs/governance/standards/testing.md) · [`qa.md`](../../docs/governance/roles/qa.md) · [`review.md`](../../docs/governance/standards/review.md)
- **需求与审查基线**：`specs/<REQ-ID>-<short-name>/spec.md`、`plan.md`、`verification.md`（必须已含阶段 B 结论「通过」及冻结 40 位 SHA）
- **规则与风险基线**：关联 `docs/business-rules/modules/<MOD>.md` 与 [`INDEX.md` §6](../../docs/business-rules/INDEX.md#6-已知生产风险备查与终审裁决总表)

---

## 3. 分步执行清单

### 步骤 1：准入红线与冻结 SHA 核验
1. 核实 `verification.md §1` 中独立 Reviewer 已签发 **`通过`**（0 未闭环 P0/P1）；若为「有条件通过」或「退回」，仅可预备用例，**严禁签发测试准出**；
2. 核对当前工作区 `HEAD` 与 `verification.md` 登记的被审 40 位 Commit SHA **逐字一致**（严禁跨 Commit 拼证据）；若 `specs/<REQ-ID>/verification.md` 与代码同仓同分支管理，允许 `HEAD` 在冻结代码提交（`C_code`）之上仅叠加纯交付证据与看板签署提交，但必须核实 `git diff <Reviewed-SHA>..HEAD` **仅涉及 `specs/<REQ-ID>/` 与 `docs/pm/`，对代码、测试、配置及治理规范零改动**；
3. **生产隔离安全确认**：核验测试环境严禁连接生产数据库、严禁触发真实外部通知/生产写回、严禁混入真实生产敏感数据。

### 步骤 2：设计五维 `TC-<REQ-ID>-<NNN>` 用例与 `BR/AC → TC` 追溯矩阵
对照 `spec.md` 全部 `AC-xxx` 与关联 `BR-xxx`，按 [`testing.md` §2](../../docs/governance/standards/testing.md#2-五维测试用例设计与-brac--tc-追溯矩阵) 逐维建档（每条 `AC-xxx` 至少映射 1 条 `TC-xxx`，测试代码注释带 `[BR-xxx][AC-xxx]` 标签）：
1. **① 正向主业务路径**：核对前端展示、接口返回、数据库落盘与审计日志一致；
2. **② 负向与极值边界**：空值、零值、负数、精度、前导零、超长与分页上限、非法枚举、跨时区边界、**CSV 公式注入前缀（`=`、`+`、`@`、`-`、`\t`、`\r`）**；
3. **③ 权限与数据隔离**：无权及邻近权限账号**直调后端返回 403**、数据范围与跨账号/跨租户隔离；
4. **④ 幂等、并发锁与异常恢复**：防重提交、并发锁、外部超时/未知态不盲目重试、异常分支零脏写；
5. **⑤ 存量规则与风险备查区回归**：执行受影响上下游模块全量回归，确认未意外改坏既有契约或未立项备查风险区。

### 步骤 3：执行「测试断言有效性独立复核」（填写 `verification.md §2.1`）
**严禁跳过本步**（任何自动化脚本均不能替代本人工复核）：
- [ ] **正向断言深度**：确认测试真实断言核心业务字段、计算值、格式与持久态，而非仅断言 HTTP 200 或无异常；
- [ ] **负向与越权零脏写**：确认断言精确 400/403 错误码，且断言数据库/缓存/队列**零脏写副作用**；
- [ ] **缺陷回归可证伪性**：确认 `CR/BUG` 回归单测在去除修复代码时能够稳定失败（Fail-before-fix）；
- [ ] **Mock 合理性**：确认未用过度 Mock 架空核心计算、转义或鉴权逻辑；
- 检出浅层断言直接按 `P1` 判 `🔴 未通过` 退回 `待修复`。

### 步骤 4：L1~L4 分层执行、五态诚实留证与结论签发
1. 实际运行项目自动化门禁（后端：`{{BACKEND_TEST_CMD}}` / `{{BACKEND_BUILD_CMD}}`；前端：`{{FRONTEND_TEST_CMD}}` / `{{FRONTEND_BUILD_CMD}}`），在 `verification.md §3` 记录完整命令、退出码、通过/失败数与脱敏证据 `E-01...`；
2. 在 `verification.md §4` 严格区分 **`§4.1 🟢 已通过`** 与 **`§4.2 🟡 未验证`**（未触达的真实同构库或真实外部链路必须如实标 `🟡 未验证` 并写明实机补验步骤）；
3. 若存在任意未关闭 P0/P1（编号 `BUG-<REQ-ID>-<NNN>`）或断言复核 `🔴`，签发 **`🔴 退回修复`** 流转至 `待修复`；0 阻塞且证据完整时签发 **`🟢 建议放行`** 移交 `{{PM_AGENT}}` 进入 `待业务验收`。

---

## 4. 标准输出模板引用

- 验证报告模板：[`specs/_templates/verification.md`](../../specs/_templates/verification.md)（元信息与第 2~5 节）

---

## 5. 确定性验证命令

提交 `verification.md` 签发结论前，运行只读追溯与治理校验脚本确认退出码为 `0`：

```bash
node scripts/harness/check-governance-and-specs.mjs
node scripts/harness/check-governance-and-specs.mjs --spec specs/<REQ-ID>-<short-name>
```

> **重要边界提醒**：`scripts/harness/check-governance-and-specs.mjs` 仅验证文档契约与结构化追溯完整性，**绝不替代 QA 对测试用例断言有效性的独立人工复核**。
