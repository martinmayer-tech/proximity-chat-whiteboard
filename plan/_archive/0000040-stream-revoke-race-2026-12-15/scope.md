---
title: "Scope - Stream revoke race"
summary: "Defines explicit boundaries of what is in scope and out of scope."
status: "active"
version: "0.43.0"
---
# Scope - Stream revoke race

**Feature:** 0000040-stream-revoke-race
**Version:** 0.43.0

## In Scope

- A second token check once the stream registers, which closes it with 4401 when the token is gone.

## Out of Scope

- The same window on the Hocuspocus WebSocket.
- Stream rate limits.

## Deferred

- Nothing deferred.
