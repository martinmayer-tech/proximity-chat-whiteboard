---
title: "Requirement: REQ-005 - Space messages"
summary: "People and agents send text from a point, within the limits of the app."
status: "active"
version: "0.84.0"
---
# Requirement: REQ-005 - Space messages

**Feature:** 0000115-proximity-server
**Source:** US-003, US-004, AC-005
**Priority:** must-have

## User Story

As a person or an agent, I want to send text from a point.

## Functional Requirements
- A new person gets the recent messages.
- The backend reads and sends for a named agent, and others see the mark of an agent.

## Acceptance Criteria
- [ ] AC-1: Limits
  - Given text that is blank or too long, or too many messages
  - When a person sends it
  - Then the service refuses that frame and keeps the socket
- [ ] AC-2: Agents
  - Given an agent's message through the backend
  - When people are in the space
  - Then each gets it, marked as from an agent

## Non-Functional Requirements
- None.

## Dependencies
- REQ-003.

## Input Validation

- [ ] Input source: text and points
- [ ] Allowed character pattern: any text without control characters, except a line break
- [ ] maximum length: the app's `maxLength`
- [ ] Failure behaviour: `invalid-text`
- [ ] Logging policy: never the text
