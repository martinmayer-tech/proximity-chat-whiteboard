---
title: "Data Contract: canvas-web"
summary: "Defines the browser-local offline copy that canvas-web owns."
status: "active"
version: "0.2.0"
---
# Data Contract - canvas-web

**Component:** canvas-web
**Feature:** 0000002-board-persistence
**Owner:** canvas-web
**Schema Version:** 0.2.0

> canvas-web owns only browser-local data. `sync-server` owns the shared board (ADR-0006).

## Tables

### IndexedDB database `{board name}`

`y-indexeddb` 9.0.12 creates one database per board name, such as `board:lobby`.

| Column | Type | Nullable | Default | Constraints |
|--------|------|----------|---------|------------|
| updates (store) | Yjs update bytes | no | none | written by `y-indexeddb` only |
| custom (store) | key and value | no | none | unused |

**Indexes:**
- Auto-increment key on `updates`.

**Relationships:**
- The stored updates rebuild the board replica. The notes inside follow the `sync-server` data contract.

## Invariants

- Only `y-indexeddb` writes the database.
- The copy merges with the server board through Yjs on reconnect.
- No code deletes an old copy.

## Migration History

| ID | Version | Description | Status | Destructive |
|----|---------|------------|--------|------------|
| M-001 | 0.2.0 | Offline copy per board name | applied | no |
