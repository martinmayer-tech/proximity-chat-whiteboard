---
title: "Scope - Event stream guards"
summary: "Defines explicit boundaries of what is in scope and out of scope."
status: "active"
version: "0.21.0"
---
# Scope - Event stream guards

**Feature:** 0000041-event-stream-guards
**Version:** 0.21.0

## In Scope

- An `error` listener on each event stream socket.
- A close with 1008 on the first inbound data frame.
- A cap of 5 open streams per token.
- A count and create in one step for token issues.

## Out of Scope

- The revoke race during an upgrade (backlog 0000040).
- Caps on the Hocuspocus WebSocket.

## Deferred

- Nothing deferred.
