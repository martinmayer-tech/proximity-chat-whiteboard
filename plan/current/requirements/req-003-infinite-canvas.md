---
title: "Requirement: REQ-003 - Infinite canvas"
summary: "Pan and zoom of an unbounded PixiJS canvas."
status: "active"
version: "0.1.0"
---
# Requirement: REQ-003 - Infinite canvas

**Feature:** 0000001-shared-canvas-skeleton
**Source:** US-003
**Priority:** must-have

## User Story

As a person, I pan and zoom an unbounded board, so that I can work anywhere on it.

## Functional Requirements
- `canvas-web` renders the board with PixiJS 8 into one full-window canvas.
- A camera holds `x`, `y`, and `zoom`. Pure functions convert between screen and world points.
- Dragging empty canvas pans the camera by the pointer delta.
- The wheel zooms by a factor of 1.1 per step around the pointer. Zoom stays within 0.1 and 8.
- A dot grid follows the camera, so movement shows on an empty board.

## Acceptance Criteria
- [ ] AC-1: Zoom around the pointer
  - Given a camera at zoom 1
  - When the wheel zooms in at screen point (200, 100)
  - Then the world point under (200, 100) stays under it
- [ ] AC-2: Zoom limits
  - Given a camera at zoom 8
  - When the wheel zooms in again
  - Then the zoom stays at 8
- [ ] AC-3: Pan
  - Given a camera at world origin
  - When a person drags empty canvas by (50, 30) pixels
  - Then the camera moves so the same world point sits 50 px right and 30 px down

## Dependencies
- pixi.js 8, react 19.
