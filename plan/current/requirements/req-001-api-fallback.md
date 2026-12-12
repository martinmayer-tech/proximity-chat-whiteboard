---
title: "Requirement: REQ-001 - API fallback"
summary: "Unknown paths under /api/ answer 404 JSON, and /healthz answers 405 to other methods."
status: "active"
version: "0.20.0"
---
# Requirement: REQ-001 - API fallback

**Feature:** 0000035-api-edge-fixes
**Source:** US-001
**Priority:** must-have

## User Story

As an agent, I want a clear JSON error for every wrong path or header form, so that I can tell success from failure.

## Functional Requirements
- `server.ts` answers 404 `not-found` as JSON for any `/api/` path that no route serves.
- `/healthz` answers 405 `method-not-allowed` to methods other than `GET` and `HEAD`.

## Acceptance Criteria
- [ ] AC-1: Unknown API paths
  - Given a running server with agent tokens on
  - When a client sends `GET /api/v1/nothing`, `GET /api/v1/boards/alpha/notes/`, `GET /api/v1/boards/Alpha/notes`, and `POST /api/v2/x`
  - Then each answer is 404 with JSON `{ "error": "not-found" }` and `Cache-Control: no-store`
- [ ] AC-2: Health methods
  - Given the same server
  - When a client sends `GET`, `HEAD`, and `POST` to `/healthz`
  - Then `GET` gets 200 `ok`, `HEAD` gets 200 with no body, and `POST` gets 405 `method-not-allowed`
- [ ] AC-3: Known routes unchanged
  - Given an agent token for board `alpha`
  - When it lists notes with a query string on the path
  - Then it gets 200 and the notes

## Non-Functional Requirements
- None.

## Dependencies
- None.

## Input Validation

- [ ] Input source: request paths and methods
- [ ] Allowed character pattern: as each route defines
- [ ] maximum length: as Node's HTTP parser allows
- [ ] Failure behaviour: 404 or 405 with a fixed JSON code
- [ ] Logging policy: no log line per unknown path
