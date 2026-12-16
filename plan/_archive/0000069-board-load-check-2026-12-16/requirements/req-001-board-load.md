---
title: "Requirement: REQ-001 - Board load"
summary: "Twenty clients on one board converge and see each other."
status: "active"
version: "0.55.0"
---
# Requirement: REQ-001 - Board load

**Feature:** 0000069-board-load-check
**Source:** US-001
**Priority:** must-have

## User Story

As a person on a busy board, I want every edit to reach me, so that the board stays the same for everyone.

## Functional Requirements
- Twenty clients join one board and each adds 5 notes at once.
- Each client sees the other 19 in presence.

## Acceptance Criteria
- [ ] AC-1: Notes converge
  - Given 20 clients on one board
  - When each adds 5 notes at once
  - Then every client holds all 100 notes within 5 seconds
- [ ] AC-2: Presence and sockets hold
  - Given the same 20 clients
  - When the notes converge
  - Then each client sees 19 others and no socket has closed

## Non-Functional Requirements
- None.

## Dependencies
- None.

## Input Validation

- [ ] Input source: none, test config
- [ ] Allowed character pattern: none
- [ ] maximum length: none
- [ ] Failure behaviour: none
- [ ] Logging policy: none
