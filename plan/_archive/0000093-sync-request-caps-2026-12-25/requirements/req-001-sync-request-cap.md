---
title: "Requirement: REQ-001 - Sync request cap"
summary: "Sync step 1 requests have a cap per socket and per person, and a socket with a full board unsent gets no more replies."
status: "active"
version: "0.72.0"
---
# Requirement: REQ-001 - Sync request cap

**Feature:** 0000093-sync-request-caps
**Source:** US-001, AC-001, AC-002, AC-004
**Priority:** must-have

## User Story

As an operator, I want sync requests capped. Then one client cannot make the server copy the board without limit.

## Functional Requirements
- `beforeSync` counts step 1 per `ws` socket and per person in fixed 10-second windows.
- Over the cap, the board connection closes with code 4429 and `sync-rate-limited`.
- A socket whose `bufferedAmount` exceeds the board cap closes the board connection with `slow-reader`.
- The `anonymous` id skips the person cap.

## Acceptance Criteria
- [ ] AC-1: Socket cap
  - Given one socket on a board
  - When it sends 11 sync requests within 10 seconds
  - Then the board connection closes with `sync-rate-limited`
- [ ] AC-2: Slow reader
  - Given a socket that holds more unsent bytes than the board cap
  - When it sends a sync request
  - Then the board connection closes with `slow-reader`
- [ ] AC-3: Normal page
  - Given a page that joins a board
  - When it syncs
  - Then no cap fires

## Non-Functional Requirements
- None.

## Dependencies
- None.

## Input Validation

- [ ] Input source: Hocuspocus sync messages
- [ ] Allowed character pattern: not applicable
- [ ] maximum length: not applicable
- [ ] Failure behaviour: the board connection closes with code 4429
- [ ] Logging policy: one warning per connection and reason, with no token
