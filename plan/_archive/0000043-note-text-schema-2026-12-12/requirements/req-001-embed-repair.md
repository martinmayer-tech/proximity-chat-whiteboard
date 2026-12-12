---
title: "Requirement: REQ-001 - Embed repair"
summary: "An edit on a note whose text holds an embed stores exactly the new text."
status: "active"
version: "0.25.0"
---
# Requirement: REQ-001 - Embed repair

**Feature:** 0000043-note-text-schema
**Source:** US-001
**Priority:** must-have

## User Story

As a person editing a note, I want my edit to give exactly the text I typed, whatever another client stored in it.

## Functional Requirements
- `listNotes` shows only the string parts of a note's text.
- `setNoteText` and a commit replace the whole text when it holds an embed.
- A plain text keeps the changed-range rule of ADR-0026.

## Acceptance Criteria
- [ ] AC-1: Set replaces a text with an embed
  - Given a note "hello world" with an embed at the start and a bold mark
  - When `setNoteText` sets "hello there"
  - Then the note reads "hello there", and its text holds no embed
- [ ] AC-2: Commit replaces a text with an embed
  - Given the same note and an editor session begun after the embed
  - When the editor commits "hello there"
  - Then the note reads "hello there"
- [ ] AC-3: Replicas agree
  - Given the edit on one replica
  - When the replicas sync
  - Then both read "hello there"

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
