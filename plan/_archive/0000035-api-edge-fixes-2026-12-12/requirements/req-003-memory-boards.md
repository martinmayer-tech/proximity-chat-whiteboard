---
title: "Requirement: REQ-003 - Memory boards"
summary: "Without a database, boards keep their state until a restart."
status: "active"
version: "0.20.0"
---
# Requirement: REQ-003 - Memory boards

**Feature:** 0000035-api-edge-fixes
**Source:** US-002
**Priority:** must-have

## User Story

As a developer in memory mode, I want boards to last until a restart, as the docs say.

## Functional Requirements
- Without a store, `server.ts` runs the database extension over a map inside the process.
- The agent read path uses the same map for a board that isn't loaded.

## Acceptance Criteria
- [ ] AC-1: An agent note outlives the request
  - Given a memory server, a write token, and no person on board `alpha`
  - When the agent posts a note and then lists notes
  - Then the list holds the note
- [ ] AC-2: A person's board outlives the last connection
  - Given a person who adds a note and then leaves the board
  - When a second person joins the board after the first one leaves
  - Then the second person sees the note
- [ ] AC-3: A restart loses memory boards
  - Given a memory server with a stored board
  - When a new server starts in its place
  - Then the board is empty there

## Non-Functional Requirements
- None.

## Dependencies
- None.

## Input Validation

- [ ] Input source: Yjs updates and agent edits
- [ ] Allowed character pattern: as `board-model` defines
- [ ] maximum length: 4 MiB per board
- [ ] Failure behaviour: as before
- [ ] Logging policy: never log note text
