---
title: "Requirement: REQ-003 - Bounded resources"
summary: "Database calls time out, the relay needs auth unless opted out, and per-board state ends at unload."
status: "active"
version: "0.66.0"
---
# Requirement: REQ-003 - Bounded resources

**Feature:** 0000083-server-hardening
**Source:** US-001, AC-003, AC-004, AC-005
**Priority:** must-have

## User Story

As an operator, I want the server to keep every acknowledged edit and to honour token expiry. Then a stolen or stale token stops working on time.

## Functional Requirements
- The PostgreSQL pool sets connection, query, and statement timeouts.
- Startup refuses `AUTH_DISABLED=true` with `TURN_SECRET` unless `TURN_WITHOUT_AUTH=true`.
- The memory store keeps no archive. `history.ts` drops per-board state at unload.

## Acceptance Criteria
- [ ] AC-1: Pool timeouts
  - Given the PostgreSQL store
  - When it builds its pool
  - Then the pool holds a connection timeout and a query timeout
- [ ] AC-2: Relay needs auth
  - Given `AUTH_DISABLED=true` and `TURN_SECRET`
  - When the server starts without `TURN_WITHOUT_AUTH=true`
  - Then it exits 1 with a reason
- [ ] AC-3: Per-board state ends
  - Given a board that changed and then unloaded
  - When the history module counts its tracked boards
  - Then it tracks none

## Non-Functional Requirements
- None.

## Dependencies
- None.

## Input Validation

- [ ] Input source: environment variables
- [ ] Allowed character pattern: unchanged
- [ ] maximum length: unchanged
- [ ] Failure behaviour: exit 1, or a store error
- [ ] Logging policy: reason codes only, never a token
