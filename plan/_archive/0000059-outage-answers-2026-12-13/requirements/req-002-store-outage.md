---
title: "Requirement: REQ-002 - Store outage"
summary: "A token store outage answers 503 `auth-unavailable` on the agent routes and on the WebSocket."
status: "active"
version: "0.32.0"
---
# Requirement: REQ-002 - Store outage

**Feature:** 0000059-outage-answers
**Source:** US-002
**Priority:** must-have

## User Story

As an agent, I want a database outage to answer as an outage, so that I don't report my token as invalid.

## Functional Requirements
- A token store error during the agent check raises `AuthUnavailable`.
- The note routes answer 503 `auth-unavailable`, and the WebSocket refuses with that reason.

## Acceptance Criteria
- [ ] AC-1: Routes answer 503
  - Given a live agent token and a token store that fails
  - When the agent reads notes
  - Then the route answers 503 `auth-unavailable`
- [ ] AC-2: The WebSocket answers auth-unavailable
  - Given a live agent token and a token store that fails
  - When the agent connects
  - Then the refusal reason is `auth-unavailable`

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
