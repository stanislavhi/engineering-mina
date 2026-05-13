# Session Closeout

Perform a complete session closeout. Work through every step in order without skipping.

## Step 1 — Identify what changed
Run `git diff HEAD` and `git status` to get a precise list of changed files and modules.

## Step 2 — Update ALL affected lode topic files
For every module touched this session, read the corresponding lode file and rewrite it to reflect **current system state**. No historical commentary. Every sentence must describe how the system works now.

Map changed source directories to lode directories:
- If `src/` or code changed → update `lode/<domain>/` files for those modules
- If config changed → update relevant lode files that describe that config
- If docs changed → update `lode/docs/` if it exists
- If tests changed → update the lode file for the module under test (tests describe contracts)

If no lode file exists for a changed module, create one.

## Step 3 — Update top-level lode files
- `lode/summary.md` — update the one-paragraph project snapshot if project state changed
- `lode/terminology.md` — add any new terms introduced this session
- `lode/practices.md` — add any new conventions or invariants established this session
- `lode/lode-map.md` — update index if any lode files were created, renamed, or removed

## Step 4 — Update plans
- `lode/plans/future-work.md` — mark completed items done, add new open items discovered
- `lode/plans/next-session.md` — rewrite with current best entry points ranked by leverage
- `lode/plans/open-prs.md` — update PR statuses if any PRs were opened, merged, or closed (create file if it doesn't exist)

## Step 5 — Audit for stale lode files
Scan lode files that reference modules changed this session. Flag any claims that no longer match the code. Fix them in place — do not leave stale claims with a note saying "this may be outdated."

## Step 6 — Graduate from session lodes
For each file in `lode/sessions/`, check graduation candidates against three criteria:
1. **Validated** — confirmed by a concrete outcome (passing test, successful run, explicit decision)
2. **Stable** — the code it describes has not changed since the insight was written
3. **Reusable** — a future session on the same module would benefit from knowing this

Promote those that pass all three to their permanent destination (see `session-lode.md` graduation table). Write as current-state statements — no history. Remove graduated entries from the session lode. Delete the session lode file if it is now empty.

## Step 7 — Write session lode (if needed)
If this session produced rejected approaches, unresolved questions, or partial insights not ready for permanent lode files, create `lode/sessions/YYYY-MM-DD-<topic>.md`. See `session-lode.md` for format and criteria.

Skip this step if everything resolved cleanly and the permanent lode files capture it all.

## Step 8 — Write handover (if needed)
If this session should be resumable in a fresh context, create `lode/tmp/handover-YYYY-MM-DD.md` with:
- Current task state (what is in-flight)
- Decisions made this session
- Approaches tried and outcomes
- Blockers
- Exact next steps

## Step 9 — Clean lode/tmp/
Delete handover files from previous sessions that are no longer relevant.

## Step 10 — Update tool config
If any new conventions, invariants, or API contracts were established this session that future sessions must know, add them to your tool's persistent config:
- **Claude Code**: `CLAUDE.md` in the project root
- **Cursor**: `.cursor/rules/project.mdc`
- **Copilot**: the agent file at `~/.copilot/agents/lode.agent.md`
- **JetBrains**: Prompt Library (Settings → Tools → AI Assistant)

## Step 11 — Commit
Stage all changed files (code + lode together). Write a commit message that describes what changed and why — not a list of files.

## Step 12 — Open PR (if on a feature branch)
Run `gh pr create` with a summary of what the branch delivers.

---

**Lode quality rule**: every lode file must read as a description of the system as it exists right now. If removing a sentence would not confuse a fresh session, remove it.
