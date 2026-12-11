---
title: "Scope: sync-server"
summary: "Defines what sync-server includes, excludes, and defers."
---
# Scope

## In scope

- A Hocuspocus server on the port set by `PORT`.
- Board name checks in `onAuthenticate`.
- A `GET /healthz` endpoint.
- JSON logs for connect, disconnect, refusal, start, and stop.
- A Docker image and the `sync-server` Compose service.

## Out of scope

- Sign-in, cursors, voice, and the agent API.
- Note deletion.
- Rendering the board.

## Deferred

- Durable storage in 0000002-board-persistence. Until then, a restart loses each board.
