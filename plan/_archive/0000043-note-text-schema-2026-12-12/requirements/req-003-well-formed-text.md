---
title: "Requirement: REQ-003 - Well-formed text"
summary: "Writers turn each lone surrogate into U+FFFD, so every replica reads the same text."
status: "active"
version: "0.25.0"
---
# Requirement: REQ-003 - Well-formed text

**Feature:** 0000043-note-text-schema
**Source:** US-003
**Priority:** must-have

## User Story

As a person on a shared board, I want every replica to show the same characters.

## Functional Requirements
- `createNote`, `setNoteText`, and a commit turn each lone surrogate into U+FFFD before they write.
- A whole surrogate pair stays as it is.

## Acceptance Criteria
- [ ] AC-1: Create gives the same text everywhere
  - Given a note made with "x\ud800y" on replica A
  - When A syncs to replica B
  - Then both read "x\ufffdy"
- [ ] AC-2: Set gives the same text everywhere
  - Given a note on both replicas
  - When A sets "a\udc00b😀"
  - Then both read "a\ufffdb😀"
- [ ] AC-3: Commit gives the same text everywhere
  - Given an editor session on A
  - When it commits "\ud83dz"
  - Then both replicas read "\ufffdz"

## Non-Functional Requirements
- Every replica reads the same text after a sync.

## Dependencies
- None.

## Input Validation

- [ ] Input source: note text from people, agents, and remote Yjs updates
- [ ] Allowed character pattern: any well-formed UTF-16 text, with lone surrogates turned into U+FFFD
- [ ] maximum length: 2000 UTF-16 code units
- [ ] Failure behaviour: throw `BoardModelError` for a missing note or a text that isn't a `Y.Text`
- [ ] Logging policy: no logging of note text
