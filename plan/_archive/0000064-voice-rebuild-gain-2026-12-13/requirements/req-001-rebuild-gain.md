---
title: "Requirement: REQ-001 - Rebuild gain"
summary: "A link that a fresh offer rebuilds gets its range gain with no awareness change."
status: "active"
version: "0.37.0"
---
# Requirement: REQ-001 - Rebuild gain

**Feature:** 0000064-voice-rebuild-gain
**Source:** US-001
**Priority:** must-have

## User Story

As a person in voice, I want a rebuilt link to play at once, so that a near peer never goes silent.

## Functional Requirements
- `onSignal` runs `placeVoices` after it opens a link.

## Acceptance Criteria
- [ ] AC-1: The rebuilt link has its gain
  - Given an answerer with a link to a peer 10 units away
  - When the peer sends a fresh offer
  - Then the new link's volume equals the range gain for 10 units, with no awareness change
- [ ] AC-2: A first link has its gain
  - Given an answerer with no link to a peer 10 units away
  - When the peer sends its first offer
  - Then the link's volume equals the range gain for 10 units

## Non-Functional Requirements
- None.

## Dependencies
- None.

## Input Validation

- [ ] Input source: inbound voice signals
- [ ] Allowed character pattern: the ADR-0009 signal shape
- [ ] maximum length: none
- [ ] Failure behaviour: ignore a malformed signal
- [ ] Logging policy: none
