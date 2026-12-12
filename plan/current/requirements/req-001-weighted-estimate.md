---
title: "Requirement: REQ-001 - Weighted estimate"
summary: "The size cap estimate weighs each struct and delete range, so scattered deletes can't pass the cap."
status: "active"
version: "0.22.0"
---
# Requirement: REQ-001 - Weighted estimate

**Feature:** 0000055-size-cap-estimate
**Source:** US-001
**Priority:** must-have

## User Story

As an operator, I want every board to stay under its cap, whatever updates clients send.

## Functional Requirements
- The estimate adds each update's byte length plus 32 bytes for each struct and each delete range.
- Past 3/4 of the cap, the check measures the real size, as before.

## Acceptance Criteria
- [ ] AC-1: Scattered deletes stay under the cap
  - Given a cap of 100000 bytes and a document with 60000 characters of text
  - When batches of 500 scattered single-character deletes reach the cap check
  - Then the real size after each accepted batch stays at or under 100000 bytes
- [ ] AC-2: The over-cap batch closes the connection
  - Given a server with a cap of 100000 bytes and a client that sends scattered delete batches
  - When a batch would pass the cap
  - Then the connection closes with 4413 `board-too-large`, and a fresh client reads at most 100000 bytes
- [ ] AC-3: A shrinking delete still applies
  - Given a board measured above 3/4 of its cap
  - When a client deletes one whole note
  - Then the cap check allows the update

## Non-Functional Requirements
- None.

## Dependencies
- None.

## Input Validation

- [ ] Input source: Yjs updates from clients and agents
- [ ] Allowed character pattern: as `board-model` defines
- [ ] maximum length: the board cap
- [ ] Failure behaviour: close with 4413 `board-too-large`, as ADR-0016 says
- [ ] Logging policy: log the board and the reason, never the content
