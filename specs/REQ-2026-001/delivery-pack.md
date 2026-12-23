# Gate 2 终验交付包（初稿）：`REQ-2026-001` V1.1 开源工程化自举升级

> 状态说明：本文件为提审阶段交付包初稿；正式 Gate 2 放行与合入 `main` 授权须在 **PR `#1` 通过 `Reviewer-Agent` 阶段 B 独立审查、通过 `QA-Agent` 独立测试且 GitHub Actions CI 矩阵全绿**后提交 `Owner` 最终拍板。

---

## 1. 一页纸交付摘要

- **需求编号与名称**：`REQ-2026-001` — `boge-si/ai-multi-agent-rd-framework` V1.1 开源工程化自举升级
- **风险等级**：`中风险`（零第三方依赖、零破坏既有受保护文件 SHA-256、零数据库变更）
- **功能分支与 PR**：`feat/req-2026-001-v1.1-oss-upgrade`（Pull Request `#1`，基线 `b29853dfeffdbd069d432e9a4444fe982ae4b61a`，被审冻结代码 Commit `d8b485f302a32cb27ec8d7dbdf47d0fb4a8b2e78`）
- **四大核心工程模块交付**：
  1. **统一 `npx` CLI 与多 IDE 薄桥接**：新增零依赖 `package.json`、`bin/ai-rd.mjs`（`init` / `verify` / `doctor` / `upgrade`）、`scripts/cli/core.mjs` 与 V1.0 兼容入口 `scripts/init-project.mjs`；支持三级预设（`enterprise`/`standard`/`lite`）、五种 AI 工具薄桥接（Claude / Codex / Cursor / Copilot / Gemini）、中英双语模板与保护用户资产的安全升级；Harness 新增 `--github` PR 注解输出。
  2. **零依赖单测套件与跨平台 CI**：新增 22 条纯 `node:test` 正反向沙箱测试（`tests/harness.test.mjs`、`tests/cli.test.mjs`）及 `.github/workflows/ci.yml`（Ubuntu/Windows × Node 18/20/22 矩阵 + 临时目录 CLI 冒烟）。
  3. **GitHub 社区健康度 100%**：补齐 `CONTRIBUTING.md`、`CODE_OF_CONDUCT.md`、`SECURITY.md`、`CHANGELOG.md`、`ROADMAP.md`、YAML Issue Forms 与阶段 B 对齐的 PR Template。
  4. **国际化双语门面与缺陷修复样板**：升级英文主首页 `README.md` 与简体中文 `README.zh-CN.md`（定位声明、主流开源对比表、`npx` 极速接入与 5 分钟故障注入体验），新增 `specs/_examples/BUGFIX-2026-EXAMPLE-01/` 四件套。

---

## 2. 业务规则变更对照（已获 `Owner` Item 38 拍板登记）

| 规则编号 | 变更类型 | 变更摘要 | 归档落点 | 当前状态 |
| --- | :---: | --- | --- | :---: |
| `BR-CORE-003` | 新增 | 零外部依赖与确定性退出码契约（Node >= 18 标准库、`package.json` 零依赖、Harness 纯只读零子进程与 `0/1/2` 退出码、必配 `node --test` 正反向单测） | [`docs/business-rules/modules/CORE.md`](../../docs/business-rules/modules/CORE.md) + [`CHANGELOG.md`](../../docs/business-rules/CHANGELOG.md) | `🟢 已确认` |
| `BR-CORE-004` | 新增 | CLI 幂等冲突保护与升级安全边界（永久保护用户规则/看板/正式 Spec、`AGENTS.md` 原文保留与防重追加、冲突模板仅 `--force` 覆盖、`--dry-run` 零写盘） | [`docs/business-rules/modules/CORE.md`](../../docs/business-rules/modules/CORE.md) + [`CHANGELOG.md`](../../docs/business-rules/CHANGELOG.md) | `🟢 已确认` |
| `BR-CORE-005` | 新增 | 多 AI 工具适配器单一事实源原则（5 种 IDE 入口均为指向 SSOT 的薄桥接层，零规则正文复制与零死链） | [`docs/business-rules/modules/CORE.md`](../../docs/business-rules/modules/CORE.md) + [`CHANGELOG.md`](../../docs/business-rules/CHANGELOG.md) | `🟢 已确认` |

---

## 3. 质量门禁与验证证据摘要（详单见 [`verification.md`](verification.md)）

- **本地自动化自测（`TechLead-Agent`）**：
  - `npm run verify`：`🟢 exit 0`（Gate 1~4 全绿，0 violations）
  - `npm run verify -- --spec specs/REQ-2026-001`：`🟢 exit 0`（8/8 `AC` 100% 映射到 12 条 `TC`）
  - `npm test`：`🟢 exit 0`（22/22 pass，0 fail）
  - `npm run doctor`：`🟢 exit 0`（HEALTHY）
- **待独立闭环项**：
  - `🟡` PR `#1` GitHub Actions 跨平台 CI 矩阵结果；
  - `🟡` `Reviewer-Agent`（Claude）阶段 B 独立审查签字；
  - `🟡` `QA-Agent`（DeepSeek）独立测试复核签字。

---

## 4. 已知限制与一键回滚预案

- **已知限制**：无新增外部依赖或运行时状态；跨平台 Linux / Node 18/20 实机矩阵由 PR `#1` 的 GitHub Actions CI 自动补验。
- **一键回滚预案**：纯代码、模板与文档增量升级，零数据库变更；若合入后需回退，经 `Owner` 授权执行 `git revert` 即可无损回滚至 `b29853dfeffdbd069d432e9a4444fe982ae4b61a`。

---

## 5. 待 `Owner` 最终授权事项（独立审查与 QA 完成后执行）

- [ ] 确认 `Reviewer-Agent` 阶段 B 独立审查通过、`QA-Agent` 独立测试建议放行且 CI 矩阵全绿
- [ ] 批准将 PR `#1`（`feat/req-2026-001-v1.1-oss-upgrade`）合入 `main` 主分支并发布 `v1.1.0`
