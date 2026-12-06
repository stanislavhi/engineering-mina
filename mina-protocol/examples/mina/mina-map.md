# Mina map

Index of all Mina files for the example `invoice-service`. Read this first; load only what the task needs.

## Root
- [summary.md](summary.md) — one-paragraph snapshot of the service — read when starting a session.
- [architecture.md](architecture.md) — hexagonal style, dependency rules, concept→folder mapping — read when deciding where new code goes.
- [terminology.md](terminology.md) — domain terms — read when a domain term is unclear.
- [practices.md](practices.md) — patterns and antipatterns with rationale — read when writing or reviewing any code.
- [build-test.md](build-test.md) — build, run and test commands, test strategy — read when building, running or adding tests.

## domain/
- [domain/invoice.md](domain/invoice.md) — invoice lifecycle, invariants, reusable helpers — read when changing invoice states or totals.

## adapters/
- [adapters/payment-gateway.md](adapters/payment-gateway.md) — payment provider contract, auth, retries, idempotency — read when calling or changing the payment integration.

## tmp/ (untracked, never authoritative)
Scratchpads, handovers, plans.
