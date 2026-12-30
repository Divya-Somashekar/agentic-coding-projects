# AGENTS.md

A small command-line tool that checks if a repository is ready for AI coding agents.

## Layout
- `bin/agent-ready.js`: command line only (arguments, printing, exit code)
- `src/checks.js`: one function per check
- `test/`: tests, using temporary Git repositories

## Commands
- Run tests: `npm test`
- Try it on this repo: `node bin/agent-ready.js .`

## Rules
- No runtime dependencies.
- Never print the value of a secret, only the file that holds it.
- The tool only reads the repository it checks. It never changes it.

## Done means
- A new check has a test that passes and a test that fails the check.
- `npm test` passes.
