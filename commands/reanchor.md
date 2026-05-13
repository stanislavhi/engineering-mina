# Reanchor Session

Use this when the session has drifted — when responses feel misaligned with the project, when the AI starts making assumptions that contradict established conventions, or when context has grown stale after many exchanges.

## Step 1 — State the current task
In one sentence, state what you are currently trying to accomplish.

## Step 2 — Re-read core lode files
Read the following unconditionally:
- `lode/lode-map.md`
- `lode/summary.md`
- `lode/practices.md`
- `lode/terminology.md`

## Step 3 — Re-read task-relevant lode files
Based on the current task, identify and re-read the relevant domain lode files. Use `lode/lode-map.md` as the index. Do not skip this step — stale context is usually caused by missing domain knowledge, not missing summary knowledge.

## Step 4 — Check for session lode
If a `lode/sessions/` file exists for today's date or the current topic, read it. It may contain rejected approaches or unresolved questions relevant to the current task. Do not repeat work that is already documented as a dead end.

## Step 5 — Reconcile
If anything in the re-read lode files contradicts assumptions made earlier in this session, state the contradiction explicitly and correct course. Do not silently continue on stale assumptions.

## Step 6 — Confirm alignment
State in 2-3 sentences: what the current task is, what the relevant constraints are (from lode), and what the next concrete action is.

---

**When to use**: call `/reanchor` after `/compact`, when switching to a different module mid-session, when a response surprises you, or when the AI starts ignoring established conventions.
