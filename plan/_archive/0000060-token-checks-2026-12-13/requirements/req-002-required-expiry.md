---
title: "Requirement: REQ-002 - Required expiry"
summary: "A person token or agent token with no `exp` claim gets `unauthorised`."
status: "active"
version: "0.33.0"
---
# Requirement: REQ-002 - Required expiry

**Feature:** 0000060-token-checks
**Source:** US-002
**Priority:** must-have

## User Story

As an operator, I want every token to carry an expiry, so that no token works for ever.

## Functional Requirements
- The person token check requires the `exp` claim.
- The agent token check requires the `exp` claim.

## Acceptance Criteria
- [ ] AC-1: A person token needs exp
  - Given a signed person token with no `exp` claim
  - When the person connects
  - Then the refusal reason is `unauthorised`
- [ ] AC-2: An agent token needs exp
  - Given a signed agent token with no `exp` claim
  - When the agent token check runs
  - Then it throws `Unauthorised`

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
