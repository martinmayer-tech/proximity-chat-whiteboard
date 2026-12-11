---
title: "Purpose: sync-server"
summary: "States what sync-server does and what it does not do."
---
# Purpose

`sync-server` hosts one Yjs document for each board. It runs a Hocuspocus WebSocket server, so every browser that opens a board shares the same document.

The server checks each board name before it accepts a client. It also serves a health endpoint and writes JSON logs.

## Not responsible for

- Rendering the board. `canvas-web` renders it.
- Writing notes on its own. Clients write notes through `board-model` functions.
- Sign-in, cursors, voice, and note deletion.
- Durable storage. Boards stay in memory until 0000002-board-persistence.
