---
title: "Requirement: REQ-001 - Key outage"
summary: "A key server outage refuses with `auth-unavailable` and 503, and a bad token still gets `unauthorised`."
status: "active"
version: "0.32.0"
---
# Requirement: REQ-001 - Key outage

**Feature:** 0000059-outage-answers
**Source:** US-001
**Priority:** must-have

## User Story

As a signed-in person, I want a key server outage to keep me signed in, so that I don't sign in again after it.

## Functional Requirements
- The token check raises `AuthUnavailable` when the key set can't load.
- The WebSocket refuses with reason `auth-unavailable`, and the token routes answer 503 `auth-unavailable`.

## Acceptance Criteria
- [ ] AC-1: An outage answers auth-unavailable
  - Given a key endpoint that answers 500
  - When a person connects or calls the token routes
  - Then the WebSocket refuses with `auth-unavailable`, and the route answers 503
- [ ] AC-2: A bad token still answers unauthorised
  - Given a key endpoint that works
  - When a person sends an expired token
  - Then the refusal reason is `unauthorised`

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
