---
title: "Requirement: REQ-004 - Agent connections"
summary: "An agent token opens only its boards on the WebSocket, a read token can't edit, and a revoke closes its connections."
status: "active"
version: "0.16.0"
---
# Requirement: REQ-004 - Agent connections

**Feature:** 0000030-agent-tokens
**Source:** US-003, US-002
**Priority:** must-have

## User Story

As an agent, I want to open a board with my token, so that I can read or edit it within my scope.

## Functional Requirements
- `onAuthenticate` checks an HS256 token as an agent token and any other token as a Keycloak token.
- A board outside the scope, or a revoked or missing record, gets reason `unauthorised`.
- A `read` token sets `connectionConfig.readOnly`. A revoke closes each open connection of the token with code 4401.

## Acceptance Criteria
- [ ] AC-1: Scope
  - Given a write token for board `alpha`
  - When an agent opens `board:alpha` and adds a note, and then opens `board:beta`
  - Then a person on `board:alpha` sees the note, and `board:beta` refuses with `unauthorised`
- [ ] AC-2: Read only
  - Given a read token for board `alpha`
  - When the agent opens `board:alpha` and adds a note
  - Then the agent gets the board's notes, and the person never sees the agent's note
- [ ] AC-3: Revocation
  - Given an agent connected to `board:alpha`
  - When its owner revokes the token through `DELETE /api/v1/agent-tokens/{id}`
  - Then the connection closes with reason `token-revoked` within 1 second, and the next connection gets `unauthorised`

## Non-Functional Requirements
- NFR-001: a revoke closes open connections within 1 second.

## Dependencies
- REQ-001 to REQ-003.

## Input Validation

- [ ] Input source: the token in the Hocuspocus authentication message
- [ ] Allowed character pattern: a compact JWS
- [ ] maximum length: 8192 characters
- [ ] Failure behaviour: reason `unauthorised`, as for a bad Keycloak token
- [ ] Logging policy: log the token id on connect, never the token
