---
title: "Feature Brief - 0000031-agent-api"
summary: "Agents read and edit board notes through REST routes and a WebSocket event stream under /api/v1, within their token scope."
---
# Feature Brief - Agent API

## Business Goal

The next goal in the north star asks for an API under `/api/v1` so agents work on boards. Today an agent needs a Yjs client and the Hocuspocus protocol to touch a note. Plain JSON routes let any agent, and the planned `agent-mcp`, read and edit notes.

## Features

- US-001: As an agent, I want to edit notes over HTTP, so that I can work on a board without a Yjs client.
- US-002: As an agent, I want a stream of note changes, so that I can react to people on the board.
- US-003: As a person, I want my agent's edits to show at once and stay within its token.

## Target Architecture

### Components

`sync-server` only. It gains note routes under `/api/v1/boards/{id}/notes` and a WebSocket at `/api/v1/boards/{id}/events`. Both accept agent tokens only.

### Data Ownership

No change. `sync-server` edits its own board documents through `board-model` functions.

### Integration Points

- Agents call the routes with an agent token as a bearer token.
- `agent-mcp` (row 18) calls these routes.

## Stack

Unchanged. Hocuspocus 4.10, `board-model`, zod 4, and `ws` 8, which moves from a dev to a runtime dependency.

## Scope Boundaries

### In Scope

- List, add, change, and delete notes, within the token's scope and access.
- An event stream that sends the note list on open and after each change.
- The size cap and a request rate cap on REST edits.
- The OpenAPI spec for every route.

### Out of Scope

- Presence or a cursor for REST agents.
- Note resize and colour changes.

### Deferred

Nothing deferred.

## Non-Functional Requirements

- A REST edit reaches a connected person within 500 ms.
- The event stream sends a change within 500 ms.

## Scenario Paths

- Happy path: an agent adds a note through `POST`. A person on the board sees it, and the agent's event stream reports it.
- Failure path: a read token sends `POST`. The server answers 403 `read-only`.
- Failure path: the owner revokes the token. The next request gets 401, and the event stream closes.

## Acceptance Criteria

1. An agent lists, adds, changes, and deletes notes on boards in its scope, and people see each change.
2. A read token, a board outside the scope, a person token, or a revoked token gets a refusal, and the size cap holds.
3. The event stream sends the notes on open and after each change, and closes when the owner revokes its token.
