import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const REPO_ROOT = path.resolve(__dirname, '..');
const CLI_BIN = path.join(REPO_ROOT, 'bin', 'ai-rd.mjs');
const LEGACY_INIT = path.join(REPO_ROOT, 'scripts', 'init-project.mjs');

function runCli(args) {
  return spawnSync(process.execPath, [CLI_BIN, ...args], {
    encoding: 'utf8',
    cwd: REPO_ROOT,
  });
}

function runLegacyInit(args) {
  return spawnSync(process.execPath, [LEGACY_INIT, ...args], {
    encoding: 'utf8',
    cwd: REPO_ROOT,
  });
}

function walkAllFiles(dir) {
  const out = [];
  function visit(cur) {
    for (const entry of fs.readdirSync(cur, { withFileTypes: true })) {
      const full = path.join(cur, entry.name);
      if (entry.isDirectory()) visit(full);
      else if (entry.isFile()) out.push(full);
    }
  }
  visit(dir);
  return out;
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

test('ai-rd init --dry-run performs strictly zero filesystem writes', () => {
  const parent = fs.mkdtempSync(path.join(os.tmpdir(), 'ai-rd-dryrun-'));
  const target = path.join(parent, 'brand-new-project');
  try {
    const res = runCli(['init', '--target', target, '--ide', 'all', '--lang', 'en', '--dry-run']);
    assert.equal(res.status, 0, res.stdout + res.stderr);
    assert.match(res.stdout, /DRY RUN/);
    assert.equal(fs.existsSync(target), false, 'Target directory must not be created during --dry-run');
  } finally {
    fs.rmSync(parent, { recursive: true, force: true });
  }
});

test('ai-rd init --ide all --tier enterprise --lang en deploys 5 IDE bridges, 0 placeholders, verify & doctor exit 0', () => {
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

    // All 5 IDE bridge files exist
    assert.ok(fs.existsSync(path.join(target, 'AGENTS.md')));
    assert.ok(fs.existsSync(path.join(target, 'CLAUDE.md')));
    assert.ok(fs.existsSync(path.join(target, '.cursor', 'rules', 'ai-rd-governance.mdc')));
    assert.ok(fs.existsSync(path.join(target, '.github', 'copilot-instructions.md')));
    assert.ok(fs.existsSync(path.join(target, 'GEMINI.md')));
    assert.ok(fs.existsSync(path.join(target, '.ai-rd-framework.json')));

    const cursorRule = fs.readFileSync(path.join(target, '.cursor', 'rules', 'ai-rd-governance.mdc'), 'utf8');
    assert.match(cursorRule, /^---\n[\s\S]*alwaysApply: true[\s\S]*\n---/);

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

test('ai-rd init supports lite/standard tiers and zh/en languages with verify exit 0', () => {
  const combinations = [
    { tier: 'lite', lang: 'zh', ide: 'codex,cursor' },
    { tier: 'standard', lang: 'en', ide: 'claude,copilot,gemini' },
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

      const teamMd = fs.readFileSync(path.join(target, 'docs', 'governance', 'TEAM.md'), 'utf8');
      assert.ok(teamMd.includes(combo.tier), `TEAM.md should reflect tier ${combo.tier}`);

      const verifyRes = runCli(['verify', '--target', target]);
      assert.equal(verifyRes.status, 0, verifyRes.stdout + verifyRes.stderr);
    } finally {
      fs.rmSync(target, { recursive: true, force: true });
    }
  }
});

test('ai-rd init preserves existing AGENTS.md prefix verbatim and is idempotent on repeated runs', () => {
  const target = fs.mkdtempSync(path.join(os.tmpdir(), 'ai-rd-agents-append-'));
  try {
    const existingPrefix = '# Custom Project AGENTS.md\n\nExisting critical engineering rule #1.\n';
    fs.writeFileSync(path.join(target, 'AGENTS.md'), existingPrefix, 'utf8');

    const first = runCli(['init', '--target', target, '--lang', 'zh']);
    assert.equal(first.status, 0, first.stdout + first.stderr);
    const afterFirst = fs.readFileSync(path.join(target, 'AGENTS.md'), 'utf8');
    assert.ok(afterFirst.startsWith(existingPrefix), 'Original AGENTS.md prefix must be preserved verbatim');
    assert.match(afterFirst, /## 多智能体协同研发框架入口（V1\.0）/);

    const second = runCli(['init', '--target', target, '--lang', 'zh']);
    assert.equal(second.status, 0, second.stdout + second.stderr);
    const afterSecond = fs.readFileSync(path.join(target, 'AGENTS.md'), 'utf8');
    assert.equal(afterSecond, afterFirst, 'Repeated init must be idempotent and never duplicate entry');
  } finally {
    fs.rmSync(target, { recursive: true, force: true });
  }
});

test('ai-rd init conflict protection skips existing core templates without --force and always protects user assets', () => {
  const target = fs.mkdtempSync(path.join(os.tmpdir(), 'ai-rd-conflict-'));
  try {
    assert.equal(runCli(['init', '--target', target, '--lang', 'en']).status, 0);

    const teamPath = path.join(target, 'docs', 'governance', 'TEAM.md');
    const customTeamMarker = '\n<!-- CUSTOM_TEAM_MODIFICATION -->\n';
    fs.appendFileSync(teamPath, customTeamMarker, 'utf8');

    const coreRulesPath = path.join(target, 'docs', 'business-rules', 'modules', 'CORE.md');
    const customRuleMarker = '\n<!-- USER_OWNED_RULE_CONTENT -->\n';
    fs.appendFileSync(coreRulesPath, customRuleMarker, 'utf8');

    // Without --force: core template conflict is skipped
    const noForce = runCli(['init', '--target', target, '--lang', 'en']);
    assert.equal(noForce.status, 0);
    assert.match(noForce.stdout, /CONFLICT_SKIP/);
    assert.ok(fs.readFileSync(teamPath, 'utf8').includes('CUSTOM_TEAM_MODIFICATION'));
    assert.ok(fs.readFileSync(coreRulesPath, 'utf8').includes('USER_OWNED_RULE_CONTENT'));

    // With --force: core governance template is overwritten, user business rules STAY PROTECTED
    const withForce = runCli(['init', '--target', target, '--lang', 'en', '--force']);
    assert.equal(withForce.status, 0);
    assert.equal(fs.readFileSync(teamPath, 'utf8').includes('CUSTOM_TEAM_MODIFICATION'), false);
    assert.ok(
      fs.readFileSync(coreRulesPath, 'utf8').includes('USER_OWNED_RULE_CONTENT'),
      'User business rules must remain protected even under --force'
    );
  } finally {
    fs.rmSync(target, { recursive: true, force: true });
  }
});

test('ai-rd upgrade --dry-run writes nothing and upgrade never overwrites user custom rules, boards, or formal specs', () => {
  const target = fs.mkdtempSync(path.join(os.tmpdir(), 'ai-rd-upgrade-'));
  try {
    assert.equal(runCli(['init', '--target', target, '--lang', 'en', '--ide', 'claude,codex']).status, 0);

    // Simulate an older framework version in metadata
    const metaPath = path.join(target, '.ai-rd-framework.json');
    const meta = JSON.parse(fs.readFileSync(metaPath, 'utf8'));
    meta.frameworkVersion = '1.0.0';
    fs.writeFileSync(metaPath, JSON.stringify(meta, null, 2) + '\n', 'utf8');

    // Add user-owned assets
    const customRulePath = path.join(target, 'docs', 'business-rules', 'modules', 'CUSTOM.md');
    const customRuleContent = '# CUSTOM Rules\n\n### BR-CUSTOM-001：User Custom Rule\n';
    fs.writeFileSync(customRulePath, customRuleContent, 'utf8');

    const userSpecDir = path.join(target, 'specs', 'REQ-USER-01');
    fs.mkdirSync(userSpecDir, { recursive: true });
    const userSpecPath = path.join(userSpecDir, 'spec.md');
    const userSpecContent = '# User Formal Spec\n\nDo not touch.\n';
    fs.writeFileSync(userSpecPath, userSpecContent, 'utf8');

    const boardPath = path.join(target, 'docs', 'pm', 'PROJECT_BOARD.md');
    const customBoardMarker = '\n<!-- USER_BOARD_STATE -->\n';
    fs.appendFileSync(boardPath, customBoardMarker, 'utf8');

    // Dry-run upgrade must not modify metadata or files
    const dryRes = runCli(['upgrade', '--target', target, '--ide', 'all', '--dry-run']);
    assert.equal(dryRes.status, 0, dryRes.stdout + dryRes.stderr);
    assert.match(dryRes.stdout, /DRY RUN/);
    assert.match(dryRes.stdout, /PROTECTED_SKIP/);
    assert.equal(JSON.parse(fs.readFileSync(metaPath, 'utf8')).frameworkVersion, '1.0.0');
    assert.equal(fs.existsSync(path.join(target, 'GEMINI.md')), false);

    // Real upgrade (even with --force) must add new IDE bridges, bump version, and protect all user assets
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

test('ai-rd doctor detects missing core files and exits 1', () => {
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

test('Legacy scripts/init-project.mjs remains backward-compatible and passes verify (exit 0)', () => {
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
