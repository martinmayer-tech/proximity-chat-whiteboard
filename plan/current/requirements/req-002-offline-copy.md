---
title: "Requirement: REQ-002 - Offline copy"
summary: "canvas-web keeps each board in IndexedDB and shows it while the server is unreachable."
status: "active"
version: "0.2.0"
---
# Requirement: REQ-002 - Offline copy

**Feature:** 0000002-board-persistence
**Source:** US-002
**Priority:** must-have

## User Story

As a person, I see the last notes of a board while offline, so that an outage does not hide my work.

## Functional Requirements
- `canvas-web` opens an `IndexeddbPersistence` for the board's Yjs document, keyed by the board name.
- The page renders notes from the offline copy before the server connects.
- Edits made while disconnected stay in the offline copy and merge on reconnect.
- The connection banner still shows while disconnected.

## Acceptance Criteria
- [ ] AC-1: Notes show offline
  - Given a browser that added 2 notes to `board:offline-a` while connected
  - When the page reloads with the sync socket blocked
  - Then the board shows the same 2 notes and the connection banner
- [ ] AC-2: Offline edits merge
  - Given a page with the sync socket blocked that adds 1 note
  - When the socket opens again
  - Then a second browser on the same board lists that note

## Dependencies
- REQ-001 for the merge target.
- y-indexeddb 9.0.12.

## Input Validation

- [ ] Input source: the board name from the URL hash
- [ ] Allowed character pattern: `^board:[a-z0-9-]{1,64}$`, as in 0000001 REQ-002
- [ ] maximum length: 70 characters
- [ ] Failure behaviour: fall back to `board:lobby`
- [ ] Logging policy: no logging in the browser
