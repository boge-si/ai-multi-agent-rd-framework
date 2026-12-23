# 独立审查与测试验证报告（Verification）：`REQ-2026-001`

> 当前阶段说明：阶段 B 独立审查（`Reviewer-Agent`）已于上一冻结提交（`1d1e83df`）签发 **`通过（0 P0 / 0 P1）`**；本轮 `TechLead-Agent` 已针对独立 QA 终测发现的最后 2 处 `AGENTS.md` 受管块边界（P0-A/P0-B）、目录快照盲区与断言硬化（P1×2）及 3 处文档数字对齐（P2）完成收口提交（`60645c5f665d7a50576b6a5b55917ec8be8ee3ca`），36/36 单测与 4/4 Gates 全绿。**本轮极小增量确认（`Reviewer-Agent`）与终轮独立 QA 双绿签核（`QA-Agent`）当前为「`🟡 待终轮复核签核`」**。

---

## 元信息

| 字段 | 内容 |
| --- | --- |
| **关联 Spec / Plan** | [`spec.md`](spec.md) / [`plan.md`](plan.md)（`REQ-2026-001`） |
| **工作分支名** | `feat/req-2026-001-v1.1-oss-upgrade`（Pull Request `#1`） |
| **基线 Commit 完整 SHA** | `b29853dfeffdbd069d432e9a4444fe982ae4b61a` |
| **被审 Commit 完整 SHA** | `60645c5f665d7a50576b6a5b55917ec8be8ee3ca`（终轮收口冻结代码与 36 条单测提交 `C_code`） |
| **同仓证据提交契约说明** | 依 [`testing.md` §1](../../docs/governance/standards/testing.md#1-准入前提与生产隔离红线) 同仓自举条款，`git diff 60645c5f665d7a50576b6a5b55917ec8be8ee3ca..HEAD` 严格仅含 `specs/REQ-2026-001/` 与 `docs/pm/` 证据与看板同步，对代码、测试、配置与治理规范零改动 |
| **本地自测执行环境** | `OS: Windows ｜ Runtime: Node.js v26.5.0 ｜ Zero external dependencies` |
| **代码作者** | `TechLead-Agent` |
| **独立评审人（Reviewer）** | `Reviewer-Agent`（阶段 B 已通过；待本轮极小增量确认） |
| **独立测试人（QA）** | `QA-Agent`（待终轮复测双绿签核） |
| **综合状态** | `🟡 待终轮复核签核`（全部审查与 QA 发现项已收口，36/36 单测与 4/4 Gates 全绿） |
| **更新日期** | `2026-12-23` |

---

## 1. 阶段 B 独立 Code Review 与全轮次缺陷闭环台账

- **阶段 B 审查状态**：`Reviewer-Agent` 已于 `1d1e83df` 正式签发 **`通过（0 P0 / 0 P1）`**；本轮 `60645c5f` 仅聚焦 `AGENTS.md` 受管围栏独立成行解析、V1.0 尾部章节保护、受管 `sha256` 自动刷新、`init --force` 等级同步及 36 条单测补强，待极小增量确认。

### 1.1 阶段 B 八项分维度核对表

| 编号 | 审查维度 | 状态 | 备注 |
| :---: | --- | :---: | --- |
| `B-01` | Spec 与 `BR-CORE-001~005` / `AC-001~008` 一致性 | `🟢 已通过（待增量确认）` | `1d1e83df` 阶段 B 已通过；本轮同步对齐 `plan.md` 与 36 条单测统计 |
| `B-02` | 安全边界、凭据脱敏与用户资产保护（`BR-CORE-004`） | `🟢 已通过（待增量确认）` | 进一步闭环 `AGENTS.md` 行内标记误判与 V1.0 尾部章节截断边界 |
| `B-03` | CLI 幂等性与确定性退出码（`BR-CORE-003`） | `🟢 已通过（待增量确认）` | 独立成行围栏解析 + 空目录快照断言零写盘保证 |
| `B-04` | 零外部依赖与 Harness 零 `child_process` 只读契约 | `🟢 已通过（待增量确认）` | 静态 + 动态 `import('child_process')` 均受单测断言锁定 |
| `B-05` | 多 IDE 适配器薄桥接单源原则（`BR-CORE-005`） | `🟢 已通过（待增量确认）` | `upgrade` 与 `init --force` 切 `--tier`/`--lang` 及受管 `sha256` 全同步 |
| `B-06` | 双语 README、社区健康文件与 PM 三看板同步 | `🟢 已通过（待增量确认）` | 全仓单测数统一对齐为 36 条，内部 Bot 昵称 0 残留 |
| `B-07` | 零范围外夹带与受保护文件 SHA-256 零破坏 | `🟢 已通过（待增量确认）` | `AGENTS.md`/`TEAM.md`/`RACI.md` 哈希 0 偏离 |
| `B-08` | 36 条 `node:test` 正反向断言与目录+文件快照复核 | `🟡 待 QA 终核` | 新增空目录快照记录、独立成行围栏计数与 3 条专项回归测试 |

### 1.2 全轮次独立审查与 QA 缺陷闭环台账

| 编号 | 级别 | 来源维度 | 缺陷摘要 | 修复措施与对应回归单测 | 修复 Commit | 当前状态 |
| --- | :---: | --- | --- | --- | :---: | :---: |
| `QA-R1-P0-01` | **P0** | 首轮 QA | 旧入口 `scripts/init-project.mjs` 省略 `--target` 时默认写入当前目录 | 强制 `requireExplicitTarget: true`，未传 `--target` 返回 `exit 2` 且零写盘 | `1d1e83df` | `🟢 已复测关闭` |
| `QA-R1-P0-02` | **P0** | 首轮 QA | 带值参数缺值吞掉 `--dry-run` 开关导致真实落盘 | 统一 `readOptionValue()` 拦截缺值或 `-` 开头参数，返回 `exit 2` 零写盘 | `1d1e83df` | `🟢 已复测关闭` |
| `QA-R1-P0-03` | **P0** | 首轮 QA + Reviewer | 未解析 `{{...}}`、目标为普通文件、损坏 `.ai-rd-framework.json` 导致半途写盘或裸堆栈 | 改造为落盘前全内存原子预检，异常返回 `exit 2` 且零写盘 | `1d1e83df` | `🟢 已复测关闭` |
| `QA-R1-P1-04/05/06` | **P1** | 首轮双路 QA + Reviewer | 受管块标记、`harness.config.json` 保护与 `upgrade` 切 `tier`/`lang` 同步、同仓 SHA 契约 | 引入受管块标记、无损字段合并与 `testing.md`/`SKILL.md` 同仓 SHA 条款 | `1d1e83df` | `🟢 已复测关闭` |
| `QA-R2-P0-A` | **P0** | 终轮 QA | `AGENTS.md` 正文行内反引号或代码块中引用受管标记字符串被 `indexOf` 误判为真实围栏 | 实现 `findManagedFenceSpan()` 按行扫描并跳过围栏代码块，仅认代码块外整行独立标记；新增 `tests/cli.test.mjs` 用例 17 | `60645c5f` | `🟡 待终轮复测关闭` |
| `QA-R2-P0-B` | **P0** | 终轮 QA | V1.0 无围栏 `AGENTS.md` 追加用户尾部章节后执行 `upgrade --force` 会截断至 EOF 丢失尾部原文 | 彻底移除任何截断到 EOF 逻辑；非纯原始 V1.0 模板一律 100% 保留全文逐字节并在尾部安全追加独立围栏块；新增 `tests/cli.test.mjs` 用例 18 | `60645c5f` | `🟡 待终轮复测关闭` |
| `QA-R2-P1-ALL` | **P1** | 终轮 QA + Reviewer | `snapshotDir` 未记录空目录；受管块断言需精确计数独立成行标记；`upgrade` 需刷新被更新文件的 `sha256` 且 `init --force` 同步 `tier/lang` | `snapshotDir` 同时记录 `DIR:<rel>` 与 `FILE:<rel>:<sha256>`；强化独立行计数断言；完善 `syncHarnessConfigLossless` 与 `init --force` 同步并新增用例 19 | `60645c5f` | `🟡 待终轮复测关闭` |
| `QA-R2-P2-ALL` | P2 | 终轮 QA + Reviewer | `tests/harness.test.mjs` 用例 17 补 `BR-CORE-002` 标签；全仓单测总数对齐 36 条；`plan.md` 退出码与文件清单补齐 | 全部逐项对齐并在 `60645c5f` 与证据提交中落盘 | `60645c5f` | `🟡 待终轮复测关闭` |

---

## 2. 测试用例与需求追溯矩阵（`TC-REQ-2026-001-001` ~ `TC-REQ-2026-001-012`）

| 用例编号 | 关联 `BR-xxx` / `AC-xxx` | 测试维度 / 分层 | 测试场景与输入摘要 | 预期结果 | 开发自测状态 | 实测证据索引 |
| --- | --- | :---: | --- | --- | :---: | --- |
| `TC-REQ-2026-001-001` | `AC-001`, `BR-CORE-003` | 正向 + CI / L1+L4 | 校验 `.github/workflows/ci.yml` 矩阵契约（`push`/`pull_request`/`ubuntu-latest`/`windows-latest`/`18/20/22`/`--github`/`${{ matrix.os }}`），验证 `--github` 注解与 `--json` 输出 | CI 契约断言通过；`--github` 输出 `::error file=...::[Gate X]` 并返回 `exit 1`；正常 `--json` 返回 `exit 0` | `🟢 已通过` | `tests/harness.test.mjs` 用例 1~3、15 |
| `TC-REQ-2026-001-002` | `AC-002`, `BR-CORE-003` | 负向红线 / L1 | 篡改 `sha256` 文件、`prefixLinesSha256` 前 3 行、注入运行时拼接的假 PEM/`sk-*`/`ghp_*` 凭据、传入非法参数 | 分别返回 `exit 1`（且不回显密钥值）与 `exit 2` | `🟢 已通过` | `tests/harness.test.mjs` 用例 4~6、13 |
| `TC-REQ-2026-001-003` | `AC-002`, `BR-CORE-003` | 负向契约 / L1 | 注入断链、`#bad-anchor`、`BR-xxx` 重号/漏索引、幽灵 `BR-CORE-999`、漏测 `AC-002`、正式 `REQ` 占位 SHA，以及零依赖与静态/动态 `child_process` 禁止断言 | 全部精准返回 `exit 1` 与对应违规码；`package.json` 零依赖且 Harness 零静态/动态 `child_process` | `🟢 已通过` | `tests/harness.test.mjs` 用例 7~12、14 |
| `TC-REQ-2026-001-004` | `AC-003` | 合规与链接 / L4 | 自动化断言全部 10 项社区健康文件存在非空并执行全仓 Gate 2 零死链扫描 | 10/10 社区文件完备且全仓 Markdown 零死链（`exit 0`） | `🟢 已通过` | `tests/harness.test.mjs` 用例 16 + `npm run verify` |
| `TC-REQ-2026-001-005` | `AC-004`, `BR-CORE-002` | 文档与样板 / L4 | 自动化断言 `README.md` / `README.zh-CN.md` 双向互链与核心章节，核验 `BUGFIX-2026-EXAMPLE-01` 四件套与 Gate 4 | 双语首页核心内容完整；`BUGFIX-2026-EXAMPLE-01` 通过 Gate 4（`exit 0`） | `🟢 已通过` | `tests/harness.test.mjs` 用例 17 + `npm run verify` |
| `TC-REQ-2026-001-006` | `AC-005`, `AC-006`, `BR-CORE-005` | 正向端到端 / L2 | 执行 `ai-rd --version`、`--help`、未知命令退出 `2`；隔离目录执行 `ai-rd init --ide all --tier enterprise --lang en` 并校验全部 5 个 IDE 桥接非空及内部路径真实存在，随后跑 `verify` 与 `doctor` | 全部 5 种 IDE 桥接与 `.ai-rd-framework.json` 有效，0 占位符残留，`verify` 与 `doctor` 均 `exit 0` | `🟢 已通过` | `tests/cli.test.mjs` 用例 1、4 |
| `TC-REQ-2026-001-007` | `AC-007`, `BR-CORE-004`, `BR-CORE-001` | 原子性与零写盘 / L2 | 对新路径及已有目录执行 `init --dry-run`、缺值防吞开关、未解析 `{{UNRESOLVED}}`、目标为普通文件、损坏 `.ai-rd-framework.json` | 全部通过包含空目录的递归目录+文件 SHA-256 快照验证 100% 零写盘，非法输入精准返回 `exit 2` 且 `--force` 可安全重建损坏元数据 | `🟢 已通过` | `tests/cli.test.mjs` 用例 2、3、11~14 |
| `TC-REQ-2026-001-008` | `AC-006`, `BR-CORE-005` | 多组合兼容 / L2 | 分别以 `--tier lite --lang zh` 与 `--tier standard --lang en` 执行 `init` 与 `verify` | `harness.config.json` 受保护条目数（1/2）与 `TEAM.md` 准确体现分级，0 占位符，`verify` `exit 0` | `🟢 已通过` | `tests/cli.test.mjs` 用例 5 |
| `TC-REQ-2026-001-009` | `AC-007`, `BR-CORE-004` | 受管块解析与冲突 / L2 | 自定义 `AGENTS.md`（含行内反引号与代码块内标记字符串干扰）连续 `init`/`upgrade`；修改 `TEAM.md`、`CORE.md` 与 `harness.config.json` 后分别无/有 `--force` 执行 `init` | 独立成行受管标记恰好各出现 1 次且原句逐字节保留；`CORE.md` 与 `harness.config.json` 在 `init --force` 下依然受保护 | `🟢 已通过` | `tests/cli.test.mjs` 用例 6、7、17 |
| `TC-REQ-2026-001-010` | `AC-007`, `BR-CORE-004` | 安全升级与无损同步 / L2 | 验证 `upgrade --dry-run` 空目录+文件快照零写盘；V1.0 无围栏 `AGENTS.md` 追加用户尾部章节后 `upgrade --force`；锁定 `TEAM.md` 为 `sha256` 后 `upgrade` 切 `tier`/`lang` 及 `init --force` 切回 | 用户规则/看板/正式 Spec 与 V1.0 尾部自定义章节 100% 逐字保留；`metadata`/`TEAM.md`/`AGENTS.md`/`harness.config.json`（含受管 `sha256`）全同步且 `verify`/`doctor` `exit 0` | `🟢 已通过` | `tests/cli.test.mjs` 用例 8、9、18、19 |
| `TC-REQ-2026-001-011` | `AC-005`, `BR-CORE-005` | 诊断与 V1.0 兼容 / L2 | 验证旧入口 `node scripts/init-project.mjs` 无 `--target` 返回 `exit 2` 且 `cwd` 零新增；带 `--target` 正常初始化并通过 `verify`；删除核心文件验证 `doctor --json` 返回 `exit 1` | 旧入口严格遵守 V1.0 契约；`doctor` 精准检出缺失并 `exit 1` | `🟢 已通过` | `tests/cli.test.mjs` 用例 10、15、16 |
| `TC-REQ-2026-001-012` | `AC-008`, `BR-CORE-003` | 全仓门禁与 CI / L4 | 在本仓库执行 `npm run verify`、`npm run verify -- --spec specs/REQ-2026-001`、`npm test`、`npm run doctor` 与 PR `#1` 6/6 CI 矩阵核验 | 本地全部 `exit 0`（36/36 PASS，4/4 Gates 全绿），PR `#1` 6/6 跨平台 CI 矩阵全绿 | `🟢 已通过` | 见 3.1 实测表 |

### 2.1 测试断言有效性复核（待 `QA-Agent` 终轮签核）
- `🟡 待终轮复核签核`：36 条单测已全面采用「空目录 + 文件 SHA-256」递归快照、独立成行围栏精确计数、精准退出码/错误码与多文件一致性断言，并全量标注 `[BR/AC]` 标签；待 `QA-Agent` 复跑 `60645c5f665d7a50576b6a5b55917ec8be8ee3ca` 后签核最终放行结论。

---

## 3. 自动化检查与实测证据记录

### 3.1 冻结提交 `60645c5f` 本地自动化验证

| 检查项 | 执行命令 | 状态 | 结果摘要 |
| --- | --- | :---: | --- |
| 全仓 4 道只读门禁 | `npm run verify` | `🟢 已通过` | `exit 0`（Gate 1~4 全绿，0 violations） |
| 本需求专项门禁 | `npm run verify -- --spec specs/REQ-2026-001` | `🟢 已通过` | `exit 0`（AC 8/8 覆盖 via 12 TC rows，双 40 位真实 SHA） |
| 零依赖回归单测 | `npm test` | `🟢 已通过` | `exit 0`（**36/36 pass**，0 fail） |
| 框架健康诊断 | `npm run doctor` | `🟢 已通过` | `exit 0`（HEALTHY，所有检查项通过） |
| 跨平台 GitHub Actions CI | PR `#1` `.github/workflows/ci.yml` | `🟡 待本轮推送验证` | 本轮推送后通过 `gh pr checks 1 --watch` 实测确认 Ubuntu/Windows × Node 18/20/22 全部 6/6 PASS |

---

## 4. `🟢 已通过` 与 `🟡 未验证` 显式边界声明

- **`🟢 本地已实测通过`**：Windows + Node.js 环境下的 4/4 Gates、36/36 `node:test` 回归单测、`ai-rd doctor`、全仓 0 内部 Bot 昵称扫描。
- **`🟡 待终轮双绿签核`**：
  1. 本轮推送后 GitHub Actions `ubuntu-latest` / `windows-latest` × Node `18/20/22` 6/6 远端矩阵全绿实证；
  2. `Reviewer-Agent` 对 `60645c5f` 极小增量确认；
  3. `QA-Agent` 终轮复测通过并签核 **`🟢 建议放行`**。

---

## 5. 放行建议与验收签核

| 环节 | 角色 / 成员 | 结论 | 日期 | 签核意见 |
| --- | --- | :---: | --- | --- |
| 终轮收口与自测 | `TechLead-Agent` | `已收口推送（PR #1）` | 2026-12-23 | 闭环 `AGENTS.md` 两处丢原文边界、空目录快照与文档数字对齐，36/36 单测与 4/4 Gates 全绿 |
| 阶段 B 独立审查 | `Reviewer-Agent` | `已通过（待增量确认）` | 2026-12-23 | `1d1e83df` 阶段 B 已签发通过（0 P0 / 0 P1）；待确认 `60645c5f` 极小增量 |
| 独立测试验证 | `QA-Agent` | `🟡 待终轮复测签核` | — | 待复测 `60645c5f` 关闭 `QA-R2-P0-A/B` 与 `P1/P2` 后签核放行建议 |
| Gate 2 终验与合入授权 | `Owner` | `🟡 待授权` | — | 待双绿签核与 6/6 CI 通过后提交终验交付包请 `Owner` 批准合入 `main` |
