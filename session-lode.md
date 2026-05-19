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

## Example — session lode for an event-driven service

A session investigating idempotency handling for an order-processing Kafka consumer. Two approaches tried, both failed for distinct reasons:

```markdown
<!-- reanchor-reads: 0 -->

# Session: order-consumer idempotency — 2026-05-19

## Context
OrderConsumerService processes payment events from the `payments.completed` topic.
Duplicate delivery causing double-fulfillment in staging. Need idempotency at the
consumer level without adding a synchronous DB round-trip to the hot path.

## Approaches tried

### Redis TTL deduplication
- Store event ID in Redis with TTL = max expected redelivery window (24h)
- Check on consume; skip if present
- Failure: Redis unavailable during failover caused all events to be processed
  (fail-open behaviour). Unacceptable for financial events. Would need fail-closed
  logic which adds latency we cannot afford on this topic.

### Outbox pattern on the consumer side
- Write event ID + processed flag to `order_idempotency` table inside the same
  transaction as the fulfillment write
- Failure: fulfillment write targets a read replica during peak; transactional
  idempotency check against replica caused stale-read false negatives under load.
  Replica lag > 200ms observed in prod load tests.

## Unresolved questions
- [ ] Can we promote `order_idempotency` checks to primary-only reads without
  triggering the connection pool saturation we saw in Q1? Needs load test.
- [ ] Is Kafka exactly-once semantics (EOS) viable here given the mixed producer
  versions in the pipeline? Check with platform team.

## Partial insights
Fail-open deduplication is a hard no for financial events regardless of latency benefit.
Any solution must be fail-closed — prefer processing delay over duplicate processing.
```

The session lode captures the exact failure mode of each approach. A future session working on this consumer reads the file via `/reanchor` and skips both dead ends immediately.

## Graduation — how knowledge moves from staging to permanent

### The mechanic: graduation by use

Graduation is not a judgment call at closeout. It is a byproduct of `/reanchor` reads.

Each session lode file carries a read counter on the first line:
```
<!-- reanchor-reads: 0 -->
```

Every time `/reanchor` reads this file and finds the entries still valid (not contradicted by current code or decisions), it increments the counter. At `reanchor-reads: 2` the entire file is treated as a graduation candidate at the next `/closeout` — no further criteria check needed.

If `/reanchor` reads the file and finds an entry contradicted, it corrects or removes that entry and resets the counter to 0. The clock restarts.

This means: knowledge that survives two real sessions of use without being invalidated is ready to be permanent. Knowledge that contradicts reality gets cleaned up immediately rather than rotting.

### Graduation criteria (for manual override only)

If you want to force-graduate an entry before two `/reanchor` reads, all three must be true:

1. **Validated** — confirmed by a concrete outcome: passing test, successful run, explicit decision.
2. **Stable** — the system it describes has not changed since the insight was written.
3. **Reusable** — a future session on the same module would benefit from knowing this.

Add `<!-- force-graduate -->` on the line after the entry to trigger this at next `/closeout`.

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

Session lode graduation candidate (from the order-consumer example above):
```
Fail-open deduplication is a hard no for financial events regardless of latency benefit.
Any solution must be fail-closed — prefer processing delay over duplicate processing.
<!-- force-graduate -->
```

Graduates to `lode/order-consumer/idempotency.md` as:
```
Deduplication for financial event consumers must be fail-closed. A Redis or cache
outage must cause processing to pause, not to proceed without the idempotency check.
Latency cost is acceptable; duplicate financial processing is not.
```

Note the transformation: the session lode records what was learned and how. The permanent file states the rule, present tense, no history.

## When NOT to create a session lode

- If everything resolved cleanly and the permanent lode files capture it all: skip it.
- If the only output was "it worked": skip it. That belongs in the permanent lode, not staging.
- If the session was purely exploratory with no concrete findings: skip it.

The session lode is for knowledge that is **in between** — real enough to keep, not solid enough to land permanently.
