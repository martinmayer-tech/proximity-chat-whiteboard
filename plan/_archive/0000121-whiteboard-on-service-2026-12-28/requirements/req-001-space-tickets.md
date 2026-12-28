---
title: "Requirement: REQ-001 - Space tickets"
summary: "A board member gets a ticket for the board's space, and a removal ends their access."
status: "active"
version: "0.85.0"
---
# Requirement: REQ-001 - Space tickets

**Feature:** 0000121-whiteboard-on-service
**Source:** US-002, AC-002
**Priority:** must-have

## User Story

As a board owner, I want a removed member to lose voice at once.

## Functional Requirements
- `POST /api/v1/boards/{id}/space-ticket` gives a member a ticket.
- A removal calls the service, and tries again until it works.

## Acceptance Criteria
- [ ] AC-1: Members only
  - Given a person who is no member, or an agent token
  - When they ask for a ticket
  - Then the server refuses
- [ ] AC-2: Removal
  - Given a member in voice
  - When the owner removes them
  - Then their voice ends

## Non-Functional Requirements
- None.

## Dependencies
- None.

## Input Validation

- [ ] Input source: a board id and a bearer token
- [ ] Allowed character pattern: the patterns of the other board routes
- [ ] maximum length: none
- [ ] Failure behaviour: a refusal with a code
- [ ] Logging policy: ids and codes only
