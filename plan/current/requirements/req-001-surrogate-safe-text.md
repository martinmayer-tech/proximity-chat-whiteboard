---
title: "Requirement: REQ-001 - Surrogate-safe text"
summary: "setNoteText and listNotes never split a surrogate pair."
status: "active"
version: "0.19.0"
---
# Requirement: REQ-001 - Surrogate-safe text

**Feature:** 0000034-note-text-integrity
**Source:** US-001
**Priority:** must-have

## User Story

As a person, I want emoji in my notes to stay intact after any edit.

## Functional Requirements
- `setNoteText` widens its changed range so that both ends fall between whole characters.
- `listNotes` cuts text over 2000 code units without leaving a lone high surrogate.

## Acceptance Criteria
- [ ] AC-1: Shared high surrogate
  - Given a note with text `a😀b` on two synced replicas
  - When one replica sets the text to `a😁b`
  - Then both replicas read `a😁b`, through a full state and through incremental updates
- [ ] AC-2: Shared low surrogate
  - Given a note whose text holds two emoji that share a low surrogate, such as 🈀 and 😀
  - When one replica swaps one for the other
  - Then both replicas read the new text with no U+FFFD
- [ ] AC-3: Cut at the limit
  - Given a merged text of 1999 `a` characters and then an emoji
  - When `listNotes` reads it
  - Then the text ends after the 1999th `a`, with no lone surrogate

## Non-Functional Requirements
- None.

## Dependencies
- None.

## Input Validation

- [ ] Input source: note text from `setNoteText` callers and remote updates
- [ ] Allowed character pattern: any Unicode text
- [ ] maximum length: 2000 UTF-16 code units
- [ ] Failure behaviour: `BoardModelError` for text over the limit, as before
- [ ] Logging policy: never log note text
