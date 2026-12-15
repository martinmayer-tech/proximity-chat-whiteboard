---
title: "Requirement: REQ-001 - Cursor over editor"
summary: "A cursor over a board overlay stays visible to others."
status: "active"
version: "0.47.0"
---
# Requirement: REQ-001 - Cursor over editor

**Feature:** 0000051-cursor-over-overlays
**Source:** US-001
**Priority:** must-have

## User Story

As a person on a board, I want to see a peer's cursor over their editor, so that I know where they work.

## Functional Requirements
- The board view reports pointer moves on the board host.
- It clears the cursor only when the pointer leaves the host.

## Acceptance Criteria
- [ ] AC-1: Cursor stays over the editor
  - Given two people on a board, and the first has a note editor open
  - When the first person moves the pointer onto the editor
  - Then the second person still sees the cursor at that point
- [ ] AC-2: Cursor goes on leave
  - Given a person whose cursor others see
  - When the pointer leaves the board host
  - Then the others see the cursor go

## Non-Functional Requirements
- None.

## Dependencies
- None.

## Input Validation

- [ ] Input source: none, local pointer events
- [ ] Allowed character pattern: none
- [ ] maximum length: none
- [ ] Failure behaviour: none
- [ ] Logging policy: none
