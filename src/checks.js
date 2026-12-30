import { spawnSync } from 'node:child_process';
import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs';
import { basename, join } from 'node:path';

const MAX_RULE_LINES = 200;
const MAX_FILE_BYTES = 1_000_000;

const TEST_COMMAND =
  /\b((npm|pnpm|yarn|bun)( run)? test|node --test|pytest|go test|cargo test|mvnw? .*(test|verify)|gradlew? .*(test|check)|make test|dotnet test|phpunit|rspec)\b/i;

const TEST_FILE =
  /((^|\/)(tests?|__tests__|spec)\/.+\.\w+$)|(\.(test|spec)\.\w+$)|(_test\.\w+$)|((^|\/)test_[^/]+\.py$)|(Tests?\.(java|kt|cs)$)/;

const KEY_PATTERNS = [
  /\bAKIA[0-9A-Z]{16}\b/,
  /\bgh[pousr]_[A-Za-z0-9]{36,}\b/,
  /\bsk-[A-Za-z0-9_-]{32,}\b/,
  /-----BEGIN (RSA |EC |OPENSSH )?PRIVATE KEY-----/,
];

const result = (id, habit, status, message) => ({ id, habit, status, message });
const verdict = (id, habit, ok, good, bad) =>
  result(id, habit, ok ? 'pass' : 'fail', ok ? good : bad);

const git = (dir, ...args) => spawnSync('git', ['-C', dir, ...args], { encoding: 'utf8', maxBuffer: 1e8 });

const read = (dir, name) => {
  const path = join(dir, name);
  return existsSync(path) && statSync(path).isFile() ? readFileSync(path, 'utf8') : null;
};

function trackedFiles(dir) {
  const out = git(dir, 'ls-files', '-z');
  return out.status === 0 ? out.stdout.split('\0').filter(Boolean) : [];
}

function isRealEnvFile(name) {
  const base = basename(name);
  return /^\.env(\..+)?$/.test(base) && !/\.(example|sample|template)$/.test(base);
}

function filesWithSecrets(dir, files) {
  return files.filter((name) => {
    if (isRealEnvFile(name)) return true;
    const path = join(dir, name);
    if (!existsSync(path)) return false;
    const info = statSync(path);
    if (!info.isFile() || info.size > MAX_FILE_BYTES) return false;
    const text = readFileSync(path, 'utf8');
    return KEY_PATTERNS.some((pattern) => pattern.test(text));
  });
}

function checkPermissions(dir) {
  const config = read(dir, '.codex/config.toml');
  if (config === null) return result('permissions', 6, 'skip', 'No Codex config in this repo');
  const fullAccess = /^\s*(sandbox_mode|default_permissions)\s*=\s*["']:?danger-full-access["']/m.test(config);
  return verdict('permissions', 6, !fullAccess,
    'Codex config does not give full access',
    '.codex/config.toml gives the agent full access. Use a limited mode');
}

function checkSkills(dir) {
  const root = join(dir, '.agents/skills');
  if (!existsSync(root)) return result('skills', 7, 'skip', 'No skills in this repo');
  const broken = readdirSync(root, { withFileTypes: true })
    .filter((entry) => entry.isDirectory())
    .map((entry) => entry.name)
    .filter((name) => {
      const header = read(root, join(name, 'SKILL.md'))?.match(/^---\r?\n([\s\S]*?)\r?\n---/)?.[1] ?? '';
      return !/^name:\s*\S/m.test(header) || !/^description:\s*\S/m.test(header);
    });
  return verdict('skills', 7, broken.length === 0,
    'Every skill has a name and a description',
    `Add a name and a description to: ${broken.join(', ')}`);
}

export function runChecks(dir) {
  const rules = read(dir, 'AGENTS.md');
  const files = trackedFiles(dir);
  const lines = rules?.split('\n').length ?? 0;
  const secrets = filesWithSecrets(dir, files);
  const notIgnored = ['.env', '.env.local'].filter(
    (name) => git(dir, 'check-ignore', '-q', '--no-index', name).status !== 0);

  return [
    verdict('test-command', 1, TEST_COMMAND.test(rules ?? ''),
      'AGENTS.md says how to run the tests',
      'Write the test command in AGENTS.md, so the agent can check its work'),
    verdict('rules', 2, rules !== null,
      'AGENTS.md exists',
      'Add an AGENTS.md with your project rules'),
    rules === null
      ? result('rules-short', 2, 'skip', 'No AGENTS.md to measure')
      : verdict('rules-short', 2, lines <= MAX_RULE_LINES,
          `AGENTS.md is short (${lines} lines)`,
          `AGENTS.md has ${lines} lines. Keep it under ${MAX_RULE_LINES}`),
    verdict('tests', 4, files.some((name) => TEST_FILE.test(name)),
      'The repo has tests',
      'No tests found. Add one before you let an agent change code'),
    verdict('git', 5, git(dir, 'rev-parse', '--verify', '-q', 'HEAD').status === 0,
      'Git has a commit to go back to',
      'Make a first commit, so you can undo changes'),
    verdict('env-ignored', 6, notIgnored.length === 0,
      '.env and .env.local are ignored by Git',
      `Add ${notIgnored.join(' and ')} to .gitignore`),
    verdict('secrets', 6, secrets.length === 0,
      'No known key patterns in tracked files',
      `Possible secret in: ${secrets.join(', ')}. Remove it and replace the key`),
    checkPermissions(dir),
    checkSkills(dir),
  ];
}
