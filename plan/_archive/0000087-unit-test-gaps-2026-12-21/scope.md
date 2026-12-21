---
title: "Scope - Unit test gaps"
summary: "Defines explicit boundaries of what is in scope and out of scope."
status: "active"
version: "0.70.0"
---
# Scope - Unit test gaps

**Feature:** 0000087-unit-test-gaps
**Version:** 0.70.0

## In Scope

- Unit tests for `canvas-web` `auth.ts` and `sync.ts`.
- Testable startup for `sync-server` and `agent-mcp`.
- Raised coverage floors.

## Out of Scope

- `board-model` `signal.ts`, already at 100%.
- PostgreSQL in CI, already on.

## Deferred

- Nothing deferred.
