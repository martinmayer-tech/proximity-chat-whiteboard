---
title: "Purpose: sync-server"
summary: "States what sync-server does and what it does not do."
---
# Purpose

`sync-server` hosts one Yjs document for each board. It runs a Hocuspocus WebSocket server, so every browser that opens a board shares the same document.

The server checks each board name and each access token before it accepts a client. It admits only the owner and members of a board, and serves the routes that manage them (ADR-0093). It stamps each presence state with the connection user, so nobody can pose as another person. It caps the message rate of each connection. It gives members a ticket for the voice space of a board, and ends the voice of a removed person (ADR-0103). It stores each board in PostgreSQL. It also serves a health endpoint and writes JSON logs.

## Not responsible for

- Rendering the board. `canvas-web` renders it.
- Writing notes on its own. Clients write notes through `board-model` functions.
- Signing people in. Keycloak and `canvas-web` do that, and the server only checks the token.
- Drawing cursors. `canvas-web` draws them.
- Carrying audio or voice states. The proximity service does both (ADR-0103).
- Note deletion.
