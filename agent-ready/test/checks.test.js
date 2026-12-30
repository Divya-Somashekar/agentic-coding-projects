import { test } from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync, spawnSync } from 'node:child_process';
import { mkdtempSync, mkdirSync, writeFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { runChecks } from '../src/checks.js';

const cli = fileURLToPath(new URL('../bin/agent-ready.js', import.meta.url));

const READY = {
  'AGENTS.md': '# Rules\n- Run tests: `npm test`\n',
  '.gitignore': '.env*\n',
  'test/app.test.js': '// a test\n',
};

function repo(t, files, { git = true, force = false } = {}) {
  const dir = mkdtempSync(join(tmpdir(), 'agent-ready-'));
  t.after(() => rmSync(dir, { recursive: true, force: true }));
  for (const [name, content] of Object.entries(files)) {
    mkdirSync(dirname(join(dir, name)), { recursive: true });
    writeFileSync(join(dir, name), content);
  }
  if (git) {
    const run = (...args) => execFileSync('git', ['-C', dir, ...args], { stdio: 'pipe' });
    run('init', '-q');
    run('add', ...(force ? ['-f'] : []), '.');
    run('-c', 'user.name=t', '-c', 'user.email=t@example.com', '-c', 'commit.gpgsign=false',
      'commit', '-q', '--allow-empty', '-m', 'start');
  }
  return dir;
}

const status = (dir, id) => runChecks(dir).find((c) => c.id === id).status;

test('a prepared repo has no failed checks', (t) => {
  const checks = runChecks(repo(t, READY));
  // Without this line the test also passes when nothing is checked at all.
  assert.equal(checks.filter((c) => c.status === 'pass').length, 7);
  assert.deepEqual(checks.filter((c) => c.status === 'fail'), []);
});

test('missing AGENTS.md fails', (t) => {
  assert.equal(status(repo(t, {}), 'rules'), 'fail');
});

test('AGENTS.md without a test command fails', (t) => {
  assert.equal(status(repo(t, { 'AGENTS.md': '# Be nice\n' }), 'test-command'), 'fail');
});

test('a very long AGENTS.md fails', (t) => {
  assert.equal(status(repo(t, { 'AGENTS.md': 'rule\n'.repeat(500) }), 'rules-short'), 'fail');
});

test('a repo without tests fails', (t) => {
  assert.equal(status(repo(t, { 'app.js': '' }), 'tests'), 'fail');
});

test('test files are found for several languages', (t) => {
  for (const f of ['src/a.spec.ts', 'pkg/a_test.go', 'test_a.py', 'src/test/java/AppTest.java']) {
    assert.equal(status(repo(t, { [f]: '' }), 'tests'), 'pass', f);
  }
});

test('a folder that is not a Git repo fails the undo check', (t) => {
  assert.equal(status(repo(t, {}, { git: false }), 'git'), 'fail');
});

test('a .env file that is not ignored fails', (t) => {
  assert.equal(status(repo(t, {}), 'env-ignored'), 'fail');
});

test('ignoring .env but not .env.local fails', (t) => {
  assert.equal(status(repo(t, { '.gitignore': '.env\n' }), 'env-ignored'), 'fail');
  assert.equal(status(repo(t, { '.gitignore': '.env\n.env.local\n' }), 'env-ignored'), 'pass');
});

test('a committed .env file fails', (t) => {
  assert.equal(status(repo(t, { '.env': 'A=1' }, { force: true }), 'secrets'), 'fail');
});

test('.env.example is allowed', (t) => {
  assert.equal(status(repo(t, { '.env.example': 'A=' }), 'secrets'), 'pass');
});

test('a committed key fails and its value is never shown', (t) => {
  const key = 'AKIA' + 'ABCDEFGHIJKLMNOP';
  const dir = repo(t, { 'config.js': `const k = "${key}"` });
  const check = runChecks(dir).find((c) => c.id === 'secrets');
  assert.equal(check.status, 'fail');
  assert.match(check.message, /config\.js/);
  assert.ok(!JSON.stringify(check).includes(key));
});

test('full access in the Codex config fails', (t) => {
  const f = '.codex/config.toml';
  assert.equal(status(repo(t, { [f]: 'sandbox_mode = "danger-full-access"' }), 'permissions'), 'fail');
  assert.equal(status(repo(t, { [f]: '# sandbox_mode = "danger-full-access"' }), 'permissions'), 'pass');
  assert.equal(status(repo(t, {}), 'permissions'), 'skip');
});

test('a skill needs a name and a description', (t) => {
  const f = '.agents/skills/review/SKILL.md';
  assert.equal(status(repo(t, { [f]: '# Review' }), 'skills'), 'fail');
  assert.equal(status(repo(t, { [f]: '---\nname: review\ndescription: Use for reviews\n---\n' }), 'skills'), 'pass');
  assert.equal(status(repo(t, {}), 'skills'), 'skip');
});

test('the exit code is 0 when ready, 1 when not, 2 for a bad path', (t) => {
  const run = (...args) => spawnSync(process.execPath, [cli, ...args]).status;
  assert.equal(run(repo(t, READY)), 0);
  assert.equal(run(repo(t, {})), 1);
  assert.equal(run('/no/such/folder'), 2);
});

test('--json prints valid JSON', (t) => {
  const out = spawnSync(process.execPath, [cli, repo(t, READY), '--json'], { encoding: 'utf8' }).stdout;
  const { passed, failed } = JSON.parse(out);
  assert.deepEqual({ passed, failed }, { passed: 7, failed: 0 });
});
