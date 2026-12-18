---
title: "Requirement: REQ-001 - Credential route"
summary: "sync-server mints expiring TURN credentials for a signed-in person."
status: "active"
version: "0.56.0"
---
# Requirement: REQ-001 - Credential route

**Feature:** 0000070-short-lived-turn-credentials
**Source:** US-001, AC-001
**Priority:** must-have

## User Story

As someone hosting the whiteboard, I want sync-server to mint expiring TURN credentials, so that a leaked credential stops working soon.

## Functional Requirements
- The username is `{unix expiry}:{userId}`. The credential is the base64 HMAC-SHA1 of the username under `TURN_SECRET`.
- The route answers `{ iceServers: [{ urls, username, credential }], expiresAt }` with `Cache-Control: no-store`.

## Acceptance Criteria
- [ ] AC-1: A signed-in person gets a credential that coturn accepts
  - Given `TURN_SECRET` and `TURN_URLS` set
  - When a person calls `GET /api/v1/turn-credentials`
  - Then the answer holds the expiry username and its HMAC-SHA1 credential
- [ ] AC-2: The route refuses without a secret, a person, or an allowed origin
  - Given no `TURN_SECRET`, an agent token, or a foreign origin
  - When a client calls the route
  - Then it answers 503, 401, or 403

## Non-Functional Requirements
- None.

## Dependencies
- None.

## Input Validation

- [ ] Input source: `TURN_SECRET`, `TURN_URLS`, `TURN_TTL_SECONDS`, and the bearer token
- [ ] Allowed character pattern: `TURN_URLS` entries start with `turn:` or `turns:`
- [ ] maximum length: `TURN_SECRET` 512 characters, `TURN_TTL_SECONDS` 60 to 86400
- [ ] Failure behaviour: a bad setting stops startup and names the setting, never its value
- [ ] Logging policy: never log the secret or a credential
