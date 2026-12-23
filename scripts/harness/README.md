# 零侵入只读治理与 Spec 契约校验引擎（Harness）

> 适用范围：本行业标准参考仓库及任意接入《企业级 AI 多智能体协同研发标准规范与启动框架 V1.0》的业务项目
> 通用引擎脚本：[`check-governance-and-specs.mjs`](check-governance-and-specs.mjs) | 仓库配置文件：[`harness.config.json`](harness.config.json)

## 1. 设计原则（零硬编码、零外部依赖、绝对只读）

1. **纯 Node.js 内置标准库（Node.js >= 18）**：仅使用 `node:fs`、`node:path`、`node:url`、`node:crypto`，**零第三方 npm 依赖、零 `child_process` 子进程、零调用 `git` 或外部命令、零联网请求**。
2. **严格只读零写操作**：运行时**不写入、不修改、不生成**任何缓存文件、报告文件或基准文件，全部结果仅输出至 `stdout`（致命异常输出至 `stderr`）。
3. **配置驱动跨项目解耦**：仓库专属路径、受保护文件 SHA-256 基线、历史 SQL 冻结基线路径、忽略目录与凭据正则全部抽离至只读 JSON 配置文件 [`harness.config.json`](harness.config.json)（支持 `--config <path>` 指定其他项目配置），引擎脚本本身零业务硬编码，可直接跨项目复用。
4. **独立冻结基线校验**：存量项目启用历史 SQL 迁移保护时，通过独立冻结的 JSON 清单（统一 `LF` 换行口径计算的 SHA-256）进行核验；受保护参考文件通过 `harness.config.json` 中的冻结哈希校验，**绝不从待检目录动态刷新基准**。

---

## 2. 使用方式与退出码约定

```bash
# 1. 全仓默认校验（自动读取同目录 scripts/harness/harness.config.json，执行 Gate 1 ~ Gate 4）
node scripts/harness/check-governance-and-specs.mjs

# 2. 指定自定义配置文件（适用于跨项目或多环境校验）
node scripts/harness/check-governance-and-specs.mjs --config scripts/harness/harness.config.json

# 3. 针对单个需求目录执行专项契约与追溯检查
node scripts/harness/check-governance-and-specs.mjs --spec specs/_examples/REQ-2026-EXAMPLE-01

# 4. 输出结构化 JSON 报告（适用于 CI/CD 流水线或 Agent 自动解析，同样零文件写入）
node scripts/harness/check-governance-and-specs.mjs --json
node scripts/harness/check-governance-and-specs.mjs --spec specs/_examples/REQ-2026-EXAMPLE-01 --json

# 5. 在 GitHub Actions 中附加 ::error 注解高亮 PR 文件级违规
node scripts/harness/check-governance-and-specs.mjs --github
```

### 退出码规范（Exit Codes）

| 退出码 | 含义 | 典型触发原因 |
| :---: | --- | --- |
| **`0`** | 全部通过 | Gate 1 ~ Gate 4 全部检查通过，0 条违规 |
| **`1`** | 门禁违规阻断 | 检出历史 SQL 篡改/缺失/重命名/同号增补、受保护参考文件被修改/截断/置空、明文凭据特征、Markdown 行内/引用/HTML 死链或大小写错误或失效锚点、`BR-xxx` 重号或漏索引、Spec 缺少文件、正文中存在幽灵 `BR-xxx`、存在未覆盖 `AC-xxx`、缺失基线或被审 40 位 Commit SHA、或在正式需求中填入占位 SHA |
| **`2`** | 配置/基准缺失或运行错误 | `harness.config.json` 或声明的 SQL 冻结基线清单缺失/损坏、正则配置非法、核心治理目录/文件无法读取、传入非法命令行参数或不存在的 `--spec` 目录 |

---

## 3. 四项确定性硬门禁明细

| 门禁 | 名称 | 核心校验内容 |
| :---: | --- | --- |
| **Gate 1** | **生产红线保护检查** | ① **1A 历史 SQL 冻结基线**：配置 `sqlBaselineManifest` 后，逐一核验历史冻结迁移（如 `V1~V<N>`）的文件名大小写、完整性与 LF 归一化 SHA-256，拦截冻结区间内同号增补文件（新项目未启用时设为 `null`）；<br>② **1B 明文凭据泄露扫描**：扫描全仓文本文件，拦截 PEM 私钥、`sk-*` API Key、GitHub/AWS Token、企业 IM Webhook Key 与明文密码 JDBC 串（报文件行号但不回显敏感值）；<br>③ **1C 受保护参考文件确定性核验**：按 `protectedReferenceFiles` 支持三种模式——整文件 `sha256`、前 N 行 `prefixLinesSha256`（如锁定存量 `AGENTS.md` 原文前缀）与存在非空 `nonEmpty` |
| **Gate 2** | **全仓 Markdown 零死链检查** | 递归扫描全仓 `.md` 文件（自动跳过围栏代码块与行内代码），校验三类本地链接——**行内链接 `[text](target)`**、**引用式链接定义 `[id]: target`**（自动跳过脚注 `[^id]:`）与 **HTML `<a href="target">`**——确认所有本地相对路径与 `#gfm-anchor` 标题锚点 100% 存在且文件系统大小写精确匹配 |
| **Gate 3** | **业务规则库唯一性与索引一致性** | 扫描 `businessRulesModulesDir`（如 `docs/business-rules/modules/*.md`）与 `businessRulesIndex`（`INDEX.md`），校验所有 `BR-<MOD>-<NNN>` 编号与所属模块前缀一致、全局唯一零重复，且模块文件与 `INDEX.md` 双向完全对齐 |
| **Gate 4** | **Spec 结构、全文 BR 对账、结构化 `AC -> TC` 与双 SHA 检查** | 扫描 `specsDir` 下各需求目录（跳过 `specsSkipDirs` 如 `_templates`，进入 `specsContainerDirs` 如 `_examples`），执行四项校验：<br>① 校验 `spec.md`/`plan.md`/`verification.md` 齐备；<br>② **全文 `BR-xxx` 对账**：对 `spec.md` 全文（忽略围栏代码块）出现的每一个 `BR-[A-Z]+-\d{3}` 与「现行规则库 ∪ §3.2 拟新增草案 BR」对账，拦截幽灵规则编号；<br>③ **转义竖线安全切分的结构化 `AC -> TC` 追溯**：按未转义 `|` 切分表格行并还原 `\|`（避免单元格含 `\|` 导致列错位），核验每条 `AC-xxx` 在 `verification.md` 追溯表中至少映射 1 条 `TC-...` 用例；<br>④ **双 40 位 SHA 与非占位校验**：校验 `verification.md` 元信息同时存在「基线 Commit SHA」与「被审 Commit SHA」两个 40 位十六进制值，且对非 `_examples/` 下的正式 `REQ-*`/`BUG-*` 目录自动拒绝全零、连续重复或极低熵占位 SHA。<br>**⚠️ 安全放置警告**：**正式生产需求目录（`REQ-*` / `BUG-*`）严禁置于 `specs/_examples/` 下，以免触发演示样板对占位 Commit SHA 的豁免逻辑！** |

---

## 4. 反向故障验证建议（验证门禁确实会拦截违规）

在企业项目接入后，可在本地临时沙箱副本中做 4 项负向演练，确认门禁不会“假绿”：

1. **受保护文件防篡改**：修改一个启用 `sha256` 模式的受保护文件 1 个字符 → 运行脚本必须返回 **`exit code 1`**（`PROTECTED_FILE_MODIFIED`）；
2. **幽灵规则编号拦截**：在 `spec.md` 正文写入不存在的 `BR-CORE-999` → 必须返回 **`exit code 1`**（`SPEC_UNKNOWN_BR_REFERENCE`）；
3. **漏测 `AC` 拦截**：在 `verification.md` 追溯表删除任意一条 `AC-xxx` 映射 → 必须返回 **`exit code 1`**（`AC_NOT_COVERED_IN_TC_TABLE`）；
4. **正式需求占位 SHA 拦截**：在 `specs/REQ-TEST-01/verification.md` 填入 `0000...0000` → 必须返回 **`exit code 1`**（`PLACEHOLDER_COMMIT_SHA`）。

---

## 5. 凭据扫描边界与重要免责声明（严禁误用）

### 5.1 Gate 1B 凭据扫描技术边界说明
为保证纯 Node 只读扫描在大型仓库中的性能稳定性与低误报，Gate 1B 明确存在以下扫描边界：
1. **超大文件跳过边界（`> 2MB`）**：单文件体积超过 `maxSecretScanFileBytes`（默认 `2,097,152` 字节，即 2MB）的文件会被自动跳过，并在输出统计中通过 `secretScanSkippedLargeFiles` 如实计数；
2. **二进制与 UTF-16 文件跳过边界**：扩展名命中 `binaryExtensions`（如图片、压缩包、Office 文档、JAR）或文件内容包含 `NUL` 字节（`0x00`，包含所有二进制文件及 **UTF-16 LE/BE 编码文本文件**）的文件会被跳过，并在输出统计中通过 `secretScanSkippedBinaryOrNulFiles` 如实计数；
3. **补充防护建议**：严禁将密钥、私钥或生产连接串写入超大日志、压缩包、Office 附件或 UTF-16 配置文件；在企业正式仓库中建议配合服务端 Git `pre-receive` 密钥扫描共同防线。

### 5.2 治理门禁职责边界声明
> **本脚本仅验证文档契约、生产红线与结构化追溯完整性，不替代 QA 对测试用例断言有效性的独立人工复核（`verification.md §2.1`），也不替代非作者独立 Reviewer 对代码语义、并发幂等与权限边界的阶段 B 审查。**

- 通过 `check-governance-and-specs.mjs`（退出码 `0`）是提审、提测与发布的**必要条件而非充分条件**；
- 真实数据库迁移验证、前后端自动化测试与人工实机冒烟仍须严格按 [`docs/governance/standards/testing.md`](../../docs/governance/standards/testing.md) 与 [`docs/governance/workflows/release.md`](../../docs/governance/workflows/release.md) 执行。
