---
title: "Requirement: REQ-003 - Live cursors"
summary: "canvas-web sends the local cursor and draws remote cursors with names and colours."
status: "active"
version: "0.4.0"
---
# Requirement: REQ-003 - Live cursors

**Feature:** 0000004-live-named-cursors
**Source:** US-003
**Priority:** must-have

## User Story

As a person, I see the others' cursors move with their names and colours, so that I can tell who works near me.

## Functional Requirements
- `canvas-web` sends its pointer position as awareness `cursor` in world units, at most once per 50 ms. The last position always goes out.
- When the pointer leaves the canvas, it sends `cursor: null`.
- It draws each remote state with a cursor as an arrow in the user's colour, with a name label. The overlay layer holds each cursor, placed through the camera.
- It removes a cursor when the peer's state goes or its cursor becomes `null`.
- It never draws its own state.
- The test hook `window.__board.remoteCursors()` lists `{ name, colour, x, y }` for each drawn cursor.

## Acceptance Criteria
- [ ] AC-1: Named remote cursor
  - Given two people on one board
  - When person A moves the pointer to a world point
  - Then person B sees a cursor labelled with A's name and colour at that world point within 1 second
- [ ] AC-2: Cursor leaves
  - Given person B sees person A's cursor
  - When A's pointer leaves the canvas, and later A closes the page
  - Then B's cursor for A disappears each time within 1 second
- [ ] AC-3: Send rate
  - Given the cursor throttle
  - When 100 pointer moves arrive within 1 second
  - Then at most 20 awareness updates go out, and the last one holds the last position

## Non-Functional Requirements
- At most 20 cursor updates per second.

## Dependencies
- REQ-002.

## Input Validation

- [ ] Input source: remote awareness states from `sync-server`
- [ ] Allowed character pattern: names render as text content, never as HTML
- [ ] maximum length: 1024 bytes per state, enforced by `sync-server`
- [ ] Failure behaviour: skip a state that `parseCursor` refuses
- [ ] Logging policy: none
