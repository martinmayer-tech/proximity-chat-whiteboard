---
title: "Requirement: REQ-002 - Revoke recovery"
summary: "A lost listener comes back by itself and catches up on what it missed."
status: "active"
version: "0.82.0"
---
# Requirement: REQ-002 - Revoke recovery

**Feature:** 0000088-multi-replica-revoke
**Source:** US-003, AC-004, AC-005
**Priority:** must-have

## User Story

As an operator, I want a lost database link to heal itself and to miss no revoke.

## Functional Requirements
- The server listens again after a lost link, with a growing pause of up to 5 seconds.
- After each connect, it checks every open connection against the tables.
- The server serves people while the listener is away.

## Acceptance Criteria
- [ ] AC-1: Missed notice
  - Given a revoke and a removal while the link is down
  - When the link returns
  - Then the server closes both, and leaves the others open
- [ ] AC-2: Away
  - Given a listener that can't connect
  - When the server starts
  - Then it serves people, logs a warning, and tries again
- [ ] AC-3: Stop
  - Given a listener that waits or listens
  - When the server stops
  - Then no connection and no timer stays

## Non-Functional Requirements
- None.

## Dependencies
- REQ-001.

## Input Validation

- [ ] Input source: the database link
- [ ] Allowed character pattern: unchanged
- [ ] maximum length: unchanged
- [ ] Failure behaviour: the next try runs the whole check again
- [ ] Logging policy: none
