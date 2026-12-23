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
const HARNESS_SCRIPT = path.join(REPO_ROOT, 'scripts', 'harness', 'check-governance-and-specs.mjs');

function sha256LF(text) {
  return crypto.createHash('sha256').update(text.replace(/\r\n/g, '\n'), 'utf8').digest('hex');
}

function writeFile(root, relPath, content) {
  const abs = path.join(root, relPath);
  fs.mkdirSync(path.dirname(abs), { recursive: true });
  fs.writeFileSync(abs, content, 'utf8');
  return abs;
}

function runHarness(args) {
  return spawnSync(process.execPath, [HARNESS_SCRIPT, ...args], {
    encoding: 'utf8',
    cwd: REPO_ROOT,
  });
}

function createValidSandbox() {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'ai-rd-harness-test-'));

  const agentsContent = [
    '# AGENTS.md',
    'Line 2 locked prefix.',
    'Line 3 locked prefix.',
    '',
    'See [TEAM.md](docs/governance/TEAM.md#redlines) and [INDEX.md](docs/business-rules/INDEX.md).',
    '',
  ].join('\n');

  const teamContent = [
    '# Team Governance',
    '',
    '## Redlines',
    '',
    'Never modify protected files.',
    '',
  ].join('\n');

  writeFile(dir, 'AGENTS.md', agentsContent);
  writeFile(dir, 'docs/governance/TEAM.md', teamContent);
  writeFile(
    dir,
    'docs/business-rules/INDEX.md',
    [
      '# Business Rules Index',
      '',
      '| Module | File |',
      '| --- | --- |',
      '| CORE | [CORE.md](modules/CORE.md) |',
      '',
    ].join('\n')
  );
  writeFile(
    dir,
    'docs/business-rules/modules/CORE.md',
    [
      '# CORE Rules',
      '',
      '### BR-CORE-001：Sample Active Rule',
      '',
      '- **状态**：`🟢 已确认`',
      '',
    ].join('\n')
  );

  writeFile(
    dir,
    'specs/REQ-2026-001/spec.md',
    [
      '# Spec',
      '',
      '## 3.1 引用的既有业务规则',
      '- `BR-CORE-001`',
      '',
      '## 6. 验收标准',
      '- **AC-001**：Sample criterion 1',
      '',
    ].join('\n')
  );
  writeFile(dir, 'specs/REQ-2026-001/plan.md', '# Plan\n\nImplements `AC-001`.\n');
  writeFile(
    dir,
    'specs/REQ-2026-001/verification.md',
    [
      '# Verification',
      '',
      '| 字段 | 内容 |',
      '| --- | --- |',
      '| **基线 Commit 完整 SHA** | `b29853dfeffdbd069d432e9a4444fe982ae4b61a` |',
      '| **被审 Commit 完整 SHA** | `7d4e9a1b3c6f8024e5b7d9a1c3e5f7092b4d6e8a` |',
      '',
      '| 用例编号 | 关联 | 预期 | 状态 |',
      '| --- | --- | --- | --- |',
      '| `TC-REQ-2026-001-001` | `AC-001`, `BR-CORE-001` | Pass | `🟢 已通过` |',
      '',
    ].join('\n')
  );

  const prefix3Hash = sha256LF(agentsContent.split('\n').slice(0, 3).join('\n'));
  const teamHash = sha256LF(teamContent);

  const configPath = writeFile(
    dir,
    'scripts/harness/harness.config.json',
    JSON.stringify(
      {
        schemaVersion: '1.0',
        projectName: 'Harness Test Sandbox',
        repoRoot: '../..',
        sqlDir: 'backend/sql',
        sqlBaselineManifest: null,
        businessRulesIndex: 'docs/business-rules/INDEX.md',
        businessRulesModulesDir: 'docs/business-rules/modules',
        specsDir: 'specs',
        specsSkipDirs: ['_templates'],
        specsContainerDirs: ['_examples'],
        protectedReferenceFiles: [
          {
            path: 'AGENTS.md',
            mode: 'prefixLinesSha256',
            lines: 3,
            sha256: prefix3Hash,
            description: 'AGENTS.md first 3 lines',
          },
          {
            path: 'docs/governance/TEAM.md',
            mode: 'sha256',
            sha256: teamHash,
            description: 'TEAM.md full sha256',
          },
        ],
        ignoredWalkDirs: ['.git', 'node_modules'],
        secretScanExcludedRelPaths: ['scripts/harness/harness.config.json'],
        binaryExtensions: ['.png', '.zip'],
        maxSecretScanFileBytes: 2097152,
        secretPatterns: [
          {
            id: 'PEM_PRIVATE_KEY',
            label: 'PEM plaintext private key block',
            pattern: '-----BEGIN\\s+(?:RSA\\s+|EC\\s+|DSA\\s+|OPENSSH\\s+|PGP\\s+)?PRIVATE KEY-----',
            flags: '',
          },
          {
            id: 'API_KEY_SK_PREFIX',
            label: 'High-entropy sk-* API key',
            pattern: '\\bsk-(?:proj-|ant-api\\d{2}-)?[A-Za-z0-9_-]{24,}\\b',
            flags: '',
          },
          {
            id: 'GITHUB_TOKEN',
            label: 'GitHub token',
            pattern: '\\bgh[pousr]_[A-Za-z0-9]{30,}\\b',
            flags: '',
          },
        ],
      },
      null,
      2
    )
  );

  return { dir, configPath };
}

test('[BR-CORE-003 / AC-001] Harness passes 4/4 gates (exit 0) on a valid sandbox repository', () => {
  const { dir, configPath } = createValidSandbox();
  try {
    const res = runHarness(['--config', configPath]);
    assert.equal(res.status, 0, res.stdout + res.stderr);
    assert.match(res.stdout, /RESULT: PASS \(4\/4 gates green, 0 violations, exit code 0\)/);
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
});

test('[BR-CORE-003 / AC-001] Harness --json outputs structured JSON report with 4 passing gates', () => {
  const { dir, configPath } = createValidSandbox();
  try {
    const res = runHarness(['--config', configPath, '--json']);
    assert.equal(res.status, 0, res.stderr);
    const report = JSON.parse(res.stdout);
    assert.equal(report.passed, true);
    assert.equal(report.exitCode, 0);
    assert.equal(report.totalIssues, 0);
    assert.equal(report.gates.length, 4);
    assert.ok(report.gates.every((g) => g.passed === true));
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
});

test('[BR-CORE-003 / AC-001] Harness --github emits GitHub Actions ::error annotations on violations', () => {
  const { dir, configPath } = createValidSandbox();
  try {
    writeFile(dir, 'docs/governance/TEAM.md', '# Tampered TEAM\n');
    const res = runHarness(['--config', configPath, '--github']);
    assert.equal(res.status, 1);
    assert.match(res.stdout, /^::error file=docs\/governance\/TEAM\.md::\[Gate 1\]/m);
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
});

test('[BR-CORE-003 / AC-002] Gate 1C rejects tampered sha256-protected file with exit 1', () => {
  const { dir, configPath } = createValidSandbox();
  try {
    writeFile(dir, 'docs/governance/TEAM.md', '# Team Governance\n\n## Redlines\n\nTampered.\n');
    const res = runHarness(['--config', configPath, '--json']);
    assert.equal(res.status, 1);
    const report = JSON.parse(res.stdout);
    assert.ok(report.gates[0].issues.some((i) => i.code === 'PROTECTED_FILE_MODIFIED'));
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
});

test('[BR-CORE-003 / AC-002] Gate 1C rejects tampered prefixLinesSha256 lines with exit 1', () => {
  const { dir, configPath } = createValidSandbox();
  try {
    writeFile(
      dir,
      'AGENTS.md',
      [
        '# AGENTS.md',
        'Line 2 TAMPERED.',
        'Line 3 locked prefix.',
        '',
        'See [TEAM.md](docs/governance/TEAM.md#redlines) and [INDEX.md](docs/business-rules/INDEX.md).',
      ].join('\n')
    );
    const res = runHarness(['--config', configPath, '--json']);
    assert.equal(res.status, 1);
    const report = JSON.parse(res.stdout);
    assert.ok(report.gates[0].issues.some((i) => i.code === 'PROTECTED_FILE_PREFIX_MODIFIED'));
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
});

test('[BR-CORE-001 / BR-CORE-003 / AC-002] Gate 1B detects leaked credentials without echoing secret values', () => {
  const { dir, configPath } = createValidSandbox();
  try {
    const fakePemHeader = '-----BEGIN ' + 'RSA PRIVATE KEY-----';
    const fakeSk = 'sk-' + 'proj-' + 'AbCdEf1234567890AbCdEf123456';
    const fakeGh = 'gh' + 'p_' + '1234567890abcdef1234567890abcdef1234';
    writeFile(dir, 'notes.txt', `${fakePemHeader}\n${fakeSk}\n${fakeGh}\n`);

    const res = runHarness(['--config', configPath, '--json']);
    assert.equal(res.status, 1);
    const report = JSON.parse(res.stdout);
    const codes = report.gates[0].issues.map((i) => i.code);
    assert.ok(codes.includes('SECRET_LEAK_PEM_PRIVATE_KEY'));
    assert.ok(codes.includes('SECRET_LEAK_API_KEY_SK_PREFIX'));
    assert.ok(codes.includes('SECRET_LEAK_GITHUB_TOKEN'));
    assert.ok(!res.stdout.includes(fakeSk), 'Secret value must never be echoed');
    assert.ok(!res.stdout.includes(fakeGh), 'Token value must never be echoed');
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
});

test('[BR-CORE-003 / AC-002] Gate 2 rejects broken relative Markdown links with exit 1', () => {
  const { dir, configPath } = createValidSandbox();
  try {
    writeFile(dir, 'docs/broken.md', 'Broken [missing file](does-not-exist.md).\n');
    const res = runHarness(['--config', configPath, '--json']);
    assert.equal(res.status, 1);
    const report = JSON.parse(res.stdout);
    assert.ok(report.gates[1].issues.some((i) => i.code === 'BROKEN_LINK'));
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
});

test('[BR-CORE-003 / AC-002] Gate 2 rejects broken GFM heading anchors (#bad-anchor) with exit 1', () => {
  const { dir, configPath } = createValidSandbox();
  try {
    writeFile(dir, 'docs/bad-anchor.md', 'Broken [anchor](governance/TEAM.md#bad-anchor).\n');
    const res = runHarness(['--config', configPath, '--json']);
    assert.equal(res.status, 1);
    const report = JSON.parse(res.stdout);
    assert.ok(report.gates[1].issues.some((i) => i.code === 'BROKEN_ANCHOR'));
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
});

test('[BR-CORE-003 / AC-002] Gate 3 rejects duplicate BR IDs and unindexed module files with exit 1', () => {
  const { dir, configPath } = createValidSandbox();
  try {
    writeFile(
      dir,
      'docs/business-rules/modules/AUTH.md',
      ['# AUTH Rules', '', '### BR-CORE-001：Wrong prefix and duplicate ID', ''].join('\n')
    );
    const res = runHarness(['--config', configPath, '--json']);
    assert.equal(res.status, 1);
    const report = JSON.parse(res.stdout);
    const codes = report.gates[2].issues.map((i) => i.code);
    assert.ok(codes.includes('BR_MODULE_PREFIX_MISMATCH'));
    assert.ok(codes.includes('BR_DUPLICATE_ID'));
    assert.ok(codes.includes('MODULE_NOT_INDEXED'));
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
});

test('[BR-CORE-003 / AC-002] Gate 4 rejects phantom BR-xxx references in spec.md with exit 1', () => {
  const { dir, configPath } = createValidSandbox();
  try {
    writeFile(
      dir,
      'specs/REQ-2026-001/spec.md',
      ['# Spec', '', 'Mentions non-existent rule `BR-CORE-999` in body.', '', '- **AC-001**：Sample criterion 1'].join(
        '\n'
      )
    );
    const res = runHarness(['--config', configPath, '--json']);
    assert.equal(res.status, 1);
    const report = JSON.parse(res.stdout);
    assert.ok(report.gates[3].issues.some((i) => i.code === 'SPEC_UNKNOWN_BR_REFERENCE'));
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
});

test('[BR-CORE-003 / AC-002] Gate 4 rejects AC-xxx not covered by structured TC-... row in verification.md', () => {
  const { dir, configPath } = createValidSandbox();
  try {
    writeFile(
      dir,
      'specs/REQ-2026-001/spec.md',
      ['# Spec', '', '- **AC-001**：Covered criterion', '- **AC-002**：Uncovered criterion'].join('\n')
    );
    const res = runHarness(['--config', configPath, '--json']);
    assert.equal(res.status, 1);
    const report = JSON.parse(res.stdout);
    assert.ok(
      report.gates[3].issues.some(
        (i) => i.code === 'AC_NOT_COVERED_IN_TC_TABLE' && i.message.includes('AC-002')
      )
    );
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
});

test('[BR-CORE-003 / AC-002] Gate 4 rejects placeholder Commit SHA in formal specs/REQ-* verification.md', () => {
  const { dir, configPath } = createValidSandbox();
  try {
    writeFile(
      dir,
      'specs/REQ-2026-001/verification.md',
      [
        '# Verification',
        '',
        '| 字段 | 内容 |',
        '| --- | --- |',
        '| **基线 Commit 完整 SHA** | `b29853dfeffdbd069d432e9a4444fe982ae4b61a` |',
        '| **被审 Commit 完整 SHA** | `0000000000000000000000000000000000000000` |',
        '',
        '| 用例编号 | 关联 | 预期 | 状态 |',
        '| --- | --- | --- | --- |',
        '| `TC-REQ-2026-001-001` | `AC-001`, `BR-CORE-001` | Pass | `🟢 已通过` |',
      ].join('\n')
    );
    const res = runHarness(['--config', configPath, '--json']);
    assert.equal(res.status, 1);
    const report = JSON.parse(res.stdout);
    assert.ok(report.gates[3].issues.some((i) => i.code === 'PLACEHOLDER_COMMIT_SHA'));
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
});

test('[BR-CORE-003 / AC-002] Harness returns exit 2 on invalid CLI arguments', () => {
  const res = runHarness(['--definitely-invalid-flag']);
  assert.equal(res.status, 2);
  assert.match(res.stderr, /Unknown CLI option/);
});

test('[BR-CORE-003 / AC-002] Zero dependencies in package.json and zero static/dynamic child_process in Harness engine', () => {
  const pkg = JSON.parse(fs.readFileSync(path.join(REPO_ROOT, 'package.json'), 'utf8'));
  assert.equal(pkg.dependencies, undefined, 'package.json must not declare dependencies');
  assert.equal(pkg.devDependencies, undefined, 'package.json must not declare devDependencies');
  assert.ok(pkg.bin && pkg.bin['ai-rd'] && pkg.bin['ai-multi-agent-rd-framework']);

  const harnessSrc = fs.readFileSync(HARNESS_SCRIPT, 'utf8');
  assert.equal(
    /from\s+['"](?:node:)?child_process['"]/.test(harnessSrc),
    false,
    'check-governance-and-specs.mjs must never statically import child_process'
  );
  assert.equal(
    /import\s*\(\s*['"](?:node:)?child_process['"]\s*\)/.test(harnessSrc),
    false,
    'check-governance-and-specs.mjs must never dynamically import child_process'
  );
  assert.equal(
    /require\s*\(\s*['"](?:node:)?child_process['"]\s*\)/.test(harnessSrc),
    false,
    'check-governance-and-specs.mjs must never require child_process'
  );
});

test('[BR-CORE-003 / AC-001] Repository CI workflow contract covers cross-platform matrix and --github annotations', () => {
  const ciPath = path.join(REPO_ROOT, '.github', 'workflows', 'ci.yml');
  assert.ok(fs.existsSync(ciPath), '.github/workflows/ci.yml must exist');
  const ciYaml = fs.readFileSync(ciPath, 'utf8');
  assert.match(ciYaml, /\bpush:/);
  assert.match(ciYaml, /\bpull_request:/);
  assert.match(ciYaml, /ubuntu-latest/);
  assert.match(ciYaml, /windows-latest/);
  assert.match(ciYaml, /\b18\b/);
  assert.match(ciYaml, /\b20\b/);
  assert.match(ciYaml, /\b22\b/);
  assert.match(ciYaml, /--github/);
  assert.match(ciYaml, /\$\{\{\s*matrix\.os\s*\}\}/);
  assert.equal(ciYaml.includes('MATRIX_OS'), false, 'ci.yml should use ${{ matrix.os }} directly');
});

test('[AC-003] Repository maintains 100% GitHub community health files', () => {
  const requiredCommunityFiles = [
    'CONTRIBUTING.md',
    'CODE_OF_CONDUCT.md',
    'SECURITY.md',
    'CHANGELOG.md',
    'ROADMAP.md',
    'LICENSE',
    '.github/ISSUE_TEMPLATE/bug_report.yml',
    '.github/ISSUE_TEMPLATE/standard_rfc.yml',
    '.github/ISSUE_TEMPLATE/config.yml',
    '.github/PULL_REQUEST_TEMPLATE.md',
  ];
  for (const rel of requiredCommunityFiles) {
    const abs = path.join(REPO_ROOT, rel);
    assert.ok(fs.existsSync(abs), `Missing community health file: ${rel}`);
    assert.ok(fs.readFileSync(abs, 'utf8').trim().length > 0, `Empty community health file: ${rel}`);
  }
});

test('[BR-CORE-002 / AC-004] Bilingual README.md & README.zh-CN.md cross-link with core sections and BUGFIX example four-piece', () => {
  const enReadme = fs.readFileSync(path.join(REPO_ROOT, 'README.md'), 'utf8');
  const zhReadme = fs.readFileSync(path.join(REPO_ROOT, 'README.zh-CN.md'), 'utf8');

  assert.match(enReadme, /README\.zh-CN\.md/);
  assert.match(zhReadme, /README\.md/);
  assert.match(enReadme, /What This Is & What This Is NOT/);
  assert.match(enReadme, /Comparison with Other Open-Source Frameworks/);
  assert.match(enReadme, /Fault-Injection Walkthrough/);
  assert.match(zhReadme, /它是什么/);
  assert.match(zhReadme, /横向对比/);
  assert.match(zhReadme, /故障注入/);

  for (const f of ['spec.md', 'plan.md', 'verification.md', 'delivery-pack.md']) {
    const abs = path.join(REPO_ROOT, 'specs', '_examples', 'BUGFIX-2026-EXAMPLE-01', f);
    assert.ok(fs.existsSync(abs), `Missing BUGFIX-2026-EXAMPLE-01/${f}`);
  }
});
