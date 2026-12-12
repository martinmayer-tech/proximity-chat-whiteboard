---
title: "Requirement: REQ-001 - Link cap rule"
summary: "A pure rule picks the peers to link: within range, and each end in the other's nearest set."
status: "active"
version: "0.10.0"
---
# Requirement: REQ-001 - Link cap rule

**Feature:** 0000024-voice-peer-cap
**Source:** US-001, US-002
**Priority:** must-have

## User Story

As a person in a crowd, I want my browser to link to a bounded number of voices, so that it stays usable.

## Functional Requirements
- `range.ts` exports `MAX_VOICE_LINKS = 8`.
- `meshLinks(own, positions, linked, cap)` returns the peer ids to link.
- A peer qualifies when `keepLink` holds for the pair and each end is in the other's nearest set.
- A nearest set holds up to `cap` other clients with a known position within the close radius, by distance and then client id.

## Acceptance Criteria
- [ ] AC-1: Cap holds
  - Given 20 clients within 100 units of one point and a cap of 8
  - When `meshLinks` runs for each client
  - Then each client gets at most 8 peers
- [ ] AC-2: Both ends agree
  - Given the same 20 clients
  - When `meshLinks` runs for each client
  - Then for any two clients, each lists the other or neither does
- [ ] AC-3: Under the cap
  - Given 5 clients within range and one beyond 2400 units
  - When `meshLinks` runs with a cap of 8
  - Then each client links to the 4 others in range, as `keepLink` alone decides

## Non-Functional Requirements
- NFR-001 and NFR-002.

## Dependencies
- None.

## Input Validation

- [ ] Input source: awareness voice positions, already bounded by `parseVoice`
- [ ] Allowed character pattern: not applicable
- [ ] maximum length: not applicable
- [ ] Failure behaviour: a client with no position is in no nearest set
- [ ] Logging policy: none new
