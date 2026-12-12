---
title: "Requirement: REQ-003 - Event stream"
summary: "A WebSocket at /api/v1/boards/{id}/events sends the notes on open and after each change, and closes on revoke."
status: "active"
version: "0.17.0"
---
# Requirement: REQ-003 - Event stream

**Feature:** 0000031-agent-api
**Source:** US-002
**Priority:** must-have

## User Story

As an agent, I want a stream of note changes, so that I can react to people on the board.

## Functional Requirements
- The upgrade to `/api/v1/boards/{id}/events` needs an agent token in the `Authorization` header, with the board in scope.
- The stream sends `{ "type": "notes", "notes": [...] }` on open and after changes, at most 10 times per second.
- A revoke closes the token's streams with code 4401 and reason `token-revoked`.

## Acceptance Criteria
- [ ] AC-1: Notes on open and on change
  - Given a board with one note and a read token for it
  - When the agent opens the stream, and a person then adds a note
  - Then the first message lists one note, and a message with both notes arrives within 500 ms
- [ ] AC-2: Upgrade refusals
  - Given the same server
  - When an upgrade has no token, a person token, or a board outside the scope
  - Then the server answers HTTP 401, 401, and 403, and opens no stream
- [ ] AC-3: Revocation
  - Given an open stream
  - When the owner revokes its token
  - Then the stream closes with code 4401 within 1 second

## Non-Functional Requirements
- NFR-002: a change reaches the stream within 500 ms.

## Dependencies
- REQ-001.

## Input Validation

- [ ] Input source: the upgrade request
- [ ] Allowed character pattern: as REQ-001
- [ ] maximum length: the stream takes no messages, and drops any frame over 1 KiB
- [ ] Failure behaviour: an HTTP error before the upgrade
- [ ] Logging policy: log the token id and board on open and close
