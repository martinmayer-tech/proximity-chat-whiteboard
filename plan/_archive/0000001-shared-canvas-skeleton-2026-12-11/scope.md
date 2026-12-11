---
title: "Scope - Shared infinite canvas"
summary: "Defines explicit boundaries of what is in scope and out of scope."
status: "active"
version: "0.1.0"
---
# Scope - Shared infinite canvas

**Feature:** 0000001-shared-canvas-skeleton
**Version:** 0.1.0

## In Scope

- A pnpm workspace with `board-model`, `sync-server`, and `canvas-web` under `src/`.
- The `notes` Yjs root with typed create, move, edit text, and list functions.
- A Hocuspocus server with document name checks, a health endpoint, and JSON logs.
- A PixiJS canvas with pan, zoom, add note, edit text, and drag note.
- A disconnect banner, and an empty-board hint.
- Docker Compose for the stack and a GitHub Actions app workflow.

## Out of Scope

- Note deletion. The story map found it as a gap that no story covers.
- Sign-in, cursors, voice, and the agent API.
- Note colour selection and resize. Notes use one default size and colour.

## Deferred

- Durable storage and the y-indexeddb offline copy. Until 0000002-board-persistence ships, a server restart loses each board.
- Availability target. The local stack has no SLO until a deployed target exists.
