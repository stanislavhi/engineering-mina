# Practices

Conventions and invariants that apply to this codebase. Each entry: the rule, then why it exists.
These are the things a new session must know to avoid breaking something silently.

<!-- Format: bold rule, then plain explanation. -->

<!-- Examples:
**Never call ServiceA directly from ServiceC** — all cross-service calls go through the gateway; direct calls bypass auth and rate limiting.

**Database migrations are additive only** — no column drops or renames in a single migration; always two-phase (add + backfill, then drop in a later PR).

**Feature flags are toggled via FeatureRegistry, not env vars** — env vars are deployment config; feature flags are runtime config. Mixing them caused a prod incident in Q1.
-->
