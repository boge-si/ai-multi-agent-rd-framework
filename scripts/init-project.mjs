#!/usr/bin/env node
/**
 * Enterprise AI Multi-Agent R&D Framework — Project Initializer (V1.0 Compatible Entry)
 *
 * Delegates to the unified V1.1 CLI core (`scripts/cli/core.mjs`) while preserving
 * 100% backward compatibility with V1.0 `scripts/init-project.mjs` CLI options and defaults
 * (including requiring explicit `--target <dir>` with exit code 2 and zero disk writes when omitted).
 *
 * Usage:
 *   node scripts/init-project.mjs --target <target-dir> [options]
 *   node scripts/init-project.mjs --help
 */

import { runInitCommand } from './cli/core.mjs';

const exitCode = runInitCommand(process.argv.slice(2), {
  cmdLabel: 'node scripts/init-project.mjs',
  target: null,
  requireExplicitTarget: true,
  lang: 'zh',
  tier: 'enterprise',
  ide: 'claude,codex',
});

process.exit(exitCode);
