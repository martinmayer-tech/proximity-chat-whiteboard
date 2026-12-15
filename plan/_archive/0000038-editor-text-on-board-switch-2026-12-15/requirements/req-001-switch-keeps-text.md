---
title: "Requirement: REQ-001 - Switch keeps text"
summary: "A board switch commits the open editor's text before the document closes."
status: "active"
version: "0.45.0"
---
# Requirement: REQ-001 - Switch keeps text

**Feature:** 0000038-editor-text-on-board-switch
**Source:** US-001
**Priority:** must-have

## User Story

As a person editing a note, I want my text kept when I switch boards, so that no typing goes missing.

## Functional Requirements
- `Sync.beforeDestroy` registers a flush that `destroy` runs first.
- The board view's flush commits the open editor.

## Acceptance Criteria
- [ ] AC-1: Typed text survives a switch
  - Given a person typing in a note editor, with a second person on the board
  - When the first person switches to another board
  - Then the second person sees the typed text
- [ ] AC-2: A flush runs before the document closes
  - Given a sync with a registered flush
  - When the page destroys the sync
  - Then the flush runs while the document is still open, and a failing flush doesn't stop the destroy

## Non-Functional Requirements
- None.

## Dependencies
- None.

## Input Validation

- [ ] Input source: none, local editor text
- [ ] Allowed character pattern: none
- [ ] maximum length: the note text limit
- [ ] Failure behaviour: none
- [ ] Logging policy: none
