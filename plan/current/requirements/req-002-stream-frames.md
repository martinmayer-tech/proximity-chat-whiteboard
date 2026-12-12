---
title: "Requirement: REQ-002 - Stream frames"
summary: "Any inbound data frame closes the event stream with code 1008."
status: "active"
version: "0.21.0"
---
# Requirement: REQ-002 - Stream frames

**Feature:** 0000041-event-stream-guards
**Source:** US-001
**Priority:** must-have

## User Story

As an operator, I want the stream to refuse messages, as its contract says.

## Functional Requirements
- The first inbound data frame closes the stream with 1008 and reason `no-messages`.
- Control frames such as ping stay as `ws` handles them.

## Acceptance Criteria
- [ ] AC-1: A small text frame closes the stream
  - Given an open stream
  - When the agent sends the text frame `hi`
  - Then the stream closes with code 1008 and reason `no-messages`
- [ ] AC-2: A binary frame closes the stream
  - Given an open stream
  - When the agent sends a binary frame of 10 bytes
  - Then the stream closes with code 1008
- [ ] AC-3: A ping keeps the stream
  - Given an open stream
  - When the agent sends a ping
  - Then the agent gets a pong and the stream stays open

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
