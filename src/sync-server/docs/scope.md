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
- Storage of each board in PostgreSQL.
- Access token checks on each connection.
- Stamped cursor presence on Yjs awareness.

## Out of scope

- Sign-in pages, voice, and the agent API.
- Storing presence, and a rate cap per connection.
- Note deletion.
- Rendering the board.

## Deferred

- A document size cap (S-005 of 0000001).
