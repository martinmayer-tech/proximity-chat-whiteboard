---
title: "Requirement: REQ-002 - Client id ownership"
summary: "A client id belongs to the first connection on the board that sends it, until that connection leaves."
status: "active"
version: "0.23.0"
---
# Requirement: REQ-002 - Client id ownership

**Feature:** 0000042-presence-ownership
**Source:** US-001
**Priority:** must-have

## User Story

As a person on a board, I want my presence and voice signals to stay mine, so that no one can pose as me.

## Functional Requirements
- The presence hook drops a state or removal for a client id that another connection on the board holds.
- It warns once per connection with reason `other-client`.
- The id frees up when its holder leaves.

## Acceptance Criteria
- [ ] AC-1: A borrowed id can't change the presence
  - Given Alice on board `alpha` with a cursor, and Carol watching
  - When Mallory sends a state with Alice's client id
  - Then Carol still sees Alice's name and cursor on that id
- [ ] AC-2: A borrowed id can't clear the presence
  - Given Mallory sent a state with Alice's client id
  - When Mallory sends a removal for that id
  - Then Carol still sees Alice
- [ ] AC-3: A borrowed id can't sign signals
  - Given Alice and Carol in voice, and Mallory with Alice's client id
  - When Mallory sends a signal to Carol
  - Then Carol gets no signal from Alice's id

## Non-Functional Requirements
- None.

## Dependencies
- None.

## Input Validation

- [ ] Input source: awareness updates and stateless signals from clients
- [ ] Allowed character pattern: as `board-model` presence rules define
- [ ] maximum length: 1 KiB per awareness state
- [ ] Failure behaviour: drop the state and warn once per connection and reason
- [ ] Logging policy: log the board and the reason, never the state
