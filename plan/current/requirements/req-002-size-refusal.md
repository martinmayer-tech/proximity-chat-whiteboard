---
title: "Requirement: REQ-002 - Size refusal"
summary: "sync-server closes a connection that sends a growing update past the cap, and logs it once."
status: "active"
version: "0.11.0"
---
# Requirement: REQ-002 - Size refusal

**Feature:** 0000025-board-size-cap
**Source:** US-001
**Priority:** must-have

## User Story

As an operator, I want each board capped in size, so that one client can't fill the database.

## Functional Requirements
- `beforeSync` runs the check for sync step 2 and update messages.
- A refusal throws `{ code: 4413, reason: "board-too-large" }`, so Hocuspocus closes the connection and drops the message.
- The server logs `refused` with `reason: board-too-large` once per connection.

## Acceptance Criteria
- [ ] AC-1: Refusal
  - Given a server with a cap of 20000 bytes and a client on one board
  - When the client adds notes past the cap
  - Then the server's board stays within 20000 bytes, and the client's provider closes with reason `board-too-large`
- [ ] AC-2: Log
  - Given the same refusal
  - When the agent reads the server log
  - Then it holds a `refused` line with `reason` `board-too-large`
- [ ] AC-3: Existing sync
  - Given the existing sync-server tests
  - When they run with the default cap
  - Then they pass

## Non-Functional Requirements
- NFR-001.

## Dependencies
- REQ-001.

## Input Validation

- [ ] Input source: sync messages from authenticated connections
- [ ] Allowed character pattern: not applicable
- [ ] maximum length: 1 MiB per message
- [ ] Failure behaviour: close with 4413 and drop the message
- [ ] Logging policy: one warning per connection, with the board name and reason
