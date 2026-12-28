---
title: "Requirement: REQ-002 - Invites and members"
summary: "The owner creates one-time invites and removes members through person-only routes."
status: "active"
version: "0.76.0"
---
# Requirement: REQ-002 - Invites and members

**Feature:** 0000095-board-membership
**Source:** US-002, AC-003, AC-004, AC-005
**Priority:** must-have

## User Story

As a board owner, I want to invite and remove people from the page. Then my team joins without an operator.

## Functional Requirements
- `GET /api/v1/boards/{id}/members` lists members to a member.
- `POST /api/v1/boards/{id}/invites` returns a one-time code to the owner, and `DELETE` cancels every open code.
- `POST /api/v1/boards/{id}/members` takes a code and adds the caller.
- `DELETE /api/v1/boards/{id}/members/{userId}` removes a member. The owner can't be removed.
- A removal closes the person's connections to the board, and those of their agent tokens, with code 4403.
- A code lives 7 days. The server stores its SHA-256 hash only.
- A board holds at most 20 open invites and 100 members.

## Acceptance Criteria
- [ ] AC-1: One use
  - Given an open invite
  - When two people send its code at the same time
  - Then one joins, and the other gets 403 `invite-invalid`
- [ ] AC-2: Owner only
  - Given a member who is not the owner
  - When they create or cancel an invite, or remove a person
  - Then the server answers 403 `not-owner`
- [ ] AC-3: Removal
  - Given a member with an open board, an agent socket, and an event stream
  - When the owner removes them
  - Then all three close with `not-a-member`, and their other boards stay open, also on a shared agent socket

## Non-Functional Requirements
- None.

## Dependencies
- REQ-001.

## Input Validation

- [ ] Input source: JSON bodies and path segments from signed-in people
- [ ] Allowed character pattern: base64url for the code
- [ ] maximum length: 43 characters for the code, 255 for the account id, 4 KiB for the body
- [ ] Failure behaviour: 400 `invalid-request`, 403, or 404 with a fixed code
- [ ] Logging policy: the account id, the board name, and the action, never a code
