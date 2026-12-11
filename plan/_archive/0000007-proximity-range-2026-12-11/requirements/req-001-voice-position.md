---
title: "Requirement: REQ-001 - Voice position"
summary: "The voice presence carries an optional, bounded position for a person whose pointer is off the board."
status: "active"
version: "0.7.0"
---
# Requirement: REQ-001 - Voice position

**Feature:** 0000007-proximity-range
**Source:** US-001
**Priority:** must-have

## User Story

As a person, I want peers to know where I listen from, so that both ends agree on our distance.

## Functional Requirements
- `board-model` `Voice` gains an optional `position` of `{ x, y }` in world units.
- `parseVoice` keeps a valid position. Each coordinate must be a finite number within the cursor limit of 1e9.
- `parseVoice` returns `undefined` for a malformed position, so `stampPresence` and `readPresence` drop the state.
- A voice state without a position stays valid, as in 0.6.0.

## Acceptance Criteria
- [ ] AC-1: Position kept
  - Given a voice state `{ muted: false, position: { x: 10, y: -20 } }`
  - When `stampPresence` stamps it
  - Then the stamped voice holds that position
- [ ] AC-2: Bad position refused
  - Given a position with a coordinate of 2e9, a string, or no `y`
  - When `parseVoice` reads it
  - Then it returns `undefined`
- [ ] AC-3: No position
  - Given a voice state `{ muted: true }`
  - When `readPresence` reads it
  - Then the voice is `{ muted: true }` with no position field

## Non-Functional Requirements
- None beyond the existing presence checks.

## Dependencies
- None.

## Input Validation

- [ ] Input source: awareness states from any client on the board
- [ ] Allowed character pattern: finite numbers within 1e9
- [ ] maximum length: not applicable
- [ ] Failure behaviour: a malformed position makes the whole presence malformed, and the server drops it
- [ ] Logging policy: none new
