# agent-ready

Check whether a repository is ready for AI coding agents, in one command.

![agent-ready run on a sample repo before and after fixing it](docs/before-after.gif)

## Run it

You need Node.js 20 or newer and Git. There are no packages to install.

```
git clone https://github.com/Divya-Somashekar/agentic-coding-projects.git
node agentic-coding-projects/agent-ready/bin/agent-ready.js path/to/your/repo
```

Add `--json` for output that a script can read. The exit code is `0` when every check passes, `1` when something needs fixing and `2` for wrong usage, so it also works in CI.

## What it checks

| Habit | Check |
| --- | --- |
| Say what "done" means | `AGENTS.md` names a test command |
| Write project rules once | `AGENTS.md` exists and has 200 lines or fewer |
| Let tests protect you | The repo has test files |
| Use Git as your undo button | There is at least one commit |
| Keep secrets and permissions tight | `.env` and `.env.local` are ignored, no known key patterns are tracked, and the Codex config does not give full access |
| Keep the context small | Every skill in `.agents/skills` has a name and a description |

Planning is a habit too, but a tool can't see it in a repo.

## Limits

- It is a checklist, not a security scanner. It knows a few common key formats and only looks at the current files, not the Git history.
- It can tell that tests exist, not that they are good.
- The 200-line limit is a rule of thumb.

It reads your repo and never changes it. It never prints the value of a secret.

## Develop

```
npm test
```

Built with an AI coding agent (Claude), tests first. The project came out of the Scrimba course [Learn Agentic Coding](https://scrimba.com/learn-agentic-coding-c0g68l84pg).
