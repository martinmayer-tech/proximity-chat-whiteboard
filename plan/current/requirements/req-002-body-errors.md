---
title: "Requirement: REQ-002 - Body errors"
summary: "A timeout in the body gives unreachable, and a body of the wrong shape gives bad-response."
status: "active"
version: "0.26.0"
---
# Requirement: REQ-002 - Body errors

**Feature:** 0000044-mcp-client-hardening
**Source:** US-002
**Priority:** must-have

## User Story

As an agent, I want each failed call to give a clear error code.

## Functional Requirements
- The body read sits inside the error mapping of the request.
- A zod schema checks each success body against `openapi.yaml`.
- A mismatch gives `bad-response`.

## Acceptance Criteria
- [ ] AC-1: A slow body gives `unreachable`
  - Given a board URL that sends its headers, then stalls the body past the timeout
  - When an agent lists notes
  - Then the client fails with `unreachable`
- [ ] AC-2: A list body of the wrong shape gives `bad-response`
  - Given a board URL that answers 200 with `{}`
  - When an agent lists notes
  - Then the client fails with `bad-response`
- [ ] AC-3: A note body of the wrong shape gives `bad-response`
  - Given a board URL that answers 201 with a note whose `x` is a string
  - When an agent adds a note
  - Then the client fails with `bad-response`

## Non-Functional Requirements
- No tool result reports success for a body that doesn't match its schema.

## Dependencies
- None.

## Input Validation

- [ ] Input source: HTTP answers from the board URL, and JSON-RPC lines on stdin
- [ ] Allowed character pattern: JSON bodies as `openapi.yaml` defines
- [ ] maximum length: as the note routes allow
- [ ] Failure behaviour: return a tool error with a code, never a false success
- [ ] Logging policy: never log the token or a body
