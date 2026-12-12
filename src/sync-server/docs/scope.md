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
- Stamped cursor and voice presence on Yjs awareness.
- Voice signal routing between voice peers on one board.
- Rate caps on awareness updates and signals per connection.
- Agent tokens: the issue, list, and revoke routes, and agent connections within their scope (0000030).

## Out of scope

- Sign-in pages, a token page, and board routes for agents.
- Audio relay, STUN, and TURN.
- Storing presence or signals.
- Note deletion.
- Rendering the board.

## Deferred

- A storage quota per person across boards.
