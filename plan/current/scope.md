---
title: "Scope - Board persistence"
summary: "Defines explicit boundaries of what is in scope and out of scope."
status: "active"
version: "0.2.0"
---
# Scope - Board persistence

**Feature:** 0000002-board-persistence
**Version:** 0.2.0

## In Scope

- Tables `board_documents` and `schema_migrations`, owned by `sync-server`.
- A start-time migration runner under a PostgreSQL advisory lock.
- Load and store of each board through `@hocuspocus/extension-database`.
- An in-memory mode with a warning when `DATABASE_URL` is unset.
- A y-indexeddb copy of each board in `canvas-web`.
- PostgreSQL 16 in Docker Compose and in the CI workflow.

## Out of Scope

- Backups and restore. The story map found them as a gap that the brief excludes.
- Document history and note deletion.
- Offline page load while the web server is down.

## Deferred

- A document size cap (S-005 of 0000001). Until it ships, one client can grow a stored board without limit.
- Availability target. The local stack has no SLO until a deployed target exists.
