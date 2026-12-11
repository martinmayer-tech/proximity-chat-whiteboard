---
title: "Requirement: REQ-001 - Presence schema"
summary: "board-model defines the presence fields, their checks, and the colour rule."
status: "active"
version: "0.4.0"
---
# Requirement: REQ-001 - Presence schema

**Feature:** 0000004-live-named-cursors
**Source:** US-001
**Priority:** must-have

## User Story

As a developer, I want one presence schema and colour rule in board-model, so that server and browser agree on each field.

## Functional Requirements
- `board-model` exports the `Presence` type: `{ user: { id, name, colour }, cursor: { x, y } | null }`.
- `parseCursor(value)` returns `{ x, y }` for two finite numbers within ±1e9, `null` for `null`, and `undefined` for anything else.
- `colourForUser(id)` returns one of 12 fixed hex colours. The same id always gets the same colour.
- `stampPresence(state, user)` returns a new state with only `user` and `cursor`. It sets `user` from its argument and keeps a valid cursor. It sets `cursor` to `null` for a missing cursor and returns `undefined` for a malformed one.
- `PRESENCE_MAX_BYTES` is 1024.

## Acceptance Criteria
- [ ] AC-1: Cursor checks
  - Given the values `{x:1,y:2}`, `null`, `{x:"1",y:2}`, `{x:NaN,y:0}`, and `{x:2e9,y:0}`
  - When `parseCursor` reads each
  - Then it returns `{x:1,y:2}`, `null`, and `undefined` three times
- [ ] AC-2: Stable colours
  - Given 100 user ids
  - When `colourForUser` runs twice on each
  - Then each id gets the same colour both times, from the fixed set, and at least 8 colours appear
- [ ] AC-3: Stamping
  - Given a state with a spoofed `user`, a valid cursor, and an extra field `x`
  - When `stampPresence` runs with the connection user
  - Then the result holds the connection user, the cursor, and no field `x`

## Non-Functional Requirements
- None beyond the feature NFRs.

## Dependencies
- None.

## Input Validation

- [ ] Input source: an awareness state object from any client
- [ ] Allowed character pattern: not applicable. Fields are numbers and the stamped user
- [ ] maximum length: 1024 bytes of JSON per state, checked in `sync-server`
- [ ] Failure behaviour: `undefined` from `parseCursor` and `stampPresence`
- [ ] Logging policy: `board-model` logs nothing
