---
title: "Requirement: REQ-003 - Delete after edit"
summary: "After an edit closes by Enter or Escape, Delete removes the selected note."
status: "active"
version: "0.28.0"
---
# Requirement: REQ-003 - Delete after edit

**Feature:** 0000046-editor-input-fixes
**Source:** US-003
**Priority:** must-have

## User Story

As a person who edits a note, I want Delete to work on it after the editor closes.

## Functional Requirements
- When the editor closes while it holds focus, the canvas takes focus.
- A close by blur leaves focus where the person put it.

## Acceptance Criteria
- [ ] AC-1: Delete works after Enter
  - Given a selected note that the person edited and closed with Enter
  - When the person presses Delete
  - Then the note goes
- [ ] AC-2: Backspace works after Escape
  - Given a selected note whose editor the person closed with Escape
  - When the person presses Backspace
  - Then the note goes

## Non-Functional Requirements
- None.

## Dependencies
- None.

## Input Validation

- [ ] Input source: keyboard events in the page, and refusal reasons from `sync-server`
- [ ] Allowed character pattern: unchanged, the editor keeps its 2,000-character cap
- [ ] maximum length: unchanged
- [ ] Failure behaviour: an unknown refusal reason shows the default sentence and keeps the sign-in
- [ ] Logging policy: never log note text or tokens
