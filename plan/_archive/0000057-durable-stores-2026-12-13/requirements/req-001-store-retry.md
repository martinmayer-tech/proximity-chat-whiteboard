---
title: "Requirement: REQ-001 - Store retry"
summary: "A board whose store failed stays loaded and stores once the store works again."
status: "active"
version: "0.29.0"
---
# Requirement: REQ-001 - Store retry

**Feature:** 0000057-durable-stores
**Source:** US-001
**Priority:** must-have

## User Story

As a person on a board, I want my edit to store after a short database outage, so that it survives the outage.

## Functional Requirements
- A failed store keeps the board loaded while the server runs.
- A timer retries each failed store, every 5 seconds by default.

## Acceptance Criteria
- [ ] AC-1: An edit survives a failed store
  - Given a board store that fails once, then works
  - When a person edits, the store fails, and the person leaves
  - Then the store later holds the edit
- [ ] AC-2: A failed store logs JSON
  - Given a board store that fails
  - When a store runs
  - Then the log holds `store failed` with the board name

## Non-Functional Requirements
- None.

## Dependencies
- None.

## Input Validation

- [ ] Input source: board state from Hocuspocus
- [ ] Allowed character pattern: not applicable
- [ ] maximum length: the 4 MiB board cap
- [ ] Failure behaviour: keep the board in memory and retry
- [ ] Logging policy: log the board name and error message, never the state
