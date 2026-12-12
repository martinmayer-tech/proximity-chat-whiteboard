---
title: "Requirement: REQ-001 - Board client"
summary: "Settings checks and an HTTP client for the four note routes, with fixed error codes and no token in any message."
status: "active"
version: "0.18.0"
---
# Requirement: REQ-001 - Board client

**Feature:** 0000032-agent-mcp
**Source:** US-002, US-003
**Priority:** must-have

## User Story

As an operator, I want the server to start from two settings and never reveal the token.

## Functional Requirements
- `config.ts` exports `readConfig(env)`. It returns `{ baseUrl, token }` or throws `ConfigError` with a message that names the setting.
- `board-client.ts` exports `createBoardClient({ baseUrl, token, fetch, timeoutMs })` with `listNotes`, `createNote`, `updateNote`, and `deleteNote`.
- A refusal throws `BoardApiError` with the HTTP status and the server's error code.

## Acceptance Criteria
- [ ] AC-1: Settings
  - Given a missing token, a missing URL, an `http` URL to a public host, and an `http` URL to `127.0.0.1`
  - When `readConfig` reads each one
  - Then the first three throw a message that names the setting, and the last passes
- [ ] AC-2: Route calls
  - Given a stub server that records each request
  - When the client calls each of the four methods
  - Then each sends the method, path, and body that `openapi.yaml` gives, with the token as a bearer token
- [ ] AC-3: Refusals
  - Given stub answers of 403 `read-only`, a 500 with no JSON, and no answer within the timeout
  - When the client calls a route
  - Then it throws codes `read-only`, `http-500`, and `unreachable`, and no message holds the token

## Non-Functional Requirements
- None.

## Dependencies
- None.

## Input Validation

- [ ] Input source: environment variables and API answers
- [ ] Allowed character pattern: board ids `^[a-z0-9-]{1,64}$`, note ids `^[A-Za-z0-9_-]{1,64}$`, and the token as base64url parts
- [ ] maximum length: the token is at most 4096 characters
- [ ] Failure behaviour: `ConfigError` at start, `BoardApiError` per call
- [ ] Logging policy: never log the token or note text
