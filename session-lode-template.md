# Session Lode Template

Session lodes live in `lode/sessions/YYYY-MM-DD-topic.md`. They are a **knowledge staging area** — not a diary, not a changelog. They survive multiple sessions until the knowledge either graduates to a permanent lode file or the question resolves and the entry is deleted.

A session lode entry is NOT a handover. Handovers go in `lode/tmp/` and are consumed once. Session lodes are durable until explicitly retired.

---

## Template

```markdown
<!-- reanchor-reads: 0 -->

# Session: <topic> — <YYYY-MM-DD>

## Context
One paragraph: what problem was being solved and why it matters.

## Approaches tried

### <Approach name>
- What was tried
- Why it was chosen
- Outcome
- Why it was rejected (if applicable) — be specific about the failure mode

## Unresolved questions
- [ ] Question 1 — what needs to be answered and why it blocks progress
- [ ] Question 2

## Partial insights
Knowledge that is directionally correct but not yet validated enough for a permanent lode file.

## Graduation candidates
Entries here with reanchor-reads >= 2 auto-graduate at next /closeout.
To force-graduate before that, add <!-- force-graduate --> after the entry.
```

---

## Lifecycle

1. Created during `/closeout` when the session produced unresolved questions or rejected approaches worth keeping
2. Read during `/reanchor` if a matching topic exists — counter incremented if entries are still valid; reset to 0 if any entry is contradicted
3. At `reanchor-reads: 2` the file auto-graduates at next `/closeout` — no manual criteria check
4. File is deleted once all knowledge has graduated or questions are resolved

## What belongs here vs elsewhere

| Content | Location |
|---|---|
| Rejected approach + failure mode | `lode/sessions/` |
| Unresolved question blocking future work | `lode/sessions/` |
| Validated current-state knowledge | permanent lode file |
| Resume instructions for next session | `lode/tmp/handover-*.md` |
| Today's scratch notes | chat only |
