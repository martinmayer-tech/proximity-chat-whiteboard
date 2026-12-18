---
title: "Scope - Short-lived TURN credentials"
summary: "Defines explicit boundaries of what is in scope and out of scope."
status: "active"
version: "0.56.0"
---
# Scope - Short-lived TURN credentials

**Feature:** 0000070-short-lived-turn-credentials
**Version:** 0.56.0

## In Scope

- `GET /api/v1/turn-credentials` on `sync-server`, with `TURN_SECRET`, `TURN_URLS`, and `TURN_TTL_SECONDS`.
- The page fetch on voice join, with fallback to `VITE_ICE_SERVERS`.
- coturn `use-auth-secret` in Compose and in the relay suite.

## Out of Scope

- TLS on the relay.
- Credential renewal during a call.

## Deferred

- Nothing deferred.
