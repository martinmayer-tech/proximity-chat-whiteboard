---
title: "Requirement: REQ-002 - Sync server"
summary: "Hocuspocus server that hosts one Yjs document per board name."
status: "active"
version: "0.1.0"
---
# Requirement: REQ-002 - Sync server

**Feature:** 0000001-shared-canvas-skeleton
**Source:** US-002
**Priority:** must-have

## User Story

As a person, I connect to a board by its name, so that everyone on that board shares one document.

## Functional Requirements
- `sync-server` runs Hocuspocus on port 1234, set by `PORT`.
- It accepts document names that match `^board:[a-z0-9-]{1,64}$` and refuses all others.
- It serves `GET /healthz` with status 200 and body `ok`.
- It logs one JSON line for each connect, disconnect, and error.
- `canvas-web` reads the board name from the URL hash and defaults to `board:lobby`.
- `canvas-web` shows a "Disconnected, retrying" banner while the provider has no connection.

## Acceptance Criteria
- [ ] AC-1: Shared document
  - Given two provider clients on `board:alpha`
  - When one client creates a note
  - Then the other client lists the same note within 500 ms
- [ ] AC-2: Separate boards
  - Given one client on `board:alpha` and one on `board:beta`
  - When the first client creates a note
  - Then the second client lists no notes
- [ ] AC-3: Refused name
  - Given a running server
  - When a client connects to the name `secrets`
  - Then the server refuses the connection and the client lists no notes

## Dependencies
- REQ-001.
- @hocuspocus/server 4.10, @hocuspocus/provider 4.10.

## Input Validation

- [ ] Input source: Hocuspocus document name from the WebSocket client
- [ ] Allowed character pattern: `^board:[a-z0-9-]{1,64}$`
- [ ] maximum length: 70 characters
- [ ] Failure behaviour: refuse the connection
- [ ] Logging policy: sanitised value only in output, cut to 70 characters
