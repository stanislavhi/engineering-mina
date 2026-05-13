# Antipatterns

## Documentation
- Lode as changelog — writing "we added X on Tuesday" instead of "X now works like Y"
- Skipping lode updates after code changes — drift accumulates silently and compounds
- Writing lode files by hand from scratch — they should emerge from engineering conversations

## AI workflow
- One-shotting entire features — leads to unowned, unreviewed output
- Passive acceptance — accepting AI output without understanding it
- Vendor lock-in for project memory — storing knowledge in tool-specific memory features instead of markdown
- Skipping the planning conversation and jumping straight to implementation
- Over-relying on a single session — long sessions lose context; prefer smaller focused sessions with clean handovers

## Session hygiene
- Empty sessions — opening a session just for a quick meta-question or slash command; batch with real work
- Not writing a handover — losing context between sessions forces expensive re-derivation
- Leaving `lode/tmp/` to accumulate — stale handovers create noise for future sessions

## Code quality
- Premature abstraction — three similar lines is better than a wrong abstraction
- Error handling for impossible scenarios — only validate at system boundaries
- Adding features beyond what the task requires
- Backwards-compatibility hacks for removed code
