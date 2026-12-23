# 需求规格与验证归档说明（Specs）

> 适用仓库：`ai-multi-agent-rd-framework`（`Enterprise Reference System`） | 维护人：`PM-Agent`

## 1. 目录结构约定

每个正式需求或缺陷修复均在 `specs/` 下建立独立目录 `specs/<REQ-ID>-<short-name>/`，包含标准交付四件套：

- [`_templates/spec.md`](_templates/spec.md) → `spec.md`（需求规格、`BR-xxx` 引用与可测试 `AC-xxx`）
- [`_templates/plan.md`](_templates/plan.md) → `plan.md`（技术方案、复用清单、`BR/AC` 实现映射与一键回滚预案）
- [`_templates/verification.md`](_templates/verification.md) → `verification.md`（双 40 位 Commit SHA、阶段 B 独立审查、QA 五维 `AC -> TC` 追溯与断言有效性复核）
- [`_templates/delivery-pack.md`](_templates/delivery-pack.md) → `delivery-pack.md`（面向 `Owner` 的 Gate 2 五段式终验交付包）

---

## 2. 硬性纪律

1. **长期规则不复制正文**：所有 `spec.md` 与 `plan.md` 仅通过 `BR-<MOD>-<NNN>` 引用 [`docs/business-rules/INDEX.md`](../docs/business-rules/INDEX.md) 中的规则，严禁复制规则正文。
2. **正式需求严禁置于 `specs/_examples/`**：`specs/_examples/` 仅供只读演示样板使用；所有正式 `REQ-*` / `BUG-*` 目录必须直接置于 `specs/` 下，接受 Harness Gate 4 双 40 位非占位 SHA 硬校验。
3. **提审与提测前校验**：运行 `node scripts/harness/check-governance-and-specs.mjs --spec specs/<REQ-ID>-<short-name>` 确认返回 `exit code 0`。
