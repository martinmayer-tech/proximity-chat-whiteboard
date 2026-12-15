---
title: "Requirement: REQ-001 - Copy name"
summary: "The offline copy name holds the account's subject and the board name."
status: "active"
version: "0.39.0"
---
# Requirement: REQ-001 - Copy name

**Feature:** 0000037-offline-copy-per-account
**Source:** US-001
**Priority:** must-have

## User Story

As a person on a shared browser, I want my own offline copy, so that no one else's cached notes show on my board.

## Functional Requirements
- `offlineCopyName` returns `offline:{subject}:{board}` with the subject URI-encoded.
- With sign-in off, it returns the board name alone.
- `createSync` opens the copy under `offlineCopyName`.

## Acceptance Criteria
- [ ] AC-1: Two accounts get two names
  - Given subjects `a` and `b` on board `team`
  - When the page names their copies
  - Then the names differ, and each holds its own subject
- [ ] AC-2: A subject can't reach another name
  - Given a subject that holds a colon
  - When the page names its copy
  - Then the name encodes the colon and can't match another subject's prefix

## Non-Functional Requirements
- None.

## Dependencies
- None.

## Input Validation

- [ ] Input source: the OIDC subject claim
- [ ] Allowed character pattern: any string, URI-encoded in the name
- [ ] maximum length: none
- [ ] Failure behaviour: encode it, never reject it
- [ ] Logging policy: none
