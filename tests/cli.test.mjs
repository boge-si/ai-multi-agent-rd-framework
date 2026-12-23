import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import crypto from 'node:crypto';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const REPO_ROOT = path.resolve(__dirname, '..');
const CLI_BIN = path.join(REPO_ROOT, 'bin', 'ai-rd.mjs');
const LEGACY_INIT = path.join(REPO_ROOT, 'scripts', 'init-project.mjs');

function runCli(args, cwd = REPO_ROOT) {
  return spawnSync(process.execPath, [CLI_BIN, ...args], {
    encoding: 'utf8',
    cwd,
  });
}

function runLegacyInit(args, cwd = REPO_ROOT) {
  return spawnSync(process.execPath, [LEGACY_INIT, ...args], {
    encoding: 'utf8',
    cwd,
  });
}

function walkAllFiles(dir) {
  const out = [];
  function visit(cur) {
    for (const entry of fs.readdirSync(cur, { withFileTypes: true }).sort((a, b) => a.name.localeCompare(b.name))) {
      const full = path.join(cur, entry.name);
      if (entry.isDirectory()) visit(full);
      else if (entry.isFile()) out.push(full);
    }
  }
  if (fs.existsSync(dir)) visit(dir);
  return out;
}

/**
 * Deterministic recursive snapshot capturing BOTH directories (including empty dirs)
 * and file byte SHA-256 hashes so even an unintended empty mkdir fails the assertion.
 */
function snapshotDir(rootDir) {
  const entries = [];
  function visit(cur) {
    for (const entry of fs.readdirSync(cur, { withFileTypes: true }).sort((a, b) => a.name.localeCompare(b.name))) {
      const full = path.join(cur, entry.name);
      const rel = path.relative(rootDir, full).split(path.sep).join('/');
      if (entry.isDirectory()) {
        entries.push(`DIR:${rel}`);
        visit(full);
      } else if (entry.isFile()) {
        const hash = crypto.createHash('sha256').update(fs.readFileSync(full)).digest('hex');
        entries.push(`FILE:${rel}:${hash}`);
      }
    }
  }
  if (fs.existsSync(rootDir)) visit(rootDir);
  return entries;
}

function countStandaloneLines(text, targetLine) {
  return text
    .replace(/\r\n/g, '\n')
    .split('\n')
    .filter((l) => l === targetLine).length;
}

function assertZeroPlaceholders(targetDir) {
  for (const file of walkAllFiles(targetDir)) {
    if (file.endsWith('check-governance-and-specs.mjs') || file.endsWith('README.md')) continue;
    const text = fs.readFileSync(file, 'utf8');
    const leftover = text.match(/\{\{[A-Z0-9_]+\}\}/g);
    assert.equal(
      leftover,
      null,
      `Found unreplaced placeholder(s) ${JSON.stringify(leftover)} in ${path.relative(targetDir, file)}`
    );
  }
}

test('[BR-CORE-003 / AC-005] ai-rd --version and --help exit 0; unknown command exits 2', () => {
  const ver = runCli(['--version']);
  assert.equal(ver.status, 0);
  assert.match(ver.stdout, /^ai-rd v1\.1\.0\r?\n$/);

  const help = runCli(['--help']);
  assert.equal(help.status, 0);
  assert.match(help.stdout, /init/);
  assert.match(help.stdout, /verify/);
  assert.match(help.stdout, /doctor/);
  assert.match(help.stdout, /upgrade/);

  const unknown = runCli(['nonexistent-cmd']);
  assert.equal(unknown.status, 2);
  assert.match(unknown.stderr, /Unknown command/);
});

test('[BR-CORE-004 / AC-007] ai-rd init --dry-run on new path performs strictly zero filesystem writes', () => {
  const parent = fs.mkdtempSync(path.join(os.tmpdir(), 'ai-rd-dryrun-new-'));
  const target = path.join(parent, 'brand-new-project');
  try {
    const res = runCli(['init', '--target', target, '--ide', 'all', '--lang', 'en', '--dry-run']);
    assert.equal(res.status, 0, res.stdout + res.stderr);
    assert.match(res.stdout, /DRY RUN/);
    assert.equal(fs.existsSync(target), false, 'Target directory must not be created during --dry-run');
    assert.deepEqual(snapshotDir(parent), []);
  } finally {
    fs.rmSync(parent, { recursive: true, force: true });
  }
});

test('[BR-CORE-004 / AC-007] ai-rd init --dry-run on existing populated directory leaves 100% byte-identical snapshot', () => {
  const target = fs.mkdtempSync(path.join(os.tmpdir(), 'ai-rd-dryrun-existing-'));
  try {
    fs.writeFileSync(path.join(target, 'AGENTS.md'), '# Existing Repo\n\nKeep me intact.\n', 'utf8');
    fs.mkdirSync(path.join(target, 'docs', 'governance'), { recursive: true });
    fs.writeFileSync(path.join(target, 'docs', 'governance', 'TEAM.md'), '# Local TEAM\n', 'utf8');
    const before = snapshotDir(target);

    const res = runCli(['init', '--target', target, '--ide', 'all', '--force', '--dry-run']);
    assert.equal(res.status, 0, res.stdout + res.stderr);
    assert.deepEqual(snapshotDir(target), before, '--dry-run must never write or modify any file');
  } finally {
    fs.rmSync(target, { recursive: true, force: true });
  }
});

test('[BR-CORE-005 / AC-005 / AC-006] ai-rd init --ide all --tier enterprise --lang en deploys 5 valid IDE bridges, 0 placeholders, verify & doctor exit 0', () => {
  const target = fs.mkdtempSync(path.join(os.tmpdir(), 'ai-rd-init-en-'));
  try {
    const initRes = runCli([
      'init',
      '--target',
      target,
      '--tier',
      'enterprise',
      '--ide',
      'all',
      '--lang',
      'en',
      '--project-name',
      'Demo Order Platform',
    ]);
    assert.equal(initRes.status, 0, initRes.stdout + initRes.stderr);

    const bridgePaths = [
      'AGENTS.md',
      'CLAUDE.md',
      '.cursor/rules/ai-rd-governance.mdc',
      '.github/copilot-instructions.md',
      'GEMINI.md',
    ];
    for (const rel of bridgePaths) {
      const abs = path.join(target, rel);
      assert.ok(fs.existsSync(abs), `Bridge file missing: ${rel}`);
      const body = fs.readFileSync(abs, 'utf8');
      assert.ok(body.trim().length > 80, `Bridge file unexpectedly empty: ${rel}`);
      assert.ok(body.includes('docs/governance/TEAM.md'), `Bridge ${rel} must reference docs/governance/TEAM.md`);
      assert.ok(body.includes('docs/business-rules/INDEX.md'), `Bridge ${rel} must reference docs/business-rules/INDEX.md`);
    }

    const cursorRule = fs.readFileSync(path.join(target, '.cursor', 'rules', 'ai-rd-governance.mdc'), 'utf8');
    assert.match(cursorRule, /^---\n[\s\S]*alwaysApply: true[\s\S]*\n---/);
    for (const refPath of [
      'AGENTS.md',
      'docs/governance/TEAM.md',
      'docs/governance/RACI.md',
      'docs/business-rules/INDEX.md',
      'specs/README.md',
      'skills/code-review/SKILL.md',
    ]) {
      assert.ok(cursorRule.includes(refPath), `Cursor rule should reference ${refPath}`);
      assert.ok(fs.existsSync(path.join(target, refPath)), `Referenced governance path missing: ${refPath}`);
    }

    const meta = JSON.parse(fs.readFileSync(path.join(target, '.ai-rd-framework.json'), 'utf8'));
    assert.equal(meta.frameworkVersion, '1.1.0');
    assert.equal(meta.tier, 'enterprise');
    assert.equal(meta.lang, 'en');
    assert.deepEqual(meta.ides, ['claude', 'codex', 'cursor', 'copilot', 'gemini']);

    assertZeroPlaceholders(target);

    const verifyRes = runCli(['verify', '--target', target]);
    assert.equal(verifyRes.status, 0, verifyRes.stdout + verifyRes.stderr);

    const doctorRes = runCli(['doctor', '--target', target, '--json']);
    assert.equal(doctorRes.status, 0, doctorRes.stdout + doctorRes.stderr);
    const doctorJson = JSON.parse(doctorRes.stdout);
    assert.equal(doctorJson.healthy, true);
  } finally {
    fs.rmSync(target, { recursive: true, force: true });
  }
});

test('[BR-CORE-005 / AC-006] ai-rd init supports lite/standard tiers and zh/en languages with verify exit 0', () => {
  const combinations = [
    { tier: 'lite', lang: 'zh', ide: 'codex,cursor', expectedProtected: 1 },
    { tier: 'standard', lang: 'en', ide: 'claude,copilot,gemini', expectedProtected: 2 },
  ];

  for (const combo of combinations) {
    const target = fs.mkdtempSync(path.join(os.tmpdir(), `ai-rd-${combo.tier}-${combo.lang}-`));
    try {
      const initRes = runCli([
        'init',
        '--target',
        target,
        '--tier',
        combo.tier,
        '--lang',
        combo.lang,
        '--ide',
        combo.ide,
      ]);
      assert.equal(initRes.status, 0, initRes.stdout + initRes.stderr);
      assertZeroPlaceholders(target);

      const harnessCfg = JSON.parse(
        fs.readFileSync(path.join(target, 'scripts', 'harness', 'harness.config.json'), 'utf8')
      );
      assert.equal(harnessCfg.frameworkTier, combo.tier);
      assert.equal(harnessCfg.frameworkLang, combo.lang);
      assert.equal(harnessCfg.protectedReferenceFiles.length, combo.expectedProtected);

      const teamMd = fs.readFileSync(path.join(target, 'docs', 'governance', 'TEAM.md'), 'utf8');
      assert.ok(teamMd.includes(combo.tier), `TEAM.md should reflect tier ${combo.tier}`);

      const verifyRes = runCli(['verify', '--target', target]);
      assert.equal(verifyRes.status, 0, verifyRes.stdout + verifyRes.stderr);
    } finally {
      fs.rmSync(target, { recursive: true, force: true });
    }
  }
});

test('[BR-CORE-004 / AC-007] Custom AGENTS.md append uses clean managed block without duplicate headers and is byte-idempotent (zh & en)', () => {
  for (const lang of ['zh', 'en']) {
    const target = fs.mkdtempSync(path.join(os.tmpdir(), `ai-rd-agents-${lang}-`));
    try {
      // Include ordinary prose mentioning "AI Multi-Agent R&D Framework Entry" without managed markers
      const existingPrefix =
        '# Custom Project AGENTS.md\n\nNote: see AI Multi-Agent R&D Framework Entry docs for team rules.\n';
      fs.writeFileSync(path.join(target, 'AGENTS.md'), existingPrefix, 'utf8');

      const first = runCli(['init', '--target', target, '--lang', lang]);
      assert.equal(first.status, 0, first.stdout + first.stderr);
      const afterFirst = fs.readFileSync(path.join(target, 'AGENTS.md'), 'utf8');

      assert.ok(afterFirst.startsWith(existingPrefix), 'Original AGENTS.md prefix must be preserved verbatim');
      assert.equal(countStandaloneLines(afterFirst, '<!-- ai-rd-framework:managed:begin -->'), 1);
      assert.equal(countStandaloneLines(afterFirst, '<!-- ai-rd-framework:managed:end -->'), 1);
      assert.equal((afterFirst.match(/^# AGENTS\.md$/gm) || []).length, 0);
      const expectedHeadingRe =
        lang === 'zh'
          ? /^## 多智能体协同研发框架入口（V1\.1\.0）$/gm
          : /^## AI Multi-Agent R&D Framework Entry \(v1\.1\.0\)$/gm;
      assert.equal((afterFirst.match(expectedHeadingRe) || []).length, 1);

      const second = runCli(['init', '--target', target, '--lang', lang]);
      assert.equal(second.status, 0, second.stdout + second.stderr);
      const afterSecond = fs.readFileSync(path.join(target, 'AGENTS.md'), 'utf8');
      assert.equal(afterSecond, afterFirst, 'Repeated init must be byte-for-byte idempotent');
    } finally {
      fs.rmSync(target, { recursive: true, force: true });
    }
  }
});

test('[BR-CORE-004 / AC-007] Conflict protection skips core templates without --force and protects user rules & harness.config.json even under --force', () => {
  const target = fs.mkdtempSync(path.join(os.tmpdir(), 'ai-rd-conflict-'));
  try {
    assert.equal(runCli(['init', '--target', target, '--lang', 'en']).status, 0);

    const teamPath = path.join(target, 'docs', 'governance', 'TEAM.md');
    fs.appendFileSync(teamPath, '\n<!-- CUSTOM_TEAM_MODIFICATION -->\n', 'utf8');

    const coreRulesPath = path.join(target, 'docs', 'business-rules', 'modules', 'CORE.md');
    fs.appendFileSync(coreRulesPath, '\n<!-- USER_OWNED_RULE_CONTENT -->\n', 'utf8');

    const harnessCfgPath = path.join(target, 'scripts', 'harness', 'harness.config.json');
    const customCfg = JSON.parse(fs.readFileSync(harnessCfgPath, 'utf8'));
    customCfg.projectName = 'Custom Preserved Project Name';
    fs.writeFileSync(harnessCfgPath, JSON.stringify(customCfg, null, 2) + '\n', 'utf8');

    const noForce = runCli(['init', '--target', target, '--lang', 'en']);
    assert.equal(noForce.status, 0);
    assert.match(noForce.stdout, /CONFLICT_SKIP/);
    assert.ok(fs.readFileSync(teamPath, 'utf8').includes('CUSTOM_TEAM_MODIFICATION'));
    assert.ok(fs.readFileSync(coreRulesPath, 'utf8').includes('USER_OWNED_RULE_CONTENT'));
    assert.equal(JSON.parse(fs.readFileSync(harnessCfgPath, 'utf8')).projectName, 'Custom Preserved Project Name');

    const withForce = runCli(['init', '--target', target, '--lang', 'en', '--force']);
    assert.equal(withForce.status, 0);
    assert.equal(fs.readFileSync(teamPath, 'utf8').includes('CUSTOM_TEAM_MODIFICATION'), false);
    assert.ok(
      fs.readFileSync(coreRulesPath, 'utf8').includes('USER_OWNED_RULE_CONTENT'),
      'User business rules must stay protected even under --force'
    );
    assert.equal(
      JSON.parse(fs.readFileSync(harnessCfgPath, 'utf8')).projectName,
      'Custom Preserved Project Name',
      'User harness.config.json must stay protected even under init --force'
    );
  } finally {
    fs.rmSync(target, { recursive: true, force: true });
  }
});

test('[BR-CORE-004 / AC-007] ai-rd upgrade --dry-run has 0 byte changes and upgrade protects user rules, boards, and formal specs', () => {
  const target = fs.mkdtempSync(path.join(os.tmpdir(), 'ai-rd-upgrade-'));
  try {
    assert.equal(runCli(['init', '--target', target, '--lang', 'en', '--ide', 'claude,codex']).status, 0);

    const metaPath = path.join(target, '.ai-rd-framework.json');
    const meta = JSON.parse(fs.readFileSync(metaPath, 'utf8'));
    meta.frameworkVersion = '1.0.0';
    fs.writeFileSync(metaPath, JSON.stringify(meta, null, 2) + '\n', 'utf8');

    const customRulePath = path.join(target, 'docs', 'business-rules', 'modules', 'CUSTOM.md');
    const customRuleContent = '# CUSTOM Rules\n\n### BR-CUSTOM-001：User Custom Rule\n';
    fs.writeFileSync(customRulePath, customRuleContent, 'utf8');

    const userSpecDir = path.join(target, 'specs', 'REQ-USER-01');
    fs.mkdirSync(userSpecDir, { recursive: true });
    const userSpecPath = path.join(userSpecDir, 'spec.md');
    const userSpecContent = '# User Formal Spec\n\nDo not touch.\n';
    fs.writeFileSync(userSpecPath, userSpecContent, 'utf8');

    const boardPath = path.join(target, 'docs', 'pm', 'PROJECT_BOARD.md');
    fs.appendFileSync(boardPath, '\n<!-- USER_BOARD_STATE -->\n', 'utf8');

    const beforeDryRun = snapshotDir(target);
    const dryRes = runCli(['upgrade', '--target', target, '--ide', 'all', '--dry-run']);
    assert.equal(dryRes.status, 0, dryRes.stdout + dryRes.stderr);
    assert.match(dryRes.stdout, /DRY RUN/);
    assert.match(dryRes.stdout, /PROTECTED_SKIP/);
    assert.deepEqual(snapshotDir(target), beforeDryRun, 'upgrade --dry-run must perform 0 disk writes');

    const upRes = runCli(['upgrade', '--target', target, '--ide', 'all', '--force']);
    assert.equal(upRes.status, 0, upRes.stdout + upRes.stderr);
    assert.equal(JSON.parse(fs.readFileSync(metaPath, 'utf8')).frameworkVersion, '1.1.0');
    assert.ok(fs.existsSync(path.join(target, 'GEMINI.md')));
    assert.equal(fs.readFileSync(customRulePath, 'utf8'), customRuleContent);
    assert.equal(fs.readFileSync(userSpecPath, 'utf8'), userSpecContent);
    assert.ok(fs.readFileSync(boardPath, 'utf8').includes('USER_BOARD_STATE'));
  } finally {
    fs.rmSync(target, { recursive: true, force: true });
  }
});

test('[BR-CORE-004 / BR-CORE-005 / AC-006 / AC-007] upgrade --tier enterprise --lang zh --force losslessly syncs metadata, TEAM.md, AGENTS.md managed block, and harness.config.json', () => {
  const target = fs.mkdtempSync(path.join(os.tmpdir(), 'ai-rd-upgrade-sync-'));
  try {
    const customPrefix = '# My Custom Project Header\n\nTeam-specific engineering guidelines.\n';
    fs.writeFileSync(path.join(target, 'AGENTS.md'), customPrefix, 'utf8');

    assert.equal(
      runCli(['init', '--target', target, '--tier', 'lite', '--lang', 'en', '--ide', 'all']).status,
      0
    );

    // Customize harness.config.json with custom projectName and an extra protected file
    const extraProtectedRel = 'docs/custom-protected.md';
    fs.writeFileSync(path.join(target, extraProtectedRel), '# Custom Protected Reference\n', 'utf8');
    const harnessCfgPath = path.join(target, 'scripts', 'harness', 'harness.config.json');
    const cfgBefore = JSON.parse(fs.readFileSync(harnessCfgPath, 'utf8'));
    assert.equal(cfgBefore.protectedReferenceFiles.length, 1);
    cfgBefore.projectName = 'My Enterprise Platform';
    cfgBefore.protectedReferenceFiles.push({
      path: extraProtectedRel,
      mode: 'nonEmpty',
      description: 'Custom user protected doc',
    });
    fs.writeFileSync(harnessCfgPath, JSON.stringify(cfgBefore, null, 2) + '\n', 'utf8');

    const upRes = runCli([
      'upgrade',
      '--target',
      target,
      '--tier',
      'enterprise',
      '--lang',
      'zh',
      '--force',
    ]);
    assert.equal(upRes.status, 0, upRes.stdout + upRes.stderr);

    // 1. Metadata synced
    const meta = JSON.parse(fs.readFileSync(path.join(target, '.ai-rd-framework.json'), 'utf8'));
    assert.equal(meta.tier, 'enterprise');
    assert.equal(meta.lang, 'zh');

    // 2. TEAM.md synced to enterprise + zh
    const teamMd = fs.readFileSync(path.join(target, 'docs', 'governance', 'TEAM.md'), 'utf8');
    assert.match(teamMd, /企业级预设（enterprise）/);

    // 3. AGENTS.md custom prefix preserved verbatim while managed block switched to zh + enterprise
    const agentsMd = fs.readFileSync(path.join(target, 'AGENTS.md'), 'utf8');
    assert.ok(agentsMd.startsWith(customPrefix), 'Custom AGENTS.md prefix must stay verbatim');
    assert.match(agentsMd, /多智能体协同研发框架入口/);
    assert.match(agentsMd, /`enterprise`/);

    // 4. harness.config.json upgraded from 1 default -> 3 default + 1 preserved custom = 4 entries, projectName preserved
    const cfgAfter = JSON.parse(fs.readFileSync(harnessCfgPath, 'utf8'));
    assert.equal(cfgAfter.frameworkTier, 'enterprise');
    assert.equal(cfgAfter.frameworkLang, 'zh');
    assert.equal(cfgAfter.projectName, 'My Enterprise Platform');
    assert.equal(cfgAfter.protectedReferenceFiles.length, 4);
    assert.ok(cfgAfter.protectedReferenceFiles.some((e) => e.path === extraProtectedRel));

    // 5. Verify and doctor both exit 0
    const verifyRes = runCli(['verify', '--target', target]);
    assert.equal(verifyRes.status, 0, verifyRes.stdout + verifyRes.stderr);
    const doctorRes = runCli(['doctor', '--target', target]);
    assert.equal(doctorRes.status, 0, doctorRes.stdout + doctorRes.stderr);
  } finally {
    fs.rmSync(target, { recursive: true, force: true });
  }
});

test('[BR-CORE-003 / AC-005] Legacy scripts/init-project.mjs without --target exits 2 and writes 0 files in cwd', () => {
  const emptyCwd = fs.mkdtempSync(path.join(os.tmpdir(), 'ai-rd-legacy-notarget-'));
  try {
    const before = snapshotDir(emptyCwd);
    const res = runLegacyInit([], emptyCwd);
    assert.equal(res.status, 2, `Expected exit 2, got ${res.status}: ${res.stdout} ${res.stderr}`);
    assert.match(res.stderr, /Missing required option --target/);
    assert.deepEqual(snapshotDir(emptyCwd), before, 'Legacy init-project.mjs without --target must write 0 files');
  } finally {
    fs.rmSync(emptyCwd, { recursive: true, force: true });
  }
});

test('[BR-CORE-004 / AC-007] Missing-value options never swallow subsequent --dry-run flags (exit 2, 0 writes)', () => {
  const cwd = fs.mkdtempSync(path.join(os.tmpdir(), 'ai-rd-missing-val-'));
  try {
    const before = snapshotDir(cwd);
    const cases = [
      ['init', '--target', '--dry-run'],
      ['init', '--project-name', '--dry-run'],
      ['upgrade', '--target', '--dry-run'],
    ];
    for (const args of cases) {
      const res = runCli(args, cwd);
      assert.equal(res.status, 2, `Expected exit 2 for ${args.join(' ')}, got ${res.status}`);
      assert.match(res.stderr, /Missing value for/);
      assert.deepEqual(snapshotDir(cwd), before, `Disk must remain untouched for ${args.join(' ')}`);
    }
  } finally {
    fs.rmSync(cwd, { recursive: true, force: true });
  }
});

test('[BR-CORE-004 / AC-007] Atomic pre-flight rejects unresolved placeholder before creating any directory or file', () => {
  const parent = fs.mkdtempSync(path.join(os.tmpdir(), 'ai-rd-unresolved-'));
  const target = path.join(parent, 'should-not-exist');
  try {
    const res = runCli(['init', '--target', target, '--project-name', '{{UNRESOLVED}}']);
    assert.equal(res.status, 2);
    assert.match(res.stderr, /Unresolved \{\{\.\.\.\}\} placeholder/);
    assert.equal(fs.existsSync(target), false, 'Target directory must not be created when pre-flight fails');
    assert.deepEqual(snapshotDir(parent), []);
  } finally {
    fs.rmSync(parent, { recursive: true, force: true });
  }
});

test('[BR-CORE-004 / AC-007] Atomic pre-flight rejects --target pointing to an existing regular file with exit 2 and 0 corruption', () => {
  const parent = fs.mkdtempSync(path.join(os.tmpdir(), 'ai-rd-target-file-'));
  const filePath = path.join(parent, 'regular-file.txt');
  fs.writeFileSync(filePath, 'immutable content\n', 'utf8');
  try {
    const before = snapshotDir(parent);
    for (const cmd of ['init', 'upgrade']) {
      const res = runCli([cmd, '--target', filePath]);
      assert.equal(res.status, 2, `Expected exit 2 for ${cmd} on file target`);
      assert.match(res.stderr, /is not a directory/);
      assert.equal(res.stderr.includes('at Object.mkdirSync'), false, 'Must not leak uncaught stack trace');
      assert.deepEqual(snapshotDir(parent), before);
    }
  } finally {
    fs.rmSync(parent, { recursive: true, force: true });
  }
});

test('[BR-CORE-004 / AC-007] Atomic pre-flight handles malformed .ai-rd-framework.json cleanly (0 writes without --force; safe recovery with --force)', () => {
  const target = fs.mkdtempSync(path.join(os.tmpdir(), 'ai-rd-corrupt-meta-'));
  try {
    assert.equal(runCli(['init', '--target', target, '--lang', 'en']).status, 0);
    const teamPath = path.join(target, 'docs', 'governance', 'TEAM.md');
    fs.appendFileSync(teamPath, '\n<!-- LOCAL_SENTINEL -->\n', 'utf8');
    fs.writeFileSync(path.join(target, '.ai-rd-framework.json'), '{ broken json', 'utf8');

    const beforeFail = snapshotDir(target);
    const failRes = runCli(['init', '--target', target, '--lang', 'en']);
    assert.equal(failRes.status, 2);
    assert.match(failRes.stderr, /Malformed \.ai-rd-framework\.json/);
    assert.deepEqual(snapshotDir(target), beforeFail, 'Failed pre-flight must leave directory byte-identical');

    const recoverRes = runCli(['init', '--target', target, '--lang', 'en', '--force']);
    assert.equal(recoverRes.status, 0, recoverRes.stdout + recoverRes.stderr);
    const recoveredMeta = JSON.parse(fs.readFileSync(path.join(target, '.ai-rd-framework.json'), 'utf8'));
    assert.equal(recoveredMeta.frameworkVersion, '1.1.0');
  } finally {
    fs.rmSync(target, { recursive: true, force: true });
  }
});

test('[BR-CORE-003 / AC-005] ai-rd doctor detects missing core files and exits 1', () => {
  const target = fs.mkdtempSync(path.join(os.tmpdir(), 'ai-rd-doctor-fail-'));
  try {
    assert.equal(runCli(['init', '--target', target, '--lang', 'en']).status, 0);
    fs.unlinkSync(path.join(target, 'docs', 'governance', 'RACI.md'));

    const docRes = runCli(['doctor', '--target', target, '--json']);
    assert.equal(docRes.status, 1);
    const parsed = JSON.parse(docRes.stdout);
    assert.equal(parsed.healthy, false);
    assert.ok(parsed.checks.some((c) => c.id === 'core_files' && c.passed === false));
  } finally {
    fs.rmSync(target, { recursive: true, force: true });
  }
});

test('[BR-CORE-003 / AC-005] Legacy scripts/init-project.mjs with --target remains backward-compatible and passes verify (exit 0)', () => {
  const target = fs.mkdtempSync(path.join(os.tmpdir(), 'ai-rd-legacy-init-'));
  try {
    const res = runLegacyInit([
      '--target',
      target,
      '--set',
      'PROJECT_NAME=Legacy Compat App',
      '--set',
      'REPO_NAME=legacy-compat-app',
    ]);
    assert.equal(res.status, 0, res.stdout + res.stderr);
    assertZeroPlaceholders(target);

    const verifyRes = runCli(['verify', '--target', target]);
    assert.equal(verifyRes.status, 0, verifyRes.stdout + verifyRes.stderr);
  } finally {
    fs.rmSync(target, { recursive: true, force: true });
  }
});

test('[BR-CORE-004 / AC-007] Inline prose or fenced code mentioning managed markers in AGENTS.md is never mistaken for real fence span', () => {
  const target = fs.mkdtempSync(path.join(os.tmpdir(), 'ai-rd-inline-marker-'));
  try {
    const userProse = [
      '# Existing Repo AGENTS.md',
      '',
      '请勿手改 `<!-- ai-rd-framework:managed:begin -->` 与 `<!-- ai-rd-framework:managed:end -->` 标记。',
      '',
      '```markdown',
      '<!-- ai-rd-framework:managed:begin -->',
      'Example inside code fence',
      '<!-- ai-rd-framework:managed:end -->',
      '```',
      '',
      'Trailing user note before framework block.',
      '',
    ].join('\n');
    fs.writeFileSync(path.join(target, 'AGENTS.md'), userProse, 'utf8');

    const initRes = runCli(['init', '--target', target, '--lang', 'en', '--ide', 'all']);
    assert.equal(initRes.status, 0, initRes.stdout + initRes.stderr);

    const afterInit = fs.readFileSync(path.join(target, 'AGENTS.md'), 'utf8');
    assert.ok(afterInit.startsWith(userProse), 'Inline marker prose and code fence must be preserved byte-for-byte');
    assert.match(afterInit, /^## AI Multi-Agent R&D Framework Entry \(v1\.1\.0\)$/m);

    const upRes = runCli(['upgrade', '--target', target, '--lang', 'zh', '--force']);
    assert.equal(upRes.status, 0, upRes.stdout + upRes.stderr);

    const afterUpgrade = fs.readFileSync(path.join(target, 'AGENTS.md'), 'utf8');
    assert.ok(
      afterUpgrade.startsWith(userProse),
      'upgrade must only replace standalone fence block outside code fences, preserving user prose byte-for-byte'
    );
    assert.match(afterUpgrade, /^## 多智能体协同研发框架入口（V1\.1\.0）$/m);
    assert.equal(/^## AI Multi-Agent R&D Framework Entry/m.test(afterUpgrade), false);

    assert.equal(runCli(['verify', '--target', target]).status, 0);
    assert.equal(runCli(['doctor', '--target', target]).status, 0);
  } finally {
    fs.rmSync(target, { recursive: true, force: true });
  }
});

test('[BR-CORE-004 / AC-007] Unfenced V1.0 AGENTS.md with custom trailing user section preserves every byte on upgrade --force', () => {
  const target = fs.mkdtempSync(path.join(os.tmpdir(), 'ai-rd-v10-tail-'));
  try {
    assert.equal(runCli(['init', '--target', target, '--tier', 'lite', '--lang', 'zh']).status, 0);

    // Replace AGENTS.md with an unfenced V1.0-style file plus a user-appended custom trailing section
    const customTrailing = '## My Custom Team Section\nKeep every byte!\n- Custom rule A\n';
    const legacyWithTail = [
      '# AGENTS.md',
      '',
      '## 多智能体协同研发框架入口（V1.0）',
      '',
      'Legacy V1.0 body text.',
      '',
      customTrailing,
    ].join('\n');
    fs.writeFileSync(path.join(target, 'AGENTS.md'), legacyWithTail, 'utf8');

    const upRes = runCli(['upgrade', '--target', target, '--tier', 'enterprise', '--lang', 'zh', '--force']);
    assert.equal(upRes.status, 0, upRes.stdout + upRes.stderr);

    const afterUpgrade = fs.readFileSync(path.join(target, 'AGENTS.md'), 'utf8');
    assert.ok(afterUpgrade.startsWith(legacyWithTail), 'Entire legacy V1.0 file including trailing custom section must be preserved verbatim');
    assert.ok(afterUpgrade.includes(customTrailing), 'Trailing user section must never be truncated');
    assert.equal(countStandaloneLines(afterUpgrade, '<!-- ai-rd-framework:managed:begin -->'), 1);
    assert.equal(countStandaloneLines(afterUpgrade, '<!-- ai-rd-framework:managed:end -->'), 1);

    // Running upgrade a second time must be idempotent
    const secondUp = runCli(['upgrade', '--target', target, '--tier', 'enterprise', '--lang', 'zh', '--force']);
    assert.equal(secondUp.status, 0);
    assert.equal(fs.readFileSync(path.join(target, 'AGENTS.md'), 'utf8'), afterUpgrade);

    assert.equal(runCli(['verify', '--target', target]).status, 0);
    assert.equal(runCli(['doctor', '--target', target]).status, 0);
  } finally {
    fs.rmSync(target, { recursive: true, force: true });
  }
});

test('[BR-CORE-004 / AC-006 / AC-007] upgrade refreshes sha256-locked managed files and init --force syncs changed tier/lang cleanly', () => {
  const target = fs.mkdtempSync(path.join(os.tmpdir(), 'ai-rd-sha-sync-'));
  try {
    assert.equal(runCli(['init', '--target', target, '--tier', 'standard', '--lang', 'en']).status, 0);

    // Harden TEAM.md in harness.config.json to sha256 mode
    const teamAbs = path.join(target, 'docs', 'governance', 'TEAM.md');
    const cfgAbs = path.join(target, 'scripts', 'harness', 'harness.config.json');
    const cfg = JSON.parse(fs.readFileSync(cfgAbs, 'utf8'));
    const teamHash = crypto
      .createHash('sha256')
      .update(fs.readFileSync(teamAbs, 'utf8').replace(/\r\n/g, '\n'), 'utf8')
      .digest('hex');
    cfg.protectedReferenceFiles = cfg.protectedReferenceFiles.map((e) =>
      e.path === 'docs/governance/TEAM.md' ? { ...e, mode: 'sha256', sha256: teamHash } : e
    );
    fs.writeFileSync(cfgAbs, JSON.stringify(cfg, null, 2) + '\n', 'utf8');
    assert.equal(runCli(['verify', '--target', target]).status, 0);

    // Upgrade tier + lang: TEAM.md banner updates AND its sha256 in harness.config.json refreshes automatically
    assert.equal(
      runCli(['upgrade', '--target', target, '--tier', 'enterprise', '--lang', 'zh', '--force']).status,
      0
    );
    const cfgAfterUpgrade = JSON.parse(fs.readFileSync(cfgAbs, 'utf8'));
    const teamEntryAfterUpgrade = cfgAfterUpgrade.protectedReferenceFiles.find(
      (e) => e.path === 'docs/governance/TEAM.md'
    );
    const actualTeamHashAfterUpgrade = crypto
      .createHash('sha256')
      .update(fs.readFileSync(teamAbs, 'utf8').replace(/\r\n/g, '\n'), 'utf8')
      .digest('hex');
    assert.ok(teamEntryAfterUpgrade, 'TEAM.md protected entry must remain present after upgrade');
    assert.equal(
      teamEntryAfterUpgrade.mode,
      'sha256',
      'TEAM.md protection mode must remain sha256 and never downgrade to nonEmpty'
    );
    assert.notEqual(
      actualTeamHashAfterUpgrade,
      teamHash,
      'TEAM.md content should have changed after switching tier/lang'
    );
    assert.equal(
      teamEntryAfterUpgrade.sha256,
      actualTeamHashAfterUpgrade,
      'harness.config.json TEAM.md sha256 must exactly match updated TEAM.md on disk'
    );
    assert.equal(runCli(['verify', '--target', target]).status, 0);
    assert.equal(runCli(['doctor', '--target', target]).status, 0);

    // init --force switching back to lite + en must keep metadata, AGENTS.md managed block, and harness.config.json aligned
    assert.equal(
      runCli(['init', '--target', target, '--tier', 'lite', '--lang', 'en', '--force']).status,
      0
    );
    const metaAfter = JSON.parse(fs.readFileSync(path.join(target, '.ai-rd-framework.json'), 'utf8'));
    const cfgAfter = JSON.parse(fs.readFileSync(cfgAbs, 'utf8'));
    assert.equal(metaAfter.tier, 'lite');
    assert.equal(metaAfter.lang, 'en');
    assert.equal(cfgAfter.frameworkTier, 'lite');
    assert.equal(cfgAfter.frameworkLang, 'en');
    assert.equal(cfgAfter.protectedReferenceFiles.length, 1);

    const agentsAfter = fs.readFileSync(path.join(target, 'AGENTS.md'), 'utf8');
    assert.equal(countStandaloneLines(agentsAfter, '<!-- ai-rd-framework:managed:begin -->'), 1);
    assert.equal(countStandaloneLines(agentsAfter, '<!-- ai-rd-framework:managed:end -->'), 1);
    const managedMatch = agentsAfter.match(
      /<!-- ai-rd-framework:managed:begin -->[\s\S]*?<!-- ai-rd-framework:managed:end -->/
    );
    assert.ok(managedMatch, 'AGENTS.md must contain a valid managed fence block');
    const managedBlock = managedMatch[0];
    assert.match(managedBlock, /^## AI Multi-Agent R&D Framework Entry \(v1\.1\.0\)$/m);
    assert.match(managedBlock, /Governance Profile: `lite`.*Language: `en`/);
    assert.match(managedBlock, /Lite Tier/);
    assert.equal(managedBlock.includes('多智能体协同研发框架入口'), false, 'Old Chinese bridge heading must be replaced');
    assert.equal(managedBlock.includes('`enterprise`'), false, 'Old enterprise tier marker must be replaced');
    assert.equal(managedBlock.includes('企业级预设'), false, 'Old Chinese enterprise copy must be replaced');

    assert.equal(runCli(['verify', '--target', target]).status, 0);
    assert.equal(runCli(['doctor', '--target', target]).status, 0);
  } finally {
    fs.rmSync(target, { recursive: true, force: true });
  }
});

test('[BR-CORE-004 / AC-007] Indented code blocks (4 spaces & Tab) with managed markers in AGENTS.md are never mistaken for real column-0 fence span', () => {
  const target = fs.mkdtempSync(path.join(os.tmpdir(), 'ai-rd-indented-code-'));
  try {
    const userContent = [
      '# Custom AGENTS.md with Indented Code Block Examples',
      '',
      '4-space indented example:',
      '',
      '    <!-- ai-rd-framework:managed:begin -->',
      '    User 4-space indented example body — DO NOT MODIFY',
      '    <!-- ai-rd-framework:managed:end -->',
      '',
      'Tab indented example:',
      '',
      '\t<!-- ai-rd-framework:managed:begin -->',
      '\tUser Tab indented example body — DO NOT MODIFY',
      '\t<!-- ai-rd-framework:managed:end -->',
      '',
      'Normal paragraph after examples.',
      '',
    ].join('\n');
    fs.writeFileSync(path.join(target, 'AGENTS.md'), userContent, 'utf8');

    // 1. init appends column-0 managed block while preserving indented examples byte-for-byte
    assert.equal(runCli(['init', '--target', target, '--lang', 'en', '--ide', 'all']).status, 0);
    const afterInit = fs.readFileSync(path.join(target, 'AGENTS.md'), 'utf8');
    assert.ok(afterInit.startsWith(userContent), 'Indented examples must be preserved byte-for-byte on init');
    assert.equal(countStandaloneLines(afterInit, '<!-- ai-rd-framework:managed:begin -->'), 1);
    assert.equal(countStandaloneLines(afterInit, '<!-- ai-rd-framework:managed:end -->'), 1);

    // 2. normal upgrade keeps indented examples untouched
    assert.equal(runCli(['upgrade', '--target', target]).status, 0);
    const afterNormalUpgrade = fs.readFileSync(path.join(target, 'AGENTS.md'), 'utf8');
    assert.equal(afterNormalUpgrade, afterInit, 'Normal upgrade should be byte-identical');

    // 3. upgrade --lang zh --force refreshes ONLY column-0 block, preserving indented examples verbatim
    assert.equal(runCli(['upgrade', '--target', target, '--lang', 'zh', '--force']).status, 0);
    const afterZhUpgrade = fs.readFileSync(path.join(target, 'AGENTS.md'), 'utf8');
    assert.ok(afterZhUpgrade.startsWith(userContent), 'Indented examples must stay byte-identical after upgrade --lang zh --force');
    assert.equal(countStandaloneLines(afterZhUpgrade, '<!-- ai-rd-framework:managed:begin -->'), 1);
    assert.equal(countStandaloneLines(afterZhUpgrade, '<!-- ai-rd-framework:managed:end -->'), 1);
    assert.match(afterZhUpgrade, /^## 多智能体协同研发框架入口（V1\.1\.0）$/m);

    assert.equal(runCli(['verify', '--target', target]).status, 0);
    assert.equal(runCli(['doctor', '--target', target]).status, 0);
  } finally {
    fs.rmSync(target, { recursive: true, force: true });
  }
});

test('[BR-CORE-004 / BR-CORE-005 / AC-006 / AC-007] Bidirectional conflict-retry (lite/en <-> enterprise/zh without --force then with --force) keeps all 4 files 100% synced', () => {
  const target = fs.mkdtempSync(path.join(os.tmpdir(), 'ai-rd-bidir-retry-'));
  try {
    const metaAbs = path.join(target, '.ai-rd-framework.json');
    const teamAbs = path.join(target, 'docs', 'governance', 'TEAM.md');
    const agentsAbs = path.join(target, 'AGENTS.md');
    const cfgAbs = path.join(target, 'scripts', 'harness', 'harness.config.json');

    // Step 1: Initial lite/en
    assert.equal(runCli(['init', '--target', target, '--tier', 'lite', '--lang', 'en', '--ide', 'all']).status, 0);

    // Step 2: Attempt enterprise/zh WITHOUT --force -> conflicts skipped, metadata stays honest (lite/en)
    const noForceUp = runCli(['init', '--target', target, '--tier', 'enterprise', '--lang', 'zh', '--ide', 'all']);
    assert.equal(noForceUp.status, 0);
    assert.match(noForceUp.stdout, /CONFLICT_SKIP/);
    const metaAfterNoForce = JSON.parse(fs.readFileSync(metaAbs, 'utf8'));
    assert.equal(metaAfterNoForce.tier, 'lite', 'Metadata tier must remain lite when conflicts skipped without --force');
    assert.equal(metaAfterNoForce.lang, 'en', 'Metadata lang must remain en when conflicts skipped without --force');

    // Step 3: Retry enterprise/zh WITH --force -> all 4 files sync to enterprise/zh
    assert.equal(
      runCli(['init', '--target', target, '--tier', 'enterprise', '--lang', 'zh', '--ide', 'all', '--force']).status,
      0
    );
    const metaEnt = JSON.parse(fs.readFileSync(metaAbs, 'utf8'));
    const cfgEnt = JSON.parse(fs.readFileSync(cfgAbs, 'utf8'));
    const teamEnt = fs.readFileSync(teamAbs, 'utf8');
    const agentsEnt = fs.readFileSync(agentsAbs, 'utf8');
    assert.equal(metaEnt.tier, 'enterprise');
    assert.equal(metaEnt.lang, 'zh');
    assert.equal(cfgEnt.frameworkTier, 'enterprise');
    assert.equal(cfgEnt.frameworkLang, 'zh');
    assert.equal(cfgEnt.protectedReferenceFiles.length, 3);
    assert.match(teamEnt, /企业级预设（enterprise）/);
    assert.match(agentsEnt, /^## 多智能体协同研发框架入口（V1\.1\.0）$/m);
    assert.match(agentsEnt, /治理分级预设：`enterprise`.*语言：`zh`/);
    assert.equal(runCli(['verify', '--target', target]).status, 0);
    assert.equal(runCli(['doctor', '--target', target]).status, 0);

    // Harden TEAM.md to sha256 mode before switching back
    const teamEntHash = crypto
      .createHash('sha256')
      .update(teamEnt.replace(/\r\n/g, '\n'), 'utf8')
      .digest('hex');
    cfgEnt.protectedReferenceFiles = cfgEnt.protectedReferenceFiles.map((e) =>
      e.path === 'docs/governance/TEAM.md' ? { ...e, mode: 'sha256', sha256: teamEntHash } : e
    );
    fs.writeFileSync(cfgAbs, JSON.stringify(cfgEnt, null, 2) + '\n', 'utf8');

    // Step 4: Reverse attempt lite/en WITHOUT --force -> metadata stays enterprise/zh
    const noForceDown = runCli(['init', '--target', target, '--tier', 'lite', '--lang', 'en', '--ide', 'all']);
    assert.equal(noForceDown.status, 0);
    assert.match(noForceDown.stdout, /CONFLICT_SKIP/);
    const metaAfterNoForceDown = JSON.parse(fs.readFileSync(metaAbs, 'utf8'));
    assert.equal(metaAfterNoForceDown.tier, 'enterprise');
    assert.equal(metaAfterNoForceDown.lang, 'zh');

    // Step 5: Reverse retry lite/en WITH --force -> all 4 files sync cleanly back to lite/en
    assert.equal(
      runCli(['init', '--target', target, '--tier', 'lite', '--lang', 'en', '--ide', 'all', '--force']).status,
      0
    );
    const metaLite = JSON.parse(fs.readFileSync(metaAbs, 'utf8'));
    const cfgLite = JSON.parse(fs.readFileSync(cfgAbs, 'utf8'));
    const teamLite = fs.readFileSync(teamAbs, 'utf8');
    const agentsLite = fs.readFileSync(agentsAbs, 'utf8');
    assert.equal(metaLite.tier, 'lite');
    assert.equal(metaLite.lang, 'en');
    assert.equal(cfgLite.frameworkTier, 'lite');
    assert.equal(cfgLite.frameworkLang, 'en');
    assert.equal(cfgLite.protectedReferenceFiles.length, 1);
    assert.match(teamLite, /Lite Tier/);
    assert.match(agentsLite, /^## AI Multi-Agent R&D Framework Entry \(v1\.1\.0\)$/m);
    assert.match(agentsLite, /Governance Profile: `lite`.*Language: `en`/);
    assert.equal(agentsLite.includes('多智能体协同研发框架入口'), false);
    assert.equal(runCli(['verify', '--target', target]).status, 0);
    assert.equal(runCli(['doctor', '--target', target]).status, 0);
  } finally {
    fs.rmSync(target, { recursive: true, force: true });
  }
});
