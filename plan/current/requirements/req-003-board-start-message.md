---
title: "Requirement: REQ-003 - Board start message"
summary: "A board that can't start or loses its WebGL context says what to do, and a board without WebGL draws in 2D."
status: "active"
version: "0.14.0"
---
# Requirement: REQ-003 - Board start message

**Feature:** 0000028-failure-messages
**Source:** US-002
**Priority:** must-have

## User Story

As a person on a board, I want a message when the board can't draw, so that I know what to try.

## Functional Requirements
- The board start runs under `startWithin` with a 10 second limit.
- A failed or late start shows `board-error` with `role="alert"`, and logs the cause.
- `webglcontextlost` shows the stop message, and `webglcontextrestored` hides it.

## Acceptance Criteria
- [ ] AC-1: No context
  - Given a page where every canvas context request returns `null`
  - When it opens a board
  - Then `board-error` asks the person to close other board tabs and reload, and the page logs no uncaught error
- [ ] AC-2: No WebGL
  - Given a page where WebGL context requests return `null`
  - When it opens a board and adds a note
  - Then the board draws with the 2D canvas renderer, and `board-error` stays hidden
- [ ] AC-3: Context loss and late start
  - Given a running board, and a start that takes longer than the limit
  - When the WebGL context stops, and when `startWithin` passes its limit
  - Then `board-error` shows the stop message, and `onLate` runs once while the late start still resolves

## Non-Functional Requirements
- NFR-002.

## Dependencies
- REQ-001 for `startWithin`.

## Input Validation

- [ ] Input source: the browser's canvas and WebGL APIs
- [ ] Allowed character pattern: not applicable
- [ ] maximum length: not applicable
- [ ] Failure behaviour: the message replaces the board
- [ ] Logging policy: `console.error` logs the start failure cause
