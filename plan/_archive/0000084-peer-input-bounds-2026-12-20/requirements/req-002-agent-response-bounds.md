---
title: "Requirement: REQ-002 - Agent response bounds"
summary: "agent-mcp refuses oversized bodies and notes that break the board limits."
status: "active"
version: "0.67.0"
---
# Requirement: REQ-002 - Agent response bounds

**Feature:** 0000084-peer-input-bounds
**Source:** US-001, AC-003, AC-004
**Priority:** must-have

## User Story

As a person on a board, I want peer values bounded. Then a hostile peer or server can't flood my page or my agent.

## Functional Requirements
- `readBody` stops reading past 8 MiB and throws `bad-response`.
- The note schema checks the id pattern, sizes, colour, text length, and position limit from `board-model`.

## Acceptance Criteria
- [ ] AC-1: Oversized body
  - Given a server that sends a 9 MiB body
  - When `agent-mcp` lists notes
  - Then the call fails with `bad-response`
- [ ] AC-2: Note past the limits
  - Given a server that returns a note with width 5000 or text past 2000 characters
  - When `agent-mcp` reads it
  - Then the call fails with `bad-response`

## Non-Functional Requirements
- None.

## Dependencies
- REQ-001 adds the position limit that the schema reuses.

## Input Validation

- [ ] Input source: sync-server note route responses
- [ ] Allowed character pattern: board-model id and colour patterns
- [ ] maximum length: body 8 MiB, text 2000
- [ ] Failure behaviour: BoardApiError with code bad-response
- [ ] Logging policy: none
