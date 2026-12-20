---
title: "Requirement: REQ-001 - Peer value bounds"
summary: "Presence names, ids, and note positions stay inside fixed limits."
status: "active"
version: "0.67.0"
---
# Requirement: REQ-001 - Peer value bounds

**Feature:** 0000084-peer-input-bounds
**Source:** US-001, AC-001, AC-002
**Priority:** must-have

## User Story

As a person on a board, I want peer values bounded. Then a hostile peer or server can't flood my page or my agent.

## Functional Requirements
- `stampPresence` and `readPresence` cut a name past 64 characters and refuse an id past 128.
- `createNote`, `moveNote`, and `readNote` refuse a position past 1e9 in either axis.
- The dead range check in `beginTextEdit` goes.

## Acceptance Criteria
- [ ] AC-1: Long names and ids
  - Given a presence with a 500-character name or a 200-character id
  - When `board-model` reads it
  - Then the name holds 64 characters, and the long id gives no presence
- [ ] AC-2: Far note positions
  - Given a note at x 2e9
  - When a page writes or reads it
  - Then the write throws, and the read skips it

## Non-Functional Requirements
- None.

## Dependencies
- None.

## Input Validation

- [ ] Input source: Yjs awareness states and note maps from peers
- [ ] Allowed character pattern: unchanged
- [ ] maximum length: name 64, id 128, position 1e9
- [ ] Failure behaviour: cut the name, skip the presence or note
- [ ] Logging policy: none
