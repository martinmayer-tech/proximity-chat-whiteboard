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
- The agent note routes and event stream under `/api/v1/boards/{id}` (0000031).
- Board owners, members, and one-time invites, with a membership check on every way into a board (0000095).

## Out of scope

- Sign-in pages and a token page.
- Presence for REST agents, and note resize and colour changes over HTTP.
- Audio relay, STUN, and running a TURN server. sync-server only mints TURN credentials (ADR-0069).
- Storing presence or signals.
- Note deletion.
- Ownership transfer, a list of a person's boards, and roles other than owner and member.
- Rendering the board.

## Deferred

- A storage quota per person across boards.
