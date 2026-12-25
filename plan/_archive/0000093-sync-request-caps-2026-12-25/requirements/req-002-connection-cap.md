---
title: "Requirement: REQ-002 - Connection cap"
summary: "Each socket holds at most 8 board connections, and each person at most 32."
status: "active"
version: "0.72.0"
---
# Requirement: REQ-002 - Connection cap

**Feature:** 0000093-sync-request-caps
**Source:** US-001, AC-003, AC-004
**Priority:** must-have

## User Story

As an operator, I want board connections capped per socket and per person. Then the per-connection caps cannot multiply without limit.

## Functional Requirements
- `connected` counts connections per socket id and per person.
- Over a cap, the new connection closes with code 4429 and `too-many-connections`.
- A closed connection releases its counts.

## Acceptance Criteria
- [ ] AC-1: Socket cap
  - Given one socket with 8 board connections
  - When it opens a ninth
  - Then the ninth closes with `too-many-connections`, and the eight stay open
- [ ] AC-2: Release
  - Given a socket at its cap
  - When one connection closes
  - Then a new connection on that socket stays open

## Non-Functional Requirements
- None.

## Dependencies
- REQ-001.

## Input Validation

- [ ] Input source: Hocuspocus connections
- [ ] Allowed character pattern: not applicable
- [ ] maximum length: not applicable
- [ ] Failure behaviour: the new connection closes with code 4429
- [ ] Logging policy: one warning per connection and reason, with no token
