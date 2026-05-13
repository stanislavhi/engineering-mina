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

## Graduation — how knowledge moves from staging to permanent

### Graduation criteria (all three must be true)

1. **Validated** — the knowledge has been confirmed by at least one concrete outcome: a passing test, a successful run, a repeatable observation, or an explicit decision that won't be revisited.
2. **Stable** — the system it describes has not changed since the insight was written. If the code moved, the insight needs re-checking before it graduates.
3. **Reusable** — a future session working on the same area would benefit from knowing this. If it's only relevant to one throwaway experiment, delete it instead.

A "graduation candidate" that fails any of the three stays in the session lode with a note on what would promote it.

### Where does graduated knowledge land?

Match the knowledge type to the permanent file:

| Knowledge type | Destination |
|---|---|
| How a module works right now | `lode/[domain]/[module].md` |
| A pattern used repeatedly | `patterns.md` |
| A thing never to do + why | `antipatterns.md` |
| A convention or invariant | `practices.md` (project) or `standards.md` (meta-lode) |
| An open architectural question | `lode/paper/open-questions.md` or equivalent |
| A confirmed null result | The relevant experiment lode file |

### What "graduating" means operationally

1. Find or create the target permanent lode file.
2. Add the knowledge as a **current-state statement** — no "we learned that", no "this session showed". Write it as if it was always true.
3. Remove the entry from the session lode graduation candidates list.
4. If the session lode is now empty (all questions resolved, all candidates graduated), delete it.

### Example

Session lode graduation candidate:
```
- σ_act has no first-principles CL derivation — do not attempt k_theory analytically.
  Validated: tried it, k_theory depended on hardcoded sigma_act_typical=0.1.
```

Graduates to `CLAUDE.md` conventions as:
```
- **No k_theory derivation exists**: σ_act (activation variance) is not a quantity
  in the Caldeira-Leggett Hamiltonian. The only valid k is k_measured from empirical runs.
```

Note the transformation: the session lode records what was learned and how. The permanent file states the rule, present tense, no history.

## When NOT to create a session lode

- If everything resolved cleanly and the permanent lode files capture it all: skip it.
- If the only output was "it worked": skip it. That belongs in the permanent lode, not staging.
- If the session was purely exploratory with no concrete findings: skip it.

The session lode is for knowledge that is **in between** — real enough to keep, not solid enough to land permanently.
