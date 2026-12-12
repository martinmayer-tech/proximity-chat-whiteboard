---
title: "Requirement: REQ-002 - Refused banner"
summary: "A page the server refuses shows the refusal banner and keeps it."
status: "active"
version: "0.14.0"
---
# Requirement: REQ-002 - Refused banner

**Feature:** 0000028-failure-messages
**Source:** US-001
**Priority:** must-have

## User Story

As a person on a board, I want to see when the server refuses me, so that I know others miss my changes.

## Functional Requirements
- `createSync` passes the store's handlers to the provider and keeps the auth callback.
- The board shows `connection-banner` with `role="alert"` and `data-kind` from `connectionNotice`.

## Acceptance Criteria
- [ ] AC-1: Refused origin
  - Given the e2e sync server, which allows only `http://127.0.0.1:5173`
  - When a page opens a board at `http://localhost:5173`
  - Then within 2 seconds the banner shows kind `refused` and names the page's address, and 3 seconds later it still shows
- [ ] AC-2: Accepted origin
  - Given the same server
  - When a page opens a board at `http://127.0.0.1:5173`
  - Then the banner hides once the page connects

## Non-Functional Requirements
- NFR-001.

## Dependencies
- REQ-001.

## Input Validation

- [ ] Input source: refusal reasons from `sync-server`
- [ ] Allowed character pattern: not applicable
- [ ] maximum length: not applicable
- [ ] Failure behaviour: the banner shows a fixed sentence
- [ ] Logging policy: `console.warn` logs the reason once
