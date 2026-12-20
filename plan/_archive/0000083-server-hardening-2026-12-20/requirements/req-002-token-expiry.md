---
title: "Requirement: REQ-002 - Token expiry"
summary: "The server closes a socket or event stream when its token expires, and the page reconnects."
status: "active"
version: "0.66.0"
---
# Requirement: REQ-002 - Token expiry

**Feature:** 0000083-server-hardening
**Source:** US-001, AC-002
**Priority:** must-have

## User Story

As an operator, I want the server to keep every acknowledged edit and to honour token expiry. Then a stolen or stale token stops working on time.

## Functional Requirements
- Each connection and event stream gets a timer from its token expiry.
- The timer closes it with code 4401 and reason `token-expired`.
- `canvas-web` rebuilds its provider on that close and keeps the offline copy.

## Acceptance Criteria
- [ ] AC-1: Socket closes at expiry
  - Given an agent token that expires in 1 s
  - When a WebSocket and an event stream stay open past that time
  - Then both close with reason `token-expired`
- [ ] AC-2: Page reconnects
  - Given a page with a pending note
  - When its provider closes with `token-expired`
  - Then the page builds a new provider with the pending note and keeps its offline copy

## Non-Functional Requirements
- None.

## Dependencies
- None.

## Input Validation

- [ ] Input source: token claims
- [ ] Allowed character pattern: unchanged
- [ ] maximum length: unchanged
- [ ] Failure behaviour: close with 4401 token-expired
- [ ] Logging policy: reason codes only, never a token
