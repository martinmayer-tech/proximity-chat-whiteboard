---
title: "Requirement: REQ-005 - Hostile notes"
summary: "A rebuild copies only known note fields."
status: "active"
version: "0.71.0"
---
# Requirement: REQ-005 - Hostile notes

**Feature:** 0000091-audit-fixes
**Source:** US-005, AC-010
**Priority:** must-have

## User Story

As a person on a board, I want one bad note to stay harmless. Then my other notes stay safe.

## Functional Requirements
- A rebuild copies only known note fields.
- A reapply repairs or skips a bad note.

## Acceptance Criteria
- [ ] AC-1: Hostile note
  - Given a note that holds a nested type or a bad size
  - When history rebuilds or pending notes reapply
  - Then neither throws, and the other notes stay

## Non-Functional Requirements
- None.

## Dependencies
- None.

## Input Validation

- [ ] Input source: tokens, peer documents, and settings
- [ ] Allowed character pattern: unchanged
- [ ] maximum length: unchanged
- [ ] Failure behaviour: refuse with a fixed reason
- [ ] Logging policy: never a token or secret
