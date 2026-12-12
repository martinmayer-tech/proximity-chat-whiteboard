---
title: "Requirement: REQ-003 - Stream cap"
summary: "Each agent token holds at most five open event streams."
status: "active"
version: "0.21.0"
---
# Requirement: REQ-003 - Stream cap

**Feature:** 0000041-event-stream-guards
**Source:** US-002
**Priority:** must-have

## User Story

As an operator, I want each agent token to hold a bounded number of streams, so that one token can't load the server.

## Functional Requirements
- A token holds at most 5 open streams across its boards.
- The sixth upgrade gets 429 `too-many-streams` as JSON.
- A closed stream frees its slot.

## Acceptance Criteria
- [ ] AC-1: Five streams open
  - Given a read token for board `alpha`
  - When the agent opens 5 streams
  - Then each gets the first note list
- [ ] AC-2: The sixth gets refused
  - Given 5 open streams on one token
  - When the agent opens a sixth
  - Then the upgrade answers 429 with `{"error":"too-many-streams"}`
- [ ] AC-3: A closed stream frees a slot
  - Given 5 open streams, then one closes
  - When the agent opens another stream
  - Then it gets the first note list

## Non-Functional Requirements
- None.

## Dependencies
- None.

## Input Validation

- [ ] Input source: WebSocket upgrades from agents
- [ ] Allowed character pattern: none, the stream takes no messages
- [ ] maximum length: none, an upgrade has no body
- [ ] Failure behaviour: close the stream or refuse the request with a JSON code
- [ ] Logging policy: log the token id and board, never the token or the frame
