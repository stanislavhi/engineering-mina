# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

---

## What this repo is

`engineering-lode` is a **meta-lode** — a portable toolkit for the Lode Coding method. It is not a runnable application. It contains:

- The Lode Coding system prompt (`prompts/system-prompt.txt`)
- Reference docs: `principles.md`, `patterns.md`, `standards.md`, `antipatterns.md`, `workflow.md`
- Slash command definitions (`commands/closeout.md`, `commands/reanchor.md`)
- Templates for lode scaffold files (`templates/`)
- Bootstrap automation (`new-project.sh`)
- The meta-lode itself (`lode/`)

---

## Bootstrap script

`new-project.sh` — run from a project root, not from this repo.

```bash
# Solo project (lode is git-tracked):
~/engineering-lode/new-project.sh

# Company project (lode is git-ignored, only code goes to remote):
~/engineering-lode/new-project.sh --company
```

It creates `lode/` scaffold, injects the system prompt into `CLAUDE.md` using sentinel `<!-- lode-coding-system-prompt -->`, installs `/closeout` and `/reanchor`, installs the Copilot agent if `~/.copilot/agents/` exists, and installs Cursor rules if `.cursor/` exists.

---

## Session commands

`/closeout` — end-of-session: updates all affected lode files, drift check via lode-anchors, graduates session lodes (counter-based), deletes consumed planning lodes, commits code + lode atomically.

`/reanchor` — mid-session recovery: reads `lode-map.md` (mandatory) + task-relevant files on demand, checks drift via lode-anchor, reconciles stale assumptions.

Install in a project:
```bash
mkdir -p .claude/commands
cp ~/engineering-lode/commands/closeout.md .claude/commands/closeout.md
cp ~/engineering-lode/commands/reanchor.md .claude/commands/reanchor.md
```

---

## Session workflow

**Lazy seeding** — read `lode-map.md` only at session start. Pull other files on demand.

**Planning lode pattern** — for non-trivial work: planning session → `lode/tmp/plan-YYYY-MM-DD-topic.md` → fresh implementation session seeded from that file only.

Seed prompt:
```
Read ~/engineering-lode/lode-map.md for my engineering standards.
Then read lode/lode-map.md for this project.
Current task: <one sentence>.
```

---

## Key files

| File | Purpose |
|------|---------|
| `getting-started-quick.md` | 5-minute setup; start here for new users |
| `prompts/system-prompt.txt` | The Lode Coding AI system prompt (canonical source) |
| `copilot-agent.md` | Copilot custom agent (add your engineer profile before use) |
| `new-project.sh` | Bootstrap automation; supports `--company` flag |
| `commands/closeout.md` | `/closeout` command definition |
| `commands/reanchor.md` | `/reanchor` command definition |
| `workflow.md` | Full session method reference |
| `session-lode.md` | Session lode concept, lifecycle, graduation mechanic |
| `bootstrap.md` | Full onboarding guide (manual + automated) |
| `lode-map.md` | Index of this meta-lode |
