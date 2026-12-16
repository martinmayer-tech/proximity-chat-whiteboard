---
title: "Scope - TURN relay"
summary: "Defines explicit boundaries of what is in scope and out of scope."
status: "active"
version: "0.53.0"
---
# Scope - TURN relay

**Feature:** 0000067-turn-relay
**Version:** 0.53.0

## In Scope

- An optional coturn service in Compose.
- A `VITE_ICE_POLICY` setting that can force relay paths.
- The path type in voice stats.
- A relay suite in CI.

## Out of Scope

- Short-lived TURN credentials from the server.
- TLS on the relay.

## Deferred

- Nothing deferred.
