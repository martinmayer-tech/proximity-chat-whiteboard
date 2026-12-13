---
title: "Requirement: REQ-001 - Measure rarely"
summary: "Past 3/4 of the cap, the server measures only when the estimate would pass the cap, and the cap still holds."
status: "active"
version: "0.30.0"
---
# Requirement: REQ-001 - Measure rarely

**Feature:** 0000058-size-check-cost
**Source:** US-001
**Priority:** must-have

## User Story

As a person on a quiet board, I want my edits to arrive fast while someone types on a large board elsewhere.

## Functional Requirements
- Past 3/4 of the cap, an update whose weighted estimate stays within the cap passes without a measure.
- After a measure, the estimate restarts from the measured size.

## Acceptance Criteria
- [ ] AC-1: Keystrokes skip the measure
  - Given a board past 3/4 of the cap with room for 200 keystrokes
  - When a person types 200 keystrokes
  - Then the server measures at most 2 times
- [ ] AC-2: The cap still holds
  - Given a board past 3/4 of the cap
  - When a person types until the server refuses
  - Then the board never passes the cap, and a delete on the full board still passes

## Non-Functional Requirements
- None.

## Dependencies
- None.

## Input Validation

- [ ] Input source: Yjs updates from connections and agent edits
- [ ] Allowed character pattern: any valid Yjs update
- [ ] maximum length: the 4 MiB board cap plus 64 KiB per message
- [ ] Failure behaviour: refuse the update as `board-too-large`
- [ ] Logging policy: log the board name and reason, never the update
