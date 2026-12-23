# 技术实施计划（Plan）：`REQ-2026-001`

---

## 元信息

| 字段 | 内容 |
| --- | --- |
| **关联 Spec** | [`spec.md`](spec.md)（`REQ-2026-001`） |
| **技术负责人 / 主开发** | `TechLead-Agent` |
| **独立评审人（阶段 B）** | `Reviewer-Agent`（非作者独立审查） |
| **独立测试人（QA）** | `QA-Agent`（阶段 B 通过后准入） |
| **风险等级** | `中风险` |
| **基线 Commit 完整 SHA** | `b29853dfeffdbd069d432e9a4444fe982ae4b61a` |
| **工作分支名** | `feat/req-2026-001-v1.1-oss-upgrade`（独立 `worktree`，严禁直推 `main`） |
| **创建 / 更新日期** | `2026-12-23` |

---

## 1. 模块分层架构设计

遵循 `BR-CORE-003`（零外部依赖与确定性退出码）、`BR-CORE-004`（CLI 幂等冲突保护与升级安全边界）与 `BR-CORE-005`（多 AI 工具适配器单一事实源原则），采用三层纯 Node.js >= 18 标准库架构：

1. **只读门禁引擎层（`scripts/harness/check-governance-and-specs.mjs`）**：
   - 保持 100% 纯只读、零 `child_process`、零网络、零写盘；
   - 新增 `--github` 选项输出标准 GitHub Actions `::error file=<relPath>[,line=<n>]::[<gate>] <message>` 注解；
   - 导出 `evaluateHarness()` 与 `runHarnessCli()` 供 CLI 进程内直接调用，同时保留独立脚本执行入口。
2. **统一 CLI 核心与多 IDE 桥接层（`scripts/cli/core.mjs` + `bin/ai-rd.mjs` + `scripts/init-project.mjs`）**：
   - `bin/ai-rd.mjs` 提供 `init` / `verify` / `doctor` / `upgrade` 四个子命令，由根目录 `package.json` `bin` 字段注册为 `ai-rd` 与 `ai-multi-agent-rd-framework`；
   - `scripts/init-project.mjs` 转发到 `runInitCommand()`，保持 V1.0 参数与中文默认变量 100% 向后兼容；
   - `scripts/cli/core.mjs` 内置中英双语默认变量表、三级预设（`enterprise` / `standard` / `lite`）、五种 IDE 薄桥接生成器（`CLAUDE.md`、`AGENTS.md`、`.cursor/rules/ai-rd-governance.mdc`、`.github/copilot-instructions.md`、`GEMINI.md`）、用户资产保护白名单与 LF 归一化 SHA-256 托管文件哈希记录（`.ai-rd-framework.json`）。
3. **自动化回归与 CI 层（`tests/*.test.mjs` + `.github/workflows/ci.yml`）**：
   - `tests/harness.test.mjs`（17 条）与 `tests/cli.test.mjs`（21 条），共 38 条纯 `node:test` 独立隔离沙箱用例；
   - `.github/workflows/ci.yml` 在 `ubuntu-latest` 与 `windows-latest` × Node `18/20/22` 矩阵上执行 `npm run verify -- --github`、`npm test` 与隔离临时目录 CLI 冒烟。

---

## 2. CLI 参数契约

| 命令 | 参数契约 | 退出码语义 |
| --- | --- | --- |
| `ai-rd init` | `[--target <dir>] [--tier enterprise\|standard\|lite] [--ide claude,codex,cursor,copilot,gemini\|all] [--lang en\|zh] [--project-name <name>] [--config <vars.json>] [--set KEY=VALUE] [--dry-run] [--force]` | `0` 成功，`2` 参数/配置/非目录目标/损坏元数据/预检未解析占位符错误（零写盘） |
| `ai-rd verify` | `[--target <dir>] [--config <path>] [--spec <dir>] [--json] [--github]` | 透传 Harness `0 / 1 / 2` |
| `ai-rd doctor` | `[--target <dir>] [--json]` | `0` 健康，`1` 存在缺失或门禁失败，`2` 参数错误 |
| `ai-rd upgrade` | `[--target <dir>] [--tier <...>] [--ide <...>] [--lang <...>] [--dry-run] [--force]` | `0` 成功，`2` 目标或元数据异常 |

---

## 3. 涉及文件清单

| 类别 | 文件路径 | 变更类型 | 说明 |
| --- | --- | :---: | --- |
| 包与 CLI | `package.json`、`bin/ai-rd.mjs`、`scripts/cli/core.mjs`、`scripts/init-project.mjs` | 新增 / 修改 | 零依赖 `npx` CLI、三级预设、五 IDE 桥接、安全升级与 V1.0 兼容入口 |
| Harness 增强 | `scripts/harness/check-governance-and-specs.mjs`、`scripts/harness/harness.config.json`、`scripts/harness/README.md` | 修改 | 新增 `--github` PR 注解与可编程导出，保持纯只读零子进程 |
| 单测与 CI | `tests/harness.test.mjs`、`tests/cli.test.mjs`、`.github/workflows/ci.yml` | 新增 | 38 条 `node:test` 正反向回归用例（含目录+文件字节快照与双向冲突重试）与跨平台 CI 矩阵 |
| 治理标准与技能 | `docs/governance/standards/testing.md`、`skills/testcase-and-verify/SKILL.md` 及对应 `starter-templates/` 镜像 | 修改 | 澄清同仓自举冻结代码 Commit SHA 与纯交付证据/看板提交 HEAD SHA 契约 |
| 社区健康度 | `CONTRIBUTING.md`、`CODE_OF_CONDUCT.md`、`SECURITY.md`、`CHANGELOG.md`、`ROADMAP.md`、`.github/ISSUE_TEMPLATE/*.yml`、`.github/PULL_REQUEST_TEMPLATE.md` | 新增 | GitHub 100% 社区健康标准全套文件 |
| 双语文档与样板 | `README.md`、`README.zh-CN.md`、`specs/_examples/BUGFIX-2026-EXAMPLE-01/*.md` | 修改 / 新增 | 英文主首页、简体中文首页与 Fail-before-fix 缺陷修复四件套样板 |
| 自举治理与四件套 | `docs/business-rules/{INDEX,CHANGELOG,modules/CORE}.md`、`docs/pm/{MILESTONES,PROJECT_BOARD,BOT_WORKLOAD}.md`、`specs/REQ-2026-001/*.md` | 修改 / 新增 | `BR-CORE-003~005` 入库、三看板刷新与正式四件套 |

---

## 4. `BR-xxx` 与 `AC-xxx` 实现映射

| 编号 | 实现落点 | 验证用例 |
| --- | --- | --- |
| `BR-CORE-003` / `AC-001` / `AC-002` | `package.json`、`scripts/harness/check-governance-and-specs.mjs`、`tests/harness.test.mjs`、`.github/workflows/ci.yml` | `TC-REQ-2026-001-001` ~ `003`、`012` |
| `AC-003` | `CONTRIBUTING.md`、`CODE_OF_CONDUCT.md`、`SECURITY.md`、`CHANGELOG.md`、`ROADMAP.md`、`.github/` 模板 | `TC-REQ-2026-001-004` |
| `BR-CORE-002` / `AC-004` | `README.md`、`README.zh-CN.md`、`specs/_examples/BUGFIX-2026-EXAMPLE-01/` | `TC-REQ-2026-001-005` |
| `BR-CORE-005` / `AC-005` / `AC-006` | `package.json`、`bin/ai-rd.mjs`、`scripts/cli/core.mjs`、`scripts/init-project.mjs` | `TC-REQ-2026-001-006`、`008`、`011` |
| `BR-CORE-001` / `BR-CORE-004` / `AC-007` | `scripts/cli/core.mjs`（`isUserProtectedAsset`、`hasFrameworkEntry`、`--dry-run`、`.ai-rd-framework.json`） | `TC-REQ-2026-001-007`、`009`、`010` |
| `AC-008` | `docs/business-rules/`、`docs/pm/`、`specs/REQ-2026-001/`、PR `#1` | `TC-REQ-2026-001-012` |

---

## 5. 风险识别与一键回滚方案

1. **受保护参考文件哈希保护**：本需求不修改根目录 `AGENTS.md`、`docs/governance/TEAM.md`、`docs/governance/RACI.md`，保持既有 SHA-256 100% 不变。
2. **凭据扫描防误报**：`tests/harness.test.mjs` 中用于测试 Gate 1B 的合成凭据全部以运行时字符串拼接生成，源码中零真实或拟真凭据字面量。
3. **一键回滚**：零数据库变更、零外部依赖，合入后如需回退，经 `Owner` 授权执行单次 `git revert` 即可无损恢复至基线 `b29853dfeffdbd069d432e9a4444fe982ae4b61a`。

---

## 6. 阶段 A 方案自检记录

- [x] `A-01~A-14` 自检通过：确认基线 SHA `b29853dfeffdbd069d432e9a4444fe982ae4b61a`、零外部依赖、Harness 纯只读零子进程、零存量受保护文件破坏、零旧项目业务词污染。
- [x] `Owner` 已于 Item 38 拍板 V1.1 范围并授权在隔离分支实现后开启 PR `#1` 进入阶段 B 独立审查。
