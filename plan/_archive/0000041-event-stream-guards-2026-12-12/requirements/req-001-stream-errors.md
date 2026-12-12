---
title: "Requirement: REQ-001 - Stream errors"
summary: "A frame over 1 KiB closes only its own stream, and the server keeps serving."
status: "active"
version: "0.21.0"
---
# Requirement: REQ-001 - Stream errors

**Feature:** 0000041-event-stream-guards
**Source:** US-001
**Priority:** must-have

## User Story

As a person on a board, I want the server to stay up whatever an agent sends, so that my session survives.

## Functional Requirements
- Each event stream socket has an `error` listener that logs at `warn`.
- No stream error reaches the process.

## Acceptance Criteria
- [ ] AC-1: An oversized frame closes only its stream
  - Given an agent with an open stream on board `alpha`
  - When the agent sends a text frame of 2000 bytes
  - Then the stream closes with code 1009
- [ ] AC-2: The server keeps serving
  - Given the stream closed after an oversized frame
  - When a client calls `GET /healthz` and lists notes
  - Then each call answers 200
- [ ] AC-3: Other streams stay open
  - Given two open streams on board `alpha`
  - When one stream gets an oversized frame
  - Then the other stream still gets the next note list

## Non-Functional Requirements
- None.

## Dependencies
- None.

## Input Validation

- [ ] Input source: WebSocket frames from agents
- [ ] Allowed character pattern: none, the stream takes no messages
- [ ] maximum length: 1 KiB per frame
- [ ] Failure behaviour: close the stream or refuse the request with a JSON code
- [ ] Logging policy: log the token id and board, never the token or the frame
