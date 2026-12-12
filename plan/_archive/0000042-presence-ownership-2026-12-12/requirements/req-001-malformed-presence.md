---
title: "Requirement: REQ-001 - Malformed presence"
summary: "A state that is not a plain object drops as malformed, and the connection stays open."
status: "active"
version: "0.23.0"
---
# Requirement: REQ-001 - Malformed presence

**Feature:** 0000042-presence-ownership
**Source:** US-002
**Priority:** must-have

## User Story

As an operator, I want malformed presence to drop quietly, without stack traces in the log.

## Functional Requirements
- `stampPresence` takes `unknown` and returns `undefined` for a value that is not a plain object.
- The server hook then drops the state as `malformed`.

## Acceptance Criteria
- [ ] AC-1: Primitive and array states give no presence
  - Given the values `5`, `"str"`, `true`, `null`, and `[1, 2]`
  - When `stampPresence` reads each one
  - Then each returns `undefined` and none throws
- [ ] AC-2: The server drops a primitive state
  - Given a person on board `alpha` and a second person watching
  - When the first sends an awareness state of `5`
  - Then the watcher sees no state for that client id
- [ ] AC-3: The connection stays open
  - Given the person who sent the state `5`
  - When they then send a valid cursor
  - Then the watcher sees the cursor, and the sender's socket never closed

## Non-Functional Requirements
- None.

## Dependencies
- None.

## Input Validation

- [ ] Input source: awareness updates from clients
- [ ] Allowed character pattern: as `board-model` presence rules define
- [ ] maximum length: 1 KiB per awareness state
- [ ] Failure behaviour: drop the state and warn once per connection and reason
- [ ] Logging policy: log the board and the reason, never the state
