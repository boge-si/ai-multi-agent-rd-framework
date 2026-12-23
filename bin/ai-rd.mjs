#!/usr/bin/env node
/**
 * Enterprise AI Multi-Agent R&D Framework V1.1 — Unified CLI (`ai-rd`)
 *
 * Pure Node.js >= 18 standard library only (zero external dependencies).
 *
 * Usage:
 *   npx github:boge-si/ai-multi-agent-rd-framework init [options]
 *   ai-rd init [--target <dir>] [--tier enterprise|standard|lite] [--ide <csv|all>] [--lang en|zh] [--dry-run] [--force]
 *   ai-rd verify [--target <dir>] [--spec <dir>] [--json] [--github]
 *   ai-rd doctor [--target <dir>] [--json]
 *   ai-rd upgrade [--target <dir>] [--dry-run] [--force]
 */

import {
  FRAMEWORK_VERSION,
  runDoctorCommand,
  runInitCommand,
  runUpgradeCommand,
  runVerifyCommand,
} from '../scripts/cli/core.mjs';

function printMainHelp() {
  process.stdout.write(
    [
      `Enterprise AI Multi-Agent R&D Framework CLI (ai-rd v${FRAMEWORK_VERSION})`,
      'Zero external dependencies · Pure Node.js >= 18 standard library',
      '',
      'Usage:',
      '  ai-rd <command> [options]',
      '',
      'Commands:',
      '  init      Initialize governance templates, IDE bridges, and read-only Harness into a repository',
      '  verify    Run the 4-Gate deterministic read-only Harness against a repository or single Spec',
      '  doctor    Check Node runtime, framework metadata, IDE bridges, and 4-Gate health',
      '  upgrade   Safely upgrade core governance templates & Harness while protecting user rules/boards/specs',
      '',
      'Global Options:',
      '  -v, --version   Show CLI version',
      '  -h, --help      Show this help message',
      '',
      'Examples:',
      '  npx github:boge-si/ai-multi-agent-rd-framework init --target . --ide all --tier enterprise --lang en',
      '  ai-rd verify --github',
      '  ai-rd doctor --json',
      '  ai-rd upgrade --dry-run',
      '',
    ].join('\n')
  );
}

function main() {
  const argv = process.argv.slice(2);
  if (argv.length === 0 || argv[0] === '-h' || argv[0] === '--help') {
    printMainHelp();
    process.exit(0);
  }
  if (argv[0] === '-v' || argv[0] === '--version') {
    process.stdout.write(`ai-rd v${FRAMEWORK_VERSION}\n`);
    process.exit(0);
  }

  const [command, ...rest] = argv;
  let exitCode = 0;

  switch (command) {
    case 'init':
      exitCode = runInitCommand(rest, { cmdLabel: 'ai-rd init', target: '.', lang: 'en' });
      break;
    case 'verify':
      exitCode = runVerifyCommand(rest);
      break;
    case 'doctor':
      exitCode = runDoctorCommand(rest);
      break;
    case 'upgrade':
      exitCode = runUpgradeCommand(rest);
      break;
    default:
      process.stderr.write(`[AI-RD ERROR] Unknown command '${command}'. Run 'ai-rd --help' for usage.\n`);
      exitCode = 2;
      break;
  }

  process.exit(exitCode);
}

main();
