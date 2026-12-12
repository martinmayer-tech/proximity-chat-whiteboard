---
title: "Requirement: REQ-003 - Editor keeps edits"
summary: "The note editor in canvas-web commits through a text edit, so other people's edits survive."
status: "active"
version: "0.19.0"
---
# Requirement: REQ-003 - Editor keeps edits

**Feature:** 0000034-note-text-integrity
**Source:** US-001, US-002
**Priority:** must-have

## User Story

As a person, I want my note edits to merge with other people's edits, so that no one loses work.

## Functional Requirements
- `board-view.ts` opens a text edit with the editor and commits through it on Enter or blur.

## Acceptance Criteria
- [ ] AC-1: Close without typing
  - Given browsers A and B on one board with a note `hello`, and A's editor open on it
  - When B sets the text to `hello world` and A presses Enter
  - Then both browsers show `hello world`
- [ ] AC-2: Edits in two places
  - Given A's editor open on a note `middle`
  - When B sets `start middle`, and A types ` end` at the end and presses Enter
  - Then both browsers show `start middle end`
- [ ] AC-3: Emoji through the editor
  - Given A's editor open on a note `a😀b`
  - When A replaces the emoji with 😁 and presses Enter
  - Then B shows `a😁b`

## Non-Functional Requirements
- None.

## Dependencies
- REQ-002.

## Input Validation

- [ ] Input source: the note editor textarea
- [ ] Allowed character pattern: any Unicode text
- [ ] maximum length: 2000, from the textarea's `maxLength`
- [ ] Failure behaviour: a failed write leaves the board unchanged, as before
- [ ] Logging policy: never log note text
