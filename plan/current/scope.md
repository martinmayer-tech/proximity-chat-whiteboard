---
title: "Scope - Server hardening"
summary: "Defines explicit boundaries of what is in scope and out of scope."
status: "active"
version: "0.66.0"
---
# Scope - Server hardening

**Feature:** 0000083-server-hardening
**Version:** 0.66.0

## In Scope

- The edit and reset race, and the size estimate drift.
- Token expiry closes for sockets and event streams, with page recovery.
- PostgreSQL timeouts, the relay startup check, and bounded per-board state.

## Out of Scope

- Multi-replica revoke (backlog 0000088).
- A per-owner edit rate cap (backlog 0000089).

## Deferred

- Nothing deferred.
