#!/usr/bin/env node
/**
 * Enterprise AI Multi-Agent R&D Framework V1.0 — One-Click Project Initializer
 *
 * Pure Node.js standard library only (node:fs, node:path, node:url).
 * - Zero third-party dependencies
 * - Copies all 35 zero-suffix files from starter-templates/ plus the read-only Harness engine
 * - Replaces all 20 {{...}} placeholders from defaults, optional --config JSON, and --set KEY=VALUE
 * - Safely appends the framework entry section to an existing AGENTS.md instead of overwriting it
 *
 * Usage:
 *   node scripts/init-project.mjs --target <target-dir> [options]
 *   node scripts/init-project.mjs --help
 */

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const KIT_ROOT = path.resolve(__dirname, '..');
const STARTER_DIR = path.join(KIT_ROOT, 'starter-templates');
const HARNESS_ENGINE_SRC = path.join(KIT_ROOT, 'scripts', 'harness', 'check-governance-and-specs.mjs');
const HARNESS_README_SRC = path.join(KIT_ROOT, 'scripts', 'harness', 'README.md');

const TODAY = new Date().toISOString().slice(0, 10);

const DEFAULT_VARS = Object.freeze({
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

const FRAMEWORK_ENTRY_HEADER = '## 多智能体协同研发框架入口（V1.0）';

function printHelp() {
  const keys = Object.keys(DEFAULT_VARS)
    .map((k) => `  - {{${k}}} (default: ${DEFAULT_VARS[k]})`)
    .join('\n');
  process.stdout.write(
    [
      'Enterprise AI Multi-Agent R&D Framework V1.0 — Project Initializer',
      '',
      'Usage:',
      '  node scripts/init-project.mjs --target <dir> [--config <vars.json>] [--set KEY=VALUE ...] [--dry-run] [--force]',
      '',
      'Options:',
      '  --target <dir>     Target project repository directory (created if missing)',
      '  --config <path>    JSON file providing placeholder overrides (keys without {{}})',
      '  --set KEY=VALUE    Override a single placeholder (can be repeated)',
      '  --dry-run          Preview files to be deployed and variables without writing to disk',
      '  --force            Overwrite existing files in target (existing AGENTS.md is still safely appended unless identical)',
      '  -h, --help         Show this help message',
      '',
      'Supported Placeholders (20):',
      keys,
      '',
      'Examples:',
      '  node scripts/init-project.mjs --target ../my-service --set PROJECT_NAME="Order Platform" --set REPO_NAME=order-platform',
      '  node scripts/init-project.mjs --target ../my-service --config ./project-vars.json --dry-run',
      '',
    ].join('\n')
  );
}

function parseArgs(argv) {
  const opts = {
    target: null,
    config: null,
    sets: {},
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

function assignSet(map, pair) {
  const eq = pair.indexOf('=');
  if (eq <= 0) {
    throw new Error(`Invalid --set format '${pair}'; expected KEY=VALUE`);
  }
  const key = pair.slice(0, eq).trim();
  const val = pair.slice(eq + 1);
  if (!Object.prototype.hasOwnProperty.call(DEFAULT_VARS, key)) {
    throw new Error(`Unknown placeholder key '${key}'. Run with --help to see the 20 supported keys.`);
  }
  map[key] = val;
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

function toPosix(p) {
  return p.split(path.sep).join('/');
}

function replacePlaceholders(content, vars) {
  return content.replace(/\{\{([A-Z0-9_]+)\}\}/g, (match, key) => {
    if (Object.prototype.hasOwnProperty.call(vars, key)) {
      return String(vars[key]);
    }
    return match;
  });
}

function extractAppendSection(renderedAgents) {
  const idx = renderedAgents.indexOf(FRAMEWORK_ENTRY_HEADER);
  if (idx === -1) return renderedAgents;
  return renderedAgents.slice(idx);
}

function main() {
  let opts;
  try {
    opts = parseArgs(process.argv.slice(2));
  } catch (err) {
    process.stderr.write(`[INIT ERROR] ${err.message}\n`);
    process.exit(2);
  }

  if (opts.help) {
    printHelp();
    process.exit(0);
  }

  if (!opts.target) {
    process.stderr.write('[INIT ERROR] Missing required option --target <dir>. Run with --help for usage.\n');
    process.exit(2);
  }

  if (!fs.existsSync(STARTER_DIR) || !fs.statSync(STARTER_DIR).isDirectory()) {
    process.stderr.write(`[INIT ERROR] Starter templates directory not found: ${STARTER_DIR}\n`);
    process.exit(2);
  }
  if (!fs.existsSync(HARNESS_ENGINE_SRC)) {
    process.stderr.write(`[INIT ERROR] Harness engine script not found: ${HARNESS_ENGINE_SRC}\n`);
    process.exit(2);
  }

  const targetRoot = path.resolve(process.cwd(), opts.target);
  const vars = { ...DEFAULT_VARS };

  // Auto-infer REPO_NAME from target folder name if not explicitly overridden
  const inferredRepo = path.basename(targetRoot);
  if (inferredRepo && !opts.sets.REPO_NAME) {
    vars.REPO_NAME = inferredRepo;
  }

  if (opts.config) {
    const cfgAbs = path.resolve(process.cwd(), opts.config);
    if (!fs.existsSync(cfgAbs)) {
      process.stderr.write(`[INIT ERROR] Config JSON file not found: ${cfgAbs}\n`);
      process.exit(2);
    }
    let parsed;
    try {
      parsed = JSON.parse(fs.readFileSync(cfgAbs, 'utf8'));
    } catch (err) {
      process.stderr.write(`[INIT ERROR] Failed to parse config JSON: ${err.message}\n`);
      process.exit(2);
    }
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
      process.stderr.write('[INIT ERROR] Config JSON must be a flat key-value object.\n');
      process.exit(2);
    }
    for (const [k, v] of Object.entries(parsed)) {
      if (!Object.prototype.hasOwnProperty.call(DEFAULT_VARS, k)) {
        process.stderr.write(`[INIT ERROR] Unknown key '${k}' in config JSON.\n`);
        process.exit(2);
      }
      vars[k] = String(v);
    }
  }

  Object.assign(vars, opts.sets);

  const starterFiles = walkFiles(STARTER_DIR);
  const plan = starterFiles.map((srcAbs) => {
    const rel = toPosix(path.relative(STARTER_DIR, srcAbs));
    return {
      srcAbs,
      rel,
      destAbs: path.join(targetRoot, rel),
      renderPlaceholders: true,
    };
  });

  // Add generic read-only Harness engine & documentation
  plan.push({
    srcAbs: HARNESS_ENGINE_SRC,
    rel: 'scripts/harness/check-governance-and-specs.mjs',
    destAbs: path.join(targetRoot, 'scripts', 'harness', 'check-governance-and-specs.mjs'),
    renderPlaceholders: false,
  });
  if (fs.existsSync(HARNESS_README_SRC)) {
    plan.push({
      srcAbs: HARNESS_README_SRC,
      rel: 'scripts/harness/README.md',
      destAbs: path.join(targetRoot, 'scripts', 'harness', 'README.md'),
      renderPlaceholders: false,
    });
  }

  const actions = [];
  let remainingPlaceholderCount = 0;

  for (const item of plan) {
    const raw = fs.readFileSync(item.srcAbs, 'utf8');
    const rendered = item.renderPlaceholders ? replacePlaceholders(raw, vars) : raw;

    if (item.renderPlaceholders) {
      const leftover = rendered.match(/\{\{[A-Z0-9_]+\}\}/g);
      if (leftover) remainingPlaceholderCount += leftover.length;
    }

    const exists = fs.existsSync(item.destAbs);
    let action = 'CREATE';
    let finalContent = rendered;

    if (exists && item.rel === 'AGENTS.md') {
      const existingText = fs.readFileSync(item.destAbs, 'utf8');
      if (existingText.includes(FRAMEWORK_ENTRY_HEADER)) {
        action = 'SKIP (AGENTS.md already contains V1.0 framework entry)';
      } else {
        action = 'APPEND (preserved existing AGENTS.md content)';
        const sep = existingText.endsWith('\n') ? '\n' : '\n\n';
        finalContent = existingText + sep + extractAppendSection(rendered);
      }
    } else if (exists && !opts.force) {
      action = 'SKIP (exists; pass --force to overwrite)';
    } else if (exists && opts.force) {
      action = 'OVERWRITE';
    }

    actions.push({ rel: item.rel, action });

    if (!opts.dryRun && (action === 'CREATE' || action === 'OVERWRITE' || action.startsWith('APPEND'))) {
      fs.mkdirSync(path.dirname(item.destAbs), { recursive: true });
      fs.writeFileSync(item.destAbs, finalContent, 'utf8');
    }
  }

  const lines = [
    '========================================================================',
    ` Enterprise AI Multi-Agent R&D Framework V1.0 — Initializer (${opts.dryRun ? 'DRY RUN' : 'APPLIED'})`,
    ` Target: ${targetRoot}`,
    ` Project: ${vars.PROJECT_NAME} (${vars.REPO_NAME}) | Main Branch: ${vars.MAIN_BRANCH}`,
    '========================================================================',
    ` Starter template files: ${starterFiles.length} | Extra Harness files: ${plan.length - starterFiles.length} | Total: ${plan.length}`,
  ];

  const created = actions.filter((a) => a.action === 'CREATE').length;
  const overwritten = actions.filter((a) => a.action === 'OVERWRITE').length;
  const appended = actions.filter((a) => a.action.startsWith('APPEND')).length;
  const skipped = actions.filter((a) => a.action.startsWith('SKIP')).length;

  lines.push(` Summary: create=${created}, overwrite=${overwritten}, append=${appended}, skip=${skipped}`);
  lines.push(` Unreplaced {{...}} placeholders in rendered templates: ${remainingPlaceholderCount}`);
  if (opts.dryRun) {
    lines.push('');
    lines.push(' Planned file operations:');
    for (const a of actions) {
      lines.push(`   [${a.action}] ${a.rel}`);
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
    process.exit(1);
  }
}

main();
