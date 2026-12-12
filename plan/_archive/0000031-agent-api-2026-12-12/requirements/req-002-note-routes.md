---
title: "Requirement: REQ-002 - Note routes"
summary: "An agent lists, adds, changes, and deletes notes over HTTP within its token scope, and people see each change."
status: "active"
version: "0.17.0"
---
# Requirement: REQ-002 - Note routes

**Feature:** 0000031-agent-api
**Source:** US-001, US-003
**Priority:** must-have

## User Story

As an agent, I want to edit notes over HTTP, so that I can work on a board without a Yjs client.

## Functional Requirements
- `GET` and `POST /api/v1/boards/{id}/notes`, and `PATCH` and `DELETE /api/v1/boards/{id}/notes/{noteId}`.
- Each route needs an agent token with the board in its scope. Write routes need `write` access.
- Each edit runs on a copy of the board, passes the size cap, and reaches people through a direct connection.

## Acceptance Criteria
- [ ] AC-1: Edits reach people
  - Given a person on `board:alpha` and an agent with a write token for `alpha`
  - When the agent adds a note, lists notes, changes its text and position, and deletes it
  - Then the server answers 201, 200, 200, and 204, and the person sees each change within 500 ms
- [ ] AC-2: Refusals
  - Given the same server
  - When calls use a person token, a revoked token, an out-of-scope board, and a read token on `POST`
  - And calls name a missing note, send a bad body, or make a 21st request in one second
  - Then the server answers 401, 401, 403, 403, 404, 400, and 429, and a read token may still list
- [ ] AC-3: Size cap
  - Given a server with a 20000-byte board cap and a board near it
  - When the agent adds a note with 2000 characters of text
  - Then the server answers 413 `board-too-large`, and the board keeps its notes and stays within the cap

## Non-Functional Requirements
- NFR-001: a REST edit reaches a connected person within 500 ms.

## Dependencies
- REQ-001.

## Input Validation

- [ ] Input source: agent HTTP requests
- [ ] Allowed character pattern: as REQ-001
- [ ] maximum length: 16 KiB of body
- [ ] Failure behaviour: a JSON error `{ "error": code }`
- [ ] Logging policy: log the token id, board, and action. Never log note text or a token
