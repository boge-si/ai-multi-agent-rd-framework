#!/usr/bin/env node
/**
 * Enterprise Multi-Agent Governance & Spec Read-Only Harness (Generic Config-Driven Engine)
 *
 * Pure Node.js standard library only (node:fs, node:path, node:url, node:crypto).
 * - Zero third-party dependencies
 * - Zero child_process / git / external commands
 * - Zero network access
 * - Zero filesystem writes (strictly read-only, outputs to stdout/stderr)
 *
 * Exit codes:
 *   0 = All 4 gates passed
 *   1 = Governance / redline / link / rule / spec violations found
 *   2 = Fatal harness error (missing config/baseline manifest, read error, invalid CLI args)
 *
 * Usage:
 *   node scripts/harness/check-governance-and-specs.mjs
 *   node scripts/harness/check-governance-and-specs.mjs --config scripts/harness/harness.config.json
 *   node scripts/harness/check-governance-and-specs.mjs --spec specs/_examples/REQ-2026-EXAMPLE-01
 *   node scripts/harness/check-governance-and-specs.mjs --json
 *   node scripts/harness/check-governance-and-specs.mjs --github
 */

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import crypto from 'node:crypto';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const DEFAULT_CONFIG_PATH = path.join(__dirname, 'harness.config.json');

class HarnessFatalError extends Error {
  constructor(message) {
    super(message);
    this.name = 'HarnessFatalError';
  }
}

function toPosix(p) {
  return p.split(path.sep).join('/');
}

function normalizeLF(text) {
  return text.replace(/\r\n/g, '\n').replace(/\r/g, '\n');
}

function sha256LF(text) {
  return crypto.createHash('sha256').update(normalizeLF(text), 'utf8').digest('hex');
}

function createRepoContext(configAbsPath) {
  if (!fs.existsSync(configAbsPath)) {
    throw new HarnessFatalError(`Harness config file not found: ${configAbsPath}`);
  }
  let raw;
  try {
    raw = JSON.parse(fs.readFileSync(configAbsPath, 'utf8'));
  } catch (err) {
    throw new HarnessFatalError(`Invalid JSON in harness config (${configAbsPath}): ${err.message}`);
  }
  if (!raw || typeof raw !== 'object') {
    throw new HarnessFatalError(`Malformed harness config (${configAbsPath}): expected JSON object`);
  }

  const repoRoot = raw.repoRoot
    ? path.resolve(path.dirname(configAbsPath), raw.repoRoot)
    : path.resolve(__dirname, '../..');

  if (!fs.existsSync(repoRoot) || !fs.statSync(repoRoot).isDirectory()) {
    throw new HarnessFatalError(`Resolved repoRoot does not exist or is not a directory: ${repoRoot}`);
  }

  const requiredStringFields = ['projectName', 'businessRulesIndex', 'businessRulesModulesDir', 'specsDir'];
  for (const field of requiredStringFields) {
    if (typeof raw[field] !== 'string' || !raw[field].trim()) {
      throw new HarnessFatalError(`Harness config missing required string field '${field}'`);
    }
  }

  const secretPatterns = [];
  if (Array.isArray(raw.secretPatterns)) {
    for (const pat of raw.secretPatterns) {
      if (!pat || typeof pat.id !== 'string' || typeof pat.pattern !== 'string') {
        throw new HarnessFatalError(`Invalid secretPatterns entry in harness config`);
      }
      try {
        secretPatterns.push({
          id: pat.id,
          label: pat.label || pat.id,
          regex: new RegExp(pat.pattern, typeof pat.flags === 'string' ? pat.flags : ''),
        });
      } catch (err) {
        throw new HarnessFatalError(`Invalid regex for secret pattern '${pat.id}': ${err.message}`);
      }
    }
  }

  const protectedReferenceFiles = [];
  if (Array.isArray(raw.protectedReferenceFiles)) {
    for (const item of raw.protectedReferenceFiles) {
      if (typeof item === 'string' && item.trim()) {
        protectedReferenceFiles.push({ path: item.trim(), mode: 'nonEmpty', description: item.trim() });
      } else if (item && typeof item === 'object' && typeof item.path === 'string' && item.path.trim()) {
        const mode = item.mode || 'nonEmpty';
        if (!['nonEmpty', 'sha256', 'prefixLinesSha256'].includes(mode)) {
          throw new HarnessFatalError(
            `Unsupported protectedReferenceFiles mode '${mode}' for '${item.path}'`
          );
        }
        if ((mode === 'sha256' || mode === 'prefixLinesSha256') && !/^[0-9a-f]{64}$/i.test(item.sha256 || '')) {
          throw new HarnessFatalError(
            `protectedReferenceFiles '${item.path}' with mode '${mode}' requires a valid 64-hex sha256`
          );
        }
        if (mode === 'prefixLinesSha256' && (!Number.isInteger(item.lines) || item.lines <= 0)) {
          throw new HarnessFatalError(
            `protectedReferenceFiles '${item.path}' with mode 'prefixLinesSha256' requires positive integer 'lines'`
          );
        }
        protectedReferenceFiles.push({
          path: item.path.trim(),
          mode,
          sha256: item.sha256 ? item.sha256.toLowerCase() : undefined,
          lines: item.lines,
          description: item.description || item.path.trim(),
        });
      } else {
        throw new HarnessFatalError(`Malformed protectedReferenceFiles entry in harness config`);
      }
    }
  }

  const configRel = toPosix(path.relative(repoRoot, configAbsPath));
  const secretScanExcludedRelPaths = new Set(
    Array.isArray(raw.secretScanExcludedRelPaths) ? raw.secretScanExcludedRelPaths : []
  );
  if (!configRel.startsWith('..') && !path.isAbsolute(configRel)) {
    secretScanExcludedRelPaths.add(configRel);
  }

  const config = Object.freeze({
    schemaVersion: raw.schemaVersion || '1.0',
    projectName: raw.projectName,
    configPath: configAbsPath,
    repoRoot,
    sqlDir: typeof raw.sqlDir === 'string' ? raw.sqlDir : null,
    sqlBaselineManifest: typeof raw.sqlBaselineManifest === 'string' && raw.sqlBaselineManifest.trim()
      ? raw.sqlBaselineManifest.trim()
      : null,
    businessRulesIndex: raw.businessRulesIndex.trim(),
    businessRulesModulesDir: raw.businessRulesModulesDir.trim(),
    specsDir: raw.specsDir.trim(),
    specsSkipDirs: Object.freeze(Array.isArray(raw.specsSkipDirs) ? raw.specsSkipDirs : ['_templates']),
    specsContainerDirs: Object.freeze(Array.isArray(raw.specsContainerDirs) ? raw.specsContainerDirs : ['_examples']),
    protectedReferenceFiles: Object.freeze(protectedReferenceFiles),
    ignoredWalkDirs: new Set(
      Array.isArray(raw.ignoredWalkDirs)
        ? raw.ignoredWalkDirs
        : ['.git', 'node_modules', 'target', 'dist', '.idea', '.vscode', 'build', 'out', 'coverage']
    ),
    secretScanExcludedRelPaths,
    binaryExtensions: new Set(
      Array.isArray(raw.binaryExtensions) ? raw.binaryExtensions.map((e) => e.toLowerCase()) : []
    ),
    maxSecretScanFileBytes:
      Number.isInteger(raw.maxSecretScanFileBytes) && raw.maxSecretScanFileBytes > 0
        ? raw.maxSecretScanFileBytes
        : 2 * 1024 * 1024,
    secretPatterns: Object.freeze(secretPatterns),
    boundaryDisclaimer:
      typeof raw.boundaryDisclaimer === 'string' && raw.boundaryDisclaimer.trim()
        ? raw.boundaryDisclaimer.trim()
        : '本脚本仅验证文档契约、生产红线与结构化追溯完整性，不替代 QA 断言有效性的独立人工复核及 Reviewer 的语义审查。',
  });

  const dirEntriesCache = new Map();
  const headingSlugCache = new Map();

  function relFromRoot(absPath) {
    return toPosix(path.relative(config.repoRoot, absPath));
  }

  function safeReadUtf8(absPath, label) {
    try {
      return fs.readFileSync(absPath, 'utf8');
    } catch (err) {
      throw new HarnessFatalError(`Cannot read ${label} (${relFromRoot(absPath)}): ${err.message}`);
    }
  }

  function getDirEntrySet(absDir) {
    if (dirEntriesCache.has(absDir)) return dirEntriesCache.get(absDir);
    let set;
    try {
      set = new Set(fs.readdirSync(absDir));
    } catch {
      set = null;
    }
    dirEntriesCache.set(absDir, set);
    return set;
  }

  /**
   * Case-sensitive path existence check (essential on Windows case-insensitive filesystems).
   */
  function checkExactCasePath(absTarget) {
    const rel = path.relative(config.repoRoot, absTarget);
    if (rel.startsWith('..') || path.isAbsolute(rel)) {
      return { exists: false, exactCase: false, reason: 'Path escapes repository root' };
    }
    if (!fs.existsSync(absTarget)) {
      return { exists: false, exactCase: false, reason: 'Target file or directory does not exist' };
    }
    if (rel === '') {
      return { exists: true, exactCase: true };
    }
    const parts = rel.split(path.sep);
    let cur = config.repoRoot;
    for (const part of parts) {
      const entries = getDirEntrySet(cur);
      if (!entries) {
        return { exists: false, exactCase: false, reason: `Cannot inspect parent directory ${relFromRoot(cur)}` };
      }
      if (!entries.has(part)) {
        const actual = [...entries].find((e) => e.toLowerCase() === part.toLowerCase());
        return {
          exists: true,
          exactCase: false,
          reason: actual
            ? `Case mismatch: linked '${part}' but filesystem has '${actual}'`
            : `Entry '${part}' not found in ${relFromRoot(cur)}`,
        };
      }
      cur = path.join(cur, part);
    }
    return { exists: true, exactCase: true };
  }

  /**
   * Recursively walk repository files without external tools.
   */
  function walkFiles(startAbsDir, filterFn) {
    const results = [];
    function visit(dir) {
      let entries;
      try {
        entries = fs.readdirSync(dir, { withFileTypes: true });
      } catch (err) {
        throw new HarnessFatalError(`Cannot read directory ${relFromRoot(dir)}: ${err.message}`);
      }
      entries.sort((a, b) => a.name.localeCompare(b.name));
      for (const entry of entries) {
        if (entry.isDirectory()) {
          if (config.ignoredWalkDirs.has(entry.name)) continue;
          visit(path.join(dir, entry.name));
        } else if (entry.isFile()) {
          const abs = path.join(dir, entry.name);
          if (!filterFn || filterFn(abs, entry.name)) {
            results.push(abs);
          }
        }
      }
    }
    visit(startAbsDir);
    return results;
  }

  function getMarkdownSlugs(absFile) {
    if (headingSlugCache.has(absFile)) return headingSlugCache.get(absFile);
    const content = normalizeLF(safeReadUtf8(absFile, 'markdown file'));
    const lines = content.split('\n');
    const slugs = new Set();
    const counts = new Map();
    let inFence = false;
    let fenceChar = '';
    let fenceLen = 0;

    for (const line of lines) {
      const fenceMatch = line.match(/^\s*(`{3,}|~{3,})/);
      if (fenceMatch) {
        const marker = fenceMatch[1];
        if (!inFence) {
          inFence = true;
          fenceChar = marker[0];
          fenceLen = marker.length;
        } else if (marker[0] === fenceChar && marker.length >= fenceLen && /^\s*(`{3,}|~{3,})\s*$/.test(line)) {
          inFence = false;
        }
        continue;
      }
      if (inFence) continue;
      const hMatch = line.match(/^#{1,6}\s+(.+)$/);
      if (!hMatch) continue;
      const base = gfmSlug(hMatch[1]);
      if (!base) continue;
      const prev = counts.get(base) || 0;
      const slug = prev === 0 ? base : `${base}-${prev}`;
      counts.set(base, prev + 1);
      slugs.add(slug);
    }
    headingSlugCache.set(absFile, slugs);
    return slugs;
  }

  return {
    config,
    relFromRoot,
    safeReadUtf8,
    checkExactCasePath,
    walkFiles,
    getMarkdownSlugs,
  };
}

/**
 * GitHub Flavored Markdown (GFM) heading slugifier.
 */
function stripInlineMarkdown(headingText) {
  let s = headingText.trim();
  s = s.replace(/\s+#+\s*$/, '');
  s = s.replace(/!\[([^\]]*)\]\([^)]*\)/g, '$1');
  s = s.replace(/\[([^\]]*)\]\([^)]*\)/g, '$1');
  s = s.replace(/<\/?[A-Za-z][^>]*>/g, '');
  s = s.replace(/`([^`]*)`/g, '$1');
  s = s.replace(/[*~]/g, '');
  s = s.replace(/(^|[\s(（【])__([^_]+)__(?=$|[\s)）】.,，。:;：；])/g, '$1$2');
  s = s.replace(/(^|[\s(（【])_([^_\s]+)_(?=$|[\s)）】.,，。:;：；])/g, '$1$2');
  return s.trim();
}

function gfmSlug(rawHeading) {
  const plain = stripInlineMarkdown(rawHeading).toLowerCase();
  const cleaned = plain.replace(/[^\p{L}\p{M}\p{N} \-_]/gu, '');
  return cleaned.replace(/ /g, '-');
}

/**
 * P2-2: Split a Markdown table row on unescaped `|` characters and unescape `\|` -> `|`.
 * Avoids column misalignment when table cells contain escaped pipes (e.g. `=CMD\|...`).
 */
function splitMarkdownTableRow(trimmedLine) {
  if (!trimmedLine.startsWith('|')) return null;
  let inner = trimmedLine.slice(1);
  // Strip trailing unescaped pipe if present
  let trailingBackslashes = 0;
  for (let k = inner.length - 2; k >= 0 && inner[k] === '\\'; k--) {
    trailingBackslashes++;
  }
  if (inner.endsWith('|') && trailingBackslashes % 2 === 0) {
    inner = inner.slice(0, -1);
  }

  const cells = [];
  let current = '';
  let i = 0;
  while (i < inner.length) {
    const ch = inner[i];
    if (ch === '\\' && i + 1 < inner.length) {
      const next = inner[i + 1];
      if (next === '|') {
        current += '|';
        i += 2;
        continue;
      }
      if (next === '\\') {
        current += '\\\\';
        i += 2;
        continue;
      }
    }
    if (ch === '|') {
      cells.push(current.trim());
      current = '';
      i++;
      continue;
    }
    current += ch;
    i++;
  }
  cells.push(current.trim());
  return cells;
}

/**
 * P2-5: Extract Markdown inline links `[label](target)`, reference link definitions
 * `[label]: target`, and local HTML `<a href="target">` links while skipping fenced
 * code blocks and inline code spans.
 */
function extractMarkdownLinks(content) {
  const lines = normalizeLF(content).split('\n');
  const links = [];
  let inFence = false;
  let fenceChar = '';
  let fenceLen = 0;

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    const fenceMatch = line.match(/^\s*(`{3,}|~{3,})/);
    if (fenceMatch) {
      const marker = fenceMatch[1];
      if (!inFence) {
        inFence = true;
        fenceChar = marker[0];
        fenceLen = marker.length;
      } else if (marker[0] === fenceChar && marker.length >= fenceLen && /^\s*(`{3,}|~{3,})\s*$/.test(line)) {
        inFence = false;
      }
      continue;
    }
    if (inFence) continue;

    // 1. Markdown reference-style link definitions: [label]: target "optional title"
    // Exclude footnote definitions [^note]: ...
    const refDefMatch = line.match(
      /^\s*\[([^\^\]][^\]]*)\]:\s*(<[^>]+>|[^\s]+)(?:\s+(?:"[^"]*"|'[^']*'|\([^)]*\)))?\s*$/
    );
    if (refDefMatch) {
      const rawTarget = refDefMatch[2].trim();
      if (rawTarget) {
        links.push({ line: i + 1, target: rawTarget, kind: 'reference' });
      }
      continue;
    }

    // Mask inline code spans (`...`) with spaces to preserve line parsing without false links
    const masked = line.replace(/`+[^`]*`+/g, (m) => ' '.repeat(m.length));

    // 2. Inline Markdown links [label](target) with balanced parentheses support
    let pos = 0;
    while (pos < masked.length) {
      const openBracket = masked.indexOf('[', pos);
      if (openBracket === -1) break;
      const closeBracket = masked.indexOf(']', openBracket + 1);
      if (closeBracket === -1) break;
      if (masked[closeBracket + 1] !== '(') {
        pos = closeBracket + 1;
        continue;
      }
      let depth = 0;
      let j = closeBracket + 2;
      while (j < masked.length) {
        const ch = masked[j];
        if (ch === '\\') {
          j += 2;
          continue;
        }
        if (ch === '(') depth++;
        else if (ch === ')') {
          if (depth === 0) break;
          depth--;
        }
        j++;
      }
      if (j < masked.length && masked[j] === ')') {
        const rawTarget = masked.slice(closeBracket + 2, j).trim();
        if (rawTarget) {
          links.push({ line: i + 1, target: rawTarget, kind: 'inline' });
        }
        pos = j + 1;
      } else {
        pos = closeBracket + 2;
      }
    }

    // 3. HTML <a ... href="..."> / <a ... href='...'> local links
    for (const htmlMatch of masked.matchAll(/<a\b[^>]*?\bhref\s*=\s*(?:"([^"]*)"|'([^']*)')/gi)) {
      const rawTarget = (htmlMatch[1] ?? htmlMatch[2] ?? '').trim();
      if (rawTarget) {
        links.push({ line: i + 1, target: rawTarget, kind: 'html' });
      }
    }
  }
  return links;
}

function parseLinkTarget(rawTarget) {
  let target = rawTarget.trim();
  if (target.startsWith('<') && target.includes('>')) {
    target = target.slice(1, target.indexOf('>'));
  } else {
    const titleMatch = target.match(/^(\S+)\s+["'(]/);
    if (titleMatch) target = titleMatch[1];
  }
  if (
    !target ||
    /^(?:https?:|mailto:|tel:|data:|javascript:|file:|conversation:)/i.test(target)
  ) {
    return null;
  }
  const hashIdx = target.indexOf('#');
  let filePart = hashIdx === -1 ? target : target.slice(0, hashIdx);
  let anchorPart = hashIdx === -1 ? '' : target.slice(hashIdx + 1);

  const qIdx = filePart.indexOf('?');
  if (qIdx !== -1) filePart = filePart.slice(0, qIdx);

  try {
    filePart = decodeURIComponent(filePart);
  } catch {
    // Keep original if not valid percent encoding
  }
  try {
    anchorPart = decodeURIComponent(anchorPart);
  } catch {
    // Keep original
  }
  return { filePart, anchorPart };
}

/**
 * P2-3: Detect all-zero or obviously repeated/sequential placeholder 40-char Commit SHAs
 * in formal (non-example) REQ-* / BUG-* verification reports.
 */
function isPlaceholderSha(sha) {
  const s = sha.toLowerCase();
  // All identical characters (e.g. 0000...0000, aaaa...aaaa)
  if (/^([0-9a-f])\1{39}$/.test(s)) return true;
  // Long run (>= 16) of the same character (e.g. a1b2c3d000000000000000000000000000000000)
  if (/([0-9a-f])\1{15,}/.test(s)) return true;
  // Repeated short block (e.g. deadbeefdeadbeef..., 1234567812345678..., abcdabcd...)
  if (/^([0-9a-f]{2,8})\1{3,}/.test(s)) return true;
  // Obvious ascending or descending hex run of length >= 10
  const asc = '0123456789abcdef0123456789abcdef';
  const desc = 'fedcba9876543210fedcba9876543210';
  for (let i = 0; i <= s.length - 10; i++) {
    const sub = s.slice(i, i + 10);
    if (asc.includes(sub) || desc.includes(sub)) return true;
  }
  // Extremely low hex diversity (<= 4 distinct characters across 40 hex digits)
  if (new Set(s).size <= 4) return true;
  return false;
}

/**
 * GATE 1: Production Redline Protection
 *  1A: Frozen historical SQL SHA-256 baseline manifest check (optional for greenfield projects)
 *  1B: Plaintext private key / high-risk credential leak scan
 *  1C (P2-4): Protected reference files deterministic integrity check (sha256 / prefixLinesSha256 / nonEmpty)
 */
function runGate1(ctx) {
  const { config, relFromRoot, safeReadUtf8, checkExactCasePath, walkFiles } = ctx;
  const issues = [];

  // 1A: Frozen SQL baseline manifest check
  let frozenSqlChecked = 0;
  let frozenRangeLabel = 'N/A (disabled)';
  if (config.sqlBaselineManifest) {
    const manifestAbs = path.join(config.repoRoot, config.sqlBaselineManifest);
    if (!fs.existsSync(manifestAbs)) {
      throw new HarnessFatalError(
        `Frozen SQL baseline manifest is missing: ${config.sqlBaselineManifest}`
      );
    }

    let manifest;
    try {
      manifest = JSON.parse(safeReadUtf8(manifestAbs, 'SQL baseline manifest'));
    } catch (err) {
      if (err instanceof HarnessFatalError) throw err;
      throw new HarnessFatalError(
        `Invalid JSON in SQL baseline manifest (${config.sqlBaselineManifest}): ${err.message}`
      );
    }

    if (
      !manifest ||
      !Array.isArray(manifest.migrations) ||
      manifest.migrations.length === 0 ||
      !manifest.frozenRange
    ) {
      throw new HarnessFatalError(
        `Malformed SQL baseline manifest (${config.sqlBaselineManifest}): missing migrations or frozenRange`
      );
    }

    if (!config.sqlDir) {
      throw new HarnessFatalError(`Harness config specifies sqlBaselineManifest without sqlDir`);
    }
    const sqlDirAbs = path.join(config.repoRoot, config.sqlDir);
    if (!fs.existsSync(sqlDirAbs) || !fs.statSync(sqlDirAbs).isDirectory()) {
      throw new HarnessFatalError(`SQL migration directory missing: ${config.sqlDir}`);
    }

    const actualSqlFiles = fs.readdirSync(sqlDirAbs);
    const actualSqlSet = new Set(actualSqlFiles);
    const baselineFileSet = new Set();
    const minVer = manifest.frozenRange.minVersion;
    const maxVer = manifest.frozenRange.maxVersion;
    frozenSqlChecked = manifest.migrations.length;
    frozenRangeLabel = `V${minVer}~V${maxVer}`;

    for (const item of manifest.migrations) {
      baselineFileSet.add(item.file);
      const absSql = path.join(sqlDirAbs, item.file);
      if (!actualSqlSet.has(item.file)) {
        const caseMatch = actualSqlFiles.find((f) => f.toLowerCase() === item.file.toLowerCase());
        issues.push({
          gate: 'Gate 1',
          code: 'SQL_BASELINE_MISSING_OR_RENAMED',
          file: `${config.sqlDir}/${item.file}`,
          message: caseMatch
            ? `Frozen migration V${item.version} filename case mismatch: expected '${item.file}', found '${caseMatch}'`
            : `Frozen historical migration missing or renamed: ${item.file} (V${item.version})`,
        });
        continue;
      }
      const content = safeReadUtf8(absSql, `SQL migration ${item.file}`);
      const actualHash = sha256LF(content);
      if (actualHash !== item.sha256) {
        issues.push({
          gate: 'Gate 1',
          code: 'SQL_BASELINE_MODIFIED',
          file: `${config.sqlDir}/${item.file}`,
          message: `Frozen migration V${item.version} content tampered (expected sha256 ${item.sha256.slice(0, 12)}..., got ${actualHash.slice(0, 12)}...)`,
        });
      }
    }

    for (const fname of actualSqlFiles) {
      const m = fname.match(/^V(\d+)__.*\.sql$/i);
      if (!m) continue;
      const ver = parseInt(m[1], 10);
      if (ver >= minVer && ver <= maxVer && !baselineFileSet.has(fname)) {
        issues.push({
          gate: 'Gate 1',
          code: 'SQL_FROZEN_RANGE_EXTRA_FILE',
          file: `${config.sqlDir}/${fname}`,
          message: `Unauthorized or duplicate SQL migration inside frozen range V${minVer}~V${maxVer}: ${fname}`,
        });
      }
    }
  }

  // 1B: Plaintext credential / private key leak scan
  const scanFiles = walkFiles(config.repoRoot, (abs, name) => {
    const ext = path.extname(name).toLowerCase();
    if (config.binaryExtensions.has(ext)) return false;
    const rel = relFromRoot(abs);
    if (config.secretScanExcludedRelPaths.has(rel)) return false;
    return true;
  });

  let scannedFilesCount = 0;
  let skippedLargeFilesCount = 0;
  let skippedNulFilesCount = 0;
  for (const abs of scanFiles) {
    let stat;
    try {
      stat = fs.statSync(abs);
    } catch {
      continue;
    }
    if (stat.size > config.maxSecretScanFileBytes) {
      skippedLargeFilesCount++;
      continue;
    }
    let buf;
    try {
      buf = fs.readFileSync(abs);
    } catch {
      continue;
    }
    if (buf.includes(0)) {
      skippedNulFilesCount++;
      continue;
    }
    scannedFilesCount++;
    const text = normalizeLF(buf.toString('utf8'));
    const lines = text.split('\n');
    const rel = relFromRoot(abs);
    for (let i = 0; i < lines.length; i++) {
      const line = lines[i];
      for (const pat of config.secretPatterns) {
        if (pat.regex.test(line)) {
          issues.push({
            gate: 'Gate 1',
            code: `SECRET_LEAK_${pat.id}`,
            file: `${rel}:${i + 1}`,
            message: `Potential high-risk credential detected (${pat.label}); value redacted per production redline 5`,
          });
        }
      }
    }
  }

  // 1C (P2-4): Protected reference files deterministic integrity check
  let protectedFilesChecked = 0;
  for (const entry of config.protectedReferenceFiles) {
    protectedFilesChecked++;
    const absTarget = path.join(config.repoRoot, entry.path);
    const caseCheck = checkExactCasePath(absTarget);
    if (!caseCheck.exists || !caseCheck.exactCase) {
      issues.push({
        gate: 'Gate 1',
        code: 'PROTECTED_FILE_MISSING',
        file: entry.path,
        message: `Protected reference file missing or case mismatch (${entry.description}): ${caseCheck.reason}`,
      });
      continue;
    }
    const stat = fs.statSync(absTarget);
    if (!stat.isFile()) {
      issues.push({
        gate: 'Gate 1',
        code: 'PROTECTED_FILE_MISSING',
        file: entry.path,
        message: `Protected reference path is not a regular file: ${entry.path}`,
      });
      continue;
    }
    const content = normalizeLF(safeReadUtf8(absTarget, `protected reference file ${entry.path}`));
    if (entry.mode === 'nonEmpty') {
      if (content.trim().length === 0) {
        issues.push({
          gate: 'Gate 1',
          code: 'PROTECTED_FILE_EMPTY',
          file: entry.path,
          message: `Protected reference file is empty (${entry.description})`,
        });
      }
    } else if (entry.mode === 'sha256') {
      const actualHash = sha256LF(content);
      if (actualHash !== entry.sha256) {
        issues.push({
          gate: 'Gate 1',
          code: 'PROTECTED_FILE_MODIFIED',
          file: entry.path,
          message: `Protected read-only file tampered (${entry.description}): expected sha256 ${entry.sha256.slice(0, 12)}..., got ${actualHash.slice(0, 12)}...`,
        });
      }
    } else if (entry.mode === 'prefixLinesSha256') {
      const lines = content.split('\n');
      if (lines.length < entry.lines) {
        issues.push({
          gate: 'Gate 1',
          code: 'PROTECTED_FILE_PREFIX_MODIFIED',
          file: entry.path,
          message: `Protected prefix (${entry.description}) truncated: expected >= ${entry.lines} lines, found ${lines.length}`,
        });
      } else {
        const prefixText = lines.slice(0, entry.lines).join('\n');
        const actualHash = sha256LF(prefixText);
        if (actualHash !== entry.sha256) {
          issues.push({
            gate: 'Gate 1',
            code: 'PROTECTED_FILE_PREFIX_MODIFIED',
            file: `${entry.path}:1-${entry.lines}`,
            message: `Protected lines 1~${entry.lines} tampered (${entry.description}): expected sha256 ${entry.sha256.slice(0, 12)}..., got ${actualHash.slice(0, 12)}...`,
          });
        }
      }
    }
  }

  return {
    id: 'gate1',
    name: 'Gate 1 · 生产红线保护检查（SQL 冻结基线 + 受保护参考文件 + 凭据泄露扫描）',
    passed: issues.length === 0,
    stats: {
      frozenSqlChecked,
      frozenRange: frozenRangeLabel,
      protectedFilesChecked,
      secretScanFilesChecked: scannedFilesCount,
      secretScanSkippedLargeFiles: skippedLargeFilesCount,
      secretScanSkippedBinaryOrNulFiles: skippedNulFilesCount,
    },
    issues,
  };
}

/**
 * GATE 2: Full-repo Markdown relative links (inline, reference, HTML <a>) & GFM heading anchors
 */
function runGate2(ctx) {
  const { config, relFromRoot, safeReadUtf8, checkExactCasePath, walkFiles, getMarkdownSlugs } = ctx;
  const issues = [];
  const mdFiles = walkFiles(config.repoRoot, (_abs, name) => name.toLowerCase().endsWith('.md'));
  let totalLinksChecked = 0;
  let totalAnchorsChecked = 0;
  const linkKinds = { inline: 0, reference: 0, html: 0 };

  for (const absFile of mdFiles) {
    const relFile = relFromRoot(absFile);
    const content = safeReadUtf8(absFile, `markdown file ${relFile}`);
    const links = extractMarkdownLinks(content);

    for (const link of links) {
      const parsed = parseLinkTarget(link.target);
      if (!parsed) continue;
      totalLinksChecked++;
      if (link.kind && Object.prototype.hasOwnProperty.call(linkKinds, link.kind)) {
        linkKinds[link.kind]++;
      }

      const targetAbs = parsed.filePart
        ? path.resolve(path.dirname(absFile), parsed.filePart)
        : absFile;

      const caseCheck = checkExactCasePath(targetAbs);
      if (!caseCheck.exists || !caseCheck.exactCase) {
        issues.push({
          gate: 'Gate 2',
          code: caseCheck.exists ? 'LINK_CASE_MISMATCH' : 'BROKEN_LINK',
          file: `${relFile}:${link.line}`,
          message: `Broken local ${link.kind || 'inline'} link '${link.target}' -> ${caseCheck.reason}`,
        });
        continue;
      }

      if (parsed.anchorPart) {
        totalAnchorsChecked++;
        const stat = fs.statSync(targetAbs);
        if (!stat.isFile() || !targetAbs.toLowerCase().endsWith('.md')) {
          issues.push({
            gate: 'Gate 2',
            code: 'ANCHOR_ON_NON_MARKDOWN',
            file: `${relFile}:${link.line}`,
            message: `Anchor '#${parsed.anchorPart}' points to non-Markdown target '${link.target}'`,
          });
          continue;
        }
        const slugs = getMarkdownSlugs(targetAbs);
        const normalizedAnchor = parsed.anchorPart.toLowerCase();
        if (!slugs.has(normalizedAnchor)) {
          issues.push({
            gate: 'Gate 2',
            code: 'BROKEN_ANCHOR',
            file: `${relFile}:${link.line}`,
            message: `Broken heading anchor '#${parsed.anchorPart}' in '${relFromRoot(targetAbs)}' (raw link: '${link.target}')`,
          });
        }
      }
    }
  }

  return {
    id: 'gate2',
    name: 'Gate 2 · 全仓 Markdown 链接（行内/引用/HTML）与 GFM 标题锚点零死链检查',
    passed: issues.length === 0,
    stats: {
      markdownFilesScanned: mdFiles.length,
      localLinksChecked: totalLinksChecked,
      linkKinds,
      headingAnchorsChecked: totalAnchorsChecked,
    },
    issues,
  };
}

/**
 * GATE 3: Business Rules SSOT global BR-<MOD>-<NNN> uniqueness & INDEX.md consistency
 */
function runGate3(ctx) {
  const { config, relFromRoot, safeReadUtf8 } = ctx;
  const issues = [];
  const indexAbs = path.join(config.repoRoot, config.businessRulesIndex);
  const modulesDirAbs = path.join(config.repoRoot, config.businessRulesModulesDir);

  if (!fs.existsSync(indexAbs)) {
    throw new HarnessFatalError(`Business rules INDEX missing: ${config.businessRulesIndex}`);
  }
  if (!fs.existsSync(modulesDirAbs) || !fs.statSync(modulesDirAbs).isDirectory()) {
    throw new HarnessFatalError(
      `Business rules modules directory missing: ${config.businessRulesModulesDir}`
    );
  }

  const indexContent = normalizeLF(safeReadUtf8(indexAbs, 'business rules INDEX.md'));
  const moduleFiles = fs
    .readdirSync(modulesDirAbs)
    .filter((f) => f.endsWith('.md'))
    .sort();

  const brRegistry = new Map();
  const moduleRuleCounts = {};

  for (const fname of moduleFiles) {
    const modCode = path.basename(fname, '.md');
    const absMod = path.join(modulesDirAbs, fname);
    const relMod = relFromRoot(absMod);
    const lines = normalizeLF(safeReadUtf8(absMod, `module rule file ${relMod}`)).split('\n');
    let modCount = 0;

    for (let i = 0; i < lines.length; i++) {
      const m = lines[i].match(/^###\s+(BR-([A-Z]+)-(\d{3}))\b/);
      if (!m) continue;
      const brId = m[1];
      const prefix = m[2];
      modCount++;

      if (prefix !== modCode) {
        issues.push({
          gate: 'Gate 3',
          code: 'BR_MODULE_PREFIX_MISMATCH',
          file: `${relMod}:${i + 1}`,
          message: `Rule '${brId}' prefix '${prefix}' does not match module file '${fname}'`,
        });
      }

      if (brRegistry.has(brId)) {
        const prev = brRegistry.get(brId);
        issues.push({
          gate: 'Gate 3',
          code: 'BR_DUPLICATE_ID',
          file: `${relMod}:${i + 1}`,
          message: `Duplicate business rule ID '${brId}' (already defined at ${prev.file}:${prev.line})`,
        });
      } else {
        brRegistry.set(brId, { file: relMod, line: i + 1, moduleCode: modCode });
      }
    }

    if (modCount === 0) {
      issues.push({
        gate: 'Gate 3',
        code: 'MODULE_NO_RULES',
        file: relMod,
        message: `Module file '${fname}' defines 0 BR-<MOD>-<NNN> headings`,
      });
    }
    moduleRuleCounts[modCode] = modCount;

    const escapedFname = fname.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const expectedLinkPattern = new RegExp(`\\(modules/${escapedFname}(?:#[^)]+)?\\)`);
    if (!expectedLinkPattern.test(indexContent)) {
      issues.push({
        gate: 'Gate 3',
        code: 'MODULE_NOT_INDEXED',
        file: config.businessRulesIndex,
        message: `Module file 'modules/${fname}' is not indexed in ${config.businessRulesIndex}`,
      });
    }
  }

  const indexedModules = new Set();
  for (const m of indexContent.matchAll(/\(modules\/([A-Za-z0-9_-]+\.md)(?:#[^)]+)?\)/g)) {
    indexedModules.add(m[1]);
  }
  const actualModuleSet = new Set(moduleFiles);
  for (const indexed of indexedModules) {
    if (!actualModuleSet.has(indexed)) {
      issues.push({
        gate: 'Gate 3',
        code: 'INDEX_PHANTOM_MODULE',
        file: config.businessRulesIndex,
        message: `INDEX.md references missing module file 'modules/${indexed}'`,
      });
    }
  }

  return {
    id: 'gate3',
    name: 'Gate 3 · 业务规则库编号唯一性与 INDEX.md 索引一致性检查',
    passed: issues.length === 0,
    stats: {
      moduleFilesCount: moduleFiles.length,
      indexedModulesCount: indexedModules.size,
      uniqueActiveRulesCount: brRegistry.size,
    },
    issues,
    brRegistry,
  };
}

/**
 * Discover Spec directories (either single --spec target or all under specsDir)
 */
function discoverSpecDirs(ctx, specArg) {
  const { config, checkExactCasePath } = ctx;
  if (specArg) {
    const absTarget = path.resolve(config.repoRoot, specArg);
    const check = checkExactCasePath(absTarget);
    if (!check.exists || !fs.statSync(absTarget).isDirectory()) {
      throw new HarnessFatalError(`Specified --spec directory does not exist: ${specArg}`);
    }
    if (!check.exactCase) {
      throw new HarnessFatalError(`Specified --spec path case mismatch: ${check.reason}`);
    }
    return [absTarget];
  }

  const specsRoot = path.join(config.repoRoot, config.specsDir);
  if (!fs.existsSync(specsRoot) || !fs.statSync(specsRoot).isDirectory()) {
    throw new HarnessFatalError(`Specs directory missing: ${config.specsDir}`);
  }

  const found = [];
  const entries = fs.readdirSync(specsRoot, { withFileTypes: true }).sort((a, b) =>
    a.name.localeCompare(b.name)
  );
  for (const entry of entries) {
    if (!entry.isDirectory()) continue;
    if (config.specsSkipDirs.includes(entry.name)) continue;
    const absChild = path.join(specsRoot, entry.name);
    if (config.specsContainerDirs.includes(entry.name)) {
      const subEntries = fs.readdirSync(absChild, { withFileTypes: true }).sort((a, b) =>
        a.name.localeCompare(b.name)
      );
      for (const sub of subEntries) {
        if (sub.isDirectory()) {
          found.push(path.join(absChild, sub.name));
        }
      }
    } else {
      found.push(absChild);
    }
  }
  return found;
}

/**
 * Determine whether a discovered spec directory is an example/demo container spec
 * (where placeholder SHAs are permitted).
 */
function isExampleSpecDir(config, relDir) {
  const specsPrefix = toPosix(config.specsDir).replace(/\/+$/, '');
  for (const container of config.specsContainerDirs) {
    const prefix = `${specsPrefix}/${container}/`;
    if (relDir.startsWith(prefix)) return true;
  }
  return false;
}

/**
 * P2-1 + P2-2: Parse formal AC-xxx definitions, draft BR-xxx declarations,
 * and ALL non-fenced BR-[A-Z]+-\d{3} mentions across the full spec.md document.
 */
function parseSpecContract(specContent) {
  const lines = normalizeLF(specContent).split('\n');
  const acDefs = new Map(); // AC-001 -> lineNumber
  const draftBrIds = new Set(); // Draft BRs declared in §3.2
  const allBrMentions = new Map(); // BR-AI-001 -> first lineNumber anywhere outside fenced code blocks

  let currentHeading = '';
  let inFence = false;
  let fenceChar = '';
  let fenceLen = 0;

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    const fenceMatch = line.match(/^\s*(`{3,}|~{3,})/);
    if (fenceMatch) {
      const marker = fenceMatch[1];
      if (!inFence) {
        inFence = true;
        fenceChar = marker[0];
        fenceLen = marker.length;
      } else if (marker[0] === fenceChar && marker.length >= fenceLen && /^\s*(`{3,}|~{3,})\s*$/.test(line)) {
        inFence = false;
      }
      continue;
    }
    if (inFence) continue;

    const hMatch = line.match(/^(#{2,4})\s+(.+)$/);
    if (hMatch) {
      currentHeading = hMatch[2].trim();
      // Headings themselves may mention a BR-xxx ID
      for (const brMatch of hMatch[2].matchAll(/\b(BR-[A-Z]+-\d{3})\b/g)) {
        if (!allBrMentions.has(brMatch[1])) allBrMentions.set(brMatch[1], i + 1);
      }
      continue;
    }

    const trimmed = line.trim();
    const cells = trimmed.startsWith('|') ? splitMarkdownTableRow(trimmed) : null;

    // Extract structured AC definitions: bullet "- **AC-001...", or table col 0
    const acBullet = line.match(/^\s*[-*]\s+(?:\*\*|`)?(AC-\d{3})\b/);
    let acId = acBullet ? acBullet[1] : null;
    if (!acId && cells && cells.length >= 1) {
      const cleanCol0 = cells[0].replace(/[`*]/g, '').trim();
      const tblAc = cleanCol0.match(/^(AC-\d{3})\b/);
      if (tblAc) acId = tblAc[1];
    }
    if (acId && !acDefs.has(acId)) {
      acDefs.set(acId, i + 1);
    }

    // Track draft BR declarations in §3.2 (拟新增业务规则)
    if (/拟新增|新增.*规则/.test(currentHeading)) {
      if (cells && cells.length >= 1) {
        const cleanCol0 = cells[0].replace(/[`*]/g, '').trim();
        const tblDraft = cleanCol0.match(/^(BR-[A-Z]+-\d{3})\b/);
        if (tblDraft) draftBrIds.add(tblDraft[1]);
      } else {
        const bulletDraft = line.match(/^\s*[-*]\s+(?:\*\*|`)?(BR-[A-Z]+-\d{3})\b/);
        if (bulletDraft) draftBrIds.add(bulletDraft[1]);
      }
    }

    // P2-1: Collect ALL BR-[A-Z]+-\d{3} mentions anywhere in non-fenced spec.md
    for (const brMatch of line.matchAll(/\b(BR-[A-Z]+-\d{3})\b/g)) {
      if (!allBrMentions.has(brMatch[1])) {
        allBrMentions.set(brMatch[1], i + 1);
      }
    }
  }

  return { acDefs, draftBrIds, allBrMentions };
}

/**
 * P2-2 + P2-3: Parse structured TC-... <-> AC-... traceability table rows and
 * dual 40-char Commit SHAs (baseline + reviewed) from verification.md.
 */
function parseVerificationTraceability(verificationContent) {
  const lines = normalizeLF(verificationContent).split('\n');
  const tcRows = [];
  const acToTcs = new Map();
  const baselineShas = [];
  const reviewedShas = [];
  const otherMetaShas = [];

  let inFence = false;
  let fenceChar = '';
  let fenceLen = 0;

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    const fenceMatch = line.match(/^\s*(`{3,}|~{3,})/);
    if (fenceMatch) {
      const marker = fenceMatch[1];
      if (!inFence) {
        inFence = true;
        fenceChar = marker[0];
        fenceLen = marker.length;
      } else if (marker[0] === fenceChar && marker.length >= fenceLen && /^\s*(`{3,}|~{3,})\s*$/.test(line)) {
        inFence = false;
      }
      continue;
    }
    if (inFence) continue;

    const trimmed = line.trim();
    if (trimmed.startsWith('|')) {
      const cells = splitMarkdownTableRow(trimmed);
      if (cells && cells.length >= 2) {
        // Structured TC traceability row: col 0 is strictly TC-... ID, col 1 maps AC-... / BR-...
        const cleanCol0 = cells[0].replace(/[`*]/g, '').trim();
        const tcMatch = cleanCol0.match(/^(TC-[A-Z0-9-]+-\d{3})$/);
        if (tcMatch) {
          const tcId = tcMatch[1];
          const mappingCell = cells[1];
          const mappedAcs = [...new Set([...mappingCell.matchAll(/\b(AC-\d{3})\b/g)].map((m) => m[1]))];
          const mappedBrs = [...new Set([...mappingCell.matchAll(/\b(BR-[A-Z]+-\d{3})\b/g)].map((m) => m[1]))];
          tcRows.push({ line: i + 1, tcId, mappedAcs, mappedBrs });
          for (const acId of mappedAcs) {
            if (!acToTcs.has(acId)) acToTcs.set(acId, new Set());
            acToTcs.get(acId).add(tcId);
          }
        }

        // P2-3: Metadata table rows recording baseline & reviewed 40-char Commit SHAs
        if (/SHA|Commit/i.test(cleanCol0)) {
          for (const shaMatch of cells[1].matchAll(/\b([0-9a-f]{40})\b/gi)) {
            const record = { line: i + 1, sha: shaMatch[1], field: cleanCol0 };
            if (/基线|base/i.test(cleanCol0)) {
              baselineShas.push(record);
            } else if (/被审|待审|审查|head|target|reviewed/i.test(cleanCol0)) {
              reviewedShas.push(record);
            } else {
              otherMetaShas.push(record);
            }
          }
        }
      }
    }
  }

  return {
    tcRows,
    acToTcs,
    baselineShas,
    reviewedShas,
    otherMetaShas,
    totalMetaShas: baselineShas.length + reviewedShas.length + otherMetaShas.length,
  };
}

/**
 * GATE 4: Spec four-piece structure, full-text BR reconciliation, structured AC -> TC coverage,
 * and dual 40-char Commit SHA (baseline + reviewed) & non-placeholder enforcement.
 */
function runGate4(ctx, specArg, brRegistry) {
  const { config, relFromRoot, safeReadUtf8, checkExactCasePath } = ctx;
  const issues = [];
  const specDirs = discoverSpecDirs(ctx, specArg);
  const specSummaries = [];

  for (const absDir of specDirs) {
    const relDir = relFromRoot(absDir);
    const isExample = isExampleSpecDir(config, relDir);
    const issuesStart = issues.length;
    const requiredFiles = ['spec.md', 'plan.md', 'verification.md'];
    const missingFiles = [];

    for (const fname of requiredFiles) {
      const check = checkExactCasePath(path.join(absDir, fname));
      if (!check.exists || !check.exactCase) {
        missingFiles.push(fname);
        issues.push({
          gate: 'Gate 4',
          code: 'SPEC_REQUIRED_FILE_MISSING',
          file: `${relDir}/${fname}`,
          message: `Required spec artifact missing or case mismatch: ${relDir}/${fname} (${check.reason})`,
        });
      }
    }

    if (missingFiles.includes('spec.md') || missingFiles.includes('verification.md')) {
      specSummaries.push({
        specDir: relDir,
        isExample,
        acCount: 0,
        acCoveredCount: 0,
        allBrMentionCount: 0,
        draftBrCount: 0,
        tcRowCount: 0,
        baselineShaCount: 0,
        reviewedShaCount: 0,
        commitShaCount: 0,
        passed: false,
      });
      continue;
    }

    const specContent = safeReadUtf8(path.join(absDir, 'spec.md'), `${relDir}/spec.md`);
    const verContent = safeReadUtf8(path.join(absDir, 'verification.md'), `${relDir}/verification.md`);

    const { acDefs, draftBrIds, allBrMentions } = parseSpecContract(specContent);
    const {
      tcRows,
      acToTcs,
      baselineShas,
      reviewedShas,
      totalMetaShas,
    } = parseVerificationTraceability(verContent);

    if (acDefs.size === 0) {
      issues.push({
        gate: 'Gate 4',
        code: 'SPEC_NO_AC_DEFINED',
        file: `${relDir}/spec.md`,
        message: `No structured AC-xxx acceptance criteria found in ${relDir}/spec.md`,
      });
    }

    // P2-1: Reconcile EVERY BR-[A-Z]+-\d{3} mention in spec.md against (active rules ∪ draft BRs)
    for (const [brId, lineNo] of allBrMentions.entries()) {
      if (draftBrIds.has(brId)) continue;
      if (!brRegistry.has(brId)) {
        issues.push({
          gate: 'Gate 4',
          code: 'SPEC_UNKNOWN_BR_REFERENCE',
          file: `${relDir}/spec.md:${lineNo}`,
          message: `Phantom business rule reference '${brId}' is neither in ${config.businessRulesModulesDir} nor declared as a draft BR in §3.2`,
        });
      }
    }

    // Verify every AC-xxx is covered in at least one structured TC-... traceability table row
    let coveredCount = 0;
    for (const [acId, lineNo] of acDefs.entries()) {
      const mapped = acToTcs.get(acId);
      if (!mapped || mapped.size === 0) {
        issues.push({
          gate: 'Gate 4',
          code: 'AC_NOT_COVERED_IN_TC_TABLE',
          file: `${relDir}/verification.md`,
          message: `Acceptance criterion '${acId}' (defined at spec.md:${lineNo}) is NOT mapped to any structured TC-... row in verification.md traceability table`,
        });
      } else {
        coveredCount++;
      }
    }

    // P2-3: Require BOTH baseline & reviewed 40-char Commit SHAs in verification.md metadata
    if (baselineShas.length === 0) {
      issues.push({
        gate: 'Gate 4',
        code: 'MISSING_BASELINE_40_CHAR_SHA',
        file: `${relDir}/verification.md`,
        message: `Missing 40-character baseline Commit SHA (基线 Commit SHA) in verification.md metadata table`,
      });
    }
    if (reviewedShas.length === 0) {
      issues.push({
        gate: 'Gate 4',
        code: 'MISSING_REVIEWED_40_CHAR_SHA',
        file: `${relDir}/verification.md`,
        message: `Missing 40-character reviewed Commit SHA (被审 Commit SHA) in verification.md metadata table`,
      });
    }

    // P2-3: Reject placeholder/all-zero/repeated SHAs on formal (non-_examples) spec directories
    if (!isExample) {
      for (const rec of [...baselineShas, ...reviewedShas]) {
        if (isPlaceholderSha(rec.sha)) {
          issues.push({
            gate: 'Gate 4',
            code: 'PLACEHOLDER_COMMIT_SHA',
            file: `${relDir}/verification.md:${rec.line}`,
            message: `Placeholder/synthetic Commit SHA '${rec.sha}' is forbidden in formal spec metadata field '${rec.field}'`,
          });
        }
      }
    }

    specSummaries.push({
      specDir: relDir,
      isExample,
      acCount: acDefs.size,
      acCoveredCount: coveredCount,
      allBrMentionCount: allBrMentions.size,
      draftBrCount: draftBrIds.size,
      tcRowCount: tcRows.length,
      baselineShaCount: baselineShas.length,
      reviewedShaCount: reviewedShas.length,
      commitShaCount: totalMetaShas,
      passed: issues.length === issuesStart,
    });
  }

  return {
    id: 'gate4',
    name: 'Gate 4 · Spec 结构、全文 BR 对账、结构化 AC -> TC 追溯及双 40 位 SHA 检查',
    passed: issues.length === 0,
    stats: {
      specsChecked: specSummaries.length,
      specs: specSummaries,
    },
    issues,
  };
}

function parseCliArgs(argv) {
  const args = { spec: null, config: null, json: false, github: false, help: false };
  for (let i = 0; i < argv.length; i++) {
    const token = argv[i];
    if (token === '--json') {
      args.json = true;
    } else if (token === '--github') {
      args.github = true;
    } else if (token === '--help' || token === '-h') {
      args.help = true;
    } else if (token === '--spec') {
      if (i + 1 >= argv.length || argv[i + 1].startsWith('-')) {
        throw new HarnessFatalError('Missing directory argument after --spec');
      }
      args.spec = argv[++i];
    } else if (token.startsWith('--spec=')) {
      const val = token.slice('--spec='.length);
      if (!val) throw new HarnessFatalError('Empty directory argument for --spec=');
      args.spec = val;
    } else if (token === '--config') {
      if (i + 1 >= argv.length || argv[i + 1].startsWith('-')) {
        throw new HarnessFatalError('Missing file path argument after --config');
      }
      args.config = argv[++i];
    } else if (token.startsWith('--config=')) {
      const val = token.slice('--config='.length);
      if (!val) throw new HarnessFatalError('Empty file path argument for --config=');
      args.config = val;
    } else {
      throw new HarnessFatalError(`Unknown CLI option: ${token}`);
    }
  }
  return args;
}

function resolveConfigPath(configArg) {
  if (!configArg) return DEFAULT_CONFIG_PATH;
  const fromCwd = path.resolve(process.cwd(), configArg);
  if (fs.existsSync(fromCwd)) return fromCwd;
  const fromRepo = path.resolve(__dirname, '../..', configArg);
  if (fs.existsSync(fromRepo)) return fromRepo;
  return fromCwd;
}

function printHumanReport(report) {
  const lines = [];
  lines.push('========================================================================');
  lines.push(` Governance & Spec Read-Only Harness | ${report.project}`);
  lines.push(` Mode: ${report.mode} | Pure Node Built-ins (Read-Only, Zero Subprocess)`);
  lines.push(` Config: ${report.configPath}`);
  lines.push('========================================================================');
  for (const gate of report.gates) {
    const badge = gate.passed ? '[PASS]' : '[FAIL]';
    lines.push(`${badge} ${gate.name}`);
    if (gate.id === 'gate1') {
      lines.push(
        `       SQL frozen baseline: ${gate.stats.frozenSqlChecked} files (${gate.stats.frozenRange}) verified via SHA-256`
      );
      lines.push(
        `       Protected reference files: ${gate.stats.protectedFilesChecked} checked; Secret scan: ${gate.stats.secretScanFilesChecked} text files (skipped: ${gate.stats.secretScanSkippedLargeFiles} >limit, ${gate.stats.secretScanSkippedBinaryOrNulFiles} binary/NUL)`
      );
    } else if (gate.id === 'gate2') {
      const k = gate.stats.linkKinds;
      lines.push(
        `       Markdown scanned: ${gate.stats.markdownFilesScanned} files; Local links: ${gate.stats.localLinksChecked} (inline: ${k.inline}, ref: ${k.reference}, html: ${k.html}); GFM anchors: ${gate.stats.headingAnchorsChecked}`
      );
    } else if (gate.id === 'gate3') {
      lines.push(
        `       Modules: ${gate.stats.moduleFilesCount} files (${gate.stats.indexedModulesCount} indexed); Unique active BR-xxx: ${gate.stats.uniqueActiveRulesCount}`
      );
    } else if (gate.id === 'gate4') {
      lines.push(`       Specs checked: ${gate.stats.specsChecked}`);
      for (const s of gate.stats.specs) {
        const tag = s.isExample ? ' [example]' : '';
        lines.push(
          `         - ${s.specDir}${tag}: AC ${s.acCoveredCount}/${s.acCount} covered via ${s.tcRowCount} TC rows | Full-text BRs: ${s.allBrMentionCount} (Draft: ${s.draftBrCount}) | Dual 40-char SHAs: base=${s.baselineShaCount}, rev=${s.reviewedShaCount}`
        );
      }
    }
    for (const issue of gate.issues) {
      lines.push(`       ! [${issue.code}] ${issue.file} -> ${issue.message}`);
    }
  }
  lines.push('------------------------------------------------------------------------');
  lines.push(
    report.passed
      ? `RESULT: PASS (4/4 gates green, 0 violations, exit code 0)`
      : `RESULT: FAIL (${report.totalIssues} violation(s) detected, exit code 1)`
  );
  lines.push(`NOTE: ${report.boundaryDisclaimer}`);
  lines.push('========================================================================');
  process.stdout.write(lines.join('\n') + '\n');
}

function escapeGitHubAnnotationValue(value) {
  return String(value)
    .replace(/%/g, '%25')
    .replace(/\r/g, '%0D')
    .replace(/\n/g, '%0A');
}

function escapeGitHubAnnotationProperty(value) {
  return escapeGitHubAnnotationValue(value)
    .replace(/:/g, '%3A')
    .replace(/,/g, '%2C');
}

function parseIssueLocation(rawFile) {
  const str = String(rawFile || '');
  const singleLineMatch = str.match(/^(.*):(\d+)$/);
  if (singleLineMatch) {
    return { file: singleLineMatch[1], line: singleLineMatch[2] };
  }
  const rangeMatch = str.match(/^(.*):(\d+)-(\d+)$/);
  if (rangeMatch) {
    return { file: rangeMatch[1], line: rangeMatch[2] };
  }
  return { file: str, line: null };
}

function formatGitHubAnnotations(report) {
  const lines = [];
  for (const gate of report.gates) {
    for (const issue of gate.issues) {
      const loc = parseIssueLocation(issue.file);
      const fileProp = escapeGitHubAnnotationProperty(loc.file);
      const lineProp = loc.line ? `,line=${loc.line}` : '';
      const message = escapeGitHubAnnotationValue(`[${issue.gate}] ${issue.message}`);
      lines.push(`::error file=${fileProp}${lineProp}::${message}`);
    }
  }
  return lines;
}

export function evaluateHarness(options = {}) {
  const configAbsPath = resolveConfigPath(options.config || null);
  const ctx = createRepoContext(configAbsPath);

  const g1 = runGate1(ctx);
  const g2 = runGate2(ctx);
  const g3Full = runGate3(ctx);
  const { brRegistry, ...g3 } = g3Full;
  const g4 = runGate4(ctx, options.spec || null, brRegistry);

  const gates = [g1, g2, g3, g4];
  const totalIssues = gates.reduce((sum, g) => sum + g.issues.length, 0);
  const passed = totalIssues === 0;

  return {
    project: ctx.config.projectName,
    configPath: ctx.relFromRoot(configAbsPath),
    mode: options.spec ? `spec (${options.spec})` : 'full-repository',
    passed,
    exitCode: passed ? 0 : 1,
    totalIssues,
    boundaryDisclaimer: ctx.config.boundaryDisclaimer,
    gates,
  };
}

export function runHarnessCli(argv) {
  let cli;
  try {
    cli = parseCliArgs(argv);
  } catch (err) {
    process.stderr.write(`[HARNESS ERROR] ${err.message}\n`);
    return 2;
  }

  if (cli.help) {
    process.stdout.write(
      [
        'Usage:',
        '  node scripts/harness/check-governance-and-specs.mjs [--config <path>] [--spec <dir>] [--json] [--github]',
        '',
        'Options:',
        '  --config <path>  Path to harness.config.json (default: scripts/harness/harness.config.json)',
        '  --spec <dir>     Validate a single Spec directory (relative to repoRoot)',
        '  --json           Output structured JSON report to stdout (read-only, zero disk writes)',
        '  --github         Emit GitHub Actions ::error annotations for each violation',
        '  -h, --help       Show this help message',
        '',
        'Exit codes:',
        '  0 = All 4 gates passed',
        '  1 = One or more governance/spec violations found',
        '  2 = Fatal error (missing config/baseline manifest, unreadable file, invalid CLI args)',
      ].join('\n') + '\n'
    );
    return 0;
  }

  let projectName = 'unknown';
  try {
    const report = evaluateHarness({ config: cli.config, spec: cli.spec });
    projectName = report.project;

    if (cli.json) {
      process.stdout.write(JSON.stringify(report, null, 2) + '\n');
    } else {
      printHumanReport(report);
      if (cli.github) {
        const annotations = formatGitHubAnnotations(report);
        if (annotations.length > 0) {
          process.stdout.write(annotations.join('\n') + '\n');
        }
      }
    }
    return report.exitCode;
  } catch (err) {
    const message = err instanceof Error ? err.message : String(err);
    if (cli.json) {
      process.stdout.write(
        JSON.stringify(
          {
            project: projectName,
            passed: false,
            exitCode: 2,
            fatalError: message,
          },
          null,
          2
        ) + '\n'
      );
    } else {
      process.stderr.write(`[HARNESS FATAL - EXIT 2] ${message}\n`);
      if (cli.github) {
        process.stdout.write(`::error::[Harness Fatal] ${escapeGitHubAnnotationValue(message)}\n`);
      }
    }
    return 2;
  }
}

function isMainModule() {
  if (!process.argv[1]) return false;
  try {
    return fs.realpathSync(process.argv[1]) === fs.realpathSync(__filename);
  } catch {
    return path.resolve(process.argv[1]).toLowerCase() === path.resolve(__filename).toLowerCase();
  }
}

if (isMainModule()) {
  process.exit(runHarnessCli(process.argv.slice(2)));
}
