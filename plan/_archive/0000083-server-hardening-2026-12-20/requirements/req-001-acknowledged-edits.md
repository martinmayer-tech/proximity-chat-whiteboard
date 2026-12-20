---
title: "Requirement: REQ-001 - Acknowledged edits"
summary: "An agent edit either lands or gets 409, and the size estimate moves only when it lands."
status: "active"
version: "0.66.0"
---
# Requirement: REQ-001 - Acknowledged edits

**Feature:** 0000083-server-hardening
**Source:** US-001, AC-001
**Priority:** must-have

## User Story

As an operator, I want the server to keep every acknowledged edit and to honour token expiry. Then a stolen or stale token stops working on time.

## Functional Requirements
- The edit route checks the reset flag and the size cap inside the transact callback.
- The size estimate changes only when the update applies.

## Acceptance Criteria
- [ ] AC-1: Edit during a reset
  - Given a board whose reset starts after the edit opens its connection
  - When the edit runs
  - Then it gets 409, and no 200 reply names a change the board lacks
- [ ] AC-2: Refused edit keeps the estimate
  - Given an edit that the reset check refuses
  - When a small edit follows
  - Then the size cap measures as if the refused edit never came

## Non-Functional Requirements
- None.

## Dependencies
- None.

## Input Validation

- [ ] Input source: agent edit requests
- [ ] Allowed character pattern: unchanged
- [ ] maximum length: unchanged
- [ ] Failure behaviour: 409 with reason board-reset
- [ ] Logging policy: reason codes only, never a token
