---
title: "Scope - Board history compaction"
summary: "Defines explicit boundaries of what is in scope and out of scope."
status: "active"
version: "0.62.0"
---
# Scope - Board history compaction

**Feature:** 0000077-board-history-compaction
**Version:** 0.62.0

## In Scope

- History reset with the ratio trigger in `sync-server`.
- `board_history_archive` and migration 0003.
- Stale-update refusal with 4409.
- Reset recovery in `canvas-web` and the soak clients.
- The flat-heap soak check.

## Out of Scope

- A restore tool for archived states. An operator copies the row by SQL.
- Undo history across a reset.
- Archive retention. The table grows by one row per reset.

## Deferred

- Idle board unload: backlog 0000079. Blocks nothing until the reset alone fails to hold memory.
- Accepting the growth: backlog 0000080. Blocks nothing while the reset stays.
