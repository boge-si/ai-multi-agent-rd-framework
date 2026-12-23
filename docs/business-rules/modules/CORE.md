# 核心公共业务底座规则库（CORE）

> 所属总索引：[`INDEX.md`](../INDEX.md) | 变更台账：[`CHANGELOG.md`](../CHANGELOG.md)
> 更新日期：`2026-12-23` | 说明：本文件为本标准框架仓库的根目录活样板参考规则模块，示范单一业务规则库（SSOT）的标准规则卡写法，并作为标杆案例 [`REQ-2026-EXAMPLE-01`](../../../specs/_examples/REQ-2026-EXAMPLE-01/spec.md) 的引用基准。

## 1. 模块概览与代码/数据表入口映射

`CORE` 域承载 `Enterprise Reference System` 的通用安全、鉴权、导出与审计基础规则；所有具体业务域（如 `AUTH`、`ORDER`、`AUDIT`、`SYS`）在未单列书面豁免时均须继承本域约束。

| 维度 | 参考入口路径 | 说明 |
| --- | --- | --- |
| 前端入口 | `frontend/` | 公共列表页、权限按钮组件、统一导出封装与错误提示底座 |
| 后端入口 | `backend/` | 统一返回结构、全局异常处理、鉴权拦截、数据隔离、CSV 防注入导出与审计切面底座 |
| 数据库迁移 | `backend/sql` | 历史冻结基线：`V1~V<N>（已发布历史迁移基线）`；新增迁移须递增版本并附可验证回滚脚本 |

---

## 2. 规则总表

| 规则编号 | 规则名称 | 当前状态 | 关联权限码 | 参考实现与契约位置 |
| --- | --- | :---: | --- | --- |
| `BR-CORE-001` | 前后端权限对称校验、敏感凭据零回显与异常零脏写基础准则 | `🟢 已确认` | 全局通用 | 统一鉴权切面 + 权限按钮组件 + 全局异常处理器 |
| `BR-CORE-002` | 企业计量与审计报表防公式注入 CSV 导出、分币种隔离及操作审计留痕准则 | `🟢 已确认` | `audit:ledger:export` 等报表导出权限 | 公共 `CsvExportUtil` + 方法级 `@AuditLog` 切面 |
| `BR-CORE-003` | 零外部依赖与确定性退出码契约 | `🟢 已确认` | 框架内置工具全局通用 | `package.json`、`scripts/harness/check-governance-and-specs.mjs`、`bin/ai-rd.mjs`、`tests/*.test.mjs` |
| `BR-CORE-004` | CLI 幂等冲突保护与升级安全边界 | `🟢 已确认` | 框架 CLI `init` / `upgrade` | `bin/ai-rd.mjs`、`scripts/cli/core.mjs`、`scripts/init-project.mjs` |
| `BR-CORE-005` | 多 AI 工具适配器单一事实源原则 | `🟢 已确认` | 框架多 IDE 桥接生成 | `scripts/cli/core.mjs`（`CLAUDE.md`、`AGENTS.md`、`.cursor/rules/*.mdc`、`.github/copilot-instructions.md`、`GEMINI.md`） |

---

## 3. 逐条详细规则卡片

### BR-CORE-001：前后端权限对称校验、敏感凭据零回显与异常零脏写基础准则

- **所属模块**：核心公共业务底座（`CORE`）
- **适用角色**：全系统已认证用户、业务管理员、审计员与后台定时任务
- **前置/触发条件**：任意受保护业务接口被调用、执行数据写入、查询或导出操作时。
- **核心规则**：
  1. **前后端权限对称**：前端隐藏菜单、页签或禁用按钮仅作交互优化，后端对应接口必须独立执行方法级功能权限与数据范围（租户/部门/岗位）校验；未授权或跨权限串用请求强制返回 HTTP 403 且不泄露任何业务数据。
  2. **敏感信息零泄露**：任何接口响应、导出文件与审计日志均严禁输出私钥、API Key、Token、Webhook 密钥或数据库明文口令；个人敏感字段（如手机号、证件号）按合规规则强制脱敏。
  3. **异常拦截零脏写**：非法参数、越权访问或业务规则拦截必须在持久化写入之前阻断，确保数据库、缓存与外部系统无残留脏写副作用。
- **允许操作**：持有对应功能权限码与数据范围授权的用户执行合规查询、写入与导出。
- **禁止操作**：仅做前端隐藏而后端放行；在日志、异常栈或响应中输出明文凭据；绕过参数白名单校验直接写入存储。
- **例外情况**：无（若某公开只读接口确需匿名访问，须在对应需求 `spec.md` 中显式声明安全边界并经阶段 A 评审确认）。
- **前端表现**：无权限时隐藏受控操作入口；接口返回 403 或 400 业务异常时弹出明确中文提示。
- **后端校验**：控制器/服务层强制执行鉴权拦截、参数白名单校验与事务边界控制，严禁拼接 SQL。
- **代码与文档实证**：参见 [`docs/governance/standards/development.md`](../../governance/standards/development.md) 与 [`docs/governance/standards/review.md`](../../governance/standards/review.md)。
- **关联规则**：`BR-CORE-002`
- **关联 Spec**：`GOV-000`（标准参考基线） · [`REQ-2026-EXAMPLE-01`](../../../specs/_examples/REQ-2026-EXAMPLE-01/spec.md)
- **关联测试用例**：`TC-REQ-2026-EXAMPLE-01-004`
- **确认人**：`Owner`
- **生效版本**：V1.0（`2026-12-23`）
- **状态**：`🟢 已确认`

### BR-CORE-002：企业计量与审计报表防公式注入 CSV 导出、分币种隔离及操作审计留痕准则

- **所属模块**：核心公共业务底座（`CORE`）
- **适用角色**：具备对应报表/审计导出权限的财务、审计与系统管理员
- **前置/触发条件**：任意模块通过后端接口导出业务明细或汇总 CSV 报表时。
- **核心规则**：
  1. **统一编码与防公式注入**：所有 CSV 导出必须复用公共序列化工具输出 UTF-8 BOM（`\uFEFF`）编码文本；凡单元格值以 `=`、`+`、`-`、`@`、`\t` 或 `\r` 开头者，必须前置单引号 `'` 转义，防止在电子表格软件中触发公式注入。
  2. **分币种隔离与未知态禁记零**：涉及金额或计量成本的汇总报表必须按币种（ISO 4217）独立分行，严禁不同币种直接混加；当某分组全部记录的费用/计量状态为 `UNKNOWN`（未知）时，已知金额合计列必须输出空串 `""`，**严禁以 `0` 或 `0.00` 替代未知值**。
  3. **有界查询与安全审计留痕**：报表导出必须强制校验时间跨度与最大结果行数上限，防止全表扫描与无界内存占用；导出接口必须挂载方法级审计注解，**严禁在审计切面拦截的方法签名中放入原生 HTTP Response 流对象**（统一返回字节数组响应实体 `ResponseEntity<byte[]>`），确保成功与失败调用均可靠落盘审计日志且无序列化异常。
- **允许操作**：持有对应导出权限码的账号在限定时间跨度与行数上限内执行只读汇总导出。
- **禁止操作**：在业务模块内手工拼接逗号分隔字符串导出 CSV；跨币种直接求和；将未知费用输出为 `0`；跳过导出审计日志或在审计方法签名中透传不可序列化的底层响应流。
- **例外情况**：无（超过默认行数上限的大数据离线导出需另立异步任务 Spec，不在同步导出接口内放开无界查询）。
- **前端表现**：导出请求在途期间按钮进入 loading 禁用态防重复点击；服务端返回业务超限或参数错误时弹出清晰中文提示。
- **后端校验**：参数化时间窗口过滤（命中时间索引，零 SQL 拼接）、最大行数探针（`LIMIT N+1`）、公共 CSV 转义工具与统一审计切面。
- **代码与文档实证**：参见 [`docs/governance/standards/development.md`](../../governance/standards/development.md) 与 [`REQ-2026-EXAMPLE-01`](../../../specs/_examples/REQ-2026-EXAMPLE-01/plan.md)。
- **关联规则**：`BR-CORE-001`
- **关联 Spec**：`GOV-000`（标准参考基线） · [`REQ-2026-EXAMPLE-01`](../../../specs/_examples/REQ-2026-EXAMPLE-01/spec.md)
- **关联测试用例**：`TC-REQ-2026-EXAMPLE-01-001`、`TC-REQ-2026-EXAMPLE-01-003`
- **确认人**：`Owner`
- **生效版本**：V1.0（`2026-12-23`）
- **状态**：`🟢 已确认`

### BR-CORE-003：零外部依赖与确定性退出码契约

- **所属模块**：核心公共业务底座（`CORE`）
- **适用角色**：框架维护者、CI 流水线、所有接入本框架的 AI Agent 与开发者
- **前置/触发条件**：编写、修改或执行框架内置 CLI（`bin/ai-rd.mjs`、`scripts/init-project.mjs`）、只读门禁引擎（`scripts/harness/check-governance-and-specs.mjs`）或回归测试套件（`tests/*.test.mjs`）时。
- **核心规则**：
  1. **零运行时与开发依赖**：所有框架内置 CLI、多 IDE 适配器、只读 Harness 引擎与自动化测试套件必须 100% 仅依赖 Node.js >= 18 内置标准库（`node:fs`、`node:path`、`node:url`、`node:crypto`、`node:os`、`node:test`、`node:assert/strict` 等）；根目录 `package.json` 严禁声明任何 `dependencies` 或 `devDependencies`。
  2. **Harness 纯只读与确定性退出码**：`scripts/harness/check-governance-and-specs.mjs` 本体严禁引入 `node:child_process`、严禁发起网络请求、严禁执行任何磁盘写操作；必须保持确定性退出码语义：`0`（4 道门禁全绿）、`1`（检出治理/红线/死链/规则/Spec 违规）、`2`（配置或基准缺失、读取异常或非法命令行参数）。
  3. **工具变更必配正反向单测**：任何针对 Harness 引擎或 CLI 的逻辑变更，均须在 `tests/*.test.mjs` 中提供可由 `node --test` 独立执行的正例与负例回归用例（测试运行器可在隔离临时沙箱中使用 `node:child_process` 验证 CLI 退出码）。
- **允许操作**：使用 Node.js >= 18 内置标准库扩展 Harness 检查项（如 `--github` CI 注解输出）与 CLI 子命令，并通过 `node --test` 完整验证。
- **禁止操作**：向 `package.json` 引入第三方运行时或测试依赖；在 `check-governance-and-specs.mjs` 中写入缓存文件、调用外部命令或修改待检仓库；改变 `0/1/2` 退出码语义。
- **例外情况**：无。
- **前端表现**：不适用（命令行与 CI 门禁工具，支持纯文本、`--json` 及 `--github` GitHub Actions 注解输出）。
- **后端校验**：根目录 `package.json` 零依赖审计、Harness 静态导入边界审查与跨平台 GitHub Actions CI 矩阵（`ubuntu-latest` / `windows-latest` × Node `18/20/22`）自动执行验证。
- **代码与文档实证**：[`package.json`](../../../package.json)、[`scripts/harness/check-governance-and-specs.mjs`](../../../scripts/harness/check-governance-and-specs.mjs)、[`tests/harness.test.mjs`](../../../tests/harness.test.mjs)。
- **关联规则**：`BR-CORE-004`、`BR-CORE-005`
- **关联 Spec**：[`REQ-2026-001`](../../../specs/REQ-2026-001/spec.md)
- **关联测试用例**：`TC-REQ-2026-001-001`、`TC-REQ-2026-001-002`、`TC-REQ-2026-001-003`、`TC-REQ-2026-001-012`
- **确认人**：`Owner`
- **生效版本**：V1.1（`2026-12-23`）
- **状态**：`🟢 已确认`

### BR-CORE-004：CLI 幂等冲突保护与升级安全边界

- **所属模块**：核心公共业务底座（`CORE`）
- **适用角色**：使用 `ai-rd init` / `ai-rd upgrade` / `scripts/init-project.mjs` 初始化或升级治理框架的工程师与 AI Agent
- **前置/触发条件**：在全新仓库或存量仓库执行 `init`、`upgrade`（含 `--dry-run` 与 `--force` 模式）时。
- **核心规则**：
  1. **用户业务资产永久受保护**：`init` 与 `upgrade` 默认严禁静默覆盖目标仓库已存在的用户业务资产，包括业务规则库（`docs/business-rules/modules/*`、`docs/business-rules/INDEX.md`、`docs/business-rules/CHANGELOG.md`）、项目管理看板（`docs/pm/*`）及正式需求目录（`specs/REQ-*`、`specs/BUG-*`）。
  2. **存量 `AGENTS.md` 安全追加与幂等防重**：目标仓库已存在 `AGENTS.md` 时，必须完整保留原文前缀并仅在末尾追加框架入口章节；重复执行 `init` 或 `upgrade` 时须检测入口标识实现幂等跳过，严禁重复追加。
  3. **模板冲突显式提示与 `--force` 边界**：核心治理模板（`docs/governance/*`、`skills/*`、`specs/_templates/*`、`scripts/harness/check-governance-and-specs.mjs`、IDE 桥接文件等）在目标位置已存在且内容冲突时，默认必须提示并跳过，仅在显式传入 `--force` 时覆盖核心治理模板（`--force` 仍不得破坏 `upgrade` 中受保护的用户规则、看板与正式需求）。
  4. **`--dry-run` 零磁盘写入**：传入 `--dry-run` 时必须严格执行零文件与零目录写入（含不得写入 `.ai-rd-framework.json`），仅输出规划变更清单。
- **允许操作**：安全初始化新仓库、在存量仓库尾部追加 `AGENTS.md`、在 `--dry-run` 下预览变更、使用 `upgrade` 仅更新框架托管的核心治理模板与 Harness 脚本并刷新 `.ai-rd-framework.json`。
- **禁止操作**：静默覆盖用户业务规则/看板/正式 Spec；截断或破坏既有 `AGENTS.md` 原文；在 `--dry-run` 模式下创建目录或写入任何文件。
- **例外情况**：全新目录中上述用户资产路径尚不存在时，允许 `init` 创建初始样板文件。
- **前端表现**：CLI 输出清晰的逐文件分类状态（`CREATE` / `APPEND` / `UPDATE` / `PROTECTED_SKIP` / `CONFLICT_SKIP` / `SKIP`）。
- **后端校验**：由 `scripts/cli/core.mjs` 的受保护路径白名单、LF 归一化 SHA-256 托管文件哈希比对与 `tests/cli.test.mjs` 全量沙箱回归测试保障。
- **代码与文档实证**：[`bin/ai-rd.mjs`](../../../bin/ai-rd.mjs)、[`scripts/cli/core.mjs`](../../../scripts/cli/core.mjs)、[`tests/cli.test.mjs`](../../../tests/cli.test.mjs)。
- **关联规则**：`BR-CORE-003`、`BR-CORE-005`
- **关联 Spec**：[`REQ-2026-001`](../../../specs/REQ-2026-001/spec.md)
- **关联测试用例**：`TC-REQ-2026-001-007`、`TC-REQ-2026-001-008`、`TC-REQ-2026-001-009`、`TC-REQ-2026-001-010`
- **确认人**：`Owner`
- **生效版本**：V1.1（`2026-12-23`）
- **状态**：`🟢 已确认`

### BR-CORE-005：多 AI 工具适配器单一事实源原则

- **所属模块**：核心公共业务底座（`CORE`）
- **适用角色**：使用 Claude Code、Codex、Cursor、GitHub Copilot、Gemini 等多类 AI 编程工具接入本框架的团队与维护者
- **前置/触发条件**：通过 `ai-rd init --ide <csv|all>` 或 `ai-rd upgrade` 生成或更新多 IDE / AI 工具引导文件时。
- **核心规则**：
  1. **薄桥接层定位**：生成的所有 AI 工具入口文件——包括 `CLAUDE.md`、`AGENTS.md`、`.cursor/rules/ai-rd-governance.mdc`、`.github/copilot-instructions.md` 与 `GEMINI.md`——均只作为薄桥接层（Thin Bridge），统一指向单一事实源 `docs/governance/`、`docs/business-rules/INDEX.md`、`specs/`、`skills/` 与 `scripts/harness/check-governance-and-specs.mjs`。
  2. **严禁复制或分叉业务规则正文**：任何 IDE 适配器文件均严禁复制粘贴具体业务规则（`BR-xxx`）正文或自定义与之冲突的审批/发布流转口径，确保多工具协同作业口径零漂移。
  3. **多语言零占位符与链接全绿**：无论选择 `--lang en` 或 `--lang zh`、任一 `--tier`（`enterprise` / `standard` / `lite`）及任意 `--ide` 组合，生成的全部桥接文件均不得残留未替换的 `{{...}}` 占位符，且所有相对 Markdown 链接必须通过 Gate 2 零死链校验。
- **允许操作**：为各类主流 AI 编程工具生成符合其原生规范（如 Cursor `.mdc` YAML frontmatter、Copilot `.github/copilot-instructions.md`）的轻量规范入口文件。
- **禁止操作**：在某 IDE 桥接文件中硬编码特定业务规则正文、放宽 6 条生产硬红线、留下未替换占位符或断链。
- **例外情况**：无。
- **前端表现**：目标仓库按 `--ide` 参数仅生成所需 AI 工具入口文件，配合 `ai-rd doctor` 检查桥接文件完备性。
- **后端校验**：由 `tests/cli.test.mjs` 对 `--ide all`、`--lang en/zh` 与 `--tier enterprise/standard/lite` 组合执行端到端 `init` + `verify`（exit 0）+ `doctor`（exit 0）断言验证。
- **代码与文档实证**：[`scripts/cli/core.mjs`](../../../scripts/cli/core.mjs)、[`tests/cli.test.mjs`](../../../tests/cli.test.mjs)。
- **关联规则**：`BR-CORE-003`、`BR-CORE-004`
- **关联 Spec**：[`REQ-2026-001`](../../../specs/REQ-2026-001/spec.md)
- **关联测试用例**：`TC-REQ-2026-001-006`、`TC-REQ-2026-001-008`、`TC-REQ-2026-001-011`
- **确认人**：`Owner`
- **生效版本**：V1.1（`2026-12-23`）
- **状态**：`🟢 已确认`

---

## 4. 历史废弃规则归档（`⚪ 已废弃` · 编号永久保留不复用）

| 原编号 / 历史口径 | 废弃原因与替代规则 | 废弃日期 |
| --- | --- | --- |
| *（暂无）* | — | — |
