---
title: "Requirement: REQ-002 - Note selection"
summary: "Pure rules pick the selected note from a press and map a key to delete or clear."
status: "active"
version: "0.13.0"
---
# Requirement: REQ-002 - Note selection

**Feature:** 0000027-note-deletion
**Source:** US-002
**Priority:** must-have

## User Story

As a person on a board, I want to see the note I picked, so that I delete the right one.

## Functional Requirements
- `board-input.ts` exports `selectAt(notes, camera, screen)`, which returns the id of the top note under the press or `null`.
- `board-input.ts` exports `selectionKey(key, selected)`, which returns `delete`, `clear`, or `null`.

## Acceptance Criteria
- [ ] AC-1: Press
  - Given two overlapping notes
  - When a press lands on the overlap, and then on empty board
  - Then `selectAt` returns the top note's id, and then `null`
- [ ] AC-2: Keys with a selection
  - Given a selected note
  - When the key is `Delete`, `Backspace`, `Escape`, or `a`
  - Then `selectionKey` returns `delete`, `delete`, `clear`, and `null`
- [ ] AC-3: Keys with no selection
  - Given no selected note
  - When the key is `Delete` or `Backspace`
  - Then `selectionKey` returns `null`

## Non-Functional Requirements
- None.

## Dependencies
- None.

## Input Validation

- [ ] Input source: pointer and keyboard events on the board canvas
- [ ] Allowed character pattern: not applicable
- [ ] maximum length: not applicable
- [ ] Failure behaviour: an unknown key returns `null`
- [ ] Logging policy: none
