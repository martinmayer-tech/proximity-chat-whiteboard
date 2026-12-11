---
title: "Requirement: REQ-001 - Spatial mapping"
summary: "Pure functions map cursors in world units to an audio position and a distance gain."
status: "active"
version: "0.6.0"
---
# Requirement: REQ-001 - Spatial mapping

**Feature:** 0000006-positional-audio
**Source:** US-001
**Priority:** must-have

## User Story

As a person, I want one board-to-audio mapping at every zoom, so that what I hear matches what I see.

## Functional Requirements
- `canvas-web` adds `src/spatial.ts` with pure functions and no Web Audio calls.
- `audioPosition(cursor)` maps world `x` to audio `x`, world `y` to audio `z`, and sets audio `y` to 0.
- `listenerPosition(ownCursor, lastCursor, viewCentre)` returns the own cursor, else the last own cursor, else the view centre in world units.
- `distanceGain(distance)` follows the Web Audio `inverse` model with rolloff 1, which gives 300 / max(distance, 300).
- A speaker with no cursor maps to the listener position.

## Acceptance Criteria
- [ ] AC-1: Axis mapping
  - Given a cursor at world (120, -80)
  - When `audioPosition` maps it
  - Then it returns x 120, y 0, and z -80
- [ ] AC-2: Distance gain
  - Given distances of 0, 300, 600, and 1200 world units
  - When `distanceGain` reads each
  - Then it returns 1, 1, 0.5, and 0.25
- [ ] AC-3: Listener fallback
  - Given no own cursor, then a last cursor, then a live cursor
  - When `listenerPosition` runs for each
  - Then it returns the view centre, then the last cursor, then the live cursor

## Non-Functional Requirements
- Each function runs in under 1 microsecond on average over 10000 calls.

## Dependencies
- None.

## Input Validation

- [ ] Input source: cursors that `readPresence` accepted, and the camera
- [ ] Allowed character pattern: finite numbers within 1e9, as `board-model` checks
- [ ] maximum length: not applicable
- [ ] Failure behaviour: a missing cursor maps to the listener position
- [ ] Logging policy: none
