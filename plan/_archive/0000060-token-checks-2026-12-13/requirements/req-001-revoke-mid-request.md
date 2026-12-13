---
title: "Requirement: REQ-001 - Revoke mid-request"
summary: "A write whose body arrives after a revoke gets 401, and the board stays unchanged."
status: "active"
version: "0.33.0"
---
# Requirement: REQ-001 - Revoke mid-request

**Feature:** 0000060-token-checks
**Source:** US-001
**Priority:** must-have

## User Story

As a person who revokes an agent, I want its pending writes refused, so that the revoke takes effect at once.

## Functional Requirements
- A note write checks the agent token again after its body arrives.
- A failed second check answers as the first check does.

## Acceptance Criteria
- [ ] AC-1: A pending write gets 401
  - Given an agent write whose body is still on the way
  - When the person revokes the token, then the body arrives
  - Then the route answers 401 and the board has no new note
- [ ] AC-2: A live token still writes
  - Given a live agent token
  - When the agent adds a note
  - Then the route answers 201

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
