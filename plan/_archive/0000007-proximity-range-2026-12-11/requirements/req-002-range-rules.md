---
title: "Requirement: REQ-002 - Range rules"
summary: "Pure functions give a peer's position, the range gain, and the link decision."
status: "active"
version: "0.7.0"
---
# Requirement: REQ-002 - Range rules

**Feature:** 0000007-proximity-range
**Source:** US-002
**Priority:** must-have

## User Story

As a person, I want fixed range distances, so that range behaves the same for everyone.

## Functional Requirements
- `canvas-web` adds `src/range.ts` with pure functions and no Web Audio or WebRTC calls.
- Constants: `HEARING_RADIUS` 2000, `FADE_START` 1500, and `CLOSE_RADIUS` 2400, in world units.
- `voicePosition(cursor, voice)` returns the cursor, else `voice.position`, else `null`.
- `rangeGain(distance)` returns 1 up to 1500, falls linearly to 0 at 2000, and returns 0 beyond.
- `keepLink(distance, linked)` returns true when the distance is at most 2000. For an open link it returns true up to 2400. A `null` distance returns false.

## Acceptance Criteria
- [ ] AC-1: Peer position
  - Given a cursor and a voice position, a null cursor and a voice position, and neither
  - When `voicePosition` reads each
  - Then it returns the cursor, then the voice position, then `null`
- [ ] AC-2: Range gain
  - Given distances of 0, 1500, 1750, 2000, and 2200 units
  - When `rangeGain` reads each
  - Then it returns 1, 1, 0.5, 0, and 0
- [ ] AC-3: Link decision
  - Given distances of 2000, 2200, and 2500 units, for a closed link and an open link
  - When `keepLink` reads each
  - Then a closed link opens only at 2000, and an open link stays at 2000 and 2200 but not at 2500

## Non-Functional Requirements
- Each function runs in under 1 microsecond on average over 10000 calls.

## Dependencies
- REQ-001 provides `voice.position`.

## Input Validation

- [ ] Input source: presence that `readPresence` accepted
- [ ] Allowed character pattern: finite numbers within 1e9
- [ ] maximum length: not applicable
- [ ] Failure behaviour: a peer with no position gets no link
- [ ] Logging policy: none
