---
title: "Requirement: REQ-002 - Merged text edit"
summary: "beginTextEdit commits only the person's own change, so concurrent edits elsewhere survive."
status: "active"
version: "0.19.0"
---
# Requirement: REQ-002 - Merged text edit

**Feature:** 0000034-note-text-integrity
**Source:** US-002
**Priority:** must-have

## User Story

As a person, I want my note edits to merge with other people's edits, so that no one loses work.

## Functional Requirements
- `beginTextEdit(doc, id)` returns `{ text, commit(next) }`. `text` is the note text at the start.
- `commit(next)` replaces only the range between `text` and `next` that differs, mapped to the current text. It returns false when the note is gone.

## Acceptance Criteria
- [ ] AC-1: An unchanged commit writes nothing
  - Given replica A begins an edit of `hello`, and replica B then sets `hello world`
  - When A commits `hello`
  - Then both replicas read `hello world`, and A sent no update
- [ ] AC-2: Edits in different places merge
  - Given A begins an edit of `middle`, and B then sets `start middle`
  - When A commits `middle end`
  - Then both replicas read `start middle end`
- [ ] AC-3: A deleted note
  - Given A begins an edit, and B then deletes the note
  - When A commits a new text
  - Then the commit returns false, throws nothing, and the note stays deleted

## Non-Functional Requirements
- None.

## Dependencies
- REQ-001.

## Input Validation

- [ ] Input source: the editor's text
- [ ] Allowed character pattern: any Unicode text
- [ ] maximum length: 2000 UTF-16 code units
- [ ] Failure behaviour: `BoardModelError` for text over the limit
- [ ] Logging policy: never log note text
