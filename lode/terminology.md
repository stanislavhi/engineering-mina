# Terminology

**lode** — the structured markdown repository of AI-owned project knowledge that lives alongside the codebase; the AI's persistent memory across sessions

**meta-lode** — this repo; a lode about the Lode Coding method itself, not about any specific project

**project lode** — the `lode/` directory inside a specific codebase, bootstrapped from this meta-lode

**session** — a single AI coding session with a defined start (seed) and end (closeout)

**closeout** — the end-of-session ritual: update lode files, graduate staged knowledge, clean tmp, commit; executed via `/closeout`

**reanchor** — mid-session recovery command that re-reads core lode files and reconciles state; executed via `/reanchor`

**seed** — loading the relevant lode files at session start to give the AI domain context before any task begins

**graduation** — promoting knowledge from a session lode (`lode/sessions/`) to a permanent lode file once validated

**handover** — a session-end document written to `lode/tmp/` that lets a fresh session resume without losing momentum; git-ignored, single-use

**session lode** — a staged knowledge file in `lode/sessions/YYYY-MM-DD-topic.md` for rejected approaches, unresolved questions, partial insights not yet ready for permanent files

**drift** — state where lode files no longer match the actual codebase; detected at closeout, fixed immediately

**system prompt** — the `prompts/system-prompt.txt` file injected into project `CLAUDE.md` to activate Lode Coding behavior in any AI tool

**two-layer knowledge model** — meta-lode holds engineering principles shared across all projects; project lode holds system-specific knowledge

**planning lode** — a concentrated context file written to `lode/tmp/plan-YYYY-MM-DD-topic.md` during a planning session; seeds the next implementation session with exactly what it needs and nothing else

**lazy loading** — the practice of reading only `lode-map.md` at session start and pulling other lode files on demand as the task reveals what's needed; conserves context budget

**lode-anchor** — a `<!-- lode-anchor: <git-sha> -->` footer on domain lode files recording the HEAD at last update; used by `/reanchor` and `/closeout` to detect drift via `git log`

**company mode** — running `new-project.sh --company` which adds `lode/` to `.gitignore`; only code changes go to the remote repo, lode stays local
