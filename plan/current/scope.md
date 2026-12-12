---
title: "Scope - API edge fixes"
summary: "Defines explicit boundaries of what is in scope and out of scope."
status: "active"
version: "0.20.0"
---
# Scope - API edge fixes

**Feature:** 0000035-api-edge-fixes
**Version:** 0.20.0

## In Scope

- JSON 404 for unknown `/api/` paths, and 405 for other `/healthz` methods.
- Media type and bearer scheme in any letter case.
- The memory board store.
- `BOARD_API_URL` rules in `agent-mcp`.

## Out of Scope

- The Hocuspocus answer outside `/api/` and `/healthz`.
- A memory size limit beyond the board cap.

## Deferred

- Nothing deferred.
