---
title: "Requirement: REQ-003 - Revoke close"
summary: "A revoke closes the agent's WebSocket with 4401 `token-revoked`."
status: "active"
version: "0.33.0"
---
# Requirement: REQ-003 - Revoke close

**Feature:** 0000060-token-checks
**Source:** US-003
**Priority:** must-have

## User Story

As an agent author, I want a revoke to close my socket with a clear code, so that my agent stops at once.

## Functional Requirements
- A revoke closes each WebSocket of the revoked token with 4401 `token-revoked`.

## Acceptance Criteria
- [ ] AC-1: The socket closes with 4401
  - Given an agent connected to a board
  - When the person revokes its token
  - Then the WebSocket closes with code 4401 and reason `token-revoked` within 1 s

## Non-Functional Requirements
- None.

## Dependencies
- None.

## Input Validation

- [ ] Input source: access tokens and agent tokens on connect and on each route
- [ ] Allowed character pattern: compact JWS, at most 8192 characters
- [ ] maximum length: 8192 characters
- [ ] Failure behaviour: answer `auth-unavailable` when a check can't run, `unauthorised` when a token fails
- [ ] Logging policy: log the reason, never the token
