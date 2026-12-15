---
title: "Requirement: REQ-002 - Absolute form"
summary: "An absolute-form request line routes by its path."
status: "active"
version: "0.44.0"
---
# Requirement: REQ-002 - Absolute form

**Feature:** 0000048-http-edge-answers
**Source:** US-002
**Priority:** must-have

## User Story

As an agent author behind a proxy, I want absolute-form requests routed, so that my calls work.

## Functional Requirements
- `pathOf` reads the path of an absolute-form request line.

## Acceptance Criteria
- [ ] AC-1: An absolute-form note list routes
  - Given a running server
  - When a client sends `GET http://127.0.0.1/api/v1/boards/alpha/notes` with no token
  - Then it gets 401 JSON, not the welcome text
- [ ] AC-2: An absolute-form health check routes
  - Given a running server
  - When a client sends `GET http://127.0.0.1/healthz`
  - Then it gets 200 `ok`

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
