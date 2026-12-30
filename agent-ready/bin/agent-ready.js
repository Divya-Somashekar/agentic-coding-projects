#!/usr/bin/env node
import { existsSync, statSync } from 'node:fs';
import { basename, resolve } from 'node:path';
import { runChecks } from '../src/checks.js';

const HELP = `Usage: agent-ready [folder] [--json]

Checks whether a repository is ready for AI coding agents.
Exit codes: 0 ready, 1 something to fix, 2 wrong usage.`;

const args = process.argv.slice(2);
const flags = args.filter((arg) => arg.startsWith('-'));
const folders = args.filter((arg) => !arg.startsWith('-'));

if (flags.includes('--help') || flags.includes('-h')) {
  console.log(HELP);
  process.exit(0);
}

const dir = resolve(folders[0] ?? '.');
const badUsage = folders.length > 1 || flags.some((flag) => flag !== '--json');
if (badUsage || !existsSync(dir) || !statSync(dir).isDirectory()) {
  console.error(badUsage ? HELP : `Not a folder: ${dir}`);
  process.exit(2);
}

const checks = runChecks(dir);
const count = (status) => checks.filter((check) => check.status === status).length;
const failed = count('fail');

if (flags.includes('--json')) {
  console.log(JSON.stringify({ passed: count('pass'), failed, skipped: count('skip'), checks }, null, 2));
} else {
  const color = process.stdout.isTTY || process.env.FORCE_COLOR;
  const paint = (code, text) => (color ? `\x1b[${code}m${text}\x1b[0m` : text);
  const marks = { pass: paint(32, '✓'), fail: paint(31, '✗'), skip: paint(90, '-') };

  console.log(`\n${paint(1, 'agent-ready')}  ${basename(dir)}\n`);
  for (const { status, message } of checks) {
    console.log(`  ${marks[status]} ${status === 'skip' ? paint(90, message) : message}`);
  }
  const total = count('pass') + failed;
  console.log(`\n  ${paint(failed ? 33 : 32, `${count('pass')} of ${total} checks passed`)}\n`);
}

process.exitCode = failed ? 1 : 0;
