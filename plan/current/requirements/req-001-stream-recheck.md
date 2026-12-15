---
title: "Requirement: REQ-001 - Stream recheck"
summary: "The event stream checks its token again once it registers, and closes with 4401 when the token is gone."
status: "active"
version: "0.43.0"
---
# Requirement: REQ-001 - Stream recheck

**Feature:** 0000040-stream-revoke-race
**Source:** US-001
**Priority:** must-have

## User Story

As a person who revokes a token, I want every stream of it closed, so that the agent reads nothing more.

## Functional Requirements
- After the socket registers, the stream checks the token again.
- A failed second check closes the socket with 4401 `token-revoked`.

## Acceptance Criteria
- [ ] AC-1: A revoke during the upgrade closes the stream
  - Given a token store that revokes the token right after the stream's first check
  - When the stream opens
  - Then it closes with 4401 `token-revoked` within 1 s
- [ ] AC-2: A live token keeps its stream
  - Given a live token
  - When the stream opens
  - Then it stays open and sends the board snapshot

## Non-Functional Requirements
- None.

## Dependencies
- None.

## Input Validation

- [ ] Input source: the stream bearer token
- [ ] Allowed character pattern: an agent token
- [ ] maximum length: 8192 characters
- [ ] Failure behaviour: close with 4401
- [ ] Logging policy: log the token id only
