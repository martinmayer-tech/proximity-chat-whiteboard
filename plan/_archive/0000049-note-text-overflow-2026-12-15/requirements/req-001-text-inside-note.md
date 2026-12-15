---
title: "Requirement: REQ-001 - Text inside note"
summary: "The board view clips each note's text to the note shape."
status: "active"
version: "0.49.0"
---
# Requirement: REQ-001 - Text inside note

**Feature:** 0000049-note-text-overflow
**Source:** US-001
**Priority:** must-have

## User Story

As a person on a board, I want long note text kept inside its note, so that notes don't cover each other.

## Functional Requirements
- Each note's text has a mask with the note's shape.
- The editor still shows the full text.

## Acceptance Criteria
- [ ] AC-1: Long text stays inside
  - Given a note with text longer than the note holds
  - When the board draws the note
  - Then no text pixels show below the note
- [ ] AC-2: Short text still shows
  - Given a note with one short line
  - When the board draws the note
  - Then the text pixels show inside the note

## Non-Functional Requirements
- None.

## Dependencies
- None.

## Input Validation

- [ ] Input source: none, local pointer events
- [ ] Allowed character pattern: none
- [ ] maximum length: none
- [ ] Failure behaviour: none
- [ ] Logging policy: none
