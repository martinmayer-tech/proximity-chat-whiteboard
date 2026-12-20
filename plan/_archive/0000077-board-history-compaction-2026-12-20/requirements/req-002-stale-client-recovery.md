---
title: "Requirement: REQ-002 - Stale client recovery"
summary: "The server refuses old history, and a client reapplies its note changes after a reset."
status: "active"
version: "0.62.0"
---
# Requirement: REQ-002 - Stale client recovery

**Feature:** 0000077-board-history-compaction
**Source:** US-002, AC-003, AC-004
**Priority:** must-have

## User Story

As a person with offline edits, I want my note changes kept after a reset, so that I lose no clean work.

## Functional Requirements
- `beforeSync` refuses an update with a struct or delete below a retired clock, with 4409.
- `beforeSync` refuses every update while a reset runs, with 4409.
- On 4409, `canvas-web` and the soak clients drop the offline copy, load the board again, and reapply differing or missing notes.

## Acceptance Criteria
- [ ] AC-1: Old history gets refused
  - Given a board after a reset
  - When a client sends an update from before the reset
  - Then the server closes the socket with 4409, and the board stays unchanged
- [ ] AC-2: Local changes come back
  - Given a client with a note change that the server lacks
  - When the client gets 4409
  - Then the board holds the change after reload
  - And the page shows how many notes it reapplied

## Non-Functional Requirements
- Recovery builds a new document each time, so a refusal cannot loop on the same history.

## Dependencies
- REQ-001.

## Input Validation

- [ ] Input source: Yjs updates from clients
- [ ] Allowed character pattern: Yjs binary update
- [ ] maximum length: the board size cap (ADR-0016)
- [ ] Failure behaviour: a malformed update closes the socket, as Hocuspocus does now
- [ ] Logging policy: one warn line per refused socket, without content
