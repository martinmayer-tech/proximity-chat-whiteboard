---
title: "Requirement: REQ-005 - Line ends"
summary: "`commit` treats CR and CRLF as LF, so an unchanged text writes nothing, and an edit keeps the other line ends."
status: "active"
version: "0.34.0"
---
# Requirement: REQ-005 - Line ends

**Feature:** 0000061-note-edit-limits
**Source:** US-005
**Priority:** must-have

## User Story

As a person on a board, I want opening a note to keep its line ends, so that a look changes nothing.

## Functional Requirements
- `commit` compares the next text against the start text with CR and CRLF as LF.
- `commit` maps the changed range back onto the start text.

## Acceptance Criteria
- [ ] AC-1: No edit writes nothing
  - Given a note text with CR and CRLF line ends
  - When a person commits the same text with LF line ends
  - Then the note text keeps its CR and CRLF
- [ ] AC-2: An edit keeps other line ends
  - Given a note text `a\r\nb\r\nc`
  - When a person commits `a\nB\nc`
  - Then the note text is `a\r\nB\r\nc`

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
