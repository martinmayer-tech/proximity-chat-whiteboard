---
title: "Requirement: REQ-002 - Exact text type"
summary: "A note whose text isn't exactly a Y.Text reads as malformed."
status: "active"
version: "0.25.0"
---
# Requirement: REQ-002 - Exact text type

**Feature:** 0000043-note-text-schema
**Source:** US-002
**Priority:** must-have

## User Story

As a person reading a board, I want no markup to show as note text.

## Functional Requirements
- Readers accept a note's text only if its class is exactly `Y.Text`.
- Writers throw `BoardModelError` for any other type.

## Acceptance Criteria
- [ ] AC-1: A markup type stays out of the list
  - Given a note whose text is a `Y.XmlText` with bold markup
  - When a reader calls `listNotes`
  - Then the note isn't in the list
- [ ] AC-2: Edits to a markup type fail
  - Given the same note
  - When `setNoteText` or `beginTextEdit` runs on it
  - Then each throws `BoardModelError`

## Non-Functional Requirements
- None.

## Dependencies
- None.

## Input Validation

- [ ] Input source: note text from people, agents, and remote Yjs updates
- [ ] Allowed character pattern: any well-formed UTF-16 text, with lone surrogates turned into U+FFFD
- [ ] maximum length: 2000 UTF-16 code units
- [ ] Failure behaviour: throw `BoardModelError` for a missing note or a text that isn't a `Y.Text`
- [ ] Logging policy: no logging of note text
