---
title: "Requirement: REQ-003 - Token routes"
summary: "A signed-in person issues, lists, and revokes agent tokens under /api/v1/agent-tokens."
status: "active"
version: "0.16.0"
---
# Requirement: REQ-003 - Token routes

**Feature:** 0000030-agent-tokens
**Source:** US-001, US-002
**Priority:** must-have

## User Story

As a signed-in person, I want to list and revoke my tokens, so that I can stop an agent at once.

## Functional Requirements
- `POST /api/v1/agent-tokens` returns 201 with the token once. `GET` lists the caller's records. `DELETE /api/v1/agent-tokens/{id}` returns 204.
- Each route needs a Keycloak bearer token. An agent token, a missing token, or a bad token gets 401.
- `src/sync-server/docs/openapi.yaml` describes every route, body, and status.

## Acceptance Criteria
- [ ] AC-1: Issue and list
  - Given a server with an agent secret and a person's bearer token
  - When the person issues a write token for board `alpha` and then lists their tokens
  - Then the issue returns 201 with `Cache-Control: no-store` and a token, and the list shows one record with no token
- [ ] AC-2: Refusals
  - Given the same server
  - When a call has no bearer token, an agent token, a bad body, a 5 KiB body, a disallowed `Origin`, or a 51st live token
  - Then the server answers 401, 401, 400, 413, 403, and 409, and a server without the secret answers 503
- [ ] AC-3: Owner only
  - Given a token of `ada`
  - When `grace` deletes it, and then `ada` deletes it
  - Then `grace` gets 404, `ada` gets 204, and `ada`'s list shows `revokedAt`

## Non-Functional Requirements
- None.

## Dependencies
- REQ-001 and REQ-002.

## Input Validation

- [ ] Input source: HTTP requests to `/api/v1/agent-tokens`
- [ ] Allowed character pattern: as REQ-001. The path id must be a UUID
- [ ] maximum length: 4096 bytes of body
- [ ] Failure behaviour: a JSON error `{ "error": code }` with the status above
- [ ] Logging policy: log the owner, token id, and action. Never log a token
