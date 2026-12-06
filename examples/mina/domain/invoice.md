# Invoice

```mermaid
stateDiagram-v2
  [*] --> Draft
  Draft --> Issued: issue()
  Issued --> Settled: payment covers total
  Issued --> Cancelled: cancel()
```

## Invariants
- Totals are frozen at `Issued`; only the state changes afterwards.
- `Settled` is terminal.

## Reusable helpers
- `Invoice.total()` — `.../Invoice.kt:40`, includes tax, rounds half-even once.
- `InvoiceNumber.next()` — `.../InvoiceNumber.kt:8`, gap-free per year; call only inside the issuing transaction.
