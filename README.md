# Engineering Lode

Personal engineering meta-lode. Tool-agnostic. Carries engineering principles, patterns, standards, and workflow across all projects and AI tools.

Based on the [Lode Coding](https://fjzeit.github.io/lode) methodology by @fjzeit.

## What this is

A structured set of markdown files that describe how I engineer software — not project-specific knowledge, but the principles and practices that apply everywhere. Seed any AI session with these files to get consistent, calibrated behaviour without re-explaining your standards every time.

## Structure

```
lode-map.md               ← read this first
summary.md                ← who I am, how to work with me
principles.md             ← core engineering philosophy
patterns.md               ← recurring patterns across stacks
antipatterns.md           ← what to never do
standards.md              ← quality bar; what "done" means
workflow.md               ← full Lode Coding session method
commands.md               ← /closeout and /reanchor definitions
session-lode-template.md  ← session lode format and lifecycle
bootstrap.md              ← how to onboard a new project
new-project.sh            ← scaffold script for new projects
copilot-agent.md          ← Copilot custom agent definition
prompts/system-prompt.txt ← bundled Lode Coding system prompt
lode/sessions/.gitkeep    ← tracked placeholder for session lodes
```

## Setup on a new machine

```bash
git clone <this-repo> ~/engineering-lode
# or wherever you keep projects
```

That's it. No install step. Everything is plain markdown + one shell script.

## Starting a new project

```bash
cd ~/my-new-project
~/engineering-lode/new-project.sh
```

The script:
- Creates `lode/` scaffold with all required directories
- Injects the Lode Coding system prompt into `CLAUDE.md`
- Installs the Copilot agent if `~/.copilot/agents/` exists
- Adds `lode/tmp/` to `.gitignore`

## Seeding a session

At the start of any AI session, reference the meta-lode:

```
Read ~/engineering-lode/lode-map.md for my engineering standards.
Then read lode/lode-map.md for this project.
Current task: <one sentence>.
```

## Tool support

| Tool | How |
|---|---|
| Claude Code | System prompt in `CLAUDE.md` (injected by `new-project.sh`) |
| GitHub Copilot | `copilot-agent.md` → `~/.copilot/agents/lode.agent.md` |
| Cursor / other | Paste `prompts/system-prompt.txt` into system prompt field |

## Key commands

- `/closeout` — full session closeout: update all lode files, paper sync, session lode, handover, atomic commit
- `/reanchor` — re-ground session when drift is detected: re-read lode, reconcile stale assumptions

Copy command definitions from `commands.md` into your tool's commands directory.

## Two-layer knowledge model

| Layer | Location | Scope |
|---|---|---|
| Meta-lode | `~/engineering-lode/` | Principles and patterns across all projects |
| Project lode | `<project>/lode/` | Domain knowledge specific to that codebase |

The meta-lode never goes inside a project repo. It is referenced at session start by the engineer.
