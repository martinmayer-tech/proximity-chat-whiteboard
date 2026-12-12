---
title: "Requirement: REQ-001 - Token rules"
summary: "Pure rules that validate a token request, sign an agent token, verify it, and check its board scope."
status: "active"
version: "0.16.0"
---
# Requirement: REQ-001 - Token rules

**Feature:** 0000030-agent-tokens
**Source:** US-001, US-003
**Priority:** must-have

## User Story

As a signed-in person, I want to issue a token for named boards, so that an agent works only there.

## Functional Requirements
- `agent-tokens.ts` exports `tokenRequest`, a zod schema for `{ name, boards, access, expiresInDays }`.
- It exports `signAgentToken(secret, record)`, `verifyAgentToken(secret, token)`, `isAgentToken(token)`, and `allowsBoard(grant, documentName)`.
- `verifyAgentToken` checks the HS256 signature, issuer `sync-server`, audience `agent`, and expiry, and returns the claims.

## Acceptance Criteria
- [ ] AC-1: Request rules
  - Given requests with an empty name, 21 boards, a board id with capitals, access `admin`, and 91 days
  - When `tokenRequest` parses each one
  - Then it refuses each, and it accepts a valid request with a default expiry of 30 days
- [ ] AC-2: Sign and verify
  - Given a record signed with a 32-character secret
  - When `verifyAgentToken` checks it with that secret, with another secret, and after its expiry
  - Then the first returns the id, owner, boards, and access, and the others throw `Unauthorised`
- [ ] AC-3: Board scope and token kind
  - Given a grant for board `alpha`
  - When `allowsBoard` checks `board:alpha` and `board:beta`, and `isAgentToken` checks an HS256 and an RS256 token
  - Then only `board:alpha` passes, and only the HS256 token counts as an agent token

## Non-Functional Requirements
- None.

## Dependencies
- None.

## Input Validation

- [ ] Input source: the JSON body of `POST /api/v1/agent-tokens`, and the WebSocket token
- [ ] Allowed character pattern: board ids match `^[a-z0-9-]{1,64}$`. Names use printable characters
- [ ] maximum length: name 64 characters, 20 boards, token 8192 characters
- [ ] Failure behaviour: a bad request gets 400 with an error code. A bad token gets `Unauthorised`
- [ ] Logging policy: never log a token or the secret
