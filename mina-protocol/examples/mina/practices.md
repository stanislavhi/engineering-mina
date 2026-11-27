# Practices

## Patterns
- Money is `BigDecimal` with scale 2 via `Money.of()` (`src/main/kotlin/.../Money.kt:12`); never `Double`.
- Every gateway call carries an idempotency key derived from invoice id + attempt number.

## Antipatterns
- Don't recompute totals outside `Invoice.total()`; a second implementation drifted on rounding once. Use `Invoice.total()` (`.../Invoice.kt:40`).
- Don't catch and log gateway errors in use cases; map them in the adapter to `PaymentFailure` so retries stay in one place.
