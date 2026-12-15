---
title: "Requirement: REQ-001 - Listed colour"
summary: "`readPresence` accepts only colours from `USER_COLOURS`."
status: "active"
version: "0.41.0"
---
# Requirement: REQ-001 - Listed colour

**Feature:** 0000053-presence-colour-check
**Source:** US-001
**Priority:** must-have

## User Story

As a person on a board, I want only listed colours in presence, so that no peer injects text into drawing.

## Functional Requirements
- `readPresence` returns `undefined` for a colour outside `USER_COLOURS`.

## Acceptance Criteria
- [ ] AC-1: A stamped colour reads
  - Given a state that `stampPresence` built
  - When a peer reads it
  - Then it reads unchanged
- [ ] AC-2: A free-form colour drops
  - Given states with colours `red;}`, `#000000`, and an empty string
  - When a peer reads them
  - Then each reads as `undefined`

## Non-Functional Requirements
- None.

## Dependencies
- None.

## Input Validation

- [ ] Input source: relayed presence states
- [ ] Allowed character pattern: a `USER_COLOURS` entry
- [ ] maximum length: none
- [ ] Failure behaviour: drop the state quietly
- [ ] Logging policy: none
