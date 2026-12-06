# Build & test

- Build: `./gradlew build`
- Run locally: `./gradlew bootRun` (needs Postgres from `docker compose up -d db`)
- All tests: `./gradlew test`
- One test: `./gradlew test --tests '*InvoiceTest.settles*'`

Strategy: domain unit tests without Spring; adapter tests against WireMock; one Testcontainers integration test per use case, excluded from the default gate.
