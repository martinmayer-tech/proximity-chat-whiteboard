---
title: "Requirement: REQ-003 - Single commit"
summary: "A second `commit` on one `TextEdit` returns false and writes nothing."
status: "active"
version: "0.34.0"
---
# Requirement: REQ-003 - Single commit

**Feature:** 0000061-note-edit-limits
**Source:** US-003
**Priority:** must-have

## User Story

As a caller of `beginTextEdit`, I want a second commit to do nothing, so that text never doubles.

## Functional Requirements
- After one commit, `commit` returns false without a write.

## Acceptance Criteria
- [ ] AC-1: A second commit writes nothing
  - Given a `TextEdit` that committed once
  - When the caller commits again
  - Then `commit` returns false and the text stays as after the first commit

## Non-Functional Requirements
- None.

## Dependencies
- None.

## Input Validation

- [ ] Input source: note text in `commit` and `setNoteText`
- [ ] Allowed character pattern: plain text, well formed
- [ ] maximum length: 2,000 characters, or the note's current length if longer
- [ ] Failure behaviour: throw `BoardModelError` for longer text
- [ ] Logging policy: none
