# Agentic coding projects

Three small projects that show how to work safely with an AI coding agent. Plain JavaScript, no packages to install.

| Project | What it does | What it teaches |
| --- | --- | --- |
| [trip-splitter](trip-splitter) | Splits a bill between friends, down to the last cent | Write the test first, then the code |
| [library-fines](library-fines) | Works out late fees | Record what old code does, then clean it up safely |
| [agent-ready](agent-ready) | Checks if a repo is ready for an AI agent | Rules, tests, secrets and permissions |

## Try it

You need Git and Node.js 20 or newer.

```
git clone https://github.com/Divya-Somashekar/agentic-coding-projects.git
cd agentic-coding-projects
npm test
node trip-splitter/serve.js
node agent-ready/bin/agent-ready.js .
```

![Splitting 100 euros between three friends](images/trip-splitter.gif)

## See how it was built

Read the [commits](https://github.com/Divya-Somashekar/agentic-coding-projects/commits/main) from oldest to newest. In trip-splitter the failing tests come first. In library-fines the old code is recorded before it changes.

The rules for the agent are in [AGENTS.md](AGENTS.md). Two projects also have their own `AGENTS.md`, and the closest file wins.

An AI coding agent (Claude) wrote this code. The ideas come from the Scrimba course [Learn Agentic Coding](https://scrimba.com/learn-agentic-coding-c0g68l84pg); the projects are new and are not course material.
