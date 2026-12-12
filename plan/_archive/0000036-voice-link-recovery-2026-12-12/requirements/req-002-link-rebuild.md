---
title: "Requirement: REQ-002 - Link rebuild"
summary: "A failed link closes and rebuilds, and no offer step leaves an unhandled rejection."
status: "active"
version: "0.24.0"
---
# Requirement: REQ-002 - Link rebuild

**Feature:** 0000036-voice-link-recovery
**Source:** US-002
**Priority:** must-have

## User Story

As a person in voice, I want a failed link to rebuild itself, so that I hear my neighbours again without a rejoin.

## Functional Requirements
- A link whose `connectionState` turns `failed` closes, and the mesh syncs again.
- An offer on a link that already holds a remote description replaces the link.
- `sendOffer` catches each step, and closes its link if the link is still current.

## Acceptance Criteria
- [ ] AC-1: The offerer rebuilds a failed link
  - Given an offerer page linked to one peer
  - When the link's state turns `failed`
  - Then the page closes it, opens a fresh connection, and sends a new offer
- [ ] AC-2: The answerer takes a fresh offer
  - Given an answerer page that answered one offer
  - When a second offer arrives from that peer
  - Then the page closes the old connection and answers on a fresh one
- [ ] AC-3: A rejected offer step stays handled
  - Given a connection whose `createOffer` rejects
  - When the page opens a link to a peer
  - Then no unhandled rejection occurs, and the page closes that link

## Non-Functional Requirements
- No voice step leaves an unhandled promise rejection.

## Dependencies
- None.

## Input Validation

- [ ] Input source: stateless signals relayed by `sync-server`, and browser events
- [ ] Allowed character pattern: as `board-model` signal rules define
- [ ] maximum length: as the relay allows
- [ ] Failure behaviour: drop the step and leave the link to rebuild
- [ ] Logging policy: no logging of signal content
