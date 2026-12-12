---
title: "Requirement: REQ-001 - API rules"
summary: "Pure rules that match the board routes, check note requests, and cap the request rate per token."
status: "active"
version: "0.17.0"
---
# Requirement: REQ-001 - API rules

**Feature:** 0000031-agent-api
**Source:** US-001, US-002
**Priority:** must-have

## User Story

As an agent, I want to edit notes over HTTP, so that I can work on a board without a Yjs client.

## Functional Requirements
- `board-api.ts` exports `matchBoardRoute(path)`, which returns the board id, the note id, and the route kind, or `null`.
- It exports the zod schemas `newNoteRequest` and `noteChange`, and `createKeyRateCap(limit, windowMs, now)`.
- The schemas follow the `board-model` limits.

## Acceptance Criteria
- [ ] AC-1: Route matching
  - Given the paths `/api/v1/boards/alpha/notes`, `/api/v1/boards/alpha/notes/n1`, `/api/v1/boards/alpha/events`, `/api/v1/boards/Alpha/notes`, and `/api/v1/boards/alpha/other`
  - When `matchBoardRoute` reads each one
  - Then it returns kinds `notes`, `note`, and `events` for the first three, and `null` for the rest
- [ ] AC-2: Request rules
  - Given five bad requests: long text, an infinite position, a width of 39, an unknown field, and `x` with no `y`
  - When the schemas parse each one
  - Then each fails, and `{ "x": 1, "y": 2 }` and `{ "text": "hi" }` pass
- [ ] AC-3: Rate cap per key
  - Given a cap of 20 per second
  - When key `a` makes 21 calls in one window, key `b` makes one call, and `a` calls again in the next window
  - Then only the 21st call of `a` fails

## Non-Functional Requirements
- None.

## Dependencies
- None.

## Input Validation

- [ ] Input source: request paths and JSON bodies of the note routes
- [ ] Allowed character pattern: board ids match `^[a-z0-9-]{1,64}$`, and note ids `^[A-Za-z0-9_-]{1,64}$`
- [ ] maximum length: text 2000 characters, body 16 KiB
- [ ] Failure behaviour: the route answers 400 `invalid-request` or 404 `not-found`
- [ ] Logging policy: never log note text
