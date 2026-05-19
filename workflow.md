# Lode Coding Workflow

The method for AI-assisted development that preserves cognitive ownership and produces ownable outcomes.

## Core idea
Keep a structured set of markdown files alongside the codebase (the lode) that describe the system, the patterns that matter, and the decisions the assistant needs to make good choices in future sessions. The AI creates and maintains all lode files — the engineer never writes them by hand.

## Session lifecycle

1. **Seed (lazy)** — read `lode/lode-map.md` only at session start. Pull `summary.md`, `practices.md`, `terminology.md`, and domain lode files on demand as the task reveals what's relevant. Do not preload the top-level set.
2. **Plan** — discuss the problem in chat mode; align on approach before writing any code.
3. **Concentrate (planning lode)** — for non-trivial work, write `lode/tmp/plan-YYYY-MM-DD-<topic>.md` that captures every fact, constraint, decision, and reference the implementation will need.
4. **Fresh session for implementation** — start a new session seeded from `lode/lode-map.md` plus the planning lode only. This is the prescribed boundary, not optional.
5. **Implement** — agent mode; review every file change; intervene early on drift; small incremental changes.
6. **Closeout** — run `/closeout`; update all affected lode files; atomic commit.

## Two session types

**Planning session**: 100% discussion. No code changes. Pulls only task-relevant lode files. Produces a planning lode in `lode/tmp/` that seeds the next implementation session.

**Implementation session**: Starts fresh from a planning lode (or a clear, narrow task). Implements incrementally. Ends with `/closeout`.

## Key behaviors

- **Lazy lode loading** — only `lode-map.md` is mandatory at session start; everything else is on demand
- **Chat before code** — never jump straight to implementation from a vague prompt
- **Planning lode before implementation** — for anything non-trivial, concentrate context into a single planning file first
- **Fresh session as context reset** — the session boundary is a deliberate tool; when context grows large or stale, write a planning/handover lode and start fresh. Watch your token usage.
- **Small incremental changes** — one focused goal per session segment; verify before moving on; do not batch unrelated changes into one session
- **Intervene early** — if drift starts, hit ESC and correct; cheaper than downstream rework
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
