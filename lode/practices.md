# Practices

**`prompts/system-prompt.txt` is the single source of truth for the Lode Coding system prompt** — never duplicate its content in `CLAUDE.md`, `README.md`, or templates. Projects reference it by injecting it; they do not copy-paste from it. CLAUDE.md injection uses the sentinel `<!-- lode-coding-system-prompt -->` so it is idempotent and detectable.

**Lode files describe current state, not history** — no changelog entries, no "added on YYYY-MM-DD" lines. If something changed, rewrite the relevant sentence. Historical context belongs in `lode/tmp/` or session lodes.

**`new-project.sh` is idempotent** — it skips files that already exist and skips `CLAUDE.md` injection if "Lode Coding" is already present. Safe to re-run after updates.

**Templates in `templates/` are stubs, not examples** — they contain structure and comments only. Filling them with actual content is the AI's job at project bootstrap, not the human's.

**`lode/tmp/` must be git-ignored** — handovers and session scraps are ephemeral. If `lode/tmp/` appears in `git status`, the `.gitignore` rule is missing.

**Commands in `commands/` must stay tool-agnostic in content** — the steps inside `closeout.md` and `reanchor.md` must work regardless of which AI tool runs them. Tool-specific installation is documented in `commands.md`, not inside the command files themselves.

**The meta-lode (`lode/`) applies the same rules as any project lode** — it must have `summary.md`, `terminology.md`, `practices.md`, `lode-map.md` and be kept current. This repo eating its own cooking is a correctness check on the method.

**When meta-lode and project lode conflict, the project lode wins** — the meta-lode defines defaults and engineering standards; the project lode is the per-project override. Never force meta-lode conventions onto a project that has explicitly chosen a different approach.

**Humans may edit lode files, but it is not the norm** — the AI owns and maintains lode/. If a human has edited a lode file, reconcile it with the current codebase at the next session start before treating it as authoritative.

**For company projects, run `new-project.sh --company`** — this adds `lode/` to `.gitignore` so only code changes go to the remote. The lode is local AI memory; it does not belong in the company repo.

**System prompt changes require manual re-injection into existing projects** — `new-project.sh` does not update already-injected projects. When `system-prompt.txt` changes, communicate to downstream project owners that they should re-run the injection step.

**Session seeding is lazy** — only `lode-map.md` is mandatory at session start. Loading all top-level files by default burns context budget before work begins. Pull `summary.md`, `practices.md`, `terminology.md` on demand.

**Planning lodes are scaffolding, not knowledge** — once a plan is implemented and lode files updated, the planning lode in `lode/tmp/` must be deleted at closeout. The permanent lode files are the record; the planning lode was the means.
