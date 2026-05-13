# Next Steps

## Immediate
- [ ] Push to GitHub — makes the repo machine-portable and shareable; also unblocks the `curl` install path in `bootstrap.md`

## Fixed this session
- [x] Generic `/closeout` and `/reanchor` commands in `commands/` — `new-project.sh` now copies them to `.claude/commands/` automatically
- [x] Broken path in `bootstrap.md` fixed (`~/IdeaProjects/lode/` → `~/IdeaProjects/engineering-lode/`)
- [x] First-session prompt in `new-project.sh` made concrete (summary.md first, lode-map.md, then one file per domain)
- [x] `session-lode.md` added — concept, lifecycle, graduation criteria, examples
- [x] Graduation criteria added to `commands/closeout.md` (validated/stable/reusable test + destination table)

## Shareable / team evangelism
- [ ] Push to GitHub — unblocks `curl` install path
- [ ] Add "why this works" paragraph to README — 5 lines max, skeptic-friendly, no philosophy
- [ ] Add `getting-started-quick.md` — 5-minute path: clone, run script, first session, see results; no assumed Lode Coding knowledge
- [ ] Add sanitized real-world example lode — a Java/Kafka service domain lode that shows what good looks like in practice
- [ ] Add team workflow section — how multiple engineers share a lode, how merge conflicts in lode files are handled, who owns what

## Workflow extensions
- [ ] `/lode-audit` command — diff lode claims against actual code; flag stale entries
- [ ] Dead lode detection — scan for lode files referencing modules/functions that no longer exist
- [ ] `/lode-init` command — bootstrap lode from scratch on an existing codebase in one session

## Future
- [ ] Test `new-project.sh` on a real work project and refine based on friction
- [ ] Copilot agent install validation — confirm `~/.copilot/agents/` path is correct for current Copilot version
- [ ] Multi-provider parity check — verify `/reanchor` and `/closeout` work equivalently in Cursor and Junie
