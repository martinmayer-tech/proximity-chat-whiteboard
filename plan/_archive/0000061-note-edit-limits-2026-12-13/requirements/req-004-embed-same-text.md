---
title: "Requirement: REQ-004 - Embed same text"
summary: "`setNoteText` with the same visible text drops an embed."
status: "active"
version: "0.34.0"
---
# Requirement: REQ-004 - Embed same text

**Feature:** 0000061-note-edit-limits
**Source:** US-004
**Priority:** must-have

## User Story

As an agent, I want a write of the same text to drop an embed, so that the note matches ADR-0033.

## Functional Requirements
- `setNoteText` checks for an embed before it skips an unchanged text.

## Acceptance Criteria
- [ ] AC-1: The embed goes
  - Given a note text with an embed
  - When `setNoteText` writes the same visible text
  - Then the Yjs text length equals the string length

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
