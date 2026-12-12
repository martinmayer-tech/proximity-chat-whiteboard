---
title: "Requirement: REQ-002 - Full board message"
summary: "One WebSocket message may carry a board at its cap, so a large offline copy uploads."
status: "active"
version: "0.22.0"
---
# Requirement: REQ-002 - Full board message

**Feature:** 0000055-size-cap-estimate
**Source:** US-002
**Priority:** must-have

## User Story

As a person with an offline copy, I want my board to upload when it fits the cap.

## Functional Requirements
- `maxPayload` equals the board cap plus 64 KiB.

## Acceptance Criteria
- [ ] AC-1: A 1.5 MiB first sync arrives
  - Given a server with the default 4 MiB cap and an empty board
  - When a client joins with a local state of about 1.5 MiB
  - Then a second client sees the same notes
- [ ] AC-2: A state past the cap stays out
  - Given a server with a cap of 100000 bytes
  - When a client joins with a local state of about 300000 bytes
  - Then a second client sees an empty board

## Non-Functional Requirements
- None.

## Dependencies
- None.

## Input Validation

- [ ] Input source: Yjs sync messages from clients
- [ ] Allowed character pattern: as `board-model` defines
- [ ] maximum length: the board cap plus 64 KiB per message
- [ ] Failure behaviour: a larger message closes with 1009, and a state past the cap with 4413
- [ ] Logging policy: log the board and the reason, never the content
