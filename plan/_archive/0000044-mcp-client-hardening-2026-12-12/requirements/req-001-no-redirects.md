---
title: "Requirement: REQ-001 - No redirects"
summary: "The client never follows a redirect, and a 3xx answer gives an error code."
status: "active"
version: "0.26.0"
---
# Requirement: REQ-001 - No redirects

**Feature:** 0000044-mcp-client-hardening
**Source:** US-001
**Priority:** must-have

## User Story

As an operator, I want the agent token to reach only the board URL I set.

## Functional Requirements
- Each call sets `redirect: "manual"`.
- A 3xx answer gives `http-{status}`.

## Acceptance Criteria
- [ ] AC-1: A redirect gives its status code
  - Given a board URL that answers each call with 302 to another server
  - When an agent lists notes
  - Then the client fails with `http-302`, and the other server gets no request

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
