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

export const MANAGED_BEGIN_MARKER = '<!-- ai-rd-framework:managed:begin -->';
export const MANAGED_END_MARKER = '<!-- ai-rd-framework:managed:end -->';
const LEGACY_V10_AGENTS_HEADING_RE = /^## 多智能体协同研发框架入口（V1\.0）\s*$/m;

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

const FRAMEWORK_DEFAULT_PROTECTED_PATHS = [
  'AGENTS.md',
  'docs/governance/TEAM.md',
  'docs/governance/RACI.md',
];

export function toPosix(p) {
  return p.split(path.sep).join('/');
}

export function normalizeLF(text) {
  return String(text).replace(/\r\n/g, '\n').replace(/\r/g, '\n');
}

export function sha256LF(text) {
  return crypto.createHash('sha256').update(normalizeLF(text), 'utf8').digest('hex');
}

/**
 * Strict CLI option value reader: prevents missing-value options from swallowing
 * subsequent flags such as --dry-run or --force.
 */
export function readOptionValue(argv, index, flagName) {
  if (index + 1 >= argv.length) {
    throw new Error(`Missing value for ${flagName}`);
  }
  const next = argv[index + 1];
  if (!next || next.startsWith('-')) {
    throw new Error(`Missing value for ${flagName} (unexpected option '${next}')`);
  }
  return next;
}

function readEqualsOptionValue(token, flagName) {
  const val = token.slice(`${flagName}=`.length);
  if (!val) {
    throw new Error(`Empty value for ${flagName}=`);
  }
  return val;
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

export function isUserProtectedAsset(relPath) {
  const rel = toPosix(relPath);
  if (rel.startsWith('docs/business-rules/modules/')) return true;
  if (rel === 'docs/business-rules/INDEX.md') return true;
  if (rel === 'docs/business-rules/CHANGELOG.md') return true;
  if (rel.startsWith('docs/pm/')) return true;
  if (/^specs\/(?:REQ|BUG)-[^/]+\//.test(rel)) return true;
  if (rel === 'scripts/harness/harness.config.json') return true;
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

/**
 * Build a clean, single-header managed governance block for AGENTS.md,
 * wrapped in exact paired HTML comment markers for reliable idempotency and upgrades.
 */
export function buildAgentsManagedBlock(vars, tier, lang) {
  if (lang === 'zh') {
    return [
      MANAGED_BEGIN_MARKER,
      `## 多智能体协同研发框架入口（V${FRAMEWORK_VERSION}）`,
      '',
      `> 治理分级预设：\`${tier}\` | 框架版本：\`v${FRAMEWORK_VERSION}\` | 语言：\`zh\``,
      '',
      `本仓库（\`${vars.REPO_NAME}\` / \`${vars.PROJECT_NAME}\`）已启用 **AI 多智能体协同研发框架（v${FRAMEWORK_VERSION}）**（${TIER_DESCRIPTIONS[tier].zh}）。仓库既有的全部工程开发准则继续 100% 有效；所有进入本仓库协同工作的 AI Agent（\`${vars.PM_AGENT}\`、\`${vars.TECH_LEAD_AGENT}\`、\`${vars.REVIEWER_AGENT}\`、\`${vars.QA_AGENT}\` 及子 Worker）必须严格遵守以下**企业生产系统 6 条硬红线**（详见 [TEAM.md](docs/governance/TEAM.md)）：`,
      '',
      `1. **主分支与生产环境绝对隔离**：严禁直接修改 \`${vars.MAIN_BRANCH}\` 主分支、直连写入生产数据库；已发布/存量既有 SQL 迁移（\`${vars.FROZEN_SQL_RANGE}\` 及后续已合入主分支的历史迁移）严格只读；新增表结构变更须新建递增版本迁移并按高风险门禁审批、附可验证回滚脚本。`,
      `2. **全分支隔离、先审后合**：一切改动（含治理与规范文档）须在独立 \`worktree\` / 功能分支完成，经非作者独立审查、独立测试验证并获 \`${vars.OWNER_NAME}\` 批准后方可合入主分支。`,
      `3. **存量生产逻辑零破坏保护**：线上已运行模块与历史生产规则基线（\`${vars.LEGACY_RULES_DOC}\`）受最高优先级保护；凡涉及存量接口、表结构、核心公式、权限或外部写回的变更，一律按高风险门禁做影响评估、兼容回归与回滚预案。`,
      '4. **严禁顺手重构与擅自引依赖**：不借需求开发做范围外重构，不未经专项立项擅自改动已登记的存量风险备查区，不擅自引入未经审批的新框架或第三方库。',
      '5. **敏感凭证与企业数据红线**：严禁打印、外传或提交私钥、API Key、Token、Webhook 密钥或数据库明文密码，严禁污染企业真实业务数据。',
      `6. **唯一授权制**：合入 \`${vars.MAIN_BRANCH}\` 主分支、执行生产数据库变更、打包与发布上线，唯一授权人只有 **\`${vars.OWNER_NAME}\`**。`,
      '',
      '在开展分析、开发、审查或测试前，须按需阅读以下规范入口：',
      '',
      '- **团队组织、生产 6 条红线与七条协作铁律**：[TEAM.md](docs/governance/TEAM.md) · [RACI.md](docs/governance/RACI.md)',
      '- **各角色专属章程**：[product-manager.md](docs/governance/roles/product-manager.md) · [tech-lead.md](docs/governance/roles/tech-lead.md) · [reviewer.md](docs/governance/roles/reviewer.md) · [qa.md](docs/governance/roles/qa.md)',
      '- **四大研发工作流与五大标准**：[feature.md](docs/governance/workflows/feature.md) · [bugfix.md](docs/governance/workflows/bugfix.md) · [change.md](docs/governance/workflows/change.md) · [release.md](docs/governance/workflows/release.md) · [specification.md](docs/governance/standards/specification.md) · [development.md](docs/governance/standards/development.md) · [review.md](docs/governance/standards/review.md) · [testing.md](docs/governance/standards/testing.md) · [acceptance.md](docs/governance/standards/acceptance.md)',
      '- **单一业务规则库总索引（SSOT）与变更台账**：[docs/business-rules/INDEX.md](docs/business-rules/INDEX.md) · [CHANGELOG.md](docs/business-rules/CHANGELOG.md)',
      '- **Spec 驱动开发与验证流转**：[specs/README.md](specs/README.md) · [spec.md](specs/_templates/spec.md) · [plan.md](specs/_templates/plan.md) · [verification.md](specs/_templates/verification.md) · [delivery-pack.md](specs/_templates/delivery-pack.md)',
      '- **跨 Agent 共享 Skill**：[SKILLS_GUIDE.md](docs/governance/SKILLS_GUIDE.md) · [spec-review](skills/spec-review/SKILL.md) · [code-review](skills/code-review/SKILL.md) · [testcase-and-verify](skills/testcase-and-verify/SKILL.md) · [bug-repro-fix](skills/bug-repro-fix/SKILL.md)',
      '- **零侵入只读门禁校验**：`node scripts/harness/check-governance-and-specs.mjs`（配置 [harness.config.json](scripts/harness/harness.config.json)）',
      '- **项目管理三看板与里程碑**：[PROJECT_BOARD.md](docs/pm/PROJECT_BOARD.md) · [MILESTONES.md](docs/pm/MILESTONES.md) · [BOT_WORKLOAD.md](docs/pm/BOT_WORKLOAD.md)',
      MANAGED_END_MARKER,
      '',
    ].join('\n');
  }

  return [
    MANAGED_BEGIN_MARKER,
    `## AI Multi-Agent R&D Framework Entry (v${FRAMEWORK_VERSION})`,
    '',
    `> Governance Profile: \`${tier}\` | Framework Version: \`v${FRAMEWORK_VERSION}\` | Language: \`en\``,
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
    MANAGED_END_MARKER,
    '',
  ].join('\n');
}

function buildFreshAgentsMd(vars, tier, lang) {
  return `# AGENTS.md\n\n${buildAgentsManagedBlock(vars, tier, lang)}`;
}

/**
 * Scan line-by-line while skipping CommonMark fenced code blocks (0-3 leading spaces + ``` / ~~~).
 * Returns exact [start, end) character offsets in `content` ONLY when both
 * MANAGED_BEGIN_MARKER and MANAGED_END_MARKER appear strictly at column 0
 * (zero leading spaces, zero leading tabs, zero trailing characters other than optional \r)
 * outside fenced code blocks, automatically excluding indented code blocks and blockquotes.
 */
export function findManagedFenceSpan(content) {
  let offset = 0;
  let inFence = false;
  let fenceChar = '';
  let fenceLen = 0;
  let beginStart = -1;

  while (offset < content.length) {
    const lineStart = offset;
    let lineEnd = content.indexOf('\n', offset);
    let nextOffset;
    if (lineEnd === -1) {
      lineEnd = content.length;
      nextOffset = content.length;
    } else {
      nextOffset = lineEnd + 1;
    }

    const rawLine = content.slice(lineStart, lineEnd);
    const cleanLine = rawLine.endsWith('\r') ? rawLine.slice(0, -1) : rawLine;

    // CommonMark fenced code block: at most 3 leading spaces (4+ spaces or Tab is an indented code block)
    const fenceMatch = cleanLine.match(/^[ ]{0,3}(`{3,}|~{3,})/);
    if (fenceMatch) {
      const marker = fenceMatch[1];
      if (!inFence) {
        inFence = true;
        fenceChar = marker[0];
        fenceLen = marker.length;
      } else if (
        marker[0] === fenceChar &&
        marker.length >= fenceLen &&
        /^[ ]{0,3}(`{3,}|~{3,})[ \t]*$/.test(cleanLine)
      ) {
        inFence = false;
      }
      offset = nextOffset;
      continue;
    }

    if (!inFence) {
      if (beginStart === -1 && cleanLine === MANAGED_BEGIN_MARKER) {
        beginStart = lineStart;
      } else if (beginStart !== -1 && cleanLine === MANAGED_END_MARKER) {
        return { start: beginStart, end: nextOffset };
      }
    }

    offset = nextOffset;
  }

  return null;
}

function hasLegacyV10HeadingOutsideFence(content) {
  const lines = normalizeLF(content).split('\n');
  let inFence = false;
  let fenceChar = '';
  let fenceLen = 0;

  for (const line of lines) {
    const fenceMatch = line.match(/^[ ]{0,3}(`{3,}|~{3,})/);
    if (fenceMatch) {
      const marker = fenceMatch[1];
      if (!inFence) {
        inFence = true;
        fenceChar = marker[0];
        fenceLen = marker.length;
      } else if (
        marker[0] === fenceChar &&
        marker.length >= fenceLen &&
        /^[ ]{0,3}(`{3,}|~{3,})[ \t]*$/.test(line)
      ) {
        inFence = false;
      }
      continue;
    }
    if (!inFence && LEGACY_V10_AGENTS_HEADING_RE.test(line)) {
      return true;
    }
  }
  return false;
}

function appendManagedBlockVerbatim(existingText, managedBlock) {
  const sep =
    existingText.length === 0
      ? ''
      : existingText.endsWith('\r\n\r\n') || existingText.endsWith('\n\n')
        ? ''
        : existingText.endsWith('\n')
          ? '\n'
          : '\n\n';
  return existingText + sep + managedBlock;
}

function mergeAgentsForInit(existingText, managedBlock, options = {}) {
  const { force = false, freshAgentsMd = null, legacyFullV10 = null } = options;
  const span = findManagedFenceSpan(existingText);
  if (span) {
    if (force) {
      const updated = existingText.slice(0, span.start) + managedBlock + existingText.slice(span.end);
      if (normalizeLF(updated) === normalizeLF(existingText)) {
        return { action: 'SKIP (AGENTS.md managed block already up to date)', content: existingText };
      }
      return {
        action: 'UPDATE (AGENTS.md managed block refreshed for target tier/lang; user content preserved)',
        content: updated,
      };
    }
    return { action: 'SKIP (AGENTS.md already contains managed framework entry)', content: existingText };
  }

  if (hasLegacyV10HeadingOutsideFence(existingText)) {
    if (force) {
      if (legacyFullV10 && freshAgentsMd && normalizeLF(existingText).trim() === normalizeLF(legacyFullV10).trim()) {
        return {
          action: 'UPDATE (upgraded unmodified V1.0 AGENTS.md to managed block)',
          content: freshAgentsMd,
        };
      }
      return {
        action: 'APPEND (preserved existing V1.0 AGENTS.md verbatim and appended managed block)',
        content: appendManagedBlockVerbatim(existingText, managedBlock),
      };
    }
    return { action: 'SKIP (AGENTS.md already contains V1.0 framework entry)', content: existingText };
  }

  return {
    action: 'APPEND (preserved existing AGENTS.md content)',
    content: appendManagedBlockVerbatim(existingText, managedBlock),
  };
}

function mergeAgentsForUpgrade(existingText, managedBlock, options = {}) {
  const { freshAgentsMd = null, legacyFullV10 = null } = options;
  const span = findManagedFenceSpan(existingText);
  if (span) {
    const updated = existingText.slice(0, span.start) + managedBlock + existingText.slice(span.end);
    if (normalizeLF(updated) === normalizeLF(existingText)) {
      return { action: 'UP_TO_DATE (AGENTS.md managed block unchanged)', content: null };
    }
    return { action: 'UPDATE (AGENTS.md managed block refreshed; user content preserved)', content: updated };
  }

  // Unfenced AGENTS.md (legacy V1.0 or custom): NEVER truncate to EOF!
  if (legacyFullV10 && freshAgentsMd && normalizeLF(existingText).trim() === normalizeLF(legacyFullV10).trim()) {
    return {
      action: 'UPDATE (upgraded unmodified V1.0 AGENTS.md to managed block)',
      content: freshAgentsMd,
    };
  }

  return {
    action: 'APPEND (preserved existing AGENTS.md content verbatim and appended managed block)',
    content: appendManagedBlockVerbatim(existingText, managedBlock),
  };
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
      '# Cursor 治理入口（薄桥接层 · 严禁在此复制业务规则正文）',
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

function getDefaultProtectedEntries(tier, lang) {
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
  if (tier === 'lite') return allProtected.slice(0, 1);
  if (tier === 'standard') return allProtected.slice(0, 2);
  return allProtected;
}

function getBoundaryDisclaimer(lang) {
  return lang === 'en'
    ? 'This read-only harness validates document contracts, production redlines, and structured traceability; it does not replace independent QA assertion auditing or Reviewer semantic code review.'
    : '本脚本仅验证文档契约、生产红线与结构化追溯完整性，不替代 QA 对测试用例断言有效性的独立人工复核（verification.md §2.1）及 Reviewer 的语义审查。';
}

function customizeHarnessConfig(renderedJsonText, tier, lang) {
  const cfg = JSON.parse(renderedJsonText);
  cfg.frameworkVersion = FRAMEWORK_VERSION;
  cfg.frameworkTier = tier;
  cfg.frameworkLang = lang;
  cfg.protectedReferenceFiles = getDefaultProtectedEntries(tier, lang);
  cfg.boundaryDisclaimer = getBoundaryDisclaimer(lang);
  return JSON.stringify(cfg, null, 2) + '\n';
}

/**
 * Lossless field-level sync of existing harness.config.json:
 * - When `syncTierAndLang` is true, updates frameworkVersion/frameworkTier/frameworkLang,
 *   boundaryDisclaimer (if explicitLang), and framework default protectedReferenceFiles
 *   while preserving 100% of custom fields & custom entries.
 * - Whenever `updatedManagedContents` contains a file that is protected via mode 'sha256',
 *   refreshes its sha256 to match the framework-updated content so subsequent `verify` passes.
 */
function syncHarnessConfigLossless(existingJsonText, options) {
  const {
    tier,
    lang,
    syncTierAndLang = false,
    explicitLang = false,
    updatedManagedContents = new Map(),
  } = options;
  let cfg;
  try {
    cfg = JSON.parse(existingJsonText);
  } catch (err) {
    throw new Error(`Cannot sync malformed scripts/harness/harness.config.json: ${err.message}`);
  }
  if (!cfg || typeof cfg !== 'object' || Array.isArray(cfg)) {
    throw new Error('Malformed scripts/harness/harness.config.json: expected JSON object');
  }

  if (syncTierAndLang) {
    cfg.frameworkVersion = FRAMEWORK_VERSION;
    cfg.frameworkTier = tier;
    cfg.frameworkLang = lang;
    if (explicitLang) {
      cfg.boundaryDisclaimer = getBoundaryDisclaimer(lang);
    }

    const existingEntries = Array.isArray(cfg.protectedReferenceFiles) ? cfg.protectedReferenceFiles : [];
    const existingByPath = new Map();
    const customEntries = [];
    for (const item of existingEntries) {
      const p =
        typeof item === 'string' ? item.trim() : item && typeof item.path === 'string' ? item.path.trim() : null;
      if (!p) continue;
      if (FRAMEWORK_DEFAULT_PROTECTED_PATHS.includes(p)) {
        existingByPath.set(p, item);
      } else {
        customEntries.push(item);
      }
    }

    const desiredDefaults = getDefaultProtectedEntries(tier, lang);
    const mergedProtected = desiredDefaults.map((defItem) => {
      const prev = existingByPath.get(defItem.path);
      if (prev && typeof prev === 'object' && prev.mode && prev.mode !== 'nonEmpty') {
        return { ...prev };
      }
      return defItem;
    });

    cfg.protectedReferenceFiles = [...mergedProtected, ...customEntries];
  }

  // Refresh sha256 hashes for any framework-updated managed files already locked with mode 'sha256'
  if (Array.isArray(cfg.protectedReferenceFiles) && updatedManagedContents.size > 0) {
    cfg.protectedReferenceFiles = cfg.protectedReferenceFiles.map((item) => {
      if (
        item &&
        typeof item === 'object' &&
        item.mode === 'sha256' &&
        typeof item.path === 'string' &&
        updatedManagedContents.has(item.path.trim())
      ) {
        return {
          ...item,
          sha256: sha256LF(updatedManagedContents.get(item.path.trim())),
        };
      }
      return item;
    });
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
  const agentsManagedBlock = buildAgentsManagedBlock(vars, tier, lang);

  for (const srcAbs of starterFiles) {
    const rel = toPosix(path.relative(STARTER_DIR, srcAbs));

    if (rel === 'CLAUDE.md' && !ideSet.has('claude')) {
      continue;
    }

    const raw = fs.readFileSync(srcAbs, 'utf8');
    let content;
    let legacyFullV10 = null;

    if (rel === 'AGENTS.md') {
      legacyFullV10 = replacePlaceholders(raw, vars);
      content = buildFreshAgentsMd(vars, tier, lang);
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
      managedBlock: rel === 'AGENTS.md' ? agentsManagedBlock : null,
      legacyFullV10,
      checkPlaceholders: true,
      isManagedTemplate: !isUserProtectedAsset(rel),
    });
  }

  if (ideSet.has('cursor')) {
    const rel = '.cursor/rules/ai-rd-governance.mdc';
    plan.push({
      rel,
      destAbs: path.join(targetRoot, rel),
      content: buildCursorRuleMdc(vars, tier, lang),
      managedBlock: null,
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
      managedBlock: null,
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
      managedBlock: null,
      checkPlaceholders: true,
      isManagedTemplate: true,
    });
  }

  plan.push({
    rel: 'scripts/harness/check-governance-and-specs.mjs',
    destAbs: path.join(targetRoot, 'scripts', 'harness', 'check-governance-and-specs.mjs'),
    content: fs.readFileSync(HARNESS_ENGINE_SRC, 'utf8'),
    managedBlock: null,
    checkPlaceholders: false,
    isManagedTemplate: true,
  });
  if (fs.existsSync(HARNESS_README_SRC)) {
    plan.push({
      rel: 'scripts/harness/README.md',
      destAbs: path.join(targetRoot, 'scripts', 'harness', 'README.md'),
      content: fs.readFileSync(HARNESS_README_SRC, 'utf8'),
      managedBlock: null,
      checkPlaceholders: false,
      isManagedTemplate: true,
    });
  }

  return plan;
}

function findUnresolvedPlaceholders(plan) {
  const hits = [];
  for (const item of plan) {
    if (!item.checkPlaceholders) continue;
    const matches = item.content.match(/\{\{[A-Z0-9_]+\}\}/g);
    if (matches && matches.length > 0) {
      hits.push({ rel: item.rel, tokens: [...new Set(matches)] });
    }
  }
  return hits;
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

function readInstalledMetadataStrict(targetRoot) {
  const metaPath = path.join(targetRoot, METADATA_FILENAME);
  if (!fs.existsSync(metaPath)) return { exists: false, data: null };
  let parsed;
  try {
    parsed = JSON.parse(fs.readFileSync(metaPath, 'utf8'));
  } catch (err) {
    throw new Error(`Malformed ${METADATA_FILENAME}: ${err.message}`);
  }
  if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
    throw new Error(`Malformed ${METADATA_FILENAME}: expected JSON object`);
  }
  return { exists: true, data: parsed };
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
      if (isUserProtectedAsset(rel)) {
        protectedAssets.push(rel);
      }
    }
  }
  return protectedAssets.sort();
}

export function parseInitArgs(argv, defaults = {}) {
  const opts = {
    target: defaults.target !== undefined ? defaults.target : '.',
    targetExplicit: false,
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
      opts.target = readOptionValue(argv, i, '--target');
      opts.targetExplicit = true;
      i++;
    } else if (token.startsWith('--target=')) {
      opts.target = readEqualsOptionValue(token, '--target');
      opts.targetExplicit = true;
    } else if (token === '--config') {
      opts.config = readOptionValue(argv, i, '--config');
      i++;
    } else if (token.startsWith('--config=')) {
      opts.config = readEqualsOptionValue(token, '--config');
    } else if (token === '--tier') {
      opts.tier = readOptionValue(argv, i, '--tier');
      i++;
    } else if (token.startsWith('--tier=')) {
      opts.tier = readEqualsOptionValue(token, '--tier');
    } else if (token === '--ide') {
      opts.ide = readOptionValue(argv, i, '--ide');
      i++;
    } else if (token.startsWith('--ide=')) {
      opts.ide = readEqualsOptionValue(token, '--ide');
    } else if (token === '--lang') {
      opts.lang = readOptionValue(argv, i, '--lang');
      i++;
    } else if (token.startsWith('--lang=')) {
      opts.lang = readEqualsOptionValue(token, '--lang');
    } else if (token === '--project-name') {
      opts.projectName = readOptionValue(argv, i, '--project-name');
      i++;
    } else if (token.startsWith('--project-name=')) {
      opts.projectName = readEqualsOptionValue(token, '--project-name');
    } else if (token === '--set') {
      assignSet(opts.sets, readOptionValue(argv, i, '--set'));
      i++;
    } else if (token.startsWith('--set=')) {
      assignSet(opts.sets, readEqualsOptionValue(token, '--set'));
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
      '  --target <dir>         Target project directory (default: current directory for ai-rd init; required for scripts/init-project.mjs)',
      '  --tier <level>         Governance tier: enterprise (default), standard, or lite',
      '  --ide <csv|all>        IDE bridges: claude,codex (default), cursor, copilot, gemini, or all',
      '  --lang <en|zh>         Controls default variable dictionary, all 5 IDE bridge files, harness disclaimer, and TEAM.md tier banner',
      '                         (core deep governance handbook templates currently ship in canonical Chinese; full English editions are on Roadmap)',
      '  --project-name <name>  Shorthand for --set PROJECT_NAME=<name>',
      '  --config <path>        JSON file providing placeholder overrides (keys without {{}})',
      '  --set KEY=VALUE        Override a single placeholder (repeatable)',
      '  --dry-run              Preview planned file operations without writing anything to disk',
      '  --force                Overwrite conflicting core governance templates (user rules/boards/specs/harness.config.json stay protected)',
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

  if (defaults.requireExplicitTarget && !opts.targetExplicit) {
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

  // === PRE-FLIGHT PHASE (STRICTLY READ-ONLY / IN-MEMORY, ZERO DISK WRITES) ===
  if (fs.existsSync(targetRoot)) {
    let stat;
    try {
      stat = fs.statSync(targetRoot);
    } catch (err) {
      process.stderr.write(`[INIT ERROR] Cannot access target path (${targetRoot}): ${err.message}\n`);
      return 2;
    }
    if (!stat.isDirectory()) {
      process.stderr.write(`[INIT ERROR] Target path exists and is not a directory: ${targetRoot}\n`);
      return 2;
    }
  }

  let existingMeta = null;
  let metadataWarning = null;
  if (fs.existsSync(targetRoot)) {
    try {
      const metaRes = readInstalledMetadataStrict(targetRoot);
      existingMeta = metaRes.data;
    } catch (err) {
      if (!opts.force) {
        process.stderr.write(
          `[INIT ERROR] ${err.message}. Fix ${METADATA_FILENAME} or pass --force to regenerate it.\n`
        );
        return 2;
      }
      metadataWarning = `Regenerating malformed ${METADATA_FILENAME} due to --force (${err.message})`;
      existingMeta = null;
    }
  }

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
  if (opts.projectName !== null) {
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

  // Atomic pre-flight placeholder verification BEFORE any file or directory write
  const unresolvedHits = findUnresolvedPlaceholders(plan);
  if (unresolvedHits.length > 0) {
    const summary = unresolvedHits
      .slice(0, 5)
      .map((h) => `${h.rel} (${h.tokens.join(', ')})`)
      .join('; ');
    process.stderr.write(
      `[INIT ERROR] Unresolved {{...}} placeholder(s) detected in rendered templates before writing to disk: ${summary}\n`
    );
    return 2;
  }

  // Build in-memory write operations plan (process harness.config.json last so sha256 refresh sees updated files)
  const actions = [];
  const pendingWrites = [];
  const managedFileHashes = {};
  const updatedManagedContents = new Map();
  const orderedPlan = [
    ...plan.filter((item) => item.rel !== 'scripts/harness/harness.config.json'),
    ...plan.filter((item) => item.rel === 'scripts/harness/harness.config.json'),
  ];

  for (const item of orderedPlan) {
    const exists = fs.existsSync(item.destAbs);
    let action = 'CREATE';
    let finalContent = item.content;

    if (exists && item.rel === 'AGENTS.md') {
      const existingText = fs.readFileSync(item.destAbs, 'utf8');
      const merged = mergeAgentsForInit(existingText, item.managedBlock, {
        force: opts.force,
        freshAgentsMd: item.content,
        legacyFullV10: item.legacyFullV10,
      });
      action = merged.action;
      finalContent = merged.content;
    } else if (exists && item.rel === 'scripts/harness/harness.config.json') {
      if (opts.force) {
        try {
          const currentJson = fs.readFileSync(item.destAbs, 'utf8');
          const syncedJson = syncHarnessConfigLossless(currentJson, {
            tier,
            lang,
            syncTierAndLang: true,
            explicitLang: true,
            updatedManagedContents,
          });
          if (normalizeLF(syncedJson) === normalizeLF(currentJson)) {
            action = 'PROTECTED_SKIP (user business asset or harness config preserved)';
          } else {
            action = 'SYNC_MERGE (tier/lang or managed sha256 synced; custom harness settings preserved)';
            finalContent = syncedJson;
          }
        } catch (err) {
          process.stderr.write(`[INIT ERROR] ${err.message}\n`);
          return 2;
        }
      } else {
        action = 'PROTECTED_SKIP (user business asset or harness config preserved)';
      }
    } else if (exists && isUserProtectedAsset(item.rel)) {
      action = 'PROTECTED_SKIP (user business asset or harness config preserved)';
    } else if (exists && !opts.force) {
      action = 'CONFLICT_SKIP (exists; pass --force to overwrite core template)';
    } else if (exists && opts.force) {
      action = 'OVERWRITE';
    }

    actions.push({ rel: item.rel, action });
    if (item.isManagedTemplate) {
      managedFileHashes[item.rel] = sha256LF(item.content);
    }

    if (
      action === 'CREATE' ||
      action === 'OVERWRITE' ||
      action.startsWith('APPEND') ||
      action.startsWith('UPDATE') ||
      action.startsWith('SYNC_MERGE')
    ) {
      pendingWrites.push({ destAbs: item.destAbs, content: finalContent });
      if (item.rel !== 'scripts/harness/harness.config.json') {
        updatedManagedContents.set(item.rel, finalContent);
      }
    }
  }

  const metaPath = path.join(targetRoot, METADATA_FILENAME);
  const nowIso = new Date().toISOString();
  const hasConflictSkip = actions.some((a) => a.action.startsWith('CONFLICT_SKIP'));

  // When !force hits core-template conflicts on an existing installation, keep metadata honest
  // with what is actually active on disk (never overwrite tier/lang/vars with unapplied options).
  let metadata;
  let preserveExistingMetaOnConflict = false;
  if (existingMeta && !opts.force && hasConflictSkip) {
    preserveExistingMetaOnConflict = true;
    const mergedIdes = [...new Set([...(Array.isArray(existingMeta.ides) ? existingMeta.ides : []), ...ides])];
    const mergedHashes = { ...(existingMeta.managedFileHashes || {}) };
    for (const a of actions) {
      if (a.action === 'CREATE' && managedFileHashes[a.rel]) {
        mergedHashes[a.rel] = managedFileHashes[a.rel];
      }
    }
    metadata = {
      ...existingMeta,
      updatedAt: pendingWrites.length > 0 ? nowIso : existingMeta.updatedAt || nowIso,
      ides: mergedIdes,
      managedFileHashes: mergedHashes,
    };
  } else {
    metadata = {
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
  }

  // === CONTROLLED DISK WRITE PHASE (ONLY WHEN PRE-FLIGHT 100% PASSED AND !dryRun) ===
  if (!opts.dryRun) {
    try {
      fs.mkdirSync(targetRoot, { recursive: true });
      for (const writeOp of pendingWrites) {
        fs.mkdirSync(path.dirname(writeOp.destAbs), { recursive: true });
        fs.writeFileSync(writeOp.destAbs, writeOp.content, 'utf8');
      }
      if (!preserveExistingMetaOnConflict || pendingWrites.length > 0) {
        fs.writeFileSync(metaPath, JSON.stringify(metadata, null, 2) + '\n', 'utf8');
      }
    } catch (err) {
      process.stderr.write(`[INIT ERROR] Failed while writing files: ${err.message}\n`);
      return 2;
    }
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
    ' Unreplaced {{...}} placeholders in rendered templates: 0',
  ];

  if (metadataWarning) {
    lines.push(` Warning: ${metadataWarning}`);
  }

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
        opts.target = readOptionValue(argv, i, '--target');
        i++;
      } else if (token.startsWith('--target=')) {
        opts.target = readEqualsOptionValue(token, '--target');
      } else if (token === '--tier') {
        opts.tier = readOptionValue(argv, i, '--tier');
        i++;
      } else if (token.startsWith('--tier=')) {
        opts.tier = readEqualsOptionValue(token, '--tier');
      } else if (token === '--ide') {
        opts.ide = readOptionValue(argv, i, '--ide');
        i++;
      } else if (token.startsWith('--ide=')) {
        opts.ide = readEqualsOptionValue(token, '--ide');
      } else if (token === '--lang') {
        opts.lang = readOptionValue(argv, i, '--lang');
        i++;
      } else if (token.startsWith('--lang=')) {
        opts.lang = readEqualsOptionValue(token, '--lang');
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
        '    docs/pm/*, specs/REQ-*, or specs/BUG-* (even with --force).',
        '  - When --tier or --lang is changed, performs lossless field-level sync on scripts/harness/harness.config.json',
        '    (preserving custom projectName, sqlBaselineManifest, and user-added protectedReferenceFiles).',
        '  - Skips locally modified core governance templates unless --force is explicitly passed.',
        '  - --dry-run performs strictly zero filesystem writes.',
        '',
      ].join('\n')
    );
    return 0;
  }

  const targetRoot = path.resolve(process.cwd(), opts.target);

  // === PRE-FLIGHT PHASE (STRICTLY READ-ONLY / IN-MEMORY) ===
  if (!fs.existsSync(targetRoot)) {
    process.stderr.write(`[UPGRADE ERROR] Target directory does not exist: ${targetRoot}\n`);
    return 2;
  }
  if (!fs.statSync(targetRoot).isDirectory()) {
    process.stderr.write(`[UPGRADE ERROR] Target path exists and is not a directory: ${targetRoot}\n`);
    return 2;
  }

  let existingMeta = null;
  let metadataWarning = null;
  try {
    const metaRes = readInstalledMetadataStrict(targetRoot);
    existingMeta = metaRes.data;
  } catch (err) {
    if (!opts.force) {
      process.stderr.write(
        `[UPGRADE ERROR] ${err.message}. Fix ${METADATA_FILENAME} or pass --force to regenerate it.\n`
      );
      return 2;
    }
    metadataWarning = `Regenerating malformed ${METADATA_FILENAME} due to --force (${err.message})`;
    existingMeta = null;
  }

  let tier;
  let lang;
  let ides;
  try {
    tier = validateTier(opts.tier || existingMeta?.tier || 'enterprise');
    lang = validateLang(opts.lang || existingMeta?.lang || 'en');
    ides = opts.ide
      ? parseIdeList(opts.ide)
      : Array.isArray(existingMeta?.ides)
        ? existingMeta.ides
        : ['claude', 'codex'];
  } catch (err) {
    process.stderr.write(`[UPGRADE ERROR] ${err.message}\n`);
    return 2;
  }

  const explicitTierOrLangChange =
    (opts.tier !== null && tier !== existingMeta?.tier) ||
    (opts.lang !== null && lang !== existingMeta?.lang);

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

  const unresolvedHits = findUnresolvedPlaceholders(plan);
  if (unresolvedHits.length > 0) {
    const summary = unresolvedHits
      .slice(0, 5)
      .map((h) => `${h.rel} (${h.tokens.join(', ')})`)
      .join('; ');
    process.stderr.write(
      `[UPGRADE ERROR] Unresolved {{...}} placeholder(s) detected before writing to disk: ${summary}\n`
    );
    return 2;
  }

  const actions = [];
  const pendingWrites = [];
  const nextManagedHashes = { ...previousHashes };
  const updatedManagedContents = new Map();
  const existingUserAssets = discoverExistingUserAssets(targetRoot);
  const seenRels = new Set();

  // Process harness.config.json last so sha256 refresh sees all framework-updated managed files
  const orderedPlan = [
    ...plan.filter((item) => item.rel !== 'scripts/harness/harness.config.json'),
    ...plan.filter((item) => item.rel === 'scripts/harness/harness.config.json'),
  ];

  for (const item of orderedPlan) {
    seenRels.add(item.rel);
    const exists = fs.existsSync(item.destAbs);

    // Lossless field-level sync for scripts/harness/harness.config.json when tier/lang changes or sha256-locked managed files updated
    if (item.rel === 'scripts/harness/harness.config.json') {
      if (!exists) {
        actions.push({ rel: item.rel, action: 'ADD (missing harness config)' });
        pendingWrites.push({ destAbs: item.destAbs, content: item.content });
      } else {
        const shouldSyncTierOrLang = explicitTierOrLangChange || opts.tier !== null || opts.lang !== null;
        if (shouldSyncTierOrLang || updatedManagedContents.size > 0) {
          let syncedJson;
          try {
            const currentJson = fs.readFileSync(item.destAbs, 'utf8');
            syncedJson = syncHarnessConfigLossless(currentJson, {
              tier,
              lang,
              syncTierAndLang: shouldSyncTierOrLang,
              explicitLang: opts.lang !== null,
              updatedManagedContents,
            });
            if (normalizeLF(syncedJson) === normalizeLF(currentJson)) {
              actions.push({ rel: item.rel, action: 'PROTECTED_SKIP (harness config already aligned)' });
            } else {
              actions.push({
                rel: item.rel,
                action: 'SYNC_MERGE (tier/lang or managed sha256 synced; custom harness settings preserved)',
              });
              pendingWrites.push({ destAbs: item.destAbs, content: syncedJson });
            }
          } catch (err) {
            process.stderr.write(`[UPGRADE ERROR] ${err.message}\n`);
            return 2;
          }
        } else {
          actions.push({ rel: item.rel, action: 'PROTECTED_SKIP (user harness config never overwritten)' });
        }
      }
      continue;
    }

    // Unconditional protection for all user business assets during upgrade
    if (isUserProtectedAsset(item.rel)) {
      if (exists) {
        actions.push({ rel: item.rel, action: 'PROTECTED_SKIP (user asset never overwritten)' });
      } else {
        actions.push({ rel: item.rel, action: 'ADD (missing baseline asset)' });
        pendingWrites.push({ destAbs: item.destAbs, content: item.content });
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
      const merged = mergeAgentsForUpgrade(currentText, item.managedBlock, {
        freshAgentsMd: item.content,
        legacyFullV10: item.legacyFullV10,
      });
      action = merged.action;
      writeContent = merged.content;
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
      pendingWrites.push({ destAbs: item.destAbs, content: writeContent });
      updatedManagedContents.set(item.rel, writeContent);
    } else if (action === 'UP_TO_DATE') {
      nextManagedHashes[item.rel] = newHash;
    }
  }

  for (const userRel of existingUserAssets) {
    if (!seenRels.has(userRel)) {
      actions.push({ rel: userRel, action: 'PROTECTED_SKIP (custom user asset untouched)' });
    }
  }

  // === CONTROLLED DISK WRITE PHASE ===
  if (!opts.dryRun) {
    try {
      for (const writeOp of pendingWrites) {
        fs.mkdirSync(path.dirname(writeOp.destAbs), { recursive: true });
        fs.writeFileSync(writeOp.destAbs, writeOp.content, 'utf8');
      }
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
      fs.writeFileSync(
        path.join(targetRoot, METADATA_FILENAME),
        JSON.stringify(updatedMeta, null, 2) + '\n',
        'utf8'
      );
    } catch (err) {
      process.stderr.write(`[UPGRADE ERROR] Failed while writing files: ${err.message}\n`);
      return 2;
    }
  }

  const added = actions.filter((a) => a.action.startsWith('ADD')).length;
  const updated = actions.filter(
    (a) =>
      a.action.startsWith('UPDATE') ||
      a.action.startsWith('FORCE_UPDATE') ||
      a.action.startsWith('APPEND') ||
      a.action.startsWith('SYNC_MERGE')
  ).length;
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
  ];
  if (metadataWarning) {
    lines.push(` Warning: ${metadataWarning}`);
  }
  lines.push('');
  lines.push(' File status breakdown:');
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
        target = readOptionValue(argv, i, '--target');
        i++;
      } else if (token.startsWith('--target=')) {
        target = readEqualsOptionValue(token, '--target');
      } else if (token === '--config') {
        explicitConfig = readOptionValue(argv, i, '--config');
        i++;
      } else if (token.startsWith('--config=')) {
        explicitConfig = readEqualsOptionValue(token, '--config');
      } else if (token === '--spec') {
        const specVal = readOptionValue(argv, i, '--spec');
        passThrough.push('--spec', specVal);
        i++;
      } else if (token.startsWith('--spec=')) {
        passThrough.push('--spec', readEqualsOptionValue(token, '--spec'));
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
        target = readOptionValue(argv, i, '--target');
        i++;
      } else if (token.startsWith('--target=')) {
        target = readEqualsOptionValue(token, '--target');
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
      // Ignore malformed package.json
    }
  }

  if (fs.existsSync(metaPath)) {
    try {
      metadata = readInstalledMetadataStrict(targetRoot).data;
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
