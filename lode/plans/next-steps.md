# Next Steps

## Immediate
- [ ] Push to GitHub — makes the repo machine-portable and shareable

## Shareable / team evangelism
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
