---
title: "Requirement: REQ-001 - Oversized body"
summary: "Every oversized body up to 1 MiB gets 413, and the connection stays usable."
status: "active"
version: "0.35.0"
---
# Requirement: REQ-001 - Oversized body

**Feature:** 0000062-http-body-limits
**Source:** US-001
**Priority:** must-have

## User Story

As an agent author, I want an oversized body to get 413, so that my agent can tell it from a network fault.

## Functional Requirements
- `readJson` reads past the cap without storing, then answers 413 `body-too-large`.
- Past 1 MiB, `readJson` destroys the request.

## Acceptance Criteria
- [ ] AC-1: Every oversized body gets 413
  - Given 20 note bodies of 20 KB and 20 of 1,000,000 bytes
  - When an agent sends each
  - Then each gets 413 `body-too-large`
- [ ] AC-2: The connection stays usable
  - Given a keep-alive connection that got 413
  - When the agent sends a valid note on it
  - Then the route answers 201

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
