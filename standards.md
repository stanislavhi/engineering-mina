# Standards — What "Done" Means

## Code
- Understandable and maintainable without an AI present
- Defensible in a PR review under your name
- No features, abstractions, or error handling beyond what the task requires
- No comments that explain WHAT the code does — only WHY when non-obvious
- No absolute paths, no sys.path hacks, no backwards-compatibility shims for removed code
- Security: no command injection, XSS, SQL injection, or OWASP top 10 violations

## Tests
- Tests must hit real dependencies at system boundaries, not mocks, when correctness depends on integration behavior
- Multi-trajectory averaging for stochastic tests — single-trajectory results are unreliable
- Parametrize envs and configs — never hardcode a single scenario

## Lode
- Every lode file reads as current-state description — no diary entries, no "as of session X"
- All affected lode files updated before commit — code and lode land in the same atomic commit
- `lode/tmp/` cleared of stale handovers at closeout
- No lode file over 250 lines — decompose into focused sub-files

## Session
- Session is done when: code is reviewed, lode is updated, CLAUDE.md updated if new conventions, commit made
- Handover written if session should be resumable in a fresh context
- Paper sections verified against code if any experiment or physics module changed
