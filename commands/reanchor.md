# Reanchor Session

Use this when the session has drifted — when responses feel misaligned with the project, when the AI starts making assumptions that contradict established conventions, or when context has grown stale after many exchanges.

## Step 1 — State the current task
In one sentence, state what you are currently trying to accomplish.

## Step 2 — Re-read the index and planning lode
Read `lode/lode-map.md` unconditionally. That is the only mandatory read.

If this is an implementation session, check for an active planning lode:
- Look for `lode/tmp/plan-*.md` matching today's date or current topic
- If found, re-read it — it is the concentrated context this session was seeded from; drift is often caused by losing it

Then pull the following only if relevant to the current task:
- `lode/summary.md` — pull if the task touches project-wide state or you've lost the big picture
- `lode/practices.md` — pull if the task involves patterns, conventions, or invariants
- `lode/terminology.md` — pull if the task uses domain terms you're unsure about

Skip any that aren't relevant. Loading them by default wastes the context budget reanchor exists to protect.

## Step 3 — Re-read task-relevant domain lode files
Based on the current task, identify and re-read the relevant domain lode files. Use `lode/lode-map.md` as the index. Do not skip this step — stale context is usually caused by missing domain knowledge, not missing summary knowledge.

## Step 4 — Check drift on task-relevant domain files
For each domain lode file read in step 3 that has a `lode-anchor` footer, run:
```
git log --oneline <anchor-sha>..HEAD -- <related-source-paths>
```
If commits exist since the anchor, state the stale files explicitly. Update them before continuing. Bump the anchor to HEAD after updating.

## Step 5 — Check for session lode
If a `lode/sessions/` file exists for today's date or the current topic, read it.

After reading:
- If entries are still valid (not contradicted by current code or decisions): increment `<!-- reanchor-reads: N -->` by 1
- If any entry is contradicted: correct or remove it, then reset the counter to 0
- Write the updated counter back to the file

Do not repeat work documented as a dead end.

## Step 6 — Reconcile
If anything in the re-read lode files contradicts assumptions made earlier in this session, state the contradiction explicitly and correct course. Do not silently continue on stale assumptions.

## Step 7 — Confirm alignment
State: what the current task is, what the relevant constraints are (from lode), and what the next concrete action is.

---

**When to use**: call `/reanchor` after `/compact`, when switching to a different module mid-session, when a response surprises you, or when the AI starts ignoring established conventions.
