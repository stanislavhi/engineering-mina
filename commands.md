# Reusable Session Commands

Copy these into `.claude/commands/` (Claude Code) or the equivalent for your tool.

## /closeout

Performs a complete session closeout:

1. Identify changed modules via `git diff HEAD`
2. Update ALL affected lode topic files to current state (no historical commentary)
3. Update `lode/summary.md`, `terminology.md`, `practices.md`, `lode-map.md` if stale
4. Update `lode/plans/` — mark completed items, add new open items
5. Audit for stale lode claims in changed modules
6. Paper sync check — verify paper sections match changed code (research projects)
7. Write session lode to `lode/sessions/YYYY-MM-DD-topic.md` — include rejected approaches with specific failure modes, open questions, and graduation candidates. See `session-lode.md` for format.
8. **Graduate from prior session lodes**: for each file in `lode/sessions/`, check graduation candidates against the three criteria (validated, stable, reusable). Promote those that pass to their permanent destination (see graduation table in `session-lode.md`). Write as current-state statements — no history. Remove graduated entries from the session lode; delete the file if empty.
9. Write handover to `lode/tmp/handover-YYYY-MM-DD.md` if session should be resumable
9. Clean stale entries from `lode/tmp/`
10. Update `CLAUDE.md` if new conventions were established
11. Update `CHECKPOINT.md`
12. Atomic commit (code + lode together)
13. Open PR if on a feature branch

**Lode quality rule**: every lode file must describe the system as it exists right now. No changelog entries.

---

## /reanchor

Re-grounds the session when drift is detected:

1. State the current task in one sentence
2. Re-read `lode/lode-map.md`, `summary.md`, `practices.md`, `terminology.md`
3. Re-read task-relevant domain lode files
4. Check `lode/sessions/` for today's topic if it exists
5. Reconcile any contradictions between re-read lode and session assumptions
6. Confirm alignment: current task, relevant constraints, next concrete action

**When to use**: after `/compact`, when switching modules mid-session, when a response surprises you, when drift is felt.
