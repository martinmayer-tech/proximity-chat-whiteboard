---
title: "Requirement: REQ-002 - Pacer drop"
summary: "The pacer drops a peer's queued signals when its link closes."
status: "active"
version: "0.37.0"
---
# Requirement: REQ-002 - Pacer drop

**Feature:** 0000064-voice-rebuild-gain
**Source:** US-002
**Priority:** must-have

## User Story

As a person in voice, I want a closed link's signals dropped, so that a stale offer never stalls the new link.

## Functional Requirements
- The pacer keys each queued signal by its peer.
- `closeLink` calls `drop` for the peer.

## Acceptance Criteria
- [ ] AC-1: The pacer drops one peer
  - Given a pacer with queued signals for peers 2 and 3
  - When the caller drops peer 2
  - Then only peer 3's signals go out
- [ ] AC-2: A closed link sends nothing more
  - Given a mesh with queued signals for a peer
  - When the link to that peer closes
  - Then none of those signals go out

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
