---
title: "Scope - Board size cap"
summary: "Defines explicit boundaries of what is in scope and out of scope."
status: "active"
version: "0.11.0"
---
# Scope - Board size cap

**Feature:** 0000025-board-size-cap
**Version:** 0.11.0

## In Scope

- `MAX_BOARD_BYTES` of 4 MiB and `createSizeCap` in `limits.ts`.
- A `beforeSync` check that closes the connection with 4413 `board-too-large`.
- One `refused` log line per connection.
- `SyncServerOptions.maxBoardBytes` for tests.

## Out of Scope

- A banner for the refusal in `canvas-web`. Row 14 covers it.
- A per-person quota across boards.

## Deferred

- Nothing deferred.
