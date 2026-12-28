---
title: "Requirement: REQ-001 - Archive limit"
summary: "A reset trims the board's archive to a bounded set that still covers earlier days."
status: "active"
version: "0.78.0"
---
# Requirement: REQ-001 - Archive limit

**Feature:** 0000081-archive-retention
**Source:** US-001, US-002, AC-001, AC-002, AC-003, AC-004
**Priority:** must-have

## User Story

As an operator, I want each board to keep a bounded number of archived states that covers earlier days. Then no board fills the disk, and a burst of resets destroys no older state.

## Functional Requirements
- A reset keeps the 3 newest archive rows of its board.
- It also keeps the last row of each of the 7 latest UTC days that hold a reset.
- It deletes the other rows of that board in the same transaction.

## Acceptance Criteria
- [ ] AC-1: Bound
  - Given a board with resets on more than 7 days
  - When a reset runs
  - Then the board holds at most 10 archive rows
- [ ] AC-2: Earlier days
  - Given a board with one archived state on an earlier day
  - When 20 resets run today
  - Then the earlier state is still there
- [ ] AC-3: Isolation
  - Given two boards with archive rows
  - When one board resets, or its reset fails
  - Then the other board keeps every row, and a failed reset deletes nothing

## Non-Functional Requirements
- None.

## Dependencies
- None.

## Input Validation

- [ ] Input source: none beyond the board name that the server already checked
- [ ] Allowed character pattern: unchanged
- [ ] maximum length: unchanged
- [ ] Failure behaviour: the transaction rolls back, and the board keeps its old state
- [ ] Logging policy: unchanged
