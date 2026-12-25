---
title: "Requirement: REQ-001 - Voice roster"
summary: "The voice bar lists each other person in voice, with marks for muted and off-board people."
status: "active"
version: "0.73.0"
---
# Requirement: REQ-001 - Voice roster

**Feature:** 0000094-voice-listener-visibility
**Source:** US-001, AC-001, AC-002
**Priority:** must-have

## User Story

As a person on a board, I want to see everyone in voice. Then nobody listens unseen.

## Functional Requirements
- `voiceRoster(states, ownClientId, ownUserId)` returns one entry per other peer in voice.
- Each entry holds the name, the mute flag, and whether the peer has a cursor.
- The voice bar renders the entries, with `muted` and `off board` marks.

## Acceptance Criteria
- [ ] AC-1: Listed
  - Given two peers in voice and one out of voice
  - When the roster reads the states
  - Then it lists the two peers by name
- [ ] AC-2: Off board
  - Given a peer in voice with no cursor
  - When the roster renders
  - Then that entry reads off board
- [ ] AC-3: Empty
  - Given no other peer in voice
  - When the voice bar renders
  - Then it shows no list

## Non-Functional Requirements
- None.

## Dependencies
- None.

## Input Validation

- [ ] Input source: relayed awareness states
- [ ] Allowed character pattern: not applicable
- [ ] maximum length: not applicable
- [ ] Failure behaviour: a malformed state drops from the list
- [ ] Logging policy: none
