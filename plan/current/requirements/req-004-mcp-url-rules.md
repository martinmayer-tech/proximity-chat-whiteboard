---
title: "Requirement: REQ-004 - MCP URL rules"
summary: "agent-mcp refuses a BOARD_API_URL with a query, a fragment, or credentials."
status: "active"
version: "0.20.0"
---
# Requirement: REQ-004 - MCP URL rules

**Feature:** 0000035-api-edge-fixes
**Source:** US-003
**Priority:** must-have

## User Story

As an operator, I want `agent-mcp` to refuse a URL that it can't use.

## Functional Requirements
- `readConfig` refuses a URL with a query, a fragment, a user name, or a password.
- The message names `BOARD_API_URL` and holds no part of the URL.

## Acceptance Criteria
- [ ] AC-1: Query and fragment
  - Given `https://boards.example.com/?x=1` and `https://boards.example.com#top`
  - When `readConfig` reads each one
  - Then each throws a `ConfigError` that names `BOARD_API_URL`
- [ ] AC-2: Credentials
  - Given `https://user:secret@boards.example.com`
  - When `readConfig` reads it
  - Then it throws a `ConfigError` whose message holds neither `user` nor `secret`
- [ ] AC-3: A path prefix still works
  - Given `https://boards.example.com/prefix/`
  - When `readConfig` reads it
  - Then it returns `https://boards.example.com/prefix`

## Non-Functional Requirements
- None.

## Dependencies
- None.

## Input Validation

- [ ] Input source: the `BOARD_API_URL` environment variable
- [ ] Allowed character pattern: an `https` URL, or `http` to a loopback host, with no query, fragment, or credentials
- [ ] maximum length: as the URL parser allows
- [ ] Failure behaviour: `ConfigError` and exit code 1
- [ ] Logging policy: never log the URL's credentials
