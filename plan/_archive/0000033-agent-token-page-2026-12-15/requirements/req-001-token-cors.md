---
title: "Requirement: REQ-001 - Token cross-origin answers"
summary: "The token routes answer preflight and allow listed origins."
status: "active"
version: "0.51.0"
---
# Requirement: REQ-001 - Token cross-origin answers

**Feature:** 0000033-agent-token-page
**Source:** US-001
**Priority:** must-have

## User Story

As a person on the board page, I want my browser to reach the token routes, so that the page can manage tokens.

## Functional Requirements
- An OPTIONS request from an allowed origin gets 204 with the allowed methods and headers.
- Each token answer to an allowed origin carries `Access-Control-Allow-Origin`.

## Acceptance Criteria
- [ ] AC-1: Preflight passes
  - Given an allowed origin
  - When the browser sends OPTIONS to a token route
  - Then the server answers 204 with the methods and headers
- [ ] AC-2: Other origins get nothing
  - Given an origin outside the list
  - When it sends OPTIONS or GET
  - Then the server answers 403 with no allow-origin header

## Non-Functional Requirements
- None.

## Dependencies
- None.

## Input Validation

- [ ] Input source: token name, boards, access, and days
- [ ] Allowed character pattern: zod on the server
- [ ] maximum length: the name and board limits
- [ ] Failure behaviour: none
- [ ] Logging policy: none
