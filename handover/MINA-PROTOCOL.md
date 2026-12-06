# Mina protocol (separate project)

- Folder: `~/Documents/mina-protocol` on the work laptop, not under git. Copy it as is.
- Contents:
  - `MINA.md`: the protocol, tool-agnostic (no pi paths), the coding agent owns `mina/`, docs referenced by relative path.
  - `README.md`: what Mina is and how it differs from one large `AGENTS.md`.
  - `docs/boundary-contract.md`, `docs/plan-template.md`, `docs/engineering-rules.md` (2026-11-27: the engineering sections of the laptop's `APPEND_SYSTEM.md`, verbatim; the commit example ticket replaced by `PROJ-123`; the other sections are in `docs/working-style.md`), `docs/working-style.md` (2026-11-27: every other section of `APPEND_SYSTEM.md`, verbatim and unsorted, incl. About me, Personality context and My writing voice; not linked from the README; holds a work function name and "the portal team" in the writing-voice examples, and Orca/unii lines).
  - `adapters/pi/` (commands, extensions, `pi-mina-nudge` with 19 passing tests on 2026-11-26), `adapters/claude-code/` (`mina-agent.md`), `adapters/agents-md/`.
  - `examples/mina/`: an example `mina/` folder (map, summary, architecture, terminology, build-test, practices).
- Target: your existing licensed GitHub repository (published under another name; this is an extension of it).
- Live copies on the laptop: `~/.pi/agent/agents/mina.md` (also in `snapshots/pi-config/agents/`), `~/.claude/agents/mina-agent.md`.
- Open:
  - Whether the live `mina.md` should point at `MINA.md` instead of carrying its own copy (asked 2026-11-26, not answered).
  - Ownership, see `PRIVATE-NOTES.md`.
