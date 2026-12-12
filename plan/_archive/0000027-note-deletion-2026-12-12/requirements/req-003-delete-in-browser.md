---
title: "Requirement: REQ-003 - Delete in browser"
summary: "A person selects a note, sees its outline, and deletes it by key or button on every page."
status: "active"
version: "0.13.0"
---
# Requirement: REQ-003 - Delete in browser

**Feature:** 0000027-note-deletion
**Source:** US-001, US-002
**Priority:** must-have

## User Story

As a person on a board, I want to delete a note, so that the board holds only what matters.

## Functional Requirements
- `BoardView` keeps one selected note id and shows an overlay outline with a "Delete note" button.
- The board canvas takes focus on a press and handles Delete, Backspace, and Escape.
- `refreshNotes` clears the selection when its note leaves the board.

## Acceptance Criteria
- [ ] AC-1: Key delete syncs
  - Given two browsers on one board with one note
  - When the first selects the note and presses Delete
  - Then the note leaves both pages within 500 ms at p95 over 10 deletions
- [ ] AC-2: Button delete
  - Given a selected note
  - When the person clicks the "Delete note" button
  - Then the note leaves the board, and the outline goes
- [ ] AC-3: Clear and guard
  - Given a selected note
  - When the person presses Escape, or presses on empty board, and then presses Backspace
  - Then the outline goes, and the note stays

## Non-Functional Requirements
- NFR-001.

## Dependencies
- REQ-001 and REQ-002.

## Input Validation

- [ ] Input source: pointer and keyboard events on the board canvas
- [ ] Allowed character pattern: not applicable
- [ ] maximum length: not applicable
- [ ] Failure behaviour: a delete of a note that another page removed first writes nothing
- [ ] Logging policy: none
