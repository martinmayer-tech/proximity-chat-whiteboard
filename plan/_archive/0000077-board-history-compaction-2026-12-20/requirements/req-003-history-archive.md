---
title: "Requirement: REQ-003 - History archive"
summary: "The server writes the old stored state to board_history_archive before each reset."
status: "active"
version: "0.62.0"
---
# Requirement: REQ-003 - History archive

**Feature:** 0000077-board-history-compaction
**Source:** US-003, AC-002
**Priority:** must-have

## User Story

As an operator, I want the old board state kept on each reset, so that I can restore it.

## Functional Requirements
- Migration 0003 creates `board_history_archive` with an id, the board name, the old state, and the time.
- The archive write and the new state store run in one transaction. If it fails, the reset stops and the live board stays.

## Acceptance Criteria
- [ ] AC-1: Each reset archives the old state
  - Given a board that resets
  - When the reset ends
  - Then `board_history_archive` holds a row with the old state
- [ ] AC-2: A failed archive keeps the board
  - Given the archive write fails
  - When a reset runs
  - Then the board keeps its live state and its clients

## Non-Functional Requirements
- One archive row per reset.

## Dependencies
- REQ-001.

## Input Validation

- [ ] Input source: the live board state
- [ ] Allowed character pattern: Yjs binary update
- [ ] maximum length: the board size cap
- [ ] Failure behaviour: the transaction rolls back
- [ ] Logging policy: one warn line per failed reset
