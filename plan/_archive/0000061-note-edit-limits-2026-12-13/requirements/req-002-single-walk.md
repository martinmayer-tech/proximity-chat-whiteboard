---
title: "Requirement: REQ-002 - Single walk"
summary: "`beginTextEdit` on 64,000 items takes under 500 ms."
status: "active"
version: "0.34.0"
---
# Requirement: REQ-002 - Single walk

**Feature:** 0000061-note-edit-limits
**Source:** US-002
**Priority:** must-have

## User Story

As a person on a board, I want a long note to open at once, so that the page doesn't stall.

## Functional Requirements
- `beginTextEdit` records the text's item runs in one walk.
- `commit` builds its two anchors from the runs.

## Acceptance Criteria
- [ ] AC-1: A long note opens fast
  - Given a note text of 64,000 one-character items
  - When `beginTextEdit` runs
  - Then it takes under 500 ms
- [ ] AC-2: Anchors still hold
  - Given an edit begun on a note
  - When a remote insert lands at each edge, then the person commits
  - Then both remote inserts survive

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
