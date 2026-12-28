---
title: "Requirement: REQ-003 - Agent membership"
summary: "An agent token needs its owner to be a member of the board, at issue and at each use."
status: "active"
version: "0.76.0"
---
# Requirement: REQ-003 - Agent membership

**Feature:** 0000095-board-membership
**Source:** US-003, AC-006, AC-007
**Priority:** must-have

## User Story

As a board owner, I want agent tokens to follow membership. Then a removed person keeps no way in.

## Functional Requirements
- `POST /api/v1/agent-tokens` refuses a board that the caller does not belong to with 403 `not-a-member`.
- Each agent request, socket, and stream checks that the token's owner is still a member of the board.
- Neither path claims a board.

## Acceptance Criteria
- [ ] AC-1: Issue
  - Given a person who is a member of one of two boards
  - When they ask for a token for both
  - Then the server answers 403 `not-a-member` and stores no record
- [ ] AC-2: Use
  - Given a live token whose owner is no longer a member
  - When the agent calls a route, opens a socket, or opens a stream
  - Then the server refuses with `not-a-member`
- [ ] AC-3: No claim
  - Given a board with no recorded member
  - When a person asks for an agent token for it
  - Then the server answers 403, and the board stays without an owner

## Non-Functional Requirements
- None.

## Dependencies
- REQ-001.

## Input Validation

- [ ] Input source: the `boards` list of a token request
- [ ] Allowed character pattern: `^[a-z0-9-]{1,64}$`
- [ ] maximum length: 20 boards
- [ ] Failure behaviour: 403 `not-a-member`
- [ ] Logging policy: the token id and the reason, never a token
