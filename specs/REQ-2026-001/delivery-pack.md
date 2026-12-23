# Gate 2 终验交付包（初稿）：`REQ-2026-001` V1.1 开源工程化自举升级

> 状态说明：本文件为复审阶段交付包初稿；正式 Gate 2 放行与合入 `main` 授权须在 **PR `#1` 通过 `Reviewer-Agent` 阶段 B 独立复审、通过 `QA-Agent` 独立 QA 复核且 GitHub Actions 6/6 CI 矩阵全绿**后提交 `Owner` 最终拍板。

---

## 1. 一页纸交付摘要

- **需求编号与名称**：`REQ-2026-001` — `boge-si/ai-multi-agent-rd-framework` V1.1 开源工程化自举升级
- **风险等级**：`中风险`（零第三方依赖、零破坏既有受保护文件 SHA-256、零数据库变更）
- **功能分支与 PR**：`feat/req-2026-001-v1.1-oss-upgrade`（Pull Request `#1`，基线 `b29853dfeffdbd069d432e9a4444fe982ae4b61a`，最新冻结代码 Commit `08c2aa9f1146790756d0a69fa68c709c5c1ea342`）
- **四大核心工程模块交付（含首轮审查/QA 全部 P0/P1/P2 收口加固）**：
  1. **统一 `npx` CLI 与多 IDE 薄桥接**：零依赖 `package.json`、`bin/ai-rd.mjs`（`init` / `verify` / `doctor` / `upgrade`）、`scripts/cli/core.mjs` 与严格要求显式 `--target` 的 V1.0 兼容入口 `scripts/init-project.mjs`；具备严格防吞开关参数解析、落盘前全内存原子预检、成对受管标记 `AGENTS.md` 幂等追加、三级预设与五种 AI 工具薄桥接、`upgrade` 无损字段级同步 `harness.config.json`；Harness 新增 `--github` PR 注解输出。
  2. **零依赖单测套件与跨平台 CI**：38 条纯 `node:test` 正反向、目录+文件字节快照与双向冲突重试回归测试（`tests/harness.test.mjs`、`tests/cli.test.mjs`）及 `.github/workflows/ci.yml`（Ubuntu/Windows × Node 18/20/22 矩阵 + 临时目录 CLI 冒烟）。
  3. **GitHub 社区健康度 100%**：补齐 `CONTRIBUTING.md`、`CODE_OF_CONDUCT.md`、`SECURITY.md`、`CHANGELOG.md`、`ROADMAP.md`、YAML Issue Forms 与阶段 B 对齐的 PR Template。
  4. **国际化双语门面与缺陷修复样板**：英文主首页 `README.md` 与简体中文 `README.zh-CN.md`（清晰定位、四大开源对比表、`npx` 极速接入、`--lang` 范围说明与 5 分钟故障注入体验），新增 `specs/_examples/BUGFIX-2026-EXAMPLE-01/` 四件套。

---

## 2. 业务规则变更对照（已获 `Owner` Item 38 拍板登记）

| 规则编号 | 变更类型 | 变更摘要 | 归档落点 | 当前状态 |
| --- | :---: | --- | --- | :---: |
| `BR-CORE-003` | 新增 | 零外部依赖与确定性退出码契约（Node >= 18 标准库、`package.json` 零依赖、Harness 纯只读零静态/动态 `child_process` 与 `0/1/2` 退出码、必配 `node --test` 正反向单测） | [`docs/business-rules/modules/CORE.md`](../../docs/business-rules/modules/CORE.md) + [`CHANGELOG.md`](../../docs/business-rules/CHANGELOG.md) | `🟢 已确认` |
| `BR-CORE-004` | 新增 | CLI 幂等冲突保护与升级安全边界（永久保护用户规则/看板/正式 Spec、`AGENTS.md` 受管块安全追加与幂等、落盘前原子预检、冲突模板仅 `--force` 覆盖、`--dry-run` 零写盘、`upgrade` 无损同步 `harness.config.json`） | [`docs/business-rules/modules/CORE.md`](../../docs/business-rules/modules/CORE.md) + [`CHANGELOG.md`](../../docs/business-rules/CHANGELOG.md) | `🟢 已确认` |
| `BR-CORE-005` | 新增 | 多 AI 工具适配器单一事实源原则（5 种 IDE 入口均为指向 SSOT 的薄桥接层，零规则正文复制与零死链） | [`docs/business-rules/modules/CORE.md`](../../docs/business-rules/modules/CORE.md) + [`CHANGELOG.md`](../../docs/business-rules/CHANGELOG.md) | `🟢 已确认` |

---

## 3. 质量门禁与验证证据摘要（详单见 [`verification.md`](verification.md)）

- **本地自动化自测（`TechLead-Agent` @ `08c2aa9f`）**：
  - `npm run verify`：`🟢 exit 0`（Gate 1~4 全绿，0 violations）
  - `npm run verify -- --spec specs/REQ-2026-001`：`🟢 exit 0`（8/8 `AC` 100% 映射到 12 条 `TC`）
  - `npm test`：`🟢 exit 0`（**38/38 pass**，0 fail）
  - `npm run doctor`：`🟢 exit 0`（HEALTHY）
- **审查与复核状态**：
  - `🟡` `Reviewer-Agent` 阶段 B 复审（`08c2aa9f` 待复审签出）；
  - `🟡` `QA-Agent` 独立测试复核（待复审签出）；
  - `🟡` PR `#1` `08c2aa9f` 推送后的 GitHub Actions 6/6 跨平台 CI 矩阵结果。

---

## 4. 已知限制与一键回滚预案

- **已知限制**：核心深度治理细则模板当前提供中文母版，`--lang en` 覆盖默认变量字典、全部 5 类 AI 工具桥接入口文案、`harness.config.json` 免责声明与 `TEAM.md` 分级横幅；完整英文治理细则模板已纳入 [`ROADMAP.md`](../../ROADMAP.md)。
- **一键回滚预案**：纯代码、模板与文档增量升级，零数据库变更；若合入后需回退，经 `Owner` 授权执行 `git revert` 即可无损回滚至 `b29853dfeffdbd069d432e9a4444fe982ae4b61a`。

---

## 5. 待 `Owner` 最终授权事项（独立复审与 QA 完成后执行）

- [ ] 确认 `Reviewer-Agent` 阶段 B 独立复审通过、`QA-Agent` 独立测试建议放行且 CI 6/6 矩阵全绿
- [ ] 批准将 PR `#1`（`feat/req-2026-001-v1.1-oss-upgrade`）合入 `main` 主分支并发布 `v1.1.0`
