# Engineering Patterns

## Session management
- Seed sessions with relevant lode files before any implementation work
- Use chat/planning mode for design; switch to agent/implementation mode only after alignment
- `/reanchor` when session drift is detected — re-inject lode files, reconcile stale assumptions
- `/closeout` at session end — update all affected lode files, paper sync check, commit atomically

## Knowledge capture
- Session lode (`lode/sessions/YYYY-MM-DD-topic.md`) — staging area for knowledge not yet ready for permanent lode. Rejected approaches, unresolved questions, partial insights.
- Handover (`lode/tmp/handover-YYYY-MM-DD.md`) — resumption artifact. Consumed at start of next session, deleted at next closeout.
- Permanent lode files — current state only. No historical commentary.

## Code review / intervention
- Review every file change as it happens
- Intervene early when drift starts — ESC + correction is cheaper than downstream rework
- Any clarification or direction change given mid-session should be reflected in the lode so future sessions inherit it

## System design
- Challenge assumptions before implementation
- Think adversarially about failure modes
- Identify constraints that were skipped

## Distributed systems
- Event-driven architecture with DDD bounded contexts
- Kafka for async messaging, Flink/Spark for stream processing
- Reactive programming for high-throughput, low-latency services
