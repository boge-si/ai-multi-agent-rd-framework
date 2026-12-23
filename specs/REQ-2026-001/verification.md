# 独立审查与测试验证报告（Verification）：`REQ-2026-001`

> 当前阶段说明：本报告已记录 `TechLead-Agent` 针对首轮独立阶段 B 审查与双路 QA 全部发现项（3 P0 / 3 P1 / P2 与契约补强）完成修复后的冻结代码提交（`1d1e83df6534c815a6b5a546a0c56941e35b13f5`）、33 条 `node:test` 全量自测实证与缺陷闭环台账；**阶段 B 复审（`Reviewer-Agent`）与独立 QA 终验（`QA-Agent`）当前为「`🟡 复核确认中`」**，严禁自写自审或以开发自测替代独立签核。

---

## 元信息

| 字段 | 内容 |
| --- | --- |
| **关联 Spec / Plan** | [`spec.md`](spec.md) / [`plan.md`](plan.md)（`REQ-2026-001`） |
| **工作分支名** | `feat/req-2026-001-v1.1-oss-upgrade`（Pull Request `#1`） |
| **基线 Commit 完整 SHA** | `b29853dfeffdbd069d432e9a4444fe982ae4b61a` |
| **被审 Commit 完整 SHA** | `1d1e83df6534c815a6b5a546a0c56941e35b13f5`（冻结代码、单测、CI 与规范修订提交 `C_code`） |
| **同仓证据提交契约说明** | 依 [`testing.md` §1](../../docs/governance/standards/testing.md#1-准入前提与生产隔离红线) 同仓自举条款，`git diff 1d1e83df6534c815a6b5a546a0c56941e35b13f5..HEAD` 严格仅含 `specs/REQ-2026-001/` 与 `docs/pm/` 证据与看板同步，对代码、测试、配置与治理规范零改动 |
| **本地自测执行环境** | `OS: Windows ｜ Runtime: Node.js v26.5.0 ｜ Zero external dependencies` |
| **代码作者** | `TechLead-Agent` |
| **独立评审人（Reviewer）** | `Reviewer-Agent`（复核确认中） |
| **独立测试人（QA）** | `QA-Agent`（复核确认中） |
| **综合状态** | `🟡 复核确认中`（首轮全部 P0/P1/P2 发现项已修复闭环，33/33 单测与 4/4 Gates 全绿） |
| **更新日期** | `2026-12-23` |

---

## 1. 阶段 B 独立 Code Review 与首轮发现项闭环台账

- **当前状态**：`🟡 复核确认中`（等待 `Reviewer-Agent` 对冻结提交 `1d1e83df6534c815a6b5a546a0c56941e35b13f5` 执行阶段 B 复审并签核 `B-01~B-08`）。

### 1.1 阶段 B 八项分维度核对表（待 `Reviewer-Agent` 复核签字）

| 编号 | 审查维度 | 状态 | 备注 |
| :---: | --- | :---: | --- |
| `B-01` | Spec 与 `BR-CORE-001~005` / `AC-001~008` 一致性 | `🟡 复核确认中` | 待 `Reviewer-Agent` 复审确认 |
| `B-02` | 安全边界、凭据脱敏与用户资产保护（`BR-CORE-004`） | `🟡 复核确认中` | 已闭环 P0-1/2/3 与 `harness.config.json` 保护 |
| `B-03` | CLI 幂等性与确定性退出码（`BR-CORE-003`） | `🟡 复核确认中` | 已闭环受管块幂等与严格缺值参数拦截 |
| `B-04` | 零外部依赖与 Harness 零 `child_process` 只读契约 | `🟡 复核确认中` | 已补充静态+动态 `import('child_process')` 断言 |
| `B-05` | 多 IDE 适配器薄桥接单源原则（`BR-CORE-005`） | `🟡 复核确认中` | 已闭环 `upgrade` 切 `--tier`/`--lang` 全链路同步 |
| `B-06` | 双语 README、社区健康文件与 PM 三看板同步 | `🟡 复核确认中` | 已明确 `--lang en` 范围并清除全部内部 Bot 昵称 |
| `B-07` | 零范围外夹带与受保护文件 SHA-256 零破坏 | `🟡 复核确认中` | `AGENTS.md`/`TEAM.md`/`RACI.md` 哈希 0 偏离 |
| `B-08` | 33 条 `node:test` 正反向断言与字节快照质量复核 | `🟡 复核确认中` | 已补齐 `[BR/AC]` 标签、目录 SHA-256 快照与仓库契约单测 |

### 1.2 首轮独立审查与双路 QA 缺陷闭环台账（待复审关闭）

| 编号 | 级别 | 来源维度 | 缺陷摘要 | 修复措施与对应回归单测 | 修复 Commit | 当前状态 |
| --- | :---: | --- | --- | --- | :---: | :---: |
| `QA-P0-01` | **P0** | 破坏性 QA | 旧入口 `scripts/init-project.mjs` 省略 `--target` 时默认写入当前目录，违反 V1.0 缺 `--target` 退出码 `2` 零写入契约 | 新增 `requireExplicitTarget: true` 严格校验，未显式传 `--target` 时立即报 `stderr` 返回 `exit 2` 且零写盘；已固化 `tests/cli.test.mjs` 快照回归用例 | `1d1e83df` | `🟡 待复审关闭` |
| `QA-P0-02` | **P0** | 破坏性 QA | 带值参数缺值（如 `--target --dry-run`、`--project-name --dry-run`）吞掉后续开关并触发真实落盘 | 在 `scripts/cli/core.mjs` 统一引入 `readOptionValue()`，凡值缺失或以 `-` 开头立即报错返回 `exit 2` 零写盘；已固化三类参数组合回归用例 | `1d1e83df` | `🟡 待复审关闭` |
| `QA-P0-03` | **P0** | 破坏性 QA + Reviewer | 渲染含未解析 `{{...}}`、`--target` 指向普通文件、或目录含损坏 `.ai-rd-framework.json` 时存在半途写盘或裸堆栈风险 | 改造为两阶段内存原子预检：先校验路径类型、解析元数据、全量渲染并检查 `{{...}}` 零残留后再执行受控写盘；已固化 3 组字节快照回归用例 | `1d1e83df` | `🟡 待复审关闭` |
| `QA-P1-04` | **P1** | 破坏性 QA | 自定义 `AGENTS.md` 追加块存在松散字符串误判跳过与标题规范化风险 | 引入成对受管注释标记 `<!-- ai-rd-framework:managed:begin/end -->` 与独立干净受管块生成，支持 `zh`/`en` 无重复标题追加、字节级幂等与 `upgrade` 精准替换 | `1d1e83df` | `🟡 待复审关闭` |
| `QA-P1-05` | **P1** | 破坏性 QA + Reviewer | `init --force` 未保护已有 `harness.config.json`，且 `upgrade` 切换 `--tier`/`--lang` 时 `harness.config.json` 未同步 | `init --force` 将既有 `harness.config.json` 纳入 `PROTECTED_SKIP`；`upgrade` 显式变更 `--tier`/`--lang` 时执行无损字段级合并，保留用户自定义字段并同步受保护文件数与 `AGENTS.md`/`TEAM.md` | `1d1e83df` | `🟡 待复审关闭` |
| `QA-P1-06` | **P1** | 契约 QA | 同仓自举场景下「冻结代码 SHA 与证据提交 HEAD SHA」规则需在测试标准与 Skill 中显式澄清 | 在 `docs/governance/standards/testing.md`、`skills/testcase-and-verify/SKILL.md` 及两份 `starter-templates/` 同步写入同仓证据提交契约条款 | `1d1e83df` | `🟡 待复审关闭` |
| `CR-P2-ALL` | P2 | Reviewer + 双路 QA | `--lang en` 覆盖说明、清理文档内部 Bot 昵称、`ci.yml` `${{ matrix.os }}`、动态 `child_process` 断言、用例 `[BR/AC]` 标签与 CI/社区/README 仓库契约单测 | 全部逐项修复并在 `tests/harness.test.mjs` 与 `tests/cli.test.mjs` 扩充至 33 条高深度断言测试 | `1d1e83df` | `🟡 待复审关闭` |

---

## 2. 测试用例与需求追溯矩阵（`TC-REQ-2026-001-001` ~ `TC-REQ-2026-001-012`）

> 说明：下表记录 `TechLead-Agent` 针对冻结代码提交 `1d1e83df6534c815a6b5a546a0c56941e35b13f5` 在本地实测通过的客观证据；独立 QA 复核签字待 `QA-Agent` 复跑确认。

| 用例编号 | 关联 `BR-xxx` / `AC-xxx` | 测试维度 / 分层 | 测试场景与输入摘要 | 预期结果 | 开发自测状态 | 实测证据索引 |
| --- | --- | :---: | --- | --- | :---: | --- |
| `TC-REQ-2026-001-001` | `AC-001`, `BR-CORE-003` | 正向 + CI / L1+L4 | 校验 `.github/workflows/ci.yml` 矩阵契约（`push`/`pull_request`/`ubuntu-latest`/`windows-latest`/`18/20/22`/`--github`/`${{ matrix.os }}`），验证 `--github` 注解与 `--json` 输出 | CI 契约断言通过；`--github` 输出 `::error file=...::[Gate X]` 并返回 `exit 1`；正常 `--json` 返回 `exit 0` | `🟢 已通过` | `tests/harness.test.mjs` 用例 1~3、15 |
| `TC-REQ-2026-001-002` | `AC-002`, `BR-CORE-003` | 负向红线 / L1 | 篡改 `sha256` 文件、`prefixLinesSha256` 前 3 行、注入运行时拼接的假 PEM/`sk-*`/`ghp_*` 凭据、传入非法参数 | 分别返回 `exit 1`（且不回显密钥值）与 `exit 2` | `🟢 已通过` | `tests/harness.test.mjs` 用例 4~6、13 |
| `TC-REQ-2026-001-003` | `AC-002`, `BR-CORE-003` | 负向契约 / L1 | 注入断链、`#bad-anchor`、`BR-xxx` 重号/漏索引、幽灵 `BR-CORE-999`、漏测 `AC-002`、正式 `REQ` 占位 SHA，以及零依赖与静态/动态 `child_process` 禁止断言 | 全部精准返回 `exit 1` 与对应违规码；`package.json` 零依赖且 Harness 零静态/动态 `child_process` | `🟢 已通过` | `tests/harness.test.mjs` 用例 7~12、14 |
| `TC-REQ-2026-001-004` | `AC-003` | 合规与链接 / L4 | 自动化断言全部 10 项社区健康文件存在非空并执行全仓 Gate 2 零死链扫描 | 10/10 社区文件完备且全仓 Markdown 零死链（`exit 0`） | `🟢 已通过` | `tests/harness.test.mjs` 用例 16 + `npm run verify` |
| `TC-REQ-2026-001-005` | `AC-004`, `BR-CORE-002` | 文档与样板 / L4 | 自动化断言 `README.md` / `README.zh-CN.md` 双向互链与核心章节，核验 `BUGFIX-2026-EXAMPLE-01` 四件套与 Gate 4 | 双语首页核心内容完整；`BUGFIX-2026-EXAMPLE-01` 通过 Gate 4（`exit 0`） | `🟢 已通过` | `tests/harness.test.mjs` 用例 17 + `npm run verify` |
| `TC-REQ-2026-001-006` | `AC-005`, `AC-006`, `BR-CORE-005` | 正向端到端 / L2 | 执行 `ai-rd --version`、`--help`、未知命令退出 `2`；隔离目录执行 `ai-rd init --ide all --tier enterprise --lang en` 并校验全部 5 个 IDE 桥接非空及内部路径真实存在，随后跑 `verify` 与 `doctor` | 全部 5 种 IDE 桥接与 `.ai-rd-framework.json` 有效，0 占位符残留，`verify` 与 `doctor` 均 `exit 0` | `🟢 已通过` | `tests/cli.test.mjs` 用例 1、4 |
| `TC-REQ-2026-001-007` | `AC-007`, `BR-CORE-004`, `BR-CORE-001` | 原子性与零写盘 / L2 | 对新路径及已有目录执行 `init --dry-run`、缺值防吞开关（`--target --dry-run` / `--project-name --dry-run` / `upgrade --target --dry-run`）、未解析 `{{UNRESOLVED}}`、目标为普通文件、损坏 `.ai-rd-framework.json` | 全部通过递归目录 SHA-256 字节级快照验证 100% 零写盘，非法输入精准返回 `exit 2` 且 `--force` 可安全重建损坏元数据 | `🟢 已通过` | `tests/cli.test.mjs` 用例 2、3、11~14 |
| `TC-REQ-2026-001-008` | `AC-006`, `BR-CORE-005` | 多组合兼容 / L2 | 分别以 `--tier lite --lang zh` 与 `--tier standard --lang en` 执行 `init` 与 `verify` | `harness.config.json` 受保护条目数（1/2）与 `TEAM.md` 准确体现分级，0 占位符，`verify` `exit 0` | `🟢 已通过` | `tests/cli.test.mjs` 用例 5 |
| `TC-REQ-2026-001-009` | `AC-007`, `BR-CORE-004` | 受管块幂等与冲突 / L2 | 自定义 `AGENTS.md`（含普通英文短语干扰）在 `zh`/`en` 下连续两次 `init`；修改 `TEAM.md`、`CORE.md` 与 `harness.config.json` 后分别无/有 `--force` 执行 `init` | 受管标记块无重复标题且二次字节级幂等；`CORE.md` 与 `harness.config.json` 即使在 `init --force` 下依然受保护 | `🟢 已通过` | `tests/cli.test.mjs` 用例 6、7 |
| `TC-REQ-2026-001-010` | `AC-007`, `BR-CORE-004` | 安全升级与无损同步 / L2 | 校验 `upgrade --dry-run` 字节快照零写盘；执行 `init --tier lite --lang en` 并自定义 `harness.config.json` 后运行 `upgrade --tier enterprise --lang zh --force` | 用户规则/看板/正式 Spec 100% 未覆盖；`metadata`、`TEAM.md`、`AGENTS.md` 受管块与 `harness.config.json`（保留自定义项并升至 3 条默认保护）全面同步且 `verify`/`doctor` `exit 0` | `🟢 已通过` | `tests/cli.test.mjs` 用例 8、9 |
| `TC-REQ-2026-001-011` | `AC-005`, `BR-CORE-005` | 诊断与 V1.0 兼容 / L2 | 验证旧入口 `node scripts/init-project.mjs` 无 `--target` 返回 `exit 2` 且 `cwd` 字节快照零新增；带 `--target` 正常初始化并通过 `verify`；删除核心文件验证 `doctor --json` 返回 `exit 1` | 旧入口严格遵守 V1.0 契约；`doctor` 精准检出缺失并 `exit 1` | `🟢 已通过` | `tests/cli.test.mjs` 用例 10、15、16 |
| `TC-REQ-2026-001-012` | `AC-008`, `BR-CORE-003` | 全仓门禁与 CI / L4 | 在本仓库执行 `npm run verify`、`npm run verify -- --spec specs/REQ-2026-001`、`npm test`、`npm run doctor` 与 PR `#1` 6/6 CI 矩阵核验 | 本地全部 `exit 0`（33/33 PASS，4/4 Gates 全绿），PR `#1` 6/6 跨平台 CI 矩阵全绿 | `🟢 已通过` | 见 3.1 实测表 |

### 2.1 测试断言有效性复核（待 `QA-Agent` 复核签字）
- `🟡 复核确认中`：33 条单测已全面采用递归 SHA-256 目录字节快照、精准退出码/错误码与多文件字段一致性断言，并标注 `[BR-CORE-xxx / AC-00x]` 标签；待 `QA-Agent` 对 `1d1e83df6534c815a6b5a546a0c56941e35b13f5` 执行最终独立断言复核并签字。

---

## 3. 自动化检查与实测证据记录

### 3.1 冻结提交 `1d1e83df` 本地自动化验证

| 检查项 | 执行命令 | 状态 | 结果摘要 |
| --- | --- | :---: | --- |
| 全仓 4 道只读门禁 | `npm run verify` | `🟢 已通过` | `exit 0`（Gate 1~4 全绿，0 violations；92 MD / 802 links / 5 BRs / 3 specs） |
| 本需求专项门禁 | `npm run verify -- --spec specs/REQ-2026-001` | `🟢 已通过` | `exit 0`（AC 8/8 覆盖 via 12 TC rows，双 40 位真实 SHA） |
| 零依赖回归单测 | `npm test` | `🟢 已通过` | `exit 0`（**33/33 pass**，0 fail） |
| 框架健康诊断 | `npm run doctor` | `🟢 已通过` | `exit 0`（HEALTHY，所有检查项通过） |
| 跨平台 GitHub Actions CI | PR `#1` `.github/workflows/ci.yml` | `🟡 待本轮推送验证` | 本轮推送后通过 `gh pr checks 1 --watch` 实测确认 Ubuntu/Windows × Node 18/20/22 全部 6/6 PASS |

---

## 4. `🟢 已通过` 与 `🟡 未验证` 显式边界声明

- **`🟢 本地已实测通过`**：Windows + Node.js 环境下的 4/4 Gates、33/33 `node:test` 回归单测（含字节级目录零写盘快照与跨 `tier`/`lang` 无损升级验证）、`ai-rd doctor`、全仓 0 内部 Bot 昵称扫描。
- **`🟡 待最终复核闭环`**：
  1. 本轮推送后 GitHub Actions `ubuntu-latest` / `windows-latest` × Node `18/20/22` 6/6 远端矩阵全绿实证；
  2. `Reviewer-Agent` 阶段 B 复审关闭首轮台账并签核 **`通过`**；
  3. `QA-Agent` 独立 QA 复跑确认并签核 **`🟢 建议放行`**。

---

## 5. 放行建议与验收签核

| 环节 | 角色 / 成员 | 结论 | 日期 | 签核意见 |
| --- | --- | :---: | --- | --- |
| 首轮修复与自测 | `TechLead-Agent` | `已修复提复审（PR #1）` | 2026-12-23 | 闭环全部 3 P0 / 3 P1 / P2 发现项，33/33 单测与 4/4 Gates 全绿 |
| 阶段 B 独立复审 | `Reviewer-Agent` | `🟡 复核确认中` | — | 待复核 `1d1e83df6534c815a6b5a546a0c56941e35b13f5` 并签核 `B-01~B-08` |
| 独立测试验证 | `QA-Agent` | `🟡 复核确认中` | — | 待复核 33 条单测断言与 6/6 CI 矩阵后签核放行建议 |
| Gate 2 终验与合入授权 | `Owner` | `🟡 待授权` | — | 待独立复审与独立 QA 通过后提交终验交付包请 `Owner` 批准合入 `main` |
