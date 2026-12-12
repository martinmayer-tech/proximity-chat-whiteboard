---
title: "Requirement: REQ-002 - View layout"
summary: "Pure functions turn wheel events into zoom steps and lay out the grid and the note editor."
status: "active"
version: "0.9.0"
---
# Requirement: REQ-002 - View layout

**Feature:** 0000023-board-view-unit-tests
**Source:** US-001
**Priority:** must-have

## User Story

As a maintainer, I want the board view's logic in tested pure functions, so that I can change it without a browser.

## Functional Requirements
- `wheelSteps(deltaY, deltaMode)` returns `-deltaY / 100`, with line mode scaled by 33, clamped to 3 either way.
- `gridLayout(camera, width, height)` doubles the 32-unit spacing until a step is at least 12 pixels. It returns the first dot, the step, and a radius from 0.75 to 2.
- `editorBox(camera, note)` returns the note's screen origin and its size, font size, and padding scaled by zoom.

## Acceptance Criteria
- [ ] AC-1: Wheel steps
  - Given a pixel wheel delta of -100, a delta of -1000, and a line delta of 3
  - When `wheelSteps` runs
  - Then it returns 1, 3, and -0.99
- [ ] AC-2: Grid spacing
  - Given a camera at zoom 0.1
  - When `gridLayout` runs
  - Then the step is at least 12 pixels and the radius is 0.75
- [ ] AC-3: Editor box
  - Given a camera at x 100, y 50, zoom 2 and a note at 150, 100 of size 200 by 100
  - When `editorBox` runs
  - Then it returns left 100, top 100, width 400, height 200, font size 28, and padding 16

## Non-Functional Requirements
- NFR-001.

## Dependencies
- None.

## Input Validation

- [ ] Input source: wheel events and the renderer size
- [ ] Allowed character pattern: not applicable
- [ ] maximum length: not applicable
- [ ] Failure behaviour: the clamp bounds any wheel delta
- [ ] Logging policy: none new
