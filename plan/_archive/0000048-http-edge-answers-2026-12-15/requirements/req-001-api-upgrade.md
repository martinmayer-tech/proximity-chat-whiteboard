---
title: "Requirement: REQ-001 - API upgrade"
summary: "An upgrade on an `/api/` path other than the event stream gets 404 JSON."
status: "active"
version: "0.44.0"
---
# Requirement: REQ-001 - API upgrade

**Feature:** 0000048-http-edge-answers
**Source:** US-001
**Priority:** must-have

## User Story

As an agent author, I want a JSON answer to a wrong upgrade, so that my client reports a clear error.

## Functional Requirements
- `onUpgrade` refuses an `/api/` path that the event stream doesn't take with 404 `not-found`.

## Acceptance Criteria
- [ ] AC-1: The notes path refuses an upgrade
  - Given a running server
  - When a client asks for a WebSocket upgrade on `/api/v1/boards/alpha/notes`
  - Then it gets 404 with the JSON body `{"error":"not-found"}`
- [ ] AC-2: Board sync still upgrades
  - Given a running server
  - When a person joins a board on the root path
  - Then the board syncs

## Non-Functional Requirements
- None.

## Dependencies
- None.

## Input Validation

- [ ] Input source: the request line and upgrade path
- [ ] Allowed character pattern: a path under `/api/v1`
- [ ] maximum length: none
- [ ] Failure behaviour: answer the documented JSON error
- [ ] Logging policy: none
