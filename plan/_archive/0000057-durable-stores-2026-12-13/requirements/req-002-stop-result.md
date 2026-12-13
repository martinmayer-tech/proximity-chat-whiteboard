---
title: "Requirement: REQ-002 - Stop result"
summary: "A stop that can't store a board names it and exits 1."
status: "active"
version: "0.29.0"
---
# Requirement: REQ-002 - Stop result

**Feature:** 0000057-durable-stores
**Source:** US-002
**Priority:** must-have

## User Story

As an operator, I want a stop that can't store a board to fail, so that I know the server lost edits.

## Functional Requirements
- `destroy()` returns the boards it could not store.
- `main.ts` logs `boards not stored` at error level and exits 1 when any remain.

## Acceptance Criteria
- [ ] AC-1: Destroy names unstored boards
  - Given a board store that always fails
  - When the server stops with an unstored edit
  - Then `destroy()` returns that board
- [ ] AC-2: A clean stop names none
  - Given a board store that works
  - When the server stops after an edit
  - Then `destroy()` returns no boards

## Non-Functional Requirements
- None.

## Dependencies
- None.

## Input Validation

- [ ] Input source: board state from Hocuspocus
- [ ] Allowed character pattern: not applicable
- [ ] maximum length: the 4 MiB board cap
- [ ] Failure behaviour: keep the board in memory and retry
- [ ] Logging policy: log the board name and error message, never the state
