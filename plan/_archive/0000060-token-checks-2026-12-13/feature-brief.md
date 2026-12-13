---
title: "Feature Brief - 0000060-token-checks"
summary: "A revoke stops every write and closes the socket with 4401, tokens need an expiry, and the token id path follows its spec."
---
# Feature Brief - Token checks

## Business Goal

Four gaps in the token checks let a revoked or unbounded token keep working, or answer with the wrong code.

## Features

- US-001: As a person who revokes an agent, I want its pending writes refused, so that the revoke takes effect at once.
- US-002: As an operator, I want every token to carry an expiry, so that no token works for ever.
- US-003: As an agent author, I want a revoke to close my socket with a clear code, so that my agent stops at once.
- US-004: As an API caller, I want the token id path to follow its spec, so that I get the right answer.

## Target Architecture

### Components

`sync-server`.

### Data Ownership

No change.

### Integration Points

None new.

## Stack

Unchanged.

## Scope Boundaries

### In Scope

- A second agent check after the request body arrives.
- A required `exp` claim on person and agent tokens.
- Close code 4401 `token-revoked` on the revoked agent's WebSocket.
- Uppercase ids and 405 on the token id path.

### Out of Scope

- Token refresh.
- A revoke list for person tokens.

### Deferred

Nothing deferred.

## Non-Functional Requirements

- A revoked token never writes after its revoke answers 204

## Scenario Paths

- Happy path: A person revokes an agent token. The agent's pending write gets 401, and its WebSocket closes with 4401.
- Failure path: A person token arrives with no expiry. The server refuses it with `unauthorised`.

## Acceptance Criteria

1. A write whose body arrives after a revoke gets 401, and the board stays unchanged.
2. A person token or agent token with no `exp` claim gets `unauthorised`.
3. A revoke closes the agent's WebSocket with 4401 `token-revoked`.
4. The token id path takes uppercase ids, and a wrong method answers 405.
