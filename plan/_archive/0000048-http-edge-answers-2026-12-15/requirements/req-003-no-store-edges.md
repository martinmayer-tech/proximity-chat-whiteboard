---
title: "Requirement: REQ-003 - No-store edges"
summary: "`/healthz` and upgrade refusals send `Cache-Control: no-store`."
status: "active"
version: "0.44.0"
---
# Requirement: REQ-003 - No-store edges

**Feature:** 0000048-http-edge-answers
**Source:** US-003
**Priority:** must-have

## User Story

As an operator, I want no cache to keep health or refusal answers, so that clients see the current state.

## Functional Requirements
- `/healthz` sends `Cache-Control: no-store`.
- Each upgrade refusal sends `Cache-Control: no-store`.

## Acceptance Criteria
- [ ] AC-1: Health answers aren't cached
  - Given a running server
  - When a client calls `GET /healthz`
  - Then the answer carries `Cache-Control: no-store`
- [ ] AC-2: Upgrade refusals aren't cached
  - Given a running server
  - When a client opens the event stream with no token
  - Then the 401 answer carries `Cache-Control: no-store`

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
