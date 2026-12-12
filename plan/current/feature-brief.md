---
title: "Feature Brief - 0000030-agent-tokens"
summary: "People issue scoped agent tokens and revoke them, and sync-server checks them with jose."
---
# Feature Brief - Agent tokens

## Business Goal

The next goal in the north star lets agents work on boards through scoped tokens that people can revoke. Today an agent can only borrow a person's sign-in token, which reaches every board and can't be revoked on its own.

## Features

- US-001: As a signed-in person, I want to issue a token for named boards, so that an agent works only there.
- US-002: As a signed-in person, I want to list and revoke my tokens, so that I can stop an agent at once.
- US-003: As an agent, I want to open a board with my token, so that I can read or edit it within my scope.

## Target Architecture

### Components

`sync-server` only. It gains a token module, a token store, and HTTP routes under `/api/v1/agent-tokens`. Its WebSocket check accepts agent tokens.

### Data Ownership

`sync-server` owns the new `agent_tokens` table. The table stores no token, only its id, owner, scope, and dates.

### Integration Points

- People call the token routes with their Keycloak access token.
- Agents connect to the Hocuspocus WebSocket with an agent token.

## Stack

Unchanged. Hocuspocus 4.10, jose 6, zod 4, and PostgreSQL 16.

## Scope Boundaries

### In Scope

- Issue, list, and revoke routes, with an OpenAPI spec.
- Signed agent tokens with a board list, read or write access, and an expiry of at most 90 days.
- The `agent_tokens` table in PostgreSQL, and a memory store without a database.
- Agent tokens on the WebSocket, with scope, read-only access, and revocation of live connections.

### Out of Scope

- A token page in `canvas-web`. Backlog 0000033 holds it.
- Board read and edit routes for agents. Row 17 builds them.
- The MCP server. Row 18 builds it.

### Deferred

- The token page in `canvas-web` (backlog 0000033).

## Non-Functional Requirements

- A revoked token's open connections close within 1 second.
- The database never holds a usable token.

## Scenario Paths

- Happy path: a person issues a write token for one board. An agent opens that board with it and adds a note, which a person sees.
- Failure path: the agent opens another board. The server refuses it as `unauthorised`.
- Failure path: the person revokes the token. The agent's connection closes, and its next connection meets a refusal.

## Acceptance Criteria

1. A signed-in person can issue, list, and revoke their own agent tokens, and nobody else's.
2. An agent token opens only the boards in its scope, and a read token can't change a board.
3. A revoked or expired token opens no board, and revocation closes its open connections within 1 second.
