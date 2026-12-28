---
title: "Requirement: REQ-001 - Board access"
summary: "The first person to open a board owns it, and the server refuses everyone who is not a member."
status: "active"
version: "0.76.0"
---
# Requirement: REQ-001 - Board access

**Feature:** 0000095-board-membership
**Source:** US-001, AC-001, AC-002, AC-009, AC-010
**Priority:** must-have

## User Story

As a board owner, I want only my members to open the board. Then a stranger who knows its name reads nothing.

## Functional Requirements
- The server records an owner when a signed-in person opens a board with no recorded member.
- One account owns at most 200 boards. Past that, the server refuses a new board with `too-many-boards`.
- The server refuses a person who is not a member with `not-a-member`, before the board loads.
- The server checks membership again when a token renews and once the connection joins the board.
- A failed store read refuses with `auth-unavailable`.
- With auth off, the server makes no membership check.

## Acceptance Criteria
- [ ] AC-1: First person
  - Given a board with no recorded member
  - When two people open it at the same time
  - Then one becomes the owner, and the server refuses the other with `not-a-member`
- [ ] AC-2: Stranger
  - Given a board with an owner and notes
  - When another signed-in person opens it
  - Then the server refuses with `not-a-member` and sends no note
- [ ] AC-3: Outage
  - Given a membership store that fails
  - When a person opens a board
  - Then the server refuses with `auth-unavailable`, and the owner stays unchanged

## Non-Functional Requirements
- NFR-001: one indexed query decides access for a known member.

## Dependencies
- None.

## Input Validation

- [ ] Input source: the board name and the `sub` of a checked token
- [ ] Allowed character pattern: `^board:[a-z0-9-]{1,64}$` for the board
- [ ] maximum length: 64 characters for the board id, 255 for `sub`
- [ ] Failure behaviour: the server refuses the connection
- [ ] Logging policy: the reason and the board name, never a token
