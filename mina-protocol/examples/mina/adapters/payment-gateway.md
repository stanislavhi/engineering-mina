# Payment gateway

- Contract: `POST /charges` with `Idempotency-Key`; implements `PaymentPort` (`.../PaymentPort.kt:5`).
- Auth: OAuth client credentials, token cached until 60 s before expiry.
- Failure modes: 5xx and timeouts retry 3 times (200, 400, 800 ms); 4xx fail immediately and map to `PaymentFailure.Rejected`.
- Idempotency: the same key returns the original charge, so retries never double-charge.
- Used by: `SettleInvoice` use case.
