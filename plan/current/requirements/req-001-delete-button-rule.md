---
title: "Requirement: REQ-001 - Delete button rule"
summary: "`deleteButtonOutside` is true for a note box under 48 pixels on a side."
status: "active"
version: "0.36.0"
---
# Requirement: REQ-001 - Delete button rule

**Feature:** 0000063-zoomed-out-controls
**Source:** US-001
**Priority:** must-have

## User Story

As a person on a zoomed-out board, I want the delete button beside a small note, so that it never covers the note.

## Functional Requirements
- `deleteButtonOutside(box)` returns true when the box width or height is under 48 pixels.
- `positionSelection` sets the `compact` class from it.

## Acceptance Criteria
- [ ] AC-1: A small box moves the button
  - Given note boxes of 20 by 15, 47 by 100, and 100 by 47 pixels
  - When the rule runs
  - Then it returns true for each
- [ ] AC-2: A large box keeps it
  - Given note boxes of 48 by 48 and 200 by 150 pixels
  - When the rule runs
  - Then it returns false for each

## Non-Functional Requirements
- None.

## Dependencies
- None.

## Input Validation

- [ ] Input source: pointer presses on the board
- [ ] Allowed character pattern: none
- [ ] maximum length: none
- [ ] Failure behaviour: none
- [ ] Logging policy: none
