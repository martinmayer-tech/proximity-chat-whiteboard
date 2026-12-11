---
title: "Requirement: REQ-003 - Range in the mesh"
summary: "The voice mesh links only peers in range, fades each voice by range, and publishes the voice position."
status: "active"
version: "0.7.0"
---
# Requirement: REQ-003 - Range in the mesh

**Feature:** 0000007-proximity-range
**Source:** US-003
**Priority:** must-have

## User Story

As a person, I want distant groups to be silent and unconnected, so that they don't disturb my group.

## Functional Requirements
- `VoiceMesh` measures each voice peer's distance between the own voice position and the peer's voice position.
- `syncPeers` opens a link only when `keepLink` allows it, and closes a link when `keepLink` refuses it. The offerer rule of ADR-0009 stays.
- An answerer ignores an offer when `keepLink(distance, true)` refuses it.
- Each voice runs through a range `GainNode` after its panner. The gain follows `rangeGain` with a 50 ms time constant. Without `AudioContext`, the audio element volume takes the range gain.
- While the own cursor is null, the page writes `voice.position` as its listener position. When the cursor returns, the page removes it.
- `window.__voice.spatial()` reports each peer's distance and range gain.

## Acceptance Criteria
- [ ] AC-1: Distant peer silent
  - Given two people in voice whose positions lie 2500 units apart
  - When both have joined
  - Then neither holds a link to the other, and each hears silence
- [ ] AC-2: Walk into range
  - Given two people 2500 units apart
  - When one moves to 300 units from the other
  - Then both hold a link and hear each other
- [ ] AC-3: Walk out of range
  - Given two linked people 300 units apart
  - When one moves to 2200 units away, and then to 2500 units away
  - Then the link stays at 2200 units with the voice silent, and the link closes at 2500 units
  - And a pointer leave at 300 units keeps the link open

## Non-Functional Requirements
- NFR-001: a link carries audio within 3 s of a peer moving inside 2000 units, on localhost.
- NFR-002: a link closes within 1 s of a peer moving beyond 2400 units.
- NFR-003: a peer between 2000 and 2400 units plays at least 40 dB below its level at 300 units.

## Dependencies
- REQ-001 and REQ-002.

## Input Validation

- [ ] Input source: awareness states and inbound signals
- [ ] Allowed character pattern: as `board-model` checks
- [ ] maximum length: as the signal schema sets, 16384 bytes
- [ ] Failure behaviour: an offer from a peer out of range gets no answer and no link
- [ ] Logging policy: none new
