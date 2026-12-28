---
title: "Requirement: REQ-002 - Board voice"
summary: "The page joins the board's space and places each voice by the cursors."
status: "active"
version: "0.85.0"
---
# Requirement: REQ-002 - Board voice

**Feature:** 0000121-whiteboard-on-service
**Source:** US-001, AC-001, AC-003, AC-006
**Priority:** must-have

## User Story

As a person on a board, I want to hear everyone near me.

## Functional Requirements
- The page joins at board open, and shows who is in voice to everyone.
- The position is the cursor, then the last cursor, then the centre of the view.

## Acceptance Criteria
- [ ] AC-1: Voice
  - Given two members near each other
  - When both join voice
  - Then each hears the other within 3 seconds
- [ ] AC-2: Roster
  - Given a member out of voice
  - When others talk
  - Then the page lists them, with the muted ones marked
- [ ] AC-3: No service
  - Given a build or server without the service
  - When a board opens
  - Then the page says why voice is off

## Non-Functional Requirements
- None.

## Dependencies
- REQ-001.

## Input Validation

- [ ] Input source: frames of the service
- [ ] Allowed character pattern: the contract
- [ ] maximum length: none
- [ ] Failure behaviour: the SDK drops them
- [ ] Logging policy: none
