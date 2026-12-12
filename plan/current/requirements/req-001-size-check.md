---
title: "Requirement: REQ-001 - Size check"
summary: "A check allows an update unless it grows a board past the cap."
status: "active"
version: "0.11.0"
---
# Requirement: REQ-001 - Size check

**Feature:** 0000025-board-size-cap
**Source:** US-001, US-002
**Priority:** must-have

## User Story

As an operator, I want each board capped in size, so that one client can't fill the database.

## Functional Requirements
- `limits.ts` exports `MAX_BOARD_BYTES` of 4 MiB and `createSizeCap(maxBytes)`.
- `allows(document, update)` returns true at once while the estimate plus the update stays within 3/4 of the cap.
- Past that, it measures the state after the update on a copy. It returns true when that size is within the cap or no larger than the current state.

## Acceptance Criteria
- [ ] AC-1: Growth refused
  - Given a document near a cap of 20000 bytes
  - When an update would grow it past 20000 bytes
  - Then `allows` returns false, and the document stays unchanged
- [ ] AC-2: Shrink allowed
  - Given the same full document
  - When an update deletes a note
  - Then `allows` returns true
- [ ] AC-3: Under the cap
  - Given a small document
  - When 1000 small updates arrive
  - Then `allows` returns true for each, in under 1 ms on average

## Non-Functional Requirements
- NFR-002.

## Dependencies
- None.

## Input Validation

- [ ] Input source: Yjs updates from any connected client
- [ ] Allowed character pattern: not applicable
- [ ] maximum length: 1 MiB per message, from `maxPayload`
- [ ] Failure behaviour: a malformed update that throws in the measure counts as refused
- [ ] Logging policy: none in the check. REQ-002 logs
