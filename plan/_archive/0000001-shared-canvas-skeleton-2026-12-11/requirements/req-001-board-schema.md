---
title: "Requirement: REQ-001 - Board schema"
summary: "The board-model Yjs schema and its typed note functions."
status: "active"
version: "0.1.0"
---
# Requirement: REQ-001 - Board schema

**Feature:** 0000001-shared-canvas-skeleton
**Source:** US-001
**Priority:** must-have

## User Story

As a developer, I edit notes through one typed `board-model` API, so that all components share one schema.

## Functional Requirements
- `board-model` stores notes in a `Y.Map` root named `notes`, keyed by note id.
- Each note is a `Y.Map` with `x`, `y`, `w`, `h` (finite numbers), `text` (`Y.Text`), and `colour` (a hex string).
- `createNote(doc, input)` adds a note in one transaction and returns its id.
- `moveNote(doc, id, x, y)` and `setNoteText(doc, id, text)` change one note in one transaction.
- `listNotes(doc)` returns plain note objects sorted by id.
- Each function rejects non-finite numbers, text over 2,000 characters, and unknown ids with a `BoardModelError`.
- `createNote` rejects an id that already exists.
- `setNoteText` writes only the changed part of the text, so concurrent edits merge.
- `listNotes` cuts merged text to 2,000 characters.

## Acceptance Criteria
- [ ] AC-1: Create and list
  - Given an empty board document
  - When a caller creates a note at (10, 20) with text "hi"
  - Then `listNotes` returns one note at (10, 20) with text "hi"
- [ ] AC-2: Empty board
  - Given an empty board document
  - When a caller lists notes
  - Then `listNotes` returns an empty array
- [ ] AC-3: Invalid input
  - Given a board with one note
  - When a caller moves it to `NaN` or moves an unknown id
  - Then the call throws `BoardModelError` and the note keeps its position

## Dependencies
- yjs 13.

## Input Validation

- [ ] Input source: function arguments from `canvas-web` and remote Yjs updates
- [ ] Allowed character pattern: any Unicode text for `text`. `colour` matches `^#[0-9a-f]{6}$`
- [ ] maximum length: 2,000 characters for `text`
- [ ] Failure behaviour: throw `BoardModelError`, and `listNotes` skips a malformed remote note
- [ ] Logging policy: raw value not logged
