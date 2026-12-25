---
title: "Requirement: REQ-002 - Printable names"
summary: "Presence names lose control, format, surrogate, and separator characters."
status: "active"
version: "0.73.0"
---
# Requirement: REQ-002 - Printable names

**Feature:** 0000094-voice-listener-visibility
**Source:** US-001, AC-003
**Priority:** must-have

## User Story

As a person on a board, I want names to show their real letters. Then nobody can pose as someone else with hidden characters.

## Functional Requirements
- `cutName` removes `\p{Cc}`, `\p{Cf}`, `\p{Cs}`, `\p{Zl}`, and `\p{Zp}` before the length cap.
- `stampPresence` and `readPresence` both use it.

## Acceptance Criteria
- [ ] AC-1: Bidi
  - Given a name with a right-to-left override
  - When the server stamps it
  - Then the name holds no override
- [ ] AC-2: Read
  - Given a relayed state with a control character in its name
  - When the page reads it
  - Then the name holds no control character

## Non-Functional Requirements
- None.

## Dependencies
- REQ-001.

## Input Validation

- [ ] Input source: the `name` claim of an access token, and relayed states
- [ ] Allowed character pattern: any character outside the ADR-0052 class
- [ ] maximum length: the existing name length cap
- [ ] Failure behaviour: the characters drop, and the rest stays
- [ ] Logging policy: none
