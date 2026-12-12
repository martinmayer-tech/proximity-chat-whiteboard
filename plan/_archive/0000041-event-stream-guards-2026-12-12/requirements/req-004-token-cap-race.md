---
title: "Requirement: REQ-004 - Token cap race"
summary: "Parallel token issues never leave more than 50 live tokens for one person."
status: "active"
version: "0.21.0"
---
# Requirement: REQ-004 - Token cap race

**Feature:** 0000041-event-stream-guards
**Source:** US-003
**Priority:** must-have

## User Story

As an operator, I want the 50-token cap to hold under parallel requests.

## Functional Requirements
- The token store gains `createUnderCap`, which counts and creates in one step.
- PostgreSQL takes a transaction advisory lock on the owner before the count.
- The memory store checks and creates with no await between them.

## Acceptance Criteria
- [ ] AC-1: Memory store holds the cap
  - Given a memory server and one person
  - When the person sends 80 token issues at once
  - Then 50 get 201, 30 get 409, and the list holds 50
- [ ] AC-2: PostgreSQL holds the cap
  - Given a server on PostgreSQL and one person
  - When the person sends 80 token issues at once
  - Then 50 get 201, 30 get 409, and the store counts 50 live tokens
- [ ] AC-3: Other people keep their own cap
  - Given one person at the cap on PostgreSQL
  - When a second person issues a token
  - Then the issue gets 201

## Non-Functional Requirements
- None.

## Dependencies
- None.

## Input Validation

- [ ] Input source: POST bodies from people
- [ ] Allowed character pattern: as ADR-0022 defines
- [ ] maximum length: 4 KiB per body
- [ ] Failure behaviour: close the stream or refuse the request with a JSON code
- [ ] Logging policy: log the token id and board, never the token or the frame
