---
title: "Requirement: REQ-001 - Idle board unload"
summary: "A board leaves memory once nobody uses it and its last store succeeded."
status: "active"
version: "0.81.0"
---
# Requirement: REQ-001 - Idle board unload

**Feature:** 0000079-idle-board-unload
**Source:** US-001, US-002, US-003, AC-001, AC-002, AC-003, AC-004
**Priority:** must-have

## User Story

As an operator, I want idle boards to leave memory, and unstored edits to stay.

## Functional Requirements
- A board without a connection unloads once its last store succeeds.
- A board stays loaded while its last store failed, or while a reset stores it.
- The server reports the number of loaded boards to its caller, and the soak checks it.

## Acceptance Criteria
- [ ] AC-1: Idle
  - Given a person who edits, a person who only looks, an agent, or an event stream
  - When the last one leaves
  - Then the board is out of memory within 1 second, and a new visit shows the edits
- [ ] AC-2: Failed store
  - Given a database that is down
  - When the last person leaves
  - Then the board stays, and leaves once the retry stores it after the outage
- [ ] AC-3: Reset
  - Given a reset that waits for the store
  - When the last person leaves
  - Then the board stays until the reset ends, and then unloads, also after a failed reset

## Non-Functional Requirements
- None.

## Dependencies
- None.

## Input Validation

- [ ] Input source: the board, over WebSocket or HTTP
- [ ] Allowed character pattern: unchanged
- [ ] maximum length: unchanged
- [ ] Failure behaviour: unchanged
- [ ] Logging policy: unchanged
