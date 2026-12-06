# Terminology

- Invoice — a bill for one order; immutable once issued, except for its state.
- Issued — state after numbering; totals are frozen.
- Settled — fully paid; no further payment attempts.
- Payment attempt — one call to the gateway with an idempotency key.
