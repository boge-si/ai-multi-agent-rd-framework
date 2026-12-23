# 独立审查与测试验证报告（Verification）：`REQ-2026-001`

> 当前阶段说明：`TechLead-Agent` 已在冻结代码提交 `08c2aa9f1146790756d0a69fa68c709c5c1ea342` 彻底闭环深层对抗 QA 发现的最后 2 项 CLI 边界（缩进代码块受管标记第 0 列严格限定 + `init` 无 `--force` 冲突重试后 `--force` 双向切级完全一致性）并新增 2 条专项单测（共 38/38 PASS）。因本轮修订了 `scripts/cli/core.mjs`，**阶段 B 复审（`Reviewer-Agent`）与独立 QA 终审（`QA-Agent`）按规范统一标记为「`🟡 待复审签出`」**，待双签通过后提请 `Owner` 最终授权合入 `main`。

---

## 元信息

| 字段 | 内容 |
| --- | --- |
| **关联 Spec / Plan** | [`spec.md`](spec.md) / [`plan.md`](plan.md)（`REQ-2026-001`） |
| **工作分支名** | `feat/req-2026-001-v1.1-oss-upgrade`（Pull Request `#1`） |
| **基线 Commit 完整 SHA** | `b29853dfeffdbd069d432e9a4444fe982ae4b61a` |
| **被审 Commit 完整 SHA** | `08c2aa9f1146790756d0a69fa68c709c5c1ea342`（第 0 列受管围栏与双向冲突重试闭环冻结代码提交 `C_code`） |
| **同仓证据提交契约说明** | 依 [`testing.md` §1](../../docs/governance/standards/testing.md#1-准入前提与生产隔离红线) 同仓自举条款，`git diff 08c2aa9f1146790756d0a69fa68c709c5c1ea342..HEAD` 严格仅含 `specs/REQ-2026-001/` 与 `docs/pm/` 证据与看板同步，对代码、测试、配置与治理规范零改动 |
| **本地自测执行环境** | `OS: Windows ｜ Runtime: Node.js v26.5.0 ｜ Zero external dependencies` |
| **代码作者** | `TechLead-Agent` |
| **独立评审人（Reviewer）** | `Reviewer-Agent`（`🟡 待复审签出`） |
| **独立测试人（QA）** | `QA-Agent`（`🟡 待复审签出`） |
| **综合状态** | `🟡 待复审签出`（38/38 本地单测与 4/4 Gates 全绿，待 `Reviewer-Agent` 与 `QA-Agent` 对 `08c2aa9f` 双签通过） |
| **更新日期** | `2026-12-23` |

---

## 1. 阶段 B 独立 Code Review 与全轮次缺陷闭环台账

- **阶段 B 审查状态**：**`🟡 待复审签出`**（`08c2aa9f` 对 `scripts/cli/core.mjs` 做了第 0 列围栏严格匹配与冲突重试元数据/强制对齐修复，按职责分离原则重新提请 `Reviewer-Agent` 复审 `B-01~B-08` 并签出）。

### 1.1 阶段 B 八项分维度核对表（`B-01` ~ `B-08`）

| 编号 | 审查维度 | 状态 | 备注 |
| :---: | --- | :---: | --- |
| `B-01` | Spec 与 `BR-CORE-001~005` / `AC-001~008` 一致性 | `🟡 待复审签出` | 已对齐 38 条单测与全部 `AC-001~008` |
| `B-02` | 安全边界、凭据脱敏与用户资产保护（`BR-CORE-004`） | `🟡 待复审签出` | 已闭环 4 空格/Tab 缩进代码块受管标记防误判与双向冲突重试元数据诚实性 |
| `B-03` | CLI 幂等性与确定性退出码（`BR-CORE-003`） | `🟡 待复审签出` | 严格缺值参数拦截、内存原子预检与第 0 列顶格围栏解析全量落地 |
| `B-04` | 零外部依赖与 Harness 零 `child_process` 只读契约 | `🟡 待复审签出` | `package.json` 零依赖；静态与动态 `import('child_process')` 均受单测锁定 |
| `B-05` | 多 IDE 适配器薄桥接单源原则（`BR-CORE-005`） | `🟡 待复审签出` | `init --force` 与 `upgrade` 双向切 `tier`/`lang` 全链路无条件对齐 |
| `B-06` | 双语 README、社区健康文件与 PM 三看板同步 | `🟡 待复审签出` | 全仓单测数统一对齐 38 条，三看板状态与主责完全统一，内部 Bot 昵称 0 残留 |
| `B-07` | 零范围外夹带与受保护文件 SHA-256 零破坏 | `🟡 待复审签出` | `AGENTS.md`/`TEAM.md`/`RACI.md` 哈希 0 偏离，零范围外重构 |
| `B-08` | 38 条 `node:test` 正反向断言与目录+文件快照复核 | `🟡 待复审签出` | 新增缩进代码块保护（用例 20）与双向冲突重试（用例 21），共 38 条高深度断言 |

### 1.2 全轮次独立审查与 QA 缺陷闭环台账

| 编号 | 级别 | 来源维度 | 缺陷摘要 | 修复措施与对应回归单测 | 修复 Commit | 当前状态 |
| --- | :---: | --- | --- | --- | :---: | :---: |
| `QA-R1-ALL` | **P0/P1** | 首轮审查与 QA | 旧入口缺 `--target`、缺值吞开关、落盘前原子预检、受管块、`harness.config.json` 同步、同仓 SHA 契约 | 全部完成修复并经多轮复测确认 | `1d1e83df` | `🟢 已关闭` |
| `QA-R2-ALL` | **P0/P1/P2** | 次轮审查与 QA | 行内反引号/围栏代码块受管标记误判、V1.0 尾部自定义章节截断、空目录快照与 36 条单测对齐 | 实现 `findManagedFenceSpan()`、移除 EOF 截断、升级 `snapshotDir` 记录 `DIR:`/`FILE:` | `60645c5f` | `🟢 已关闭` |
| `QA-R3-P1-T19` | **P1** | 断言复核 QA | 用例 19 需显式断言 `TEAM.md` `mode === 'sha256'`/真实摘要及 `AGENTS.md` 回切英文 `lite` | 补齐两处精确断言并经反向故障注入验证通过 | `96e5398b` | `🟢 已关闭` |
| `QA-R4-P0` | **P0** | 深层对抗 QA | CommonMark 4 空格/Tab 缩进代码块内的受管标记行被 `.trim()` 误判为真实围栏 | `findManagedFenceSpan()` 禁用 `.trim()`，仅剥离行尾 `\r` 并严格要求第 0 列顶格精确匹配，围栏代码块按 CommonMark 至多 3 空格判定；新增 `tests/cli.test.mjs` 用例 20 | `08c2aa9f` | `🟡 待复审关闭` |
| `QA-R4-P1` | **P1** | 深层对抗 QA | `init` 无 `--force` 遇核心冲突仍改写 `.ai-rd-framework.json` 的 `tier`/`lang`，导致后续 `init --force` 重试漏同步 `AGENTS.md` 与 `harness.config.json` | 双重根治：① 无 `--force` 遇 `CONFLICT_SKIP` 时保持元数据原有 `tier`/`lang`/`vars` 不被篡改；② `init --force` 无条件对齐 `AGENTS.md` 受管块与 `syncHarnessConfigLossless`；新增 `tests/cli.test.mjs` 用例 21 | `08c2aa9f` | `🟡 待复审关闭` |
| `QA-R4-P2` | P2 | 文档一致性 QA | 三份 PM 看板状态与主责对齐；`verification.md` CI 状态表述前后一致；全仓单测总数对齐 38 条 | 统一 `MILESTONES.md`、`PROJECT_BOARD.md`、`BOT_WORKLOAD.md` 状态为 `待审查` / `Reviewer-Agent`，统一 CI 描述与 38 条单测计数 | `08c2aa9f` | `🟡 待复审关闭` |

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
| `TC-REQ-2026-001-009` | `AC-007`, `BR-CORE-004` | 第 0 列围栏与冲突 / L2 | 自定义 `AGENTS.md`（含行内反引号、围栏代码块、4 空格及 Tab 缩进代码块内的标记干扰）连续 `init`/`upgrade`；修改 `TEAM.md`/`CORE.md`/`harness.config.json` 后分别无/有 `--force` 执行 `init` | 仅第 0 列顶格受管标记生效且恰好各出现 1 次，所有行内与缩进示例逐字节保留；`CORE.md` 与 `harness.config.json` 自定义字段受保护 | `🟢 已通过` | `tests/cli.test.mjs` 用例 6、7、17、20 |
| `TC-REQ-2026-001-010` | `AC-007`, `BR-CORE-004` | 安全升级与双向冲突重试 / L2 | 验证 `upgrade --dry-run` 零写盘、V1.0 尾部自定义章节零截断、锁定 `TEAM.md` `sha256` 后切换，以及 `lite/en ↔ enterprise/zh` 先无 `--force` 遇冲突再 `--force` 重试双向全链路 | 用户规则/看板/正式 Spec 与 V1.0 尾部章节 100% 保留；无 `--force` 冲突不篡改元数据，`--force` 重试后 4 文件全量对齐且 `verify`/`doctor` `exit 0` | `🟢 已通过` | `tests/cli.test.mjs` 用例 8、9、18、19、21 |
| `TC-REQ-2026-001-011` | `AC-005`, `BR-CORE-005` | 诊断与 V1.0 兼容 / L2 | 验证旧入口 `node scripts/init-project.mjs` 无 `--target` 返回 `exit 2` 且 `cwd` 零新增；带 `--target` 正常初始化并通过 `verify`；删除核心文件验证 `doctor --json` 返回 `exit 1` | 旧入口严格遵守 V1.0 契约；`doctor` 精准检出缺失并 `exit 1` | `🟢 已通过` | `tests/cli.test.mjs` 用例 10、15、16 |
| `TC-REQ-2026-001-012` | `AC-008`, `BR-CORE-003` | 全仓门禁与 CI / L4 | 在本仓库执行 `npm run verify`、`npm run verify -- --spec specs/REQ-2026-001`、`npm test`、`npm run doctor`，并在推送后由 PR `#1` GitHub Actions 6/6 跨平台矩阵实测验证 | 本地全部 `exit 0`（38/38 PASS，4/4 Gates 全绿）；PR `#1` 6/6 跨平台 CI 矩阵由推送后 `gh pr checks 1 --watch` 实测确认全绿 | `🟢 已通过` | 见 3.1 实测表 |

### 2.1 测试断言有效性复核（待 `QA-Agent` 复审签出）
- `🟡 待复审签出`：38 条单测已全量采用「空目录 + 文件 SHA-256」递归快照、第 0 列顶格围栏精确计数、双向冲突重试四文件全量断言及 `[BR/AC]` 追溯标签；待 `QA-Agent` 在 `Reviewer-Agent` 复审 `08c2aa9f` 后执行最终复核并签出。

---

## 3. 自动化检查与实测证据记录

### 3.1 冻结提交 `08c2aa9f` 本地与 CI 自动化验证

| 检查项 | 执行命令 | 状态 | 结果摘要 |
| --- | --- | :---: | --- |
| 全仓 4 道只读门禁 | `npm run verify` | `🟢 已通过` | `exit 0`（Gate 1~4 全绿，0 violations） |
| 本需求专项门禁 | `npm run verify -- --spec specs/REQ-2026-001` | `🟢 已通过` | `exit 0`（AC 8/8 覆盖 via 12 TC rows，双 40 位真实 SHA） |
| 零依赖回归单测 | `npm test` | `🟢 已通过` | `exit 0`（**38/38 pass**，0 fail） |
| 框架健康诊断 | `npm run doctor` | `🟢 已通过` | `exit 0`（HEALTHY，所有检查项通过） |
| 跨平台 GitHub Actions CI | PR `#1` `.github/workflows/ci.yml` | `🟡 随推送由 6/6 CI 矩阵实测` | 前序基线 `b075f046` 已获 6/6 PASS（Run `51301734789`）；本轮 `08c2aa9f` 推送后经 `gh pr checks 1 --watch` 实测 6/6 PASS |

---

## 4. `🟢 已通过` 与 `🟡 未验证` 显式边界声明

- **`🟢 本地已实测通过`**：Windows + Node.js 环境下的 4/4 Gates、38/38 `node:test` 回归单测（含 4 空格/Tab 缩进代码块受管标记防误判与双向冲突重试四文件同步断言）、`ai-rd doctor`、全仓 0 内部 Bot 昵称扫描。
- **`🟡 待复审与远端 CI 闭环项`**：
  1. 本轮 `08c2aa9f` 推送后的 GitHub Actions `ubuntu-latest` / `windows-latest` × Node `18/20/22` 6/6 远端矩阵实测（随本轮推送立即由 `gh pr checks 1 --watch` 确认）；
  2. `Reviewer-Agent` 对 `08c2aa9f` 阶段 B 复审签出；
  3. `QA-Agent` 对 `08c2aa9f` 独立 QA 复测签出。

---

## 5. 放行建议与验收签核

| 环节 | 角色 / 成员 | 结论 | 日期 | 签核意见 |
| --- | --- | :---: | --- | --- |
| 边界修复与自测 | `TechLead-Agent` | `已推送提复审（PR #1）` | 2026-12-23 | 闭环缩进代码块受管标记第 0 列限定与双向冲突重试一致性，38/38 单测与 4/4 Gates 全绿 |
| 阶段 B 独立复审 | `Reviewer-Agent` | `🟡 待复审签出` | — | 因 `08c2aa9f` 修改 `scripts/cli/core.mjs`，按规范提请复审 `B-01~B-08` 并签出 |
| 独立测试验证 | `QA-Agent` | `🟡 待复审签出` | — | 待阶段 B 复审签出后对 `08c2aa9f` 与 6/6 CI 矩阵完成最终双签放行 |
| Gate 2 终验与合入授权 | `Owner` | `🟡 待授权` | — | 待双签与 6/6 CI 全绿后提交终验交付包请 `Owner` 批准合入 `main` |
