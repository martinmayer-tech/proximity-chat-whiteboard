---
title: "Requirement: REQ-001 - Delete note"
summary: "board-model removes a note from a board, and every replica converges on the removal."
status: "active"
version: "0.13.0"
---
# Requirement: REQ-001 - Delete note

**Feature:** 0000027-note-deletion
**Source:** US-001
**Priority:** must-have

## User Story

As a person on a board, I want to delete a note, so that the board holds only what matters.

## Functional Requirements
- `board-model` exports `deleteNote(doc, id)`.
- It deletes the note's entry from the notes map in one transaction.
- It returns `true` when it removed a note and `false` when no note had that id.

## Acceptance Criteria
- [ ] AC-1: Removal
  - Given a board with two notes
  - When `deleteNote` runs on one of them
  - Then it returns `true`, and `listNotes` returns only the other note
- [ ] AC-2: Missing note
  - Given a board with no note of a given id
  - When `deleteNote` runs on that id
  - Then it returns `false`, and the document emits no update
- [ ] AC-3: Concurrent edit
  - Given two replicas of one note
  - When one deletes the note while the other edits its text, and they exchange updates
  - Then both replicas list no notes

## Non-Functional Requirements
- None.

## Dependencies
- None.

## Input Validation

- [ ] Input source: a note id from the page or, later, the agent API
- [ ] Allowed character pattern: any string. An id outside the note id pattern matches no note
- [ ] maximum length: not applicable
- [ ] Failure behaviour: an unknown id returns `false` and writes nothing
- [ ] Logging policy: none
