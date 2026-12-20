---
title: "Requirement: REQ-001 - History reset"
summary: "sync-server resets a board's Yjs history past the history ratio, and the soak heap stays flat."
status: "active"
version: "0.62.0"
---
# Requirement: REQ-001 - History reset

**Feature:** 0000077-board-history-compaction
**Source:** US-001, AC-001, AC-005
**Priority:** must-have

## User Story

As a person on a busy board, I want steady server memory, so that long sessions stay fast.

## Functional Requirements
- `board-model` rebuilds a board into a new document with the same notes and the retired clocks.
- After a stored state, `sync-server` resets a board at ratio 4 after a 2-second pause, or at ratio 8 at once, above 64 KiB.
- A reset closes every socket and event stream of the board with 4409 `board-reset` and unloads it.

## Acceptance Criteria
- [ ] AC-1: A board past the ratio resets
  - Given a board above 64 KiB with a history ratio of 8
  - When the server stores it
  - Then the stored state shrinks, and every client converges on the same notes
- [ ] AC-2: The soak heap stays flat
  - Given the soak at its default size
  - When it ends
  - Then the last-quarter mean heap is within 4 MiB of the second-quarter mean
  - And at least one reset ran

## Non-Functional Requirements
- A reset of a 300-note board blocks updates for under 1 second.

## Dependencies
- None.

## Input Validation

- [ ] Input source: environment settings
- [ ] Allowed character pattern: digits
- [ ] maximum length: none
- [ ] Failure behaviour: settings parsing names a bad setting
- [ ] Logging policy: one info line per reset with board name and sizes
