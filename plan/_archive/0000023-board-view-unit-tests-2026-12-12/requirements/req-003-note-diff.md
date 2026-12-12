---
title: "Requirement: REQ-003 - Note diff"
summary: "A pure diff names added, changed, and removed notes, and the board view redraws only those."
status: "active"
version: "0.9.0"
---
# Requirement: REQ-003 - Note diff

**Feature:** 0000023-board-view-unit-tests
**Source:** US-002
**Priority:** must-have

## User Story

As a person on a busy board, I want an edit to redraw one note only, so that the board stays fast.

## Functional Requirements
- `diffNotes(previous, next)` returns the ids added, changed, and removed. A note counts as changed when any field differs.
- `BoardView` keeps one container per note id. On each update it destroys removed containers and redraws added and changed ones.
- Containers keep the `listNotes` order as their draw order.

## Acceptance Criteria
- [ ] AC-1: Diff
  - Given a previous list and a next list with one note added, one moved, one with new text, and one removed
  - When `diffNotes` runs
  - Then it names each id in the right set, and an unchanged note in none
- [ ] AC-2: One redraw
  - Given 200 notes and one text edit
  - When `diffNotes` runs on the two lists
  - Then exactly 1 id needs a redraw
- [ ] AC-3: Live notes unchanged
  - Given the live notes end-to-end tests
  - When they run against the new board view
  - Then they pass

## Non-Functional Requirements
- NFR-002.

## Dependencies
- REQ-001 and REQ-002, which share the module.

## Input Validation

- [ ] Input source: `listNotes` output
- [ ] Allowed character pattern: not applicable
- [ ] maximum length: not applicable
- [ ] Failure behaviour: not applicable
- [ ] Logging policy: none new
