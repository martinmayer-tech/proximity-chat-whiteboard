---
title: "Requirement: REQ-001 - Pointer input"
summary: "Pure functions find the note under a point and run note drags and pans."
status: "active"
version: "0.9.0"
---
# Requirement: REQ-001 - Pointer input

**Feature:** 0000023-board-view-unit-tests
**Source:** US-001
**Priority:** must-have

## User Story

As a maintainer, I want the board view's logic in tested pure functions, so that I can change it without a browser.

## Functional Requirements
- `noteAt(notes, world)` returns the last note in the list that holds the point, edges included.
- `startDrag(notes, camera, screen, pointerId)` returns a note drag with the grab offset, or a pan drag at the screen point.
- `dragMove(drag, camera, screen)` returns a pan result with the new camera and drag, or a note move with the id and new world point.

## Acceptance Criteria
- [ ] AC-1: Hit test
  - Given two overlapping notes, a point inside both, and a point outside every note
  - When \`noteAt\` runs on each point
  - Then it returns the later note for the first point and \`undefined\` for the second
- [ ] AC-2: Note drag
  - Given a camera at zoom 2 and a pointer down inside a note
  - When the pointer moves 20 screen pixels right
  - Then the note's new x is 10 world units more, with the grab offset kept
- [ ] AC-3: Pan drag
  - Given a pointer down on empty board
  - When the pointer moves
  - Then the camera pans by the screen delta, and the drag's last point is the new point

## Non-Functional Requirements
- NFR-001.

## Dependencies
- None.

## Input Validation

- [ ] Input source: pointer events in the browser
- [ ] Allowed character pattern: not applicable
- [ ] maximum length: not applicable
- [ ] Failure behaviour: `board-model` refuses a bad note move, as before
- [ ] Logging policy: none new
