# 需求规格说明书（Spec）：`REQ-2026-001`

> 本需求严格采用本仓库自身的 4-Bot 标准流程自举实战（Dogfooding），置于正式需求目录 `specs/REQ-2026-001/`，接受 Gate 4 最严格校验（零占位 Commit SHA、全文 `BR-xxx` 对账、100% `AC -> TC` 追溯）。

---

## 元信息

| 字段 | 内容 |
| --- | --- |
| **需求编号（REQ-ID）** | `REQ-2026-001` |
| **需求名称** | `boge-si/ai-multi-agent-rd-framework` V1.1 开源工程化自举升级（CI & 单测 + 社区健康度 100% + 双语门面 + 统一 `ai-rd` CLI） |
| **提出人 / 拍板人** | `Owner`（Item 38 正式拍板） |
| **产品经理（PM）** | `PM-Agent` |
| **风险等级** | `中风险`（零存量生产数据库变更、零破坏 V1.0 兼容接口；涉及新增 3 条核心工程规则 `BR-CORE-003~005` 且已获 `Owner` 拍板） |
| **当前状态** | `待审查`（PR `#1` 已提交，等待 `Reviewer-Agent` 阶段 B 独立审查与 `QA-Agent` 独立测试） |
| **目标版本 / 里程碑** | `v1.1.0` / `M1` |
| **创建 / 更新日期** | `2026-12-23` |

---

## 0. 立项前「三查」核验留痕（依 [`specification.md` §1](../../docs/governance/standards/specification.md#1-立项必做三查核验)）

| 核查维度 | 核查对象 | 核查结论与避坑约束 |
| --- | --- | --- |
| **第一查：既有规则库** | [`docs/business-rules/INDEX.md`](../../docs/business-rules/INDEX.md) 及 [`docs/business-rules/modules/CORE.md`](../../docs/business-rules/modules/CORE.md) | 既有规则 `BR-CORE-001`、`BR-CORE-002` 保持不变；依 `Owner` Item 38 拍板新增并确认三条框架核心工程规则 `BR-CORE-003`（零外部依赖与确定性退出码）、`BR-CORE-004`（CLI 幂等冲突保护与升级安全边界）、`BR-CORE-005`（多 AI 工具适配器单一事实源原则），同步更新 `INDEX.md` 与 `CHANGELOG.md` |
| **第二查：已知生产风险备查台账** | [`INDEX.md` §6](../../docs/business-rules/INDEX.md#6-已知生产风险备查与终审裁决总表) 与 [`harness.config.json`](../../scripts/harness/harness.config.json) | 1. 核查 `protectedReferenceFiles`（`AGENTS.md`、`docs/governance/TEAM.md`、`docs/governance/RACI.md` 三份 SHA-256 冻结文件）：本次升级严禁破坏其保护完整性，保持三文件原哈希零偏离；<br>2. 核查测试样本安全边界：单测中构造的 Gate 1B 凭据检测样本必须以运行时字符串拼接生成，严禁将拟真密钥字面量直接写入 `tests/` 源码触发误报或泄露风险 |
| **第三查：兼容入口与文档同步** | [`scripts/init-project.mjs`](../../scripts/init-project.mjs)、[`scripts/harness/README.md`](../../scripts/harness/README.md)、[`README.md`](../../README.md) 与 PM 三看板 | 1. 保留 `scripts/init-project.mjs` V1.0 命令行参数 100% 向后兼容，内部转发至新 CLI 模块；<br>2. 同步升级中英双语 `README.md` / `README.zh-CN.md`、社区治理文档、`CHANGELOG.md` 与 `docs/pm/` 三看板 |

---

## 1. 背景与目标

- **业务背景**：`v1.0.0` 已确立企业级 AI 多智能体协同研发治理规范与只读 Harness 基线，但面向国际开源社区与多工具团队落地，仍需补齐四大工程能力：自动化 CI 与回归单测保障、GitHub 100% 社区健康标准、国际化中英双语门面与故障注入体验、以及开箱即用的 `npx` 统一 CLI（支持分级预设、五大 AI IDE 薄桥接与安全升级）。
- **核心目标**：以本仓库自身的 4-Bot 规范流程执行自举升级（`REQ-2026-001`），交付 `v1.1.0` 四大工程模块并开启仓库首个规范化示范 **Pull Request `#1`**，经独立阶段 B 审查与独立 QA 验证后再由 `Owner` 授权合入 `main`。

---

## 2. 需求范围与明确不做

### 2.1 本次范围（In Scope）
1. **模块 1 · 统一 `npx` CLI、三级预设、多 IDE 桥接与安全升级**：根目录零依赖 `package.json`、`bin/ai-rd.mjs`（`init` / `verify` / `doctor` / `upgrade`）、`scripts/cli/core.mjs`、兼容入口 `scripts/init-project.mjs` 与 Harness `--github` PR 注解输出。
2. **模块 2 · 工具回归单测套件与跨平台 GitHub Actions CI**：`tests/harness.test.mjs`、`tests/cli.test.mjs`（≥18 条 `node:test` 正反向沙箱测试）与 `.github/workflows/ci.yml`（Ubuntu/Windows × Node 18/20/22 矩阵）。
3. **模块 3 · GitHub 开源社区健康度 100%**：`CONTRIBUTING.md`、`CODE_OF_CONDUCT.md`、`SECURITY.md`、`CHANGELOG.md`、`ROADMAP.md`、`.github/ISSUE_TEMPLATE/{bug_report,standard_rfc,config}.yml`、`.github/PULL_REQUEST_TEMPLATE.md`。
4. **模块 4 · 国际化中英双语门面与缺陷修复样板**：英文主首页 `README.md` + 简体中文 `README.zh-CN.md`（清晰定位与非目标、主流开源对比表、`npx` 极速接入与 5 分钟故障注入体验）+ `specs/_examples/BUGFIX-2026-EXAMPLE-01/` 完整四件套。
5. **自举治理与四件套**：`BR-CORE-003~005` 入库、PM 三看板更新、`specs/REQ-2026-001/` 正式四件套与 PR `#1` 提交。

### 2.2 明确不做（Out of Scope）
1. **严禁引入任何第三方 npm 运行时或开发依赖**（`dependencies` / `devDependencies` 必须为零）。
2. **严禁直接向 `origin/main` 推送或在本轮自行 merge PR `#1`**。
3. **严禁在 `check-governance-and-specs.mjs` 中引入 `child_process`、网络调用或磁盘写入**。
4. **不开发运行时 Agent 编排 SDK**（如 LangGraph/CrewAI 风格执行引擎），坚持非侵入式治理与确定性门禁定位。
5. **全仓严禁混入任何私有/内部业务项目词或明文凭据**。

---

## 3. 关联、新增与修改的业务规则（`BR-xxx`）

### 3.1 引用的既有业务规则（保持不变）

| 规则编号 | 规则标题 | 本次引用与遵循说明 | 当前状态 |
| --- | --- | --- | :---: |
| [`BR-CORE-001`](../../docs/business-rules/modules/CORE.md#br-core-001前后端权限对称校验敏感凭据零回显与异常零脏写基础准则) | 前后端权限对称校验、敏感凭据零回显与异常零脏写基础准则 | 单测与门禁严格保证敏感凭据零回显、`--dry-run` 与异常拦截零脏写 | `🟢 已确认` |
| [`BR-CORE-002`](../../docs/business-rules/modules/CORE.md#br-core-002企业计量与审计报表防公式注入-csv-导出分币种隔离及操作审计留痕准则) | 企业计量与审计报表防公式注入 CSV 导出、分币种隔离及操作审计留痕准则 | 作为新增缺陷修复样板 `BUGFIX-2026-EXAMPLE-01` 的合规依据基准 | `🟢 已确认` |

### 3.2 本次新增并已获 `Owner` 确认入库的业务规则

| 规则编号 | 规则标题 | 核心口径落点 | 当前状态 |
| --- | --- | --- | :---: |
| [`BR-CORE-003`](../../docs/business-rules/modules/CORE.md#br-core-003零外部依赖与确定性退出码契约) | 零外部依赖与确定性退出码契约 | 100% Node.js >= 18 标准库、`package.json` 零依赖、Harness 纯只读零子进程与 `0/1/2` 退出码、变更必配 `node --test` 正反向回归用例 | `🟢 已确认` |
| [`BR-CORE-004`](../../docs/business-rules/modules/CORE.md#br-core-004cli-幂等冲突保护与升级安全边界) | CLI 幂等冲突保护与升级安全边界 | `init`/`upgrade` 永久保护用户规则/看板/正式 Spec、`AGENTS.md` 安全追加与幂等防重、冲突模板须提示仅 `--force` 覆盖、`--dry-run` 零磁盘写入 | `🟢 已确认` |
| [`BR-CORE-005`](../../docs/business-rules/modules/CORE.md#br-core-005多-ai-工具适配器单一事实源原则) | 多 AI 工具适配器单一事实源原则 | `CLAUDE.md`、`AGENTS.md`、`.cursor/rules/*.mdc`、`.github/copilot-instructions.md`、`GEMINI.md` 均为指向 SSOT 的薄桥接层，零规则正文复制与零死链 | `🟢 已确认` |

---

## 4. 可测试验收标准（Acceptance Criteria）

- **AC-001（跨平台 CI 矩阵与 Harness `--github` PR 注解）**：仓库根目录存在 `.github/workflows/ci.yml`，配置 `push(main)` 与 `pull_request` 触发器，覆盖 `ubuntu-latest` 与 `windows-latest` × Node `18/20/22` 矩阵，串联 `npm run verify -- --github`、`npm test` 与隔离临时目录 CLI 冒烟；`check-governance-and-specs.mjs --github` 在违规时输出标准 `::error file=...::[Gate X] ...` 注解并保持既有 `--json` / `--spec` / `--config` 与退出码 `0/1/2` 100% 向后兼容。（**验证方式**：CI YAML 核验 + `tests/harness.test.mjs` 自动化断言 + PR `#1` GitHub Actions 触发实证）
- **AC-002（零外部依赖与 `node --test` 回归套件）**：根目录 `package.json` 不含任何 `dependencies` 或 `devDependencies`；`check-governance-and-specs.mjs` 不引入 `child_process`；`tests/harness.test.mjs` 与 `tests/cli.test.mjs` 提供 ≥ 18 个隔离临时目录正反向测试用例（覆盖 Gate 1~4 正反例、非法参数 `exit 2` 与 CLI 全子命令），`npm test` 全部 100% 通过且零残留临时目录。（**验证方式**：`npm test` 退出码与通过数 + 静态断言用例）
- **AC-003（GitHub 开源社区健康度 100%）**：根目录与 `.github/` 完备交付 `CONTRIBUTING.md`、`CODE_OF_CONDUCT.md`（Contributor Covenant v2.1）、`SECURITY.md`、`CHANGELOG.md`（Keep a Changelog 含 `v1.0.0` 与 `v1.1.0`）、`ROADMAP.md`、`.github/ISSUE_TEMPLATE/{bug_report.yml,standard_rfc.yml,config.yml}` 及 `.github/PULL_REQUEST_TEMPLATE.md`，所有内部相对链接 100% 通过 Gate 2 零死链检查。（**验证方式**：文件完备核查 + `npm run verify` Gate 2）
- **AC-004（中英双语 `README`、对比定位与 `BUGFIX` 样板）**：`README.md`（英文主首页）与 `README.zh-CN.md`（简体中文完整首页）顶部互链且徽章齐全，完整包含「What This Is & What This Is NOT」、四大开源框架横向对比表、`npx` 极速接入命令及 5 分钟故障注入体验；`specs/_examples/BUGFIX-2026-EXAMPLE-01/` 完整交付四件套并通过 Gate 4 校验。（**验证方式**：文档内容核查 + `npm run verify -- --spec specs/_examples/BUGFIX-2026-EXAMPLE-01`）
- **AC-005（统一 `npx` CLI 子命令与 V1.0 兼容）**：`package.json` 正确配置 `bin`（`ai-multi-agent-rd-framework` 与 `ai-rd`）与 `scripts`（`verify` / `test` / `doctor`）；`bin/ai-rd.mjs` 完整实现 `init`、`verify`、`doctor`、`upgrade`、`--version`、`--help`；旧入口 `scripts/init-project.mjs` 复用同一模块化核心并 100% 兼容 V1.0 参数。（**验证方式**：`tests/cli.test.mjs` + `npm run doctor`）
- **AC-006（三级 `--tier`、五种 `--ide` 薄桥接与双语 `--lang`）**：`ai-rd init` 支持 `--tier enterprise|standard|lite`、`--ide claude,codex,cursor,copilot,gemini|all` 与 `--lang en|zh`，写入 `.ai-rd-framework.json` 元数据并在 `harness.config.json` 与 `TEAM.md` 体现分级配置；生成的所有 IDE 桥接文件严格遵循薄桥接原则（`BR-CORE-005`）、0 占位符残留且在目标目录执行 `ai-rd verify` 与 `ai-rd doctor` 均返回 `exit 0`。（**验证方式**：`tests/cli.test.mjs` 多组合端到端沙箱测试）
- **AC-007（幂等冲突保护与安全升级）**：`init --dry-run` 与 `upgrade --dry-run` 严格零文件/目录写入；存量 `AGENTS.md` 完整保留原文并在重复执行时幂等不重复追加；冲突核心模板默认提示跳过、仅 `--force` 覆盖；`init` 与 `upgrade` 永久保护用户资产（`docs/business-rules/modules/*`、`INDEX.md`、`CHANGELOG.md`、`docs/pm/*`、`specs/REQ-*`、`specs/BUG-*`），`upgrade` 完成后刷新 `.ai-rd-framework.json` 版本号。（**验证方式**：`tests/cli.test.mjs` 幂等、冲突与升级沙箱测试）
- **AC-008（自举狗食合规与 PR `#1` 提审闭环）**：`BR-CORE-003~005` 入库、`docs/pm/` 三看板同步、`specs/REQ-2026-001/` 正式四件套含真实双 40 位非占位 Commit SHA；全仓 `npm run verify`、`npm run verify -- --spec specs/REQ-2026-001`、`npm test`、`npm run doctor` 全部 `exit 0`；推送 `feat/req-2026-001-v1.1-oss-upgrade` 并创建 PR `#1` 待独立审查与 QA 验证（不提前合入 `main`）。（**验证方式**：全量命令日志 + `gh pr view 1` / `gh pr checks 1`）

---

## 5. 风险评级与评审记录

- **风险等级**：`中风险`（无数据库 DDL、无破坏既有 API、无外部依赖；严格受 4 道门禁与 22 条自动化单测保护）。
- **立项拍板**：`Owner` 于 Item 38 正式批准 V1.1 四大模块范围及 4-Bot 自举实战模式。
