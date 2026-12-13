---
title: "Requirement: REQ-002 - Text unit"
summary: "The spec and the agent tools say note text counts UTF-16 code units, and the server keeps that count."
status: "active"
version: "0.35.0"
---
# Requirement: REQ-002 - Text unit

**Feature:** 0000062-http-body-limits
**Source:** US-002
**Priority:** must-have

## User Story

As an API client author, I want the text limit to name its unit, so that a spec-valid text never fails.

## Functional Requirements
- `openapi.yaml` describes each note text field as at most 2,000 UTF-16 code units.
- The `agent-mcp` text field says the same.

## Acceptance Criteria
- [ ] AC-1: The spec names the unit
  - Given `openapi.yaml`
  - When a reader checks `NewNote.text` and `NoteChange.text`
  - Then each description names UTF-16 code units
- [ ] AC-2: The server counts the unit
  - Given an agent token
  - When the agent adds 1,000 emoji, then 1,001
  - Then the first gets 201 and the second 400

## Non-Functional Requirements
- None.

## Dependencies
- None.

## Input Validation

- [ ] Input source: JSON request bodies on the agent and token routes
- [ ] Allowed character pattern: `application/json`
- [ ] maximum length: 4 KiB for token bodies, and the note body cap for note routes
- [ ] Failure behaviour: 413 `body-too-large` after the drain, or a closed connection past 1 MiB
- [ ] Logging policy: none
