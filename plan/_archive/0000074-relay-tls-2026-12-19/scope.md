---
title: "Scope - Relay TLS"
summary: "Defines explicit boundaries of what is in scope and out of scope."
status: "active"
version: "0.59.0"
---
# Scope - Relay TLS

**Feature:** 0000074-relay-tls
**Version:** 0.59.0

## In Scope

- TLS on coturn in Compose and CI, when a certificate exists.
- The relay protocol in voice stats.
- A relay run that uses a `turns:` URL only.

## Out of Scope

- A certificate from a public authority.
- DTLS on the relay.

## Deferred

- Nothing deferred.
