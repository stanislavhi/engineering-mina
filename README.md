# Engineering Lode

Every AI session starts cold. It doesn't know your standards, your patterns, or what you've already ruled out. You re-explain the same things. It makes the same mistakes. This repo fixes that.

A structured set of markdown files — engineering principles, patterns, antipatterns, standards, and session workflow — seeded into any AI tool at the start of any session on any project. Two commands (`/closeout`, `/reanchor`) keep project knowledge current across sessions automatically.

Based on the [Lode Coding](https://fjzeit.github.io/lode) methodology by @fjzeit.

## What this is

A **meta-lode**: engineering knowledge that applies to all projects, not any specific codebase. It lives outside your project repos and gets referenced at session start. Each project gets its own `lode/` directory (created by `new-project.sh`) for domain-specific knowledge.

## Two-layer knowledge model

| Layer | Location | Scope |
|---|---|---|
| Meta-lode | `~/engineering-lode/` | Principles, patterns, standards — shared across all projects |
| Project lode | `<project>/lode/` | Domain knowledge, architecture, invariants — specific to that codebase |

The meta-lode never goes inside a project repo.

## Setup on a new machine

```bash
git clone <this-repo> ~/engineering-lode
```

No install step. Plain markdown + one shell script.

## Starting a new project

**Solo (lode is git-tracked):**
```bash
cd ~/my-project
~/engineering-lode/new-project.sh
```

**Company project (lode is git-ignored — only code goes to the remote):**
```bash
cd ~/company-project
~/engineering-lode/new-project.sh --company
```

The script creates the `lode/` scaffold, injects the system prompt, installs `/closeout` and `/reanchor`, and installs the Copilot agent if `~/.copilot/agents/` exists.

## Tool support

| Tool | How |
|---|---|
| Claude Code | System prompt injected into `CLAUDE.md` by `new-project.sh` |
| GitHub Copilot | `copilot-agent.md` → `~/.copilot/agents/lode.agent.md`; start with `copilot --agent lode` |
| Cursor | `.cursor/rules/` (installed by `new-project.sh` if `.cursor/` exists) |

## Session workflow

Sessions are **lazy by default**. The AI loads `lode-map.md` at start and pulls other files on demand. Context is a finite budget — don't spend it upfront.

For non-trivial work, use two sessions:

1. **Planning session** — load only task-relevant lode files, discuss in chat mode, produce `lode/tmp/plan-YYYY-MM-DD-topic.md` concentrating every fact and constraint the implementation needs
2. **Implementation session** — start fresh from the planning lode only; implement incrementally; end with `/closeout`

Seed the meta-lode at any session start:
```
Read ~/engineering-lode/lode-map.md for my engineering standards.
Then read lode/lode-map.md for this project.
Current task: <one sentence>.
```

## Key commands

- `/closeout` — end-of-session: update all lode files, drift check, graduate session lodes, atomic commit
- `/reanchor` — mid-session recovery: re-read lode, check drift, reconcile stale assumptions

Install by copying from `commands/` to your tool's commands directory, or let `new-project.sh` do it.

## Structure

```
lode-map.md               ← index of this meta-lode; read first
summary.md                ← engineer profile template
principles.md             ← core engineering philosophy
patterns.md               ← recurring patterns across stacks
antipatterns.md           ← what to never do
standards.md              ← quality bar; what "done" means
workflow.md               ← full Lode Coding session method
commands.md               ← /closeout and /reanchor installation guide
session-lode.md           ← session lode concept, lifecycle, graduation
session-lode-template.md  ← blank template for a session lode
getting-started-quick.md  ← 5-minute setup guide; start here
bootstrap.md              ← full onboarding guide (manual + automated)
new-project.sh            ← scaffold script; supports --company flag
copilot-agent.md          ← Copilot custom agent (add your engineer profile)
prompts/system-prompt.txt ← Lode Coding system prompt (injected into CLAUDE.md)
```

## License

[PolyForm Noncommercial 1.0.0](LICENSE.md): free for personal, research and noncommercial use. Commercial use needs a separate license from the author. Portions from Lode Coding by FJ Zeit stay under the MIT License; see [`THIRD-PARTY-NOTICES.md`](THIRD-PARTY-NOTICES.md).
