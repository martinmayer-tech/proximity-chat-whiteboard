---
title: "ADR 0023: Agent note routes and event stream"
summary: "sync-server serves JSON note routes and a WebSocket event stream under /api/v1 for agent tokens, with edits through board-model, the size cap, and a rate cap."
status: "proposed"
component: "sync-server"
version: "0.17.0"
---
# ADR-0023 - Agent note routes and event stream

**Feature:** 0000031-agent-api
**Decided by:** agent
**Date:** 2026-12-12T03:08:52Z

## Context

The north star asks for a REST and WebSocket API under `/api/v1`, so agents work on boards within their token scope. ADR-0022 gave agents scoped tokens on the Hocuspocus WebSocket, which needs a Yjs client. `agent-mcp` will need plain JSON calls.

## Decision

- `sync-server` serves `GET` and `POST /api/v1/boards/{id}/notes`, and `PATCH` and `DELETE /api/v1/boards/{id}/notes/{noteId}`.
- A WebSocket at `/api/v1/boards/{id}/events` sends the note list on open and after changes, at most 10 times per second. It takes no messages.
- Only agent tokens may call them. A `read` token may list and stream only.
- Each edit runs on a copy of the board through `board-model`. The size cap of ADR-0016 checks the update, and a Hocuspocus direct connection applies it.
- Each token may make 20 requests per second.
- A revoke closes the token's streams as well as its Hocuspocus connections.
- `ws` becomes a runtime dependency of `sync-server` for the stream.

## Alternatives Considered

| Alternative | Pros | Cons | Why Rejected |
|-------------|------|------|-------------|
| Agents use the Hocuspocus WebSocket only | No new routes | Every agent needs Yjs and the Hocuspocus protocol | `agent-mcp` and simple agents need JSON |
| Server-sent events for the stream | Plain HTTP | The north star names a WebSocket API | A WebSocket matches the stated access layer |
| Edit the live document directly | No copy per edit | The size cap can't refuse an edit after it lands | The copy lets the cap refuse first |
| Let person tokens call the routes | People could script boards | Widens this row past agents | People already have the board page |

## Consequences

**Positive:**
- An agent reads and edits notes with plain HTTP and JSON, within its scope. People see its edits live.

**Negative:**
- Each edit copies the board. A large board costs more per edit.

**Risks:**
- A stream holds its board in memory while open. The rate cap and revocation bound it.
