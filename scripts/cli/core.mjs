/**
 * Enterprise AI Multi-Agent R&D Framework V1.1 — Unified CLI Core
 *
 * Pure Node.js >= 18 standard library only (node:fs, node:path, node:url, node:crypto).
 * Zero runtime or dev dependencies.
 */

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import crypto from 'node:crypto';
import { evaluateHarness, runHarnessCli } from '../harness/check-governance-and-specs.mjs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
export const KIT_ROOT = path.resolve(__dirname, '../..');
export const STARTER_DIR = path.join(KIT_ROOT, 'starter-templates');
export const HARNESS_ENGINE_SRC = path.join(KIT_ROOT, 'scripts', 'harness', 'check-governance-and-specs.mjs');
export const HARNESS_README_SRC = path.join(KIT_ROOT, 'scripts', 'harness', 'README.md');

export const FRAMEWORK_VERSION = '1.1.0';
export const METADATA_FILENAME = '.ai-rd-framework.json';
export const SUPPORTED_TIERS = Object.freeze(['enterprise', 'standard', 'lite']);
export const SUPPORTED_IDES = Object.freeze(['claude', 'codex', 'cursor', 'copilot', 'gemini']);
export const SUPPORTED_LANGS = Object.freeze(['en', 'zh']);

const TODAY = new Date().toISOString().slice(0, 10);

export const ZH_DEFAULT_VARS = Object.freeze({
  PROJECT_NAME: 'Enterprise Reference System',
  REPO_NAME: 'enterprise-app',
  MAIN_BRANCH: 'main',
  OWNER_NAME: 'Owner',
  PM_AGENT: 'PM-Agent',
  TECH_LEAD_AGENT: 'TechLead-Agent',
  REVIEWER_AGENT: 'Reviewer-Agent',
  QA_AGENT: 'QA-Agent',
  TECH_STACK: 'Spring Boot 3 + Vue 3 + MySQL 8 + Redis',
  BACKEND_DIR: 'backend/',
  FRONTEND_DIR: 'frontend/',
  SQL_DIR: 'backend/sql',
  FROZEN_SQL_RANGE: '无（全新项目待首版上线后冻结）',
  BACKEND_TEST_CMD: 'mvn test',
  BACKEND_BUILD_CMD: 'mvn package -DskipTests',
  FRONTEND_TEST_CMD: 'npm run test:unit',
  FRONTEND_BUILD_CMD: 'npm run build',
  UI_GUIDE_SYNC_NOTE: '同步更新用户操作手册、接口文档与 CHANGELOG.md',
  LEGACY_RULES_DOC: '无',
  INIT_DATE: TODAY,
});

export const EN_DEFAULT_VARS = Object.freeze({
  PROJECT_NAME: 'Enterprise Reference System',
  REPO_NAME: 'enterprise-app',
  MAIN_BRANCH: 'main',
  OWNER_NAME: 'Owner',
  PM_AGENT: 'PM-Agent',
  TECH_LEAD_AGENT: 'TechLead-Agent',
  REVIEWER_AGENT: 'Reviewer-Agent',
  QA_AGENT: 'QA-Agent',
  TECH_STACK: 'TypeScript / Node.js + PostgreSQL + Redis',
  BACKEND_DIR: 'backend/',
  FRONTEND_DIR: 'frontend/',
  SQL_DIR: 'backend/sql',
  FROZEN_SQL_RANGE: 'None (greenfield project; freeze after v1.0 release)',
  BACKEND_TEST_CMD: 'npm test',
  BACKEND_BUILD_CMD: 'npm run build',
  FRONTEND_TEST_CMD: 'npm run test:unit',
  FRONTEND_BUILD_CMD: 'npm run build',
  UI_GUIDE_SYNC_NOTE: 'Update user guide, API reference, and CHANGELOG.md',
  LEGACY_RULES_DOC: 'None',
  INIT_DATE: TODAY,
});

const FRAMEWORK_ENTRY_MARKERS = [
  '## 多智能体协同研发框架入口（V1.0）',
  '## 多智能体协同研发框架入口（V1.1）',
  '## AI Multi-Agent R&D Framework Entry',
];

const TIER_DESCRIPTIONS = {
  enterprise: {
    en: 'Enterprise Tier — Full 6 production redlines, mandatory dual-stage independent review (Stage A/B), strict QA assertion audit, and all 3 core governance files protected.',
    zh: '企业级预设（enterprise）— 启用完整 6 条生产硬红线、强制 A/B 双阶段独立审查、QA 断言有效性独立复核及全部 3 项核心治理文件保护。',
  },
  standard: {
    en: 'Standard Tier — Balanced 4-role separation of duties, Spec-driven AC->TC traceability, and core governance file protection (AGENTS.md + TEAM.md).',
    zh: '标准级预设（standard）— 启用常规团队四权分立、Spec 契约 AC->TC 追溯及核心治理文件保护（AGENTS.md + TEAM.md）。',
  },
  lite: {
    en: 'Lite Tier — Streamlined governance for solo or small teams; retains all 4 deterministic Harness gates and AGENTS.md protection with fast-track review.',
    zh: '轻量级预设（lite）— 面向个人或小团队的精简治理配置；完整保留 4 道确定性只读门禁与 AGENTS.md 保护，支持轻量快速评审。',
  },
};

export function toPosix(p) {
  return p.split(path.sep).join('/');
}

export function normalizeLF(text) {
  return String(text).replace(/\r\n/g, '\n').replace(/\r/g, '\n');
}

export function sha256LF(text) {
  return crypto.createHash('sha256').update(normalizeLF(text), 'utf8').digest('hex');
}

function walkFiles(dir) {
  const results = [];
  function visit(current) {
    const entries = fs.readdirSync(current, { withFileTypes: true }).sort((a, b) =>
      a.name.localeCompare(b.name)
    );
    for (const entry of entries) {
      const full = path.join(current, entry.name);
      if (entry.isDirectory()) {
        visit(full);
      } else if (entry.isFile()) {
        results.push(full);
      }
    }
  }
  visit(dir);
  return results;
}

export function replacePlaceholders(content, vars) {
  return content.replace(/\{\{([A-Z0-9_]+)\}\}/g, (match, key) => {
    if (Object.prototype.hasOwnProperty.call(vars, key)) {
      return String(vars[key]);
    }
    return match;
  });
}

export function isUserProtectedAsset(relPath, mode = 'init') {
  const rel = toPosix(relPath);
  if (rel.startsWith('docs/business-rules/modules/')) return true;
  if (rel === 'docs/business-rules/INDEX.md') return true;
  if (rel === 'docs/business-rules/CHANGELOG.md') return true;
  if (rel.startsWith('docs/pm/')) return true;
  if (/^specs\/(?:REQ|BUG)-[^/]+\//.test(rel)) return true;
  if (mode === 'upgrade' && rel === 'scripts/harness/harness.config.json') return true;
  return false;
}

export function parseIdeList(ideArg) {
  if (!ideArg) return ['claude', 'codex'];
  const rawTokens = String(ideArg)
    .split(',')
    .map((s) => s.trim().toLowerCase())
    .filter(Boolean);
  if (rawTokens.length === 0) {
    throw new Error('Empty --ide value. Supported values: claude,codex,cursor,copilot,gemini,all');
  }
  const result = [];
  const seen = new Set();
  for (const tok of rawTokens) {
    if (tok === 'all') {
      for (const id of SUPPORTED_IDES) {
        if (!seen.has(id)) {
          seen.add(id);
          result.push(id);
        }
      }
      continue;
    }
    if (!SUPPORTED_IDES.includes(tok)) {
      throw new Error(
        `Unsupported --ide value '${tok}'. Supported values: ${SUPPORTED_IDES.join(', ')}, all`
      );
    }
    if (!seen.has(tok)) {
      seen.add(tok);
      result.push(tok);
    }
  }
  return result;
}

export function validateTier(tier) {
  const normalized = String(tier || 'enterprise').trim().toLowerCase();
  if (!SUPPORTED_TIERS.includes(normalized)) {
    throw new Error(`Unsupported --tier '${tier}'. Supported values: ${SUPPORTED_TIERS.join(', ')}`);
  }
  return normalized;
}

export function validateLang(lang) {
  const normalized = String(lang || 'en').trim().toLowerCase();
  if (!SUPPORTED_LANGS.includes(normalized)) {
    throw new Error(`Unsupported --lang '${lang}'. Supported values: ${SUPPORTED_LANGS.join(', ')}`);
  }
  return normalized;
}

function getDefaultVars(lang) {
  return lang === 'en' ? { ...EN_DEFAULT_VARS } : { ...ZH_DEFAULT_VARS };
}

function assignSet(map, pair) {
  const eq = pair.indexOf('=');
  if (eq <= 0) {
    throw new Error(`Invalid --set format '${pair}'; expected KEY=VALUE`);
  }
  const key = pair.slice(0, eq).trim();
  const val = pair.slice(eq + 1);
  if (!Object.prototype.hasOwnProperty.call(ZH_DEFAULT_VARS, key)) {
    throw new Error(`Unknown placeholder key '${key}'. Run with --help to see the 20 supported keys.`);
  }
  map[key] = val;
}

function buildEnglishAgentsMd(vars, tier) {
  return [
    '# AGENTS.md',
    '',
    `> Governance Profile: \`${tier}\` | Framework Version: \`v${FRAMEWORK_VERSION}\` | Language: \`en\``,
    '',
    `## AI Multi-Agent R&D Framework Entry (V${FRAMEWORK_VERSION})`,
    '',
    `This repository (\`${vars.REPO_NAME}\` / \`${vars.PROJECT_NAME}\`) uses the **Enterprise AI Multi-Agent R&D Framework (v${FRAMEWORK_VERSION})** (${TIER_DESCRIPTIONS[tier].en}). All existing engineering conventions remain 100% effective. Every AI agent (\`${vars.PM_AGENT}\`, \`${vars.TECH_LEAD_AGENT}\`, \`${vars.REVIEWER_AGENT}\`, \`${vars.QA_AGENT}\`, and sub-workers) must obey the **6 Production Safety Redlines** (see [TEAM.md](docs/governance/TEAM.md)):`,
    '',
    `1. **Main Branch & Production Isolation**: Never commit directly to \`${vars.MAIN_BRANCH}\` or write directly to production databases; historical SQL migrations (\`${vars.FROZEN_SQL_RANGE}\`) are strictly read-only.`,
    `2. **Branch Isolation & Independent Review**: All changes happen on isolated branches/worktrees, pass independent non-author review and QA verification, and require explicit \`${vars.OWNER_NAME}\` approval before merging.`,
    `3. **Zero Regression on Production Logic**: Existing modules and legacy rule baselines (\`${vars.LEGACY_RULES_DOC}\`) are protected; changes touching contracts, schema, formulas, or permissions require high-risk impact analysis and rollback plans.`,
    '4. **No Unrequested Refactoring or Dependencies**: Do not refactor out-of-scope code, touch registered risk areas without dedicated approval, or add unapproved dependencies.',
    '5. **Secrets & Enterprise Data Redline**: Never print, exfiltrate, or commit private keys, API keys, tokens, webhooks, or plaintext database passwords.',
    `6. **Single Authorization Authority**: Only \`${vars.OWNER_NAME}\` authorizes merges to \`${vars.MAIN_BRANCH}\`, production DB migrations, and releases.`,
    '',
    '### Single Source of Truth (SSOT) Entry Points',
    '',
    '- **Governance & 6 Redlines**: [TEAM.md](docs/governance/TEAM.md) · [RACI.md](docs/governance/RACI.md)',
    '- **Role Charters**: [product-manager.md](docs/governance/roles/product-manager.md) · [tech-lead.md](docs/governance/roles/tech-lead.md) · [reviewer.md](docs/governance/roles/reviewer.md) · [qa.md](docs/governance/roles/qa.md)',
    '- **Workflows & Standards**: [feature.md](docs/governance/workflows/feature.md) · [bugfix.md](docs/governance/workflows/bugfix.md) · [change.md](docs/governance/workflows/change.md) · [release.md](docs/governance/workflows/release.md) · [specification.md](docs/governance/standards/specification.md) · [development.md](docs/governance/standards/development.md) · [review.md](docs/governance/standards/review.md) · [testing.md](docs/governance/standards/testing.md) · [acceptance.md](docs/governance/standards/acceptance.md)',
    '- **Business Rules SSOT**: [docs/business-rules/INDEX.md](docs/business-rules/INDEX.md) · [CHANGELOG.md](docs/business-rules/CHANGELOG.md)',
    '- **Spec Contracts**: [specs/README.md](specs/README.md) · [spec.md](specs/_templates/spec.md) · [plan.md](specs/_templates/plan.md) · [verification.md](specs/_templates/verification.md) · [delivery-pack.md](specs/_templates/delivery-pack.md)',
    '- **Shared Cross-Agent Skills**: [SKILLS_GUIDE.md](docs/governance/SKILLS_GUIDE.md) · [spec-review](skills/spec-review/SKILL.md) · [code-review](skills/code-review/SKILL.md) · [testcase-and-verify](skills/testcase-and-verify/SKILL.md) · [bug-repro-fix](skills/bug-repro-fix/SKILL.md)',
    '- **Deterministic Read-Only Harness**: `node scripts/harness/check-governance-and-specs.mjs` (config: [harness.config.json](scripts/harness/harness.config.json))',
    '- **PM Boards**: [PROJECT_BOARD.md](docs/pm/PROJECT_BOARD.md) · [MILESTONES.md](docs/pm/MILESTONES.md) · [BOT_WORKLOAD.md](docs/pm/BOT_WORKLOAD.md)',
    '',
  ].join('\n');
}

function buildEnglishClaudeMd(vars, tier) {
  return [
    '# CLAUDE.md',
    '',
    `This thin bridge directs Claude-compatible agents working in \`${vars.REPO_NAME}\` (\`${vars.PROJECT_NAME}\`) to the repository's Single Source of Truth (SSOT).`,
    '',
    `> **Governance Profile**: \`${tier}\` (v${FRAMEWORK_VERSION}) — Always obey [AGENTS.md](AGENTS.md) and the 6 Production Redlines in [docs/governance/TEAM.md](docs/governance/TEAM.md). Never copy or diverge business rules here.`,
    '',
    '## Required Reading Order (SSOT)',
    '',
    '1. [AGENTS.md](AGENTS.md) — Root engineering rules & 6 redlines',
    '2. [docs/governance/TEAM.md](docs/governance/TEAM.md) & [docs/governance/RACI.md](docs/governance/RACI.md) — Governance & 11-state pipeline',
    '3. [docs/governance/roles/reviewer.md](docs/governance/roles/reviewer.md) & [docs/governance/roles/tech-lead.md](docs/governance/roles/tech-lead.md) — Separation of duties',
    '4. [docs/business-rules/INDEX.md](docs/business-rules/INDEX.md) — Business Rules SSOT (`BR-xxx`) & known production risk ledger',
    '5. [docs/pm/PROJECT_BOARD.md](docs/pm/PROJECT_BOARD.md) · [MILESTONES.md](docs/pm/MILESTONES.md) · [BOT_WORKLOAD.md](docs/pm/BOT_WORKLOAD.md) — Active tasks',
    '6. [specs/README.md](specs/README.md) — Spec four-piece contracts (`spec.md`, `plan.md`, `verification.md`, `delivery-pack.md`)',
    '7. [docs/governance/SKILLS_GUIDE.md](docs/governance/SKILLS_GUIDE.md) — Shared skills (`skills/*/SKILL.md`)',
    '8. `node scripts/harness/check-governance-and-specs.mjs` ([harness.config.json](scripts/harness/harness.config.json)) — Run before every review/QA handoff (`exit 0`)',
    '',
    '## Engineering Context',
    '',
    `- **Tech Stack**: \`${vars.TECH_STACK}\``,
    `- **Backend**: \`${vars.BACKEND_DIR}\` (test: \`${vars.BACKEND_TEST_CMD}\` | build: \`${vars.BACKEND_BUILD_CMD}\`)`,
    `- **Frontend**: \`${vars.FRONTEND_DIR}\` (test: \`${vars.FRONTEND_TEST_CMD}\` | build: \`${vars.FRONTEND_BUILD_CMD}\`)`,
    `- **SQL Migrations**: \`${vars.SQL_DIR}\` (frozen baseline: \`${vars.FROZEN_SQL_RANGE}\`)`,
    `- **Docs Sync**: \`${vars.UI_GUIDE_SYNC_NOTE}\``,
    '',
  ].join('\n');
}

function buildCursorRuleMdc(vars, tier, lang) {
  if (lang === 'zh') {
    return [
      '---',
      `description: ${vars.PROJECT_NAME} AI 多智能体协同研发治理薄桥接规则（${tier} 预设）`,
      'alwaysApply: true',
      '---',
      '',
      `# Cursor 治理入口（薄桥接层 · 严禁在此复制业务规则正文）`,
      '',
      `本文件仅为 Cursor Agent 指向单一事实源（SSOT）的薄桥接层（\`tier: ${tier}\`，\`framework: v${FRAMEWORK_VERSION}\`）。`,
      '',
      '在分析、编码、审查或测试前，必须按需读取以下权威文档：',
      '- 根目录工程入口与 6 条生产红线：`AGENTS.md`、`docs/governance/TEAM.md`、`docs/governance/RACI.md`',
      '- 单一业务规则库（SSOT）与风险备查区：`docs/business-rules/INDEX.md`、`docs/business-rules/CHANGELOG.md`',
      '- Spec 四件套契约：`specs/README.md` 与 `specs/_templates/`',
      '- 跨 Agent 共享技能：`skills/spec-review/SKILL.md`、`skills/code-review/SKILL.md`、`skills/testcase-and-verify/SKILL.md`、`skills/bug-repro-fix/SKILL.md`',
      '- 看板状态源：`docs/pm/PROJECT_BOARD.md`、`docs/pm/MILESTONES.md`',
      '',
      '提交审查前必须运行只读门禁并确认 `exit code 0`：',
      '```bash',
      'node scripts/harness/check-governance-and-specs.mjs',
      '```',
      '',
    ].join('\n');
  }
  return [
    '---',
    `description: ${vars.PROJECT_NAME} AI Multi-Agent R&D Governance Thin Bridge (${tier} tier)`,
    'alwaysApply: true',
    '---',
    '',
    '# Cursor Governance Bridge (Thin Layer — Single Source of Truth)',
    '',
    `This file is a thin bridge for Cursor agents (\`tier: ${tier}\`, \`framework: v${FRAMEWORK_VERSION}\`). Do not duplicate or diverge business rules here.`,
    '',
    'Always follow the repository SSOT before analyzing, coding, reviewing, or testing:',
    '- Root Entry & 6 Production Redlines: `AGENTS.md`, `docs/governance/TEAM.md`, `docs/governance/RACI.md`',
    '- Business Rules SSOT & Risk Ledger: `docs/business-rules/INDEX.md`, `docs/business-rules/CHANGELOG.md`',
    '- Spec Contracts: `specs/README.md` and `specs/_templates/`',
    '- Shared Skills: `skills/spec-review/SKILL.md`, `skills/code-review/SKILL.md`, `skills/testcase-and-verify/SKILL.md`, `skills/bug-repro-fix/SKILL.md`',
    '- Project Boards: `docs/pm/PROJECT_BOARD.md`, `docs/pm/MILESTONES.md`',
    '',
    'Run the deterministic read-only Harness before handing off to review (`exit 0` required):',
    '```bash',
    'node scripts/harness/check-governance-and-specs.mjs',
    '```',
    '',
  ].join('\n');
}

function buildCopilotInstructionsMd(vars, tier, lang) {
  if (lang === 'zh') {
    return [
      '# GitHub Copilot 协同研发规范入口（薄桥接层）',
      '',
      `> 适用项目：\`${vars.PROJECT_NAME}\`（\`${vars.REPO_NAME}\`） | 治理分级：\`${tier}\` | 框架版本：\`v${FRAMEWORK_VERSION}\``,
      '> 本文件严格遵循单一事实源原则（SSOT），仅作薄桥接指引，严禁在此复制具体业务规则正文。',
      '',
      '## 必读单一事实源（SSOT）',
      '',
      '- **根目录总入口与 6 条生产红线**：[`AGENTS.md`](../AGENTS.md) · [`docs/governance/TEAM.md`](../docs/governance/TEAM.md) · [`docs/governance/RACI.md`](../docs/governance/RACI.md)',
      '- **单一业务规则库（`BR-xxx`）与风险备查区**：[`docs/business-rules/INDEX.md`](../docs/business-rules/INDEX.md) · [`CHANGELOG.md`](../docs/business-rules/CHANGELOG.md)',
      '- **Spec 四件套契约**：[`specs/README.md`](../specs/README.md) · [`spec.md`](../specs/_templates/spec.md) · [`plan.md`](../specs/_templates/plan.md) · [`verification.md`](../specs/_templates/verification.md)',
      '- **跨 Agent 共享技能**：[`SKILLS_GUIDE.md`](../docs/governance/SKILLS_GUIDE.md) · [`spec-review`](../skills/spec-review/SKILL.md) · [`code-review`](../skills/code-review/SKILL.md) · [`testcase-and-verify`](../skills/testcase-and-verify/SKILL.md) · [`bug-repro-fix`](../skills/bug-repro-fix/SKILL.md)',
      '- **项目看板与门禁配置**：[`PROJECT_BOARD.md`](../docs/pm/PROJECT_BOARD.md) · [`harness.config.json`](../scripts/harness/harness.config.json)',
      '',
      '## 提审前必跑确定性门禁',
      '',
      '```bash',
      'node scripts/harness/check-governance-and-specs.mjs',
      '```',
      '',
    ].join('\n');
  }
  return [
    '# GitHub Copilot Governance Instructions (Thin Bridge)',
    '',
    `> Project: \`${vars.PROJECT_NAME}\` (\`${vars.REPO_NAME}\`) | Tier: \`${tier}\` | Framework: \`v${FRAMEWORK_VERSION}\``,
    '> Thin bridge strictly pointing to the Single Source of Truth (SSOT). Do not duplicate business rule text here.',
    '',
    '## Single Source of Truth (SSOT)',
    '',
    '- **Root Entry & 6 Production Redlines**: [`AGENTS.md`](../AGENTS.md) · [`docs/governance/TEAM.md`](../docs/governance/TEAM.md) · [`docs/governance/RACI.md`](../docs/governance/RACI.md)',
    '- **Business Rules (`BR-xxx`) & Risk Ledger**: [`docs/business-rules/INDEX.md`](../docs/business-rules/INDEX.md) · [`CHANGELOG.md`](../docs/business-rules/CHANGELOG.md)',
    '- **Spec Contracts**: [`specs/README.md`](../specs/README.md) · [`spec.md`](../specs/_templates/spec.md) · [`plan.md`](../specs/_templates/plan.md) · [`verification.md`](../specs/_templates/verification.md)',
    '- **Shared Cross-Agent Skills**: [`SKILLS_GUIDE.md`](../docs/governance/SKILLS_GUIDE.md) · [`spec-review`](../skills/spec-review/SKILL.md) · [`code-review`](../skills/code-review/SKILL.md) · [`testcase-and-verify`](../skills/testcase-and-verify/SKILL.md) · [`bug-repro-fix`](../skills/bug-repro-fix/SKILL.md)',
    '- **Project Boards & Harness Config**: [`PROJECT_BOARD.md`](../docs/pm/PROJECT_BOARD.md) · [`harness.config.json`](../scripts/harness/harness.config.json)',
    '',
    '## Mandatory Pre-Review Verification',
    '',
    '```bash',
    'node scripts/harness/check-governance-and-specs.mjs',
    '```',
    '',
  ].join('\n');
}

function buildGeminiMd(vars, tier, lang) {
  if (lang === 'zh') {
    return [
      '# GEMINI.md',
      '',
      `> 适用项目：\`${vars.PROJECT_NAME}\`（\`${vars.REPO_NAME}\`） | 治理分级：\`${tier}\` | 框架版本：\`v${FRAMEWORK_VERSION}\``,
      '> 本文件为兼容 Gemini 系列编码智能体的薄桥接入口，严格指向仓库单一事实源（SSOT），严禁复制或分叉业务规则正文。',
      '',
      '## 必读单一事实源（SSOT）',
      '',
      '1. **根目录准则与 6 条生产红线**：[`AGENTS.md`](AGENTS.md) · [`docs/governance/TEAM.md`](docs/governance/TEAM.md) · [`docs/governance/RACI.md`](docs/governance/RACI.md)',
      '2. **单一业务规则库（`BR-xxx`）**：[`docs/business-rules/INDEX.md`](docs/business-rules/INDEX.md) · [`CHANGELOG.md`](docs/business-rules/CHANGELOG.md)',
      '3. **Spec 四件套与工作流**：[`specs/README.md`](specs/README.md) · [`feature.md`](docs/governance/workflows/feature.md) · [`bugfix.md`](docs/governance/workflows/bugfix.md)',
      '4. **共享技能**：[`SKILLS_GUIDE.md`](docs/governance/SKILLS_GUIDE.md) · [`spec-review`](skills/spec-review/SKILL.md) · [`code-review`](skills/code-review/SKILL.md) · [`testcase-and-verify`](skills/testcase-and-verify/SKILL.md) · [`bug-repro-fix`](skills/bug-repro-fix/SKILL.md)',
      '5. **看板与只读门禁**：[`PROJECT_BOARD.md`](docs/pm/PROJECT_BOARD.md) · [`harness.config.json`](scripts/harness/harness.config.json)',
      '',
      '## 提审前验证命令',
      '',
      '```bash',
      'node scripts/harness/check-governance-and-specs.mjs',
      '```',
      '',
    ].join('\n');
  }
  return [
    '# GEMINI.md',
    '',
    `> Project: \`${vars.PROJECT_NAME}\` (\`${vars.REPO_NAME}\`) | Tier: \`${tier}\` | Framework: \`v${FRAMEWORK_VERSION}\``,
    '> Thin bridge for Gemini coding agents strictly referencing the repository Single Source of Truth (SSOT). Never duplicate business rule prose here.',
    '',
    '## Single Source of Truth (SSOT)',
    '',
    '1. **Root Rules & 6 Production Redlines**: [`AGENTS.md`](AGENTS.md) · [`docs/governance/TEAM.md`](docs/governance/TEAM.md) · [`docs/governance/RACI.md`](docs/governance/RACI.md)',
    '2. **Business Rules (`BR-xxx`)**: [`docs/business-rules/INDEX.md`](docs/business-rules/INDEX.md) · [`CHANGELOG.md`](docs/business-rules/CHANGELOG.md)',
    '3. **Spec Contracts & Workflows**: [`specs/README.md`](specs/README.md) · [`feature.md`](docs/governance/workflows/feature.md) · [`bugfix.md`](docs/governance/workflows/bugfix.md)',
    '4. **Shared Skills**: [`SKILLS_GUIDE.md`](docs/governance/SKILLS_GUIDE.md) · [`spec-review`](skills/spec-review/SKILL.md) · [`code-review`](skills/code-review/SKILL.md) · [`testcase-and-verify`](skills/testcase-and-verify/SKILL.md) · [`bug-repro-fix`](skills/bug-repro-fix/SKILL.md)',
    '5. **Boards & Harness**: [`PROJECT_BOARD.md`](docs/pm/PROJECT_BOARD.md) · [`harness.config.json`](scripts/harness/harness.config.json)',
    '',
    '## Pre-Review Gate Command',
    '',
    '```bash',
    'node scripts/harness/check-governance-and-specs.mjs',
    '```',
    '',
  ].join('\n');
}

function customizeHarnessConfig(renderedJsonText, tier, lang) {
  const cfg = JSON.parse(renderedJsonText);
  cfg.frameworkVersion = FRAMEWORK_VERSION;
  cfg.frameworkTier = tier;
  cfg.frameworkLang = lang;

  const allProtected = [
    {
      path: 'AGENTS.md',
      mode: 'nonEmpty',
      description:
        lang === 'en'
          ? 'Root engineering entry & AI governance bridge (use prefixLinesSha256 for legacy repos)'
          : '根目录工程准则与多智能体框架入口（存量项目可改为 prefixLinesSha256 锁定前 N 行）',
    },
    {
      path: 'docs/governance/TEAM.md',
      mode: 'nonEmpty',
      description:
        lang === 'en'
          ? 'Team governance charter & 6 production safety redlines'
          : '团队治理总则与企业生产 6 条硬红线',
    },
    {
      path: 'docs/governance/RACI.md',
      mode: 'nonEmpty',
      description:
        lang === 'en'
          ? 'RACI responsibility matrix & 11-state lifecycle'
          : 'RACI 职责矩阵与 11 状态标准流转',
    },
  ];

  if (tier === 'lite') {
    cfg.protectedReferenceFiles = allProtected.slice(0, 1);
  } else if (tier === 'standard') {
    cfg.protectedReferenceFiles = allProtected.slice(0, 2);
  } else {
    cfg.protectedReferenceFiles = allProtected;
  }

  if (lang === 'en') {
    cfg.boundaryDisclaimer =
      'This read-only harness validates document contracts, production redlines, and structured traceability; it does not replace independent QA assertion auditing or Reviewer semantic code review.';
  }

  return JSON.stringify(cfg, null, 2) + '\n';
}

function injectTierBannerIntoTeamMd(renderedText, tier, lang) {
  const banner =
    lang === 'en'
      ? `> **Active Governance Tier**: \`${tier}\` (Framework \`v${FRAMEWORK_VERSION}\`) — ${TIER_DESCRIPTIONS[tier].en}\n`
      : `> **当前治理分级预设**：\`${tier}\`（框架 \`v${FRAMEWORK_VERSION}\`）— ${TIER_DESCRIPTIONS[tier].zh}\n`;
  const lines = normalizeLF(renderedText).split('\n');
  if (lines.length >= 2) {
    lines.splice(2, 0, banner.trimEnd());
    return lines.join('\n');
  }
  return banner + '\n' + renderedText;
}

function extractAppendSection(renderedAgents) {
  for (const marker of FRAMEWORK_ENTRY_MARKERS) {
    const idx = renderedAgents.indexOf(marker);
    if (idx !== -1) return renderedAgents.slice(idx);
  }
  return renderedAgents;
}

function hasFrameworkEntry(existingAgentsText) {
  return FRAMEWORK_ENTRY_MARKERS.some((marker) => existingAgentsText.includes(marker));
}

function buildManagedPlan({ targetRoot, vars, tier, lang, ides }) {
  if (!fs.existsSync(STARTER_DIR) || !fs.statSync(STARTER_DIR).isDirectory()) {
    throw new Error(`Starter templates directory not found: ${STARTER_DIR}`);
  }
  if (!fs.existsSync(HARNESS_ENGINE_SRC)) {
    throw new Error(`Harness engine script not found: ${HARNESS_ENGINE_SRC}`);
  }

  const ideSet = new Set(ides);
  const starterFiles = walkFiles(STARTER_DIR);
  const plan = [];

  for (const srcAbs of starterFiles) {
    const rel = toPosix(path.relative(STARTER_DIR, srcAbs));

    // Skip CLAUDE.md if claude IDE is not selected
    if (rel === 'CLAUDE.md' && !ideSet.has('claude')) {
      continue;
    }

    const raw = fs.readFileSync(srcAbs, 'utf8');
    let content;
    let checkPlaceholders = true;

    if (rel === 'AGENTS.md' && lang === 'en') {
      content = buildEnglishAgentsMd(vars, tier);
    } else if (rel === 'CLAUDE.md' && lang === 'en') {
      content = buildEnglishClaudeMd(vars, tier);
    } else if (rel === 'scripts/harness/harness.config.json') {
      content = customizeHarnessConfig(replacePlaceholders(raw, vars), tier, lang);
    } else if (rel === 'docs/governance/TEAM.md') {
      content = injectTierBannerIntoTeamMd(replacePlaceholders(raw, vars), tier, lang);
    } else {
      content = replacePlaceholders(raw, vars);
    }

    plan.push({
      rel,
      destAbs: path.join(targetRoot, rel),
      content,
      checkPlaceholders,
      isManagedTemplate: !isUserProtectedAsset(rel, 'upgrade'),
    });
  }

  // Add extra IDE thin bridges
  if (ideSet.has('cursor')) {
    const rel = '.cursor/rules/ai-rd-governance.mdc';
    plan.push({
      rel,
      destAbs: path.join(targetRoot, rel),
      content: buildCursorRuleMdc(vars, tier, lang),
      checkPlaceholders: true,
      isManagedTemplate: true,
    });
  }
  if (ideSet.has('copilot')) {
    const rel = '.github/copilot-instructions.md';
    plan.push({
      rel,
      destAbs: path.join(targetRoot, rel),
      content: buildCopilotInstructionsMd(vars, tier, lang),
      checkPlaceholders: true,
      isManagedTemplate: true,
    });
  }
  if (ideSet.has('gemini')) {
    const rel = 'GEMINI.md';
    plan.push({
      rel,
      destAbs: path.join(targetRoot, rel),
      content: buildGeminiMd(vars, tier, lang),
      checkPlaceholders: true,
      isManagedTemplate: true,
    });
  }

  // Add deterministic read-only Harness engine & README
  plan.push({
    rel: 'scripts/harness/check-governance-and-specs.mjs',
    destAbs: path.join(targetRoot, 'scripts', 'harness', 'check-governance-and-specs.mjs'),
    content: fs.readFileSync(HARNESS_ENGINE_SRC, 'utf8'),
    checkPlaceholders: false,
    isManagedTemplate: true,
  });
  if (fs.existsSync(HARNESS_README_SRC)) {
    plan.push({
      rel: 'scripts/harness/README.md',
      destAbs: path.join(targetRoot, 'scripts', 'harness', 'README.md'),
      content: fs.readFileSync(HARNESS_README_SRC, 'utf8'),
      checkPlaceholders: false,
      isManagedTemplate: true,
    });
  }

  return plan;
}

function loadVarsConfig(configPath) {
  const cfgAbs = path.resolve(process.cwd(), configPath);
  if (!fs.existsSync(cfgAbs)) {
    throw new Error(`Config JSON file not found: ${cfgAbs}`);
  }
  let parsed;
  try {
    parsed = JSON.parse(fs.readFileSync(cfgAbs, 'utf8'));
  } catch (err) {
    throw new Error(`Failed to parse config JSON: ${err.message}`);
  }
  if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
    throw new Error('Config JSON must be a flat key-value object.');
  }
  const result = {};
  for (const [k, v] of Object.entries(parsed)) {
    if (!Object.prototype.hasOwnProperty.call(ZH_DEFAULT_VARS, k)) {
      throw new Error(`Unknown key '${k}' in config JSON.`);
    }
    result[k] = String(v);
  }
  return result;
}

function readInstalledMetadata(targetRoot) {
  const metaPath = path.join(targetRoot, METADATA_FILENAME);
  if (!fs.existsSync(metaPath)) return null;
  try {
    return JSON.parse(fs.readFileSync(metaPath, 'utf8'));
  } catch (err) {
    throw new Error(`Malformed ${METADATA_FILENAME}: ${err.message}`);
  }
}

function discoverExistingUserAssets(targetRoot) {
  const protectedAssets = [];
  const candidates = [
    path.join(targetRoot, 'docs', 'business-rules', 'modules'),
    path.join(targetRoot, 'docs', 'pm'),
    path.join(targetRoot, 'specs'),
  ];
  for (const dir of candidates) {
    if (!fs.existsSync(dir) || !fs.statSync(dir).isDirectory()) continue;
    for (const abs of walkFiles(dir)) {
      const rel = toPosix(path.relative(targetRoot, abs));
      if (isUserProtectedAsset(rel, 'upgrade')) {
        protectedAssets.push(rel);
      }
    }
  }
  return protectedAssets.sort();
}

export function parseInitArgs(argv, defaults = {}) {
  const opts = {
    target: defaults.target ?? '.',
    config: null,
    sets: {},
    tier: defaults.tier ?? 'enterprise',
    ide: defaults.ide ?? 'claude,codex',
    lang: defaults.lang ?? 'en',
    projectName: null,
    dryRun: false,
    force: false,
    help: false,
  };

  for (let i = 0; i < argv.length; i++) {
    const token = argv[i];
    if (token === '-h' || token === '--help') {
      opts.help = true;
    } else if (token === '--dry-run') {
      opts.dryRun = true;
    } else if (token === '--force') {
      opts.force = true;
    } else if (token === '--target') {
      if (i + 1 >= argv.length) throw new Error('Missing value for --target');
      opts.target = argv[++i];
    } else if (token.startsWith('--target=')) {
      opts.target = token.slice('--target='.length);
    } else if (token === '--config') {
      if (i + 1 >= argv.length) throw new Error('Missing value for --config');
      opts.config = argv[++i];
    } else if (token.startsWith('--config=')) {
      opts.config = token.slice('--config='.length);
    } else if (token === '--tier') {
      if (i + 1 >= argv.length) throw new Error('Missing value for --tier');
      opts.tier = argv[++i];
    } else if (token.startsWith('--tier=')) {
      opts.tier = token.slice('--tier='.length);
    } else if (token === '--ide') {
      if (i + 1 >= argv.length) throw new Error('Missing value for --ide');
      opts.ide = argv[++i];
    } else if (token.startsWith('--ide=')) {
      opts.ide = token.slice('--ide='.length);
    } else if (token === '--lang') {
      if (i + 1 >= argv.length) throw new Error('Missing value for --lang');
      opts.lang = argv[++i];
    } else if (token.startsWith('--lang=')) {
      opts.lang = token.slice('--lang='.length);
    } else if (token === '--project-name') {
      if (i + 1 >= argv.length) throw new Error('Missing value for --project-name');
      opts.projectName = argv[++i];
    } else if (token.startsWith('--project-name=')) {
      opts.projectName = token.slice('--project-name='.length);
    } else if (token === '--set') {
      if (i + 1 >= argv.length) throw new Error('Missing KEY=VALUE for --set');
      assignSet(opts.sets, argv[++i]);
    } else if (token.startsWith('--set=')) {
      assignSet(opts.sets, token.slice('--set='.length));
    } else {
      throw new Error(`Unknown CLI argument: ${token}`);
    }
  }
  return opts;
}

export function printInitHelp(cmdLabel = 'ai-rd init') {
  const keys = Object.keys(ZH_DEFAULT_VARS)
    .map((k) => `  - {{${k}}}`)
    .join('\n');
  process.stdout.write(
    [
      `Enterprise AI Multi-Agent R&D Framework v${FRAMEWORK_VERSION} — Initializer`,
      '',
      'Usage:',
      `  ${cmdLabel} [--target <dir>] [--tier enterprise|standard|lite] [--ide claude,codex,cursor,copilot,gemini|all]`,
      '             [--lang en|zh] [--project-name <name>] [--config <vars.json>] [--set KEY=VALUE ...] [--dry-run] [--force]',
      '',
      'Options:',
      '  --target <dir>         Target project directory (default: current directory)',
      '  --tier <level>         Governance tier: enterprise (default), standard, or lite',
      '  --ide <csv|all>        IDE bridges: claude,codex (default), cursor, copilot, gemini, or all',
      '  --lang <en|zh>         Template language defaults & bridge copy: en or zh',
      '  --project-name <name>  Shorthand for --set PROJECT_NAME=<name>',
      '  --config <path>        JSON file providing placeholder overrides (keys without {{}})',
      '  --set KEY=VALUE        Override a single placeholder (repeatable)',
      '  --dry-run              Preview planned file operations without writing anything to disk',
      '  --force                Overwrite conflicting core governance templates (user rules/boards/specs stay protected)',
      '  -h, --help             Show this help message',
      '',
      'Supported Placeholders (20):',
      keys,
      '',
    ].join('\n')
  );
}

export function runInitCommand(argv, defaults = {}) {
  let opts;
  try {
    opts = parseInitArgs(argv, defaults);
  } catch (err) {
    process.stderr.write(`[INIT ERROR] ${err.message}\n`);
    return 2;
  }

  if (opts.help) {
    printInitHelp(defaults.cmdLabel || 'ai-rd init');
    return 0;
  }

  if (defaults.requireTarget && !opts.target) {
    process.stderr.write('[INIT ERROR] Missing required option --target <dir>. Run with --help for usage.\n');
    return 2;
  }

  let tier;
  let lang;
  let ides;
  try {
    tier = validateTier(opts.tier);
    lang = validateLang(opts.lang);
    ides = parseIdeList(opts.ide);
  } catch (err) {
    process.stderr.write(`[INIT ERROR] ${err.message}\n`);
    return 2;
  }

  const targetRoot = path.resolve(process.cwd(), opts.target || '.');
  const vars = getDefaultVars(lang);

  const inferredRepo = path.basename(targetRoot);
  if (inferredRepo && !opts.sets.REPO_NAME) {
    vars.REPO_NAME = inferredRepo;
  }

  if (opts.config) {
    try {
      Object.assign(vars, loadVarsConfig(opts.config));
    } catch (err) {
      process.stderr.write(`[INIT ERROR] ${err.message}\n`);
      return 2;
    }
  }
  if (opts.projectName) {
    vars.PROJECT_NAME = opts.projectName;
  }
  Object.assign(vars, opts.sets);

  let plan;
  try {
    plan = buildManagedPlan({ targetRoot, vars, tier, lang, ides });
  } catch (err) {
    process.stderr.write(`[INIT ERROR] ${err.message}\n`);
    return 2;
  }

  const actions = [];
  const managedFileHashes = {};
  let remainingPlaceholderCount = 0;

  for (const item of plan) {
    if (item.checkPlaceholders) {
      const leftover = item.content.match(/\{\{[A-Z0-9_]+\}\}/g);
      if (leftover) remainingPlaceholderCount += leftover.length;
    }

    const exists = fs.existsSync(item.destAbs);
    let action = 'CREATE';
    let finalContent = item.content;

    if (exists && item.rel === 'AGENTS.md') {
      const existingText = fs.readFileSync(item.destAbs, 'utf8');
      if (hasFrameworkEntry(existingText)) {
        action = 'SKIP (AGENTS.md already contains framework entry)';
      } else {
        action = 'APPEND (preserved existing AGENTS.md content)';
        const sep = existingText.endsWith('\n') ? '\n' : '\n\n';
        finalContent = existingText + sep + extractAppendSection(item.content);
      }
    } else if (exists && isUserProtectedAsset(item.rel, 'init')) {
      action = 'PROTECTED_SKIP (user business asset preserved)';
    } else if (exists && !opts.force) {
      action = 'CONFLICT_SKIP (exists; pass --force to overwrite core template)';
    } else if (exists && opts.force) {
      action = 'OVERWRITE';
    }

    actions.push({ rel: item.rel, action });
    if (item.isManagedTemplate) {
      managedFileHashes[item.rel] = sha256LF(item.content);
    }

    if (!opts.dryRun && (action === 'CREATE' || action === 'OVERWRITE' || action.startsWith('APPEND'))) {
      fs.mkdirSync(path.dirname(item.destAbs), { recursive: true });
      fs.writeFileSync(item.destAbs, finalContent, 'utf8');
    }
  }

  // Write installation metadata file (skipped on --dry-run)
  const metaPath = path.join(targetRoot, METADATA_FILENAME);
  const nowIso = new Date().toISOString();
  const existingMeta = fs.existsSync(metaPath) ? readInstalledMetadata(targetRoot) : null;
  const metadata = {
    schemaVersion: '1.0',
    frameworkVersion: FRAMEWORK_VERSION,
    installedAt: existingMeta?.installedAt || nowIso,
    updatedAt: nowIso,
    tier,
    lang,
    ides,
    vars,
    managedFileHashes,
  };
  if (!opts.dryRun) {
    fs.mkdirSync(targetRoot, { recursive: true });
    fs.writeFileSync(metaPath, JSON.stringify(metadata, null, 2) + '\n', 'utf8');
  }

  const created = actions.filter((a) => a.action === 'CREATE').length;
  const overwritten = actions.filter((a) => a.action === 'OVERWRITE').length;
  const appended = actions.filter((a) => a.action.startsWith('APPEND')).length;
  const protectedSkipped = actions.filter((a) => a.action.startsWith('PROTECTED_SKIP')).length;
  const conflictSkipped = actions.filter((a) => a.action.startsWith('CONFLICT_SKIP')).length;
  const idempotentSkipped = actions.filter((a) => a.action.startsWith('SKIP')).length;

  const lines = [
    '========================================================================',
    ` Enterprise AI Multi-Agent R&D Framework v${FRAMEWORK_VERSION} — Initializer (${opts.dryRun ? 'DRY RUN' : 'APPLIED'})`,
    ` Target: ${targetRoot}`,
    ` Project: ${vars.PROJECT_NAME} (${vars.REPO_NAME}) | Tier: ${tier} | Lang: ${lang} | IDEs: ${ides.join(', ')}`,
    '========================================================================',
    ` Total planned files: ${plan.length}`,
    ` Summary: create=${created}, overwrite=${overwritten}, append=${appended}, protected_skip=${protectedSkipped}, conflict_skip=${conflictSkipped}, skip=${idempotentSkipped}`,
    ` Metadata (${METADATA_FILENAME}): ${opts.dryRun ? 'DRY RUN (not written)' : 'WRITTEN'}`,
    ` Unreplaced {{...}} placeholders in rendered templates: ${remainingPlaceholderCount}`,
  ];

  if (opts.dryRun || conflictSkipped > 0 || protectedSkipped > 0) {
    lines.push('');
    lines.push(opts.dryRun ? ' Planned file operations:' : ' Notable skipped / conflict files:');
    for (const a of actions) {
      if (opts.dryRun || a.action.startsWith('CONFLICT_SKIP') || a.action.startsWith('PROTECTED_SKIP')) {
        lines.push(`   [${a.action}] ${a.rel}`);
      }
    }
  }

  lines.push('------------------------------------------------------------------------');
  lines.push(' Next steps:');
  lines.push(`   1. cd "${targetRoot}"`);
  lines.push('   2. node scripts/harness/check-governance-and-specs.mjs');
  lines.push('   3. Review docs/business-rules/modules/CORE.md and scripts/harness/harness.config.json');
  lines.push('========================================================================');

  process.stdout.write(lines.join('\n') + '\n');

  if (remainingPlaceholderCount > 0) {
    process.stderr.write('[INIT ERROR] Some {{...}} placeholders were not replaced!\n');
    return 1;
  }
  return 0;
}

export function runUpgradeCommand(argv) {
  const opts = {
    target: '.',
    tier: null,
    ide: null,
    lang: null,
    dryRun: false,
    force: false,
    help: false,
  };

  try {
    for (let i = 0; i < argv.length; i++) {
      const token = argv[i];
      if (token === '-h' || token === '--help') {
        opts.help = true;
      } else if (token === '--dry-run') {
        opts.dryRun = true;
      } else if (token === '--force') {
        opts.force = true;
      } else if (token === '--target') {
        if (i + 1 >= argv.length) throw new Error('Missing value for --target');
        opts.target = argv[++i];
      } else if (token.startsWith('--target=')) {
        opts.target = token.slice('--target='.length);
      } else if (token === '--tier') {
        if (i + 1 >= argv.length) throw new Error('Missing value for --tier');
        opts.tier = argv[++i];
      } else if (token.startsWith('--tier=')) {
        opts.tier = token.slice('--tier='.length);
      } else if (token === '--ide') {
        if (i + 1 >= argv.length) throw new Error('Missing value for --ide');
        opts.ide = argv[++i];
      } else if (token.startsWith('--ide=')) {
        opts.ide = token.slice('--ide='.length);
      } else if (token === '--lang') {
        if (i + 1 >= argv.length) throw new Error('Missing value for --lang');
        opts.lang = argv[++i];
      } else if (token.startsWith('--lang=')) {
        opts.lang = token.slice('--lang='.length);
      } else {
        throw new Error(`Unknown CLI argument: ${token}`);
      }
    }
  } catch (err) {
    process.stderr.write(`[UPGRADE ERROR] ${err.message}\n`);
    return 2;
  }

  if (opts.help) {
    process.stdout.write(
      [
        `Enterprise AI Multi-Agent R&D Framework v${FRAMEWORK_VERSION} — Safe Upgrader`,
        '',
        'Usage:',
        '  ai-rd upgrade [--target <dir>] [--tier enterprise|standard|lite] [--ide <csv|all>] [--lang en|zh] [--dry-run] [--force]',
        '',
        'Safety Guarantees (BR-CORE-004):',
        '  - NEVER overwrites docs/business-rules/modules/*, docs/business-rules/INDEX.md, docs/business-rules/CHANGELOG.md,',
        '    docs/pm/*, specs/REQ-*, specs/BUG-*, or scripts/harness/harness.config.json (even with --force).',
        '  - Skips locally modified core governance templates unless --force is explicitly passed.',
        '  - --dry-run performs strictly zero filesystem writes.',
        '',
      ].join('\n')
    );
    return 0;
  }

  const targetRoot = path.resolve(process.cwd(), opts.target);
  if (!fs.existsSync(targetRoot) || !fs.statSync(targetRoot).isDirectory()) {
    process.stderr.write(`[UPGRADE ERROR] Target directory does not exist: ${targetRoot}\n`);
    return 2;
  }

  let existingMeta = null;
  try {
    existingMeta = readInstalledMetadata(targetRoot);
  } catch (err) {
    process.stderr.write(`[UPGRADE ERROR] ${err.message}\n`);
    return 2;
  }

  let tier;
  let lang;
  let ides;
  try {
    tier = validateTier(opts.tier || existingMeta?.tier || 'enterprise');
    lang = validateLang(opts.lang || existingMeta?.lang || 'en');
    ides = opts.ide ? parseIdeList(opts.ide) : Array.isArray(existingMeta?.ides) ? existingMeta.ides : ['claude', 'codex'];
  } catch (err) {
    process.stderr.write(`[UPGRADE ERROR] ${err.message}\n`);
    return 2;
  }

  const vars = {
    ...getDefaultVars(lang),
    REPO_NAME: path.basename(targetRoot),
    ...(existingMeta?.vars || {}),
  };
  const previousHashes = existingMeta?.managedFileHashes || {};
  const previousVersion = existingMeta?.frameworkVersion || '1.0.0 (untracked)';

  let plan;
  try {
    plan = buildManagedPlan({ targetRoot, vars, tier, lang, ides });
  } catch (err) {
    process.stderr.write(`[UPGRADE ERROR] ${err.message}\n`);
    return 2;
  }

  const actions = [];
  const nextManagedHashes = { ...previousHashes };
  const existingUserAssets = discoverExistingUserAssets(targetRoot);
  const seenRels = new Set();

  for (const item of plan) {
    seenRels.add(item.rel);
    const exists = fs.existsSync(item.destAbs);

    // Unconditional protection for user-owned assets during upgrade
    if (isUserProtectedAsset(item.rel, 'upgrade')) {
      if (exists) {
        actions.push({ rel: item.rel, action: 'PROTECTED_SKIP (user asset never overwritten)' });
      } else {
        actions.push({ rel: item.rel, action: 'ADD (missing baseline asset)' });
        if (!opts.dryRun) {
          fs.mkdirSync(path.dirname(item.destAbs), { recursive: true });
          fs.writeFileSync(item.destAbs, item.content, 'utf8');
        }
      }
      continue;
    }

    const newHash = sha256LF(item.content);
    let action = 'UP_TO_DATE';
    let writeContent = null;

    if (!exists) {
      action = 'ADD';
      writeContent = item.content;
    } else if (item.rel === 'AGENTS.md') {
      const currentText = fs.readFileSync(item.destAbs, 'utf8');
      if (hasFrameworkEntry(currentText)) {
        action = 'UP_TO_DATE (AGENTS.md entry preserved)';
      } else {
        action = 'APPEND (preserved existing AGENTS.md content)';
        const sep = currentText.endsWith('\n') ? '\n' : '\n\n';
        writeContent = currentText + sep + extractAppendSection(item.content);
      }
    } else {
      const currentText = fs.readFileSync(item.destAbs, 'utf8');
      const currentHash = sha256LF(currentText);
      if (currentHash === newHash) {
        action = 'UP_TO_DATE';
      } else if (previousHashes[item.rel] && currentHash === previousHashes[item.rel]) {
        action = 'UPDATE';
        writeContent = item.content;
      } else if (opts.force) {
        action = 'FORCE_UPDATE';
        writeContent = item.content;
      } else {
        action = 'CONFLICT_SKIP (locally modified; pass --force to overwrite)';
      }
    }

    actions.push({ rel: item.rel, action });
    if (writeContent !== null) {
      nextManagedHashes[item.rel] = newHash;
      if (!opts.dryRun) {
        fs.mkdirSync(path.dirname(item.destAbs), { recursive: true });
        fs.writeFileSync(item.destAbs, writeContent, 'utf8');
      }
    } else if (action === 'UP_TO_DATE') {
      nextManagedHashes[item.rel] = newHash;
    }
  }

  // Record extra user-created rules/specs explicitly as protected
  for (const userRel of existingUserAssets) {
    if (!seenRels.has(userRel)) {
      actions.push({ rel: userRel, action: 'PROTECTED_SKIP (custom user asset untouched)' });
    }
  }

  if (!opts.dryRun) {
    const nowIso = new Date().toISOString();
    const updatedMeta = {
      schemaVersion: '1.0',
      frameworkVersion: FRAMEWORK_VERSION,
      installedAt: existingMeta?.installedAt || nowIso,
      updatedAt: nowIso,
      tier,
      lang,
      ides,
      vars,
      managedFileHashes: nextManagedHashes,
    };
    fs.writeFileSync(path.join(targetRoot, METADATA_FILENAME), JSON.stringify(updatedMeta, null, 2) + '\n', 'utf8');
  }

  const added = actions.filter((a) => a.action.startsWith('ADD')).length;
  const updated = actions.filter((a) => a.action === 'UPDATE' || a.action === 'FORCE_UPDATE' || a.action.startsWith('APPEND')).length;
  const protectedCount = actions.filter((a) => a.action.startsWith('PROTECTED_SKIP')).length;
  const conflictCount = actions.filter((a) => a.action.startsWith('CONFLICT_SKIP')).length;
  const upToDate = actions.filter((a) => a.action.startsWith('UP_TO_DATE')).length;

  const lines = [
    '========================================================================',
    ` Enterprise AI Multi-Agent R&D Framework — Upgrade (${opts.dryRun ? 'DRY RUN' : 'APPLIED'})`,
    ` Target: ${targetRoot}`,
    ` Version: ${previousVersion} -> v${FRAMEWORK_VERSION} | Tier: ${tier} | Lang: ${lang} | IDEs: ${ides.join(', ')}`,
    '========================================================================',
    ` Summary: add=${added}, update=${updated}, up_to_date=${upToDate}, protected_skip=${protectedCount}, conflict_skip=${conflictCount}`,
    '',
    ' File status breakdown:',
  ];

  for (const a of actions) {
    if (opts.dryRun || !a.action.startsWith('UP_TO_DATE')) {
      lines.push(`   [${a.action}] ${a.rel}`);
    }
  }
  lines.push('========================================================================');
  process.stdout.write(lines.join('\n') + '\n');
  return 0;
}

export function runVerifyCommand(argv) {
  let target = '.';
  let explicitConfig = null;
  const passThrough = [];

  try {
    for (let i = 0; i < argv.length; i++) {
      const token = argv[i];
      if (token === '--target') {
        if (i + 1 >= argv.length) throw new Error('Missing value for --target');
        target = argv[++i];
      } else if (token.startsWith('--target=')) {
        target = token.slice('--target='.length);
      } else if (token === '--config') {
        if (i + 1 >= argv.length) throw new Error('Missing value for --config');
        explicitConfig = argv[++i];
      } else if (token.startsWith('--config=')) {
        explicitConfig = token.slice('--config='.length);
      } else {
        passThrough.push(token);
      }
    }
  } catch (err) {
    process.stderr.write(`[VERIFY ERROR] ${err.message}\n`);
    return 2;
  }

  if (passThrough.includes('-h') || passThrough.includes('--help')) {
    process.stdout.write(
      [
        `Enterprise AI Multi-Agent R&D Framework v${FRAMEWORK_VERSION} — Verify (4-Gate Harness)`,
        '',
        'Usage:',
        '  ai-rd verify [--target <dir>] [--config <path>] [--spec <dir>] [--json] [--github]',
        '',
      ].join('\n')
    );
    return 0;
  }

  const targetRoot = path.resolve(process.cwd(), target);
  const configPath = explicitConfig
    ? path.resolve(process.cwd(), explicitConfig)
    : path.join(targetRoot, 'scripts', 'harness', 'harness.config.json');

  return runHarnessCli(['--config', configPath, ...passThrough]);
}

export function runDoctorCommand(argv) {
  let target = '.';
  let json = false;
  let help = false;

  try {
    for (let i = 0; i < argv.length; i++) {
      const token = argv[i];
      if (token === '-h' || token === '--help') {
        help = true;
      } else if (token === '--json') {
        json = true;
      } else if (token === '--target') {
        if (i + 1 >= argv.length) throw new Error('Missing value for --target');
        target = argv[++i];
      } else if (token.startsWith('--target=')) {
        target = token.slice('--target='.length);
      } else {
        throw new Error(`Unknown CLI argument: ${token}`);
      }
    }
  } catch (err) {
    process.stderr.write(`[DOCTOR ERROR] ${err.message}\n`);
    return 2;
  }

  if (help) {
    process.stdout.write(
      [
        `Enterprise AI Multi-Agent R&D Framework v${FRAMEWORK_VERSION} — Health Doctor`,
        '',
        'Usage:',
        '  ai-rd doctor [--target <dir>] [--json]',
        '',
      ].join('\n')
    );
    return 0;
  }

  const targetRoot = path.resolve(process.cwd(), target);
  const nodeMajor = parseInt(process.versions.node.split('.')[0], 10);
  const checks = [];

  checks.push({
    id: 'node_version',
    label: 'Node.js runtime (>= 18)',
    passed: nodeMajor >= 18,
    detail: `v${process.versions.node}`,
  });

  // Check metadata or self-hosted framework repository
  const metaPath = path.join(targetRoot, METADATA_FILENAME);
  const pkgPath = path.join(targetRoot, 'package.json');
  let metadata = null;
  let isSelfHostedRepo = false;
  if (fs.existsSync(pkgPath)) {
    try {
      const pkg = JSON.parse(fs.readFileSync(pkgPath, 'utf8'));
      if (pkg && pkg.name === 'ai-multi-agent-rd-framework') {
        isSelfHostedRepo = true;
      }
    } catch {
      // Ignore malformed package.json here
    }
  }

  if (fs.existsSync(metaPath)) {
    try {
      metadata = readInstalledMetadata(targetRoot);
      checks.push({
        id: 'metadata',
        label: `Framework metadata (${METADATA_FILENAME})`,
        passed: Boolean(metadata && metadata.frameworkVersion),
        detail: `v${metadata.frameworkVersion} | tier=${metadata.tier || 'enterprise'} | lang=${metadata.lang || 'zh'} | ides=${(metadata.ides || []).join(',')}`,
      });
    } catch (err) {
      checks.push({
        id: 'metadata',
        label: `Framework metadata (${METADATA_FILENAME})`,
        passed: false,
        detail: err.message,
      });
    }
  } else if (isSelfHostedRepo) {
    checks.push({
      id: 'metadata',
      label: 'Framework repository mode',
      passed: true,
      detail: `Self-hosted framework repository (v${FRAMEWORK_VERSION})`,
    });
  } else {
    checks.push({
      id: 'metadata',
      label: `Framework metadata (${METADATA_FILENAME})`,
      passed: true,
      warning: true,
      detail: 'Not found (legacy v1.0 or template copy; run "ai-rd upgrade" to generate metadata)',
    });
  }

  const requiredFiles = [
    'AGENTS.md',
    'docs/governance/TEAM.md',
    'docs/governance/RACI.md',
    'docs/business-rules/INDEX.md',
    'docs/business-rules/CHANGELOG.md',
    'docs/pm/PROJECT_BOARD.md',
    'specs/README.md',
    'scripts/harness/check-governance-and-specs.mjs',
    'scripts/harness/harness.config.json',
  ];
  const missingCore = requiredFiles.filter((rel) => !fs.existsSync(path.join(targetRoot, rel)));
  checks.push({
    id: 'core_files',
    label: 'Core governance & harness files',
    passed: missingCore.length === 0,
    detail:
      missingCore.length === 0
        ? `${requiredFiles.length}/${requiredFiles.length} present`
        : `Missing: ${missingCore.join(', ')}`,
  });

  // Check IDE bridges
  const ideFileMap = {
    claude: 'CLAUDE.md',
    codex: 'AGENTS.md',
    cursor: '.cursor/rules/ai-rd-governance.mdc',
    copilot: '.github/copilot-instructions.md',
    gemini: 'GEMINI.md',
  };
  const configuredIdes = Array.isArray(metadata?.ides) ? metadata.ides : ['claude', 'codex'];
  const presentBridges = [];
  const missingBridges = [];
  for (const ide of configuredIdes) {
    const rel = ideFileMap[ide];
    if (!rel) continue;
    if (fs.existsSync(path.join(targetRoot, rel))) {
      presentBridges.push(`${ide} (${rel})`);
    } else {
      missingBridges.push(`${ide} (${rel})`);
    }
  }
  checks.push({
    id: 'ide_bridges',
    label: 'IDE bridge files',
    passed: missingBridges.length === 0,
    detail:
      missingBridges.length === 0
        ? `Present: ${presentBridges.join(', ')}`
        : `Missing: ${missingBridges.join(', ')}`,
  });

  // Run deterministic Harness 4-Gate check
  const configPath = path.join(targetRoot, 'scripts', 'harness', 'harness.config.json');
  let harnessReport = null;
  if (fs.existsSync(configPath)) {
    try {
      harnessReport = evaluateHarness({ config: configPath });
      checks.push({
        id: 'harness_gates',
        label: 'Harness 4-Gate deterministic check',
        passed: harnessReport.passed,
        detail: harnessReport.passed
          ? '4/4 gates green (0 violations)'
          : `${harnessReport.totalIssues} violation(s) detected`,
      });
    } catch (err) {
      checks.push({
        id: 'harness_gates',
        label: 'Harness 4-Gate deterministic check',
        passed: false,
        detail: `Fatal error: ${err.message}`,
      });
    }
  } else {
    checks.push({
      id: 'harness_gates',
      label: 'Harness 4-Gate deterministic check',
      passed: false,
      detail: 'Skipped because scripts/harness/harness.config.json is missing',
    });
  }

  const healthy = checks.every((c) => c.passed);
  const summary = {
    frameworkVersion: FRAMEWORK_VERSION,
    target: targetRoot,
    healthy,
    exitCode: healthy ? 0 : 1,
    checks,
    harness: harnessReport
      ? {
          passed: harnessReport.passed,
          totalIssues: harnessReport.totalIssues,
          gates: harnessReport.gates.map((g) => ({
            id: g.id,
            passed: g.passed,
            issuesCount: g.issues.length,
          })),
        }
      : null,
  };

  if (json) {
    process.stdout.write(JSON.stringify(summary, null, 2) + '\n');
  } else {
    const lines = [
      '========================================================================',
      ` Enterprise AI Multi-Agent R&D Framework v${FRAMEWORK_VERSION} — Doctor`,
      ` Target: ${targetRoot}`,
      '========================================================================',
    ];
    for (const c of checks) {
      const badge = c.passed ? (c.warning ? '[WARN]' : '[PASS]') : '[FAIL]';
      lines.push(`${badge} ${c.label}: ${c.detail}`);
    }
    lines.push('------------------------------------------------------------------------');
    lines.push(
      healthy
        ? 'RESULT: HEALTHY (all checks green, exit code 0)'
        : 'RESULT: UNHEALTHY (issues detected, exit code 1)'
    );
    lines.push('========================================================================');
    process.stdout.write(lines.join('\n') + '\n');
  }

  return summary.exitCode;
}
