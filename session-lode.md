# Session Lodes

A session lode is a **knowledge staging area** — a temporary holding file for things learned in a session that are not yet ready to land in a permanent lode file, but are too valuable to discard.

## Why it exists

Permanent lode files describe the system as it is right now. They don't record things you tried and rejected, questions that are still open, or half-validated insights. But those things have real value across sessions — especially:

- A rejected approach and its exact failure mode (so you don't try it again)
- An unresolved question that's blocking a future task
- An insight that's directionally right but needs one more run to confirm

Without session lodes, this knowledge either pollutes permanent lode files (wrong place) or disappears into chat history (lost).

## Where they live

```
lode/sessions/YYYY-MM-DD-<topic>.md
```

One file per topic, not per session. If you revisit the same topic two weeks later, append to the existing file rather than creating a new one.

## What goes in a session lode

| Content | Goes in session lode? |
|---|---|
| Rejected approach + specific failure mode | Yes |
| Open question blocking future work | Yes |
| Insight directionally correct, not yet validated | Yes |
| Knowledge ready to put in a permanent lode file | No — write it there directly, or flag as graduation candidate |
| Resume instructions for next session | No — that's `lode/tmp/handover-*.md` |
| Today's scratch notes | No — chat only |

## Structure

```markdown
# Session: <topic> — <YYYY-MM-DD>

## Context
One paragraph: what problem was being solved and why it matters.

## Approaches tried

### <Approach name>
- What was tried and why
- Outcome
- Failure mode (be specific — vague "didn't work" is useless)

## Unresolved questions
- [ ] Question — what needs answering and why it blocks progress

## Partial insights
Knowledge that is directionally correct but not yet validated enough
for a permanent lode file.

## Graduation candidates
Knowledge ready to promote to a permanent lode file at next /closeout.
```

## Lifecycle

```
Session ends
    └─► /closeout creates session lode (if unresolved questions or rejected approaches)
            │
            ▼
    Next session starts on this topic
            └─► /reanchor reads the matching session lode
                    │
                    ▼
            Work continues; questions resolve or approaches validated
                    │
                    ├─► Graduation candidates promoted to permanent lode files
                    │
                    └─► Session lode deleted once fully resolved
```

## Session lode vs handover

| | Session lode | Handover |
|---|---|---|
| Location | `lode/sessions/` | `lode/tmp/` |
| Git-tracked | Yes | No (git-ignored) |
| Purpose | Durable staged knowledge | One-time resume instructions |
| Lifetime | Until knowledge graduates or question resolves | Deleted at next closeout |
| Read by | `/reanchor` when topic matches | `/reanchor` always at session start |

## Example — real session lode (from thesis project)

A session that tested three σ proxy approaches for a thermodynamic bound. All three failed for distinct reasons:

```markdown
## Approaches tried

### Hidden-layer split
- Splits hidden layer in half; feeds mean activations as (q,p)
- Independent of ε_self — passes the circularity check
- Failure: both halves are post-ReLU activations of the same type.
  Mean activations track each other → F ≈ 0 by symmetry → σ ≈ 0.
  k_measured max=0.04. Never reached k_min=3.5.

### Population weight-norm dispersion
- q_t = sigmoid(std(weight_norms) / scale) — real non-trivial signal
- Failure: σ_basin peaks at 0.177, k_basin max=0.97. Still 3.6× below k_min.
```

The session lode captures the exact failure mode of each approach. A future session sees this and skips repeating them. It also records the open blocker:

```markdown
## Unresolved questions
- [ ] Which agent state variables map to (q,p) in the Caldeira-Leggett
  Hamiltonian? Currently no principled mapping exists for a neural ES substrate.
  Required for a rigorous Theorem 1 test.
```

That question lives in the session lode until someone answers it — at which point it either becomes a permanent lode file entry or gets deleted as resolved.

## When NOT to create a session lode

- If everything resolved cleanly and the permanent lode files capture it all: skip it.
- If the only output was "it worked": skip it. That belongs in the permanent lode, not staging.
- If the session was purely exploratory with no concrete findings: skip it.

The session lode is for knowledge that is **in between** — real enough to keep, not solid enough to land permanently.
