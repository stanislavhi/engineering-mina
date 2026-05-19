# Bootstrapping a New Project with Lode Coding

How to start any new project with this meta-lode and the Lode Coding method.

## Option A — Automated (Claude Code)

Run the bootstrap script from the project root:

```bash
curl -s https://raw.githubusercontent.com/<your-gh>/engineering-lode/main/new-project.sh | bash
```

Or if cloned locally:

```bash
~/engineering-lode/new-project.sh
```

This creates the `lode/` scaffold and injects the system prompt into `CLAUDE.md`.

## Option B — Manual

1. Create the lode scaffold:
```
lode/
    summary.md
    terminology.md
    practices.md
    lode-map.md
    plans/
    sessions/
    tmp/
```

2. Add `lode/tmp/` to `.gitignore`

3. Inject the Lode Coding system prompt into your tool's config:
   - **Claude Code**: append `~/engineering-lode/prompts/system-prompt.txt` to `CLAUDE.md`
   - **Copilot**: copy `engineering-lode/copilot-agent.md` to `~/.copilot/agents/lode.agent.md`
   - **Cursor / other**: paste `SystemPrompt.txt` contents into the tool's system prompt field

4. Reference the meta-lode at session start (lazy — index only):
```
Read ~/engineering-lode/lode-map.md for my engineering standards.
Then read lode/lode-map.md for this project.
Current task: <one sentence>.
```

## First session

Tell the AI:

> "This is a new project. Read the lode/ directory. If lode files are empty stubs, examine the codebase and populate them. Start with summary.md and lode-map.md."

The AI will examine the code and build the initial lode from what it finds. For greenfield projects, describe the architecture and goals conversationally — the AI will capture it.

## What the meta-lode provides vs the project lode

| Layer | Location | Contains |
|---|---|---|
| Meta-lode | `~/engineering-lode/` | Engineering principles, patterns, standards, workflow — applies to all projects |
| Project lode | `<project>/lode/` | Domain knowledge, architecture, invariants — specific to this codebase |

The meta-lode never goes inside the project repo. It is referenced at session start by the engineer, not auto-injected.

## Seeding a session on an existing project

```
Read ~/engineering-lode/lode-map.md for my engineering standards.
Then read lode/lode-map.md for this project.
Current task: <one sentence>.
```
