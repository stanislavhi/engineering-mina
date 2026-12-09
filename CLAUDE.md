# CLAUDE.md

This repo is the Mina protocol: a method for AI coding assistants to keep durable project knowledge in a `mina/` folder. It is documentation plus small optional adapters, not an application.

## Layout

- `MINA.md`: the method. Canonical source; everything else derives from it.
- `adapters/`: optional setups per tool (`agents-md/`, `claude-code/`, `pi/`).
- `docs/`: plan template, boundary contract, audit prompt, optional engineering rules.
- `tools/mina-check/`: dependency-free checker (plain ESM, Node 18.3+). Pure logic in `core.mjs`, git access in `git.mjs`, CLI in `mina-check.mjs`.
- `examples/mina/`: a sample filled-in Mina.
- `assets/`: `logo.svg` (the mark, no text) and `social-preview.png` (1280×640, uploaded in repo settings).
- `LICENSE` (MIT) and `THIRD-PARTY-NOTICES.md` (FJ Zeit's MIT notice for Lode Coding).

## Rules

- After editing `MINA.md`, rebuild `adapters/claude-code/mina-agent.md`: its frontmatter block followed by the full `MINA.md`. The two must not drift.
- Keep FJ Zeit's copyright and MIT notice in `THIRD-PARTY-NOTICES.md`, and the Credits section in `README.md`. If a new file copies from `fjzeit/lode`, list it there.
- No personal, employer or machine-specific content (names of teams, internal tools, `/Users/...` paths). Examples use the fictional invoice service.
- Tests: `cd adapters/pi/pi-mina-nudge && node --experimental-strip-types --test test/*.test.ts`; `cd tools/mina-check && node --test test/*.test.mjs`.
- `node tools/mina-check/mina-check.mjs --mina examples/mina` must stay clean: the example Mina is the checker's reference input.
