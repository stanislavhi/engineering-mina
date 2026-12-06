# Architecture

Hexagonal (ports and adapters). `domain/` has no framework imports; `application/` holds use cases and ports; `adapters/` implement ports.

```mermaid
flowchart LR
  api[adapters/inbound-api] --> app[application]
  app --> domain
  app --> port[(PaymentPort)]
  gw[adapters/payment-gateway] -. implements .-> port
```

Dependency rule: arrows point inward only. Concept → Mina folder: domain model → `domain/`, each adapter → `adapters/<name>.md`.
