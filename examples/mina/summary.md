# Summary

`invoice-service` issues invoices for orders, collects payment through an external payment gateway and publishes `InvoicePaid` events. It is a Kotlin Spring Boot service in hexagonal style ([architecture.md](architecture.md)) backed by Postgres.
