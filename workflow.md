# Lode Coding Workflow

The method for AI-assisted development that preserves cognitive ownership and produces ownable outcomes.

## Core idea
Keep a structured set of markdown files alongside the codebase (the lode) that describe the system, the patterns that matter, and the decisions the assistant needs to make good choices in future sessions. The AI creates and maintains all lode files — the engineer never writes them by hand.

## Session lifecycle

1. **Seed** — read `lode/lode-map.md`, then relevant domain lode files for the task at hand
2. **Plan** — discuss the problem in chat mode; align on approach before writing any code
3. **Implement** — switch to agent mode; review every file change; intervene early on drift
4. **Closeout** — run `/closeout`; update all affected lode files; atomic commit

## Two session types

**Planning session**: 100% discussion. No code changes. Produces a planning lode in `lode/tmp/` that seeds the next implementation session.

**Implementation session**: Starts from a planning lode or clear task. Implements incrementally. Ends with `/closeout`.

## Key behaviors

- **Chat before code** — never jump straight to implementation from a vague prompt
- **Intervene early** — if drift starts, hit ESC and correct; cheaper than downstream rework
- **Small steps** — one focused goal per session segment; verify before moving on
- **Atomic commits** — code + lode land together; never commit code without updating lode

## Drift detection
Signs that `/reanchor` is needed:
- Responses contradict established project conventions
- Assistant makes assumptions not grounded in the lode
- Session has been running long with many `/compact` cycles
- Switching to a different module mid-session

## Knowledge staging
```
lode/
    [domain]/       ← permanent, current-state knowledge
    sessions/       ← staging area: rejected approaches, unresolved questions
    tmp/            ← handovers (git-ignored); deleted at next closeout
```

See [`session-lode.md`](../session-lode.md) for the full explanation — when to create one, what goes in it, and how it differs from a handover.

## Tool agnosticism
The lode is plain markdown. Every command in `commands.md` is a markdown file with instructions. Both work with any AI tool that can read files — Claude Code, Copilot, Cursor, Junie, or anything else.
