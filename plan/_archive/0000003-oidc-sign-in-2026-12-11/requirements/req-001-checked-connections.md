---
title: "Requirement: REQ-001 - Checked connections"
summary: "sync-server checks the access token of each connection with jose."
status: "active"
version: "0.3.0"
---
# Requirement: REQ-001 - Checked connections

**Feature:** 0000003-oidc-sign-in
**Source:** US-001
**Priority:** must-have

## User Story

As a board owner, I want sync-server to refuse clients without a valid token, so that only signed-in people reach boards.

## Functional Requirements
- `sync-server` reads `OIDC_ISSUER`, `OIDC_AUDIENCE` (default `sync-server`), `OIDC_JWKS_URL` (default `{issuer}/protocol/openid-connect/certs`), and `AUTH_DISABLED`.
- With neither `OIDC_ISSUER` nor `AUTH_DISABLED=true`, it logs an error and exits 1.
- With `AUTH_DISABLED=true`, it admits clients with no token and logs one warning line at start.
- Otherwise `onAuthenticate` checks the token with jose `jwtVerify` against a cached remote JWKS. It checks the signature, issuer, audience, and expiry, with RS256 only.
- A failed check refuses the connection with reason `unauthorised` before the document loads.
- An accepted connection keeps `{ userId, name }` in its context. `userId` comes from `sub`, and `name` from `name` or `preferred_username`.
- The `connect` log line holds `userId`. No log line holds a token or a name.

## Acceptance Criteria
- [ ] AC-1: Valid token
  - Given a server with a test issuer and a token signed by its key with audience `sync-server`
  - When a client connects to `board:alpha` with that token
  - Then the client syncs, and the `connect` line holds the token's `sub` as `userId`
- [ ] AC-2: Bad tokens refused
  - Given a server with a test issuer
  - When clients connect with no token, an expired token, a token from another key, and a token with audience `account`
  - Then each client gets reason `unauthorised` and lists no notes
- [ ] AC-3: Fail closed
  - Given no `OIDC_ISSUER` and no `AUTH_DISABLED`
  - When the server process starts
  - Then it writes a JSON line with level 50 and exits with code 1

## Non-Functional Requirements
- With the keys in cache, a token check adds under 50 ms at connect.

## Dependencies
- jose 6.3.1.

## Input Validation

- [ ] Input source: the `token` field of the Hocuspocus auth message
- [ ] Allowed character pattern: a compact JWS, three base64url parts
- [ ] maximum length: 8,192 characters
- [ ] Failure behaviour: refuse with reason `unauthorised`
- [ ] Logging policy: never log the token. Log the reason only
