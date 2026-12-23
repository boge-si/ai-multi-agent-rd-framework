#!/usr/bin/env node
/**
 * Enterprise AI Multi-Agent R&D Framework — Project Initializer (V1.0 Compatible Entry)
 *
 * Delegates to the unified V1.1 CLI core (`scripts/cli/core.mjs`) while preserving
 * 100% backward compatibility with V1.0 `scripts/init-project.mjs` CLI options and defaults.
 *
 * Usage:
 *   node scripts/init-project.mjs --target <target-dir> [options]
 *   node scripts/init-project.mjs --help
 */

import { runInitCommand } from './cli/core.mjs';

const exitCode = runInitCommand(process.argv.slice(2), {
  cmdLabel: 'node scripts/init-project.mjs',
  target: null,
  requireTarget: true,
  lang: 'zh',
  tier: 'enterprise',
  ide: 'claude,codex',
});

process.exit(exitCode);
