---
title: "Requirement: REQ-001 - Overlong note"
summary: "An edit that doesn't grow a merged note past its length lands. Growth past it still throws."
status: "active"
version: "0.34.0"
---
# Requirement: REQ-001 - Overlong note

**Feature:** 0000061-note-edit-limits
**Source:** US-001
**Priority:** must-have

## User Story

As a person on a board, I want to fix a merged note past 2,000 characters, so that my edit isn't lost.

## Functional Requirements
- `commit` accepts text up to the larger of 2,000 characters and the note's starting length.
- `setNoteText` accepts text up to the larger of 2,000 characters and the note's current length.

## Acceptance Criteria
- [ ] AC-1: A fix lands
  - Given a merged note of 2,100 characters
  - When a person commits a one-character fix
  - Then `commit` returns true and the note holds the fix
- [ ] AC-2: Growth still throws
  - Given a merged note of 2,100 characters
  - When a person commits 2,101 characters
  - Then `commit` throws `BoardModelError`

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
