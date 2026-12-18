---
title: "Requirement: REQ-001 - Board soak"
summary: "60 clients edit one board for 3 minutes, with steady memory and stores."
status: "active"
version: "0.57.0"
---
# Requirement: REQ-001 - Board soak

**Feature:** 0000072-board-soak-test
**Source:** US-001, AC-001 to AC-003
**Priority:** must-have

## User Story

As someone hosting the whiteboard, I want a soak test of a busy board, so that I trust its memory and stores.

## Functional Requirements
- `pnpm --filter sync-server run soak` runs the suite. It skips without `TEST_DATABASE_URL`.
- `SOAK_CLIENTS` sets the clients, 50 to 100, default 60. `SOAK_SECONDS` sets the edit time, 30 to 1800, default 180.
- The suite prints one summary line with the heap samples, the store count, and the failures.

## Acceptance Criteria
- [ ] AC-1: Clients converge
  - Given the clients have edited for `SOAK_SECONDS`
  - When the edits stop
  - Then every client holds the same notes within 10 seconds, and no socket closed
- [ ] AC-2: Memory stays steady
  - Given a heap sample after a forced collection every 15 seconds
  - When the soak ends
  - Then the last sample exceeds the 60-second sample by at most 25% or 32 MiB, whichever is larger
- [ ] AC-3: Stores stay steady
  - Given a count of each store and its time
  - When the soak ends
  - Then no store failed, each 30-second window holds a store, and the stored state lists the clients' notes

## Non-Functional Requirements
- NFR-001: the suite ends within `SOAK_SECONDS` plus 60 seconds.

## Dependencies
- None.

## Input Validation

- [ ] Input source: `SOAK_CLIENTS`, `SOAK_SECONDS`
- [ ] Allowed character pattern: digits
- [ ] maximum length: 100 clients, 1800 seconds
- [ ] Failure behaviour: an out-of-range value fails the suite and names the setting
- [ ] Logging policy: one summary line
