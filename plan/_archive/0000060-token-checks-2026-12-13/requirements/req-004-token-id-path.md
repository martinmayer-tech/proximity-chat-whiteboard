---
title: "Requirement: REQ-004 - Token id path"
summary: "The token id path takes uppercase ids, and a wrong method answers 405."
status: "active"
version: "0.33.0"
---
# Requirement: REQ-004 - Token id path

**Feature:** 0000060-token-checks
**Source:** US-004
**Priority:** must-have

## User Story

As an API caller, I want the token id path to follow its spec, so that I get the right answer.

## Functional Requirements
- The token id pattern ignores case.
- A method other than DELETE on the token id path answers 405 `method-not-allowed`.

## Acceptance Criteria
- [ ] AC-1: Uppercase ids revoke
  - Given a live token
  - When the person revokes it by its uppercase id
  - Then the route answers 204
- [ ] AC-2: A wrong method answers 405
  - Given a token id path
  - When the person sends GET
  - Then the route answers 405 `method-not-allowed`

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
