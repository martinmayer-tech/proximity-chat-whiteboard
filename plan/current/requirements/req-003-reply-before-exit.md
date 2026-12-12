---
title: "Requirement: REQ-003 - Reply before exit"
summary: "A call that runs when stdin closes still gets its reply before the process exits."
status: "active"
version: "0.26.0"
---
# Requirement: REQ-003 - Reply before exit

**Feature:** 0000044-mcp-client-hardening
**Source:** US-003
**Priority:** must-have

## User Story

As an agent host, I want every call answered before the server exits.

## Functional Requirements
- The tools count running calls.
- On stdin close, the process waits for the count to reach zero, then closes and exits with code 0.

## Acceptance Criteria
- [ ] AC-1: A running call gets its reply
  - Given a board URL that answers after 1 second
  - When the host sends a `list_notes` call and closes stdin 200 ms later
  - Then stdout carries the reply for that call, and the process exits with code 0

## Non-Functional Requirements
- None.

## Dependencies
- None.

## Input Validation

- [ ] Input source: HTTP answers from the board URL, and JSON-RPC lines on stdin
- [ ] Allowed character pattern: JSON bodies as `openapi.yaml` defines
- [ ] maximum length: as the note routes allow
- [ ] Failure behaviour: return a tool error with a code, never a false success
- [ ] Logging policy: never log the token or a body
