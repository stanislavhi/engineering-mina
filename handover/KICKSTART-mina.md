Kickstart: continue the Mina protocol on this machine.

## What it is
- Mina: durable project knowledge for coding agents. A `mina/` folder of small markdown files in each repo that the agent owns, keeps current and reads when a task touches an area. Tool-agnostic: plain markdown, no extension needed.
- This folder is an extension of my existing, licensed Mina repository on GitHub (published under another name). Ask me for its URL; the license follows that repository.
- Paths here (I will correct them if different): `~/Documents/mina-protocol` (copied as is, not under git), handover `~/Documents/pygmy-handover`.

## Memory
- The chat history of this work stayed on the other machine. These files replace it:
  - `<handover>/MINA-PROTOCOL.md`: contents and open questions.
  - `<handover>/PRIVATE-NOTES.md`: ownership context. Nothing from it goes into the repo.
  - `<handover>/snapshots/pi-config/agents/mina.md`: the live copy I used daily on the other machine (pi-specific frontmatter and paths).
- Do not search for past sessions of this work: they are not here.

## State on 2026-11-27 (check it)
- `MINA.md` (about 15 KB) is the protocol, rewritten from the live copy on 2026-11-26. Not reviewed by me yet. Changes in it:
  - Settle checklist on every confirmation, not only at session end (sessions run for days).
  - Every mistake found in review becomes an antipattern in `practices.md`, with the fix.
  - Each area file lists its reusable helpers, types and formatters (`path:line` plus gotchas).
  - If the repo does not track `mina/`, it gets its own history (`git init` inside `mina/`).
  - Two gates: list the existing helpers found before writing code; self-review the diff against `practices.md` before saying done.
  - Cleanup: generic frontmatter, relative paths only, the three "update on confirm" rules merged into one, one source file with adapters built from it.
- `README.md`: what Mina is, how it differs from one big `AGENTS.md`, structure, lifecycle, adapters. Its License section points to `LICENSE`, which does not exist yet.
- `docs/`: `plan-template.md`, `boundary-contract.md`, `engineering-rules.md` (my engineering rules from the other machine's system prompt, verbatim, employer and personal parts removed; optional, linked from the README).
- `adapters/`: `pi/` (`commands.md`, `extensions/append-profiles.ts`, `pi-mina-nudge` with 19 tests), `claude-code/` (`mina-agent.md`), `agents-md/`.
- `examples/mina/`: a made-up example `mina/` folder. Real project content never goes in.
- The live copy and `MINA.md` differ by about 79 diff lines (frontmatter excluded).

## My rules
- `docs/engineering-rules.md` in this folder, plus `<handover>/snapshots/pi-config/APPEND_SYSTEM.md` for how I work (ignore its employer-specific parts).
- Changes to `MINA.md`, `README.md` and `docs/`: show me the diff and wait for my ok. I decide the wording.
- Commit messages: one line, imperative, no ticket key, no body, no co-authored-by. Pushes, PRs and releases need my go each time.
- No dependencies. Run the nudge tests with `env -u NODE_OPTIONS node --experimental-strip-types --test adapters/pi/pi-mina-nudge/test/*.test.ts` (19 pass).

## First steps
1. Read `README.md`, `MINA.md`, `docs/`, `adapters/`, `examples/mina/`, then the handover files above.
2. Run the nudge tests and report the count.
3. Diff the live copy (`snapshots/pi-config/agents/mina.md`) against `MINA.md`. List, as a table, every rule in the live copy that is missing from `MINA.md` and is not pi-specific, with your proposal per line (bring over, drop, merge). Do not change files yet.
4. Ask me for the URL of the existing repository. Then clone it next to this folder, compare the two, and propose how to merge: which files replace, which are new, what conflicts, and the license. No push.
