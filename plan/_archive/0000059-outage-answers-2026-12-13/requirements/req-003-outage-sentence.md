---
title: "Requirement: REQ-003 - Outage sentence"
summary: "The page shows its own sentence for `auth-unavailable` and keeps the sign-in."
status: "active"
version: "0.32.0"
---
# Requirement: REQ-003 - Outage sentence

**Feature:** 0000059-outage-answers
**Source:** US-003
**Priority:** must-have

## User Story

As a person on a board, I want the page to say the server can't check sign-ins, so that I know to try again.

## Functional Requirements
- `connectionNotice` shows a fixed sentence for `auth-unavailable`.
- `signsOut` stays false for it.

## Acceptance Criteria
- [ ] AC-1: The page names the outage
  - Given a refusal with `auth-unavailable`
  - When the page builds its banner
  - Then the banner says the server can't check sign-ins right now
- [ ] AC-2: The sign-in stays
  - Given a refusal with `auth-unavailable`
  - When the page handles it
  - Then `signsOut` is false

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
