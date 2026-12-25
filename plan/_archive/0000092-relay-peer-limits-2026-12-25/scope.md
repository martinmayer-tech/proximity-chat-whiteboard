---
title: "Scope - Relay peer limits"
summary: "Defines explicit boundaries of what is in scope and out of scope."
status: "active"
version: "0.71.0"
---
# Scope - Relay peer limits

**Feature:** 0000092-relay-peer-limits
**Version:** 0.71.0

## In Scope

- One peer limits file for the relay, loaded by Compose and CI.
- A TURN client test that runs against the CI relay.

## Out of Scope

- A PostgreSQL password. ADR-0080 keeps trust auth, and the deny list covers the container networks.
- Bandwidth caps per allocation.

## Deferred

- Nothing deferred.
