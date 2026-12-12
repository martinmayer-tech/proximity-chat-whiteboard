---
title: "Feature Brief - 0000035-api-edge-fixes"
summary: "The agent API answers every path with JSON, reads header values in any case, keeps memory boards, and agent-mcp refuses unusable URLs."
---
# Feature Brief - API edge fixes

## Business Goal

Agents work on boards through the access layer. A typo in a path gets 200, so an agent reads a wrong path as success. In memory mode, an agent's note vanishes at once. Each one breaks trust in the API.

## Features

- US-001: As an agent, I want a clear JSON error for every wrong path or header form, so that I can tell success from failure.
- US-002: As a developer in memory mode, I want boards to last until a restart, as the docs say.
- US-003: As an operator, I want `agent-mcp` to refuse a URL that it can't use.

## Target Architecture

### Components

`sync-server` and `agent-mcp`.

### Data Ownership

No change. Memory mode keeps board state inside `sync-server`.

### Integration Points

None new.

## Stack

Unchanged.

## Scope Boundaries

### In Scope

- JSON 404 and 405 answers for unknown API paths and `/healthz` methods.
- Media type and bearer scheme in any letter case.
- A memory board store for memory mode.
- `BOARD_API_URL` checks in `agent-mcp`.

### Out of Scope

- The Hocuspocus answer at `/` and other paths outside `/api/` and `/healthz`.
- Limits on memory mode size beyond the board cap.

### Deferred

Nothing deferred.

## Non-Functional Requirements

- None new.

## Scenario Paths

- Happy path: an agent calls `GET /api/v1/boards/alpha/notes/` by mistake and gets 404 `not-found` as JSON.
- Failure path: `BOARD_API_URL` holds `?x=1`. `agent-mcp` exits with a message that names the setting.

## Acceptance Criteria

1. Every path under `/api/` that no route serves answers 404 `not-found` as JSON, and `/healthz` answers 405 to other methods.
2. The routes accept the media type and the bearer scheme in any letter case.
3. In memory mode, a board keeps its notes after its last connection closes.
4. `agent-mcp` refuses a `BOARD_API_URL` with a query, a fragment, or credentials.
