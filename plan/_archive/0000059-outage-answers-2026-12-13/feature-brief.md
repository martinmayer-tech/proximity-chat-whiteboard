---
title: "Feature Brief - 0000059-outage-answers"
summary: "A key server or database outage answers as an outage, not `unauthorised`, so people stay signed in and agents see the right error."
---
# Feature Brief - Outage answers

## Business Goal

A short Keycloak or PostgreSQL outage now looks like a bad token. The page signs people out, and agents report their valid token as invalid. Both must see that the check couldn't run.

## Features

- US-001: As a signed-in person, I want a key server outage to keep me signed in, so that I don't sign in again after it.
- US-002: As an agent, I want a database outage to answer as an outage, so that I don't report my token as invalid.
- US-003: As a person on a board, I want the page to say the server can't check sign-ins, so that I know to try again.

## Target Architecture

### Components

`sync-server`, `canvas-web`.

### Data Ownership

No change.

### Integration Points

None new.

## Stack

Unchanged.

## Scope Boundaries

### In Scope

- A token check that tells a failed token from a check that couldn't run.
- The refusal reason `auth-unavailable` on the WebSocket, and 503 `auth-unavailable` on the routes.
- A page sentence for `auth-unavailable` that keeps the sign-in.
- 503 on the note routes in `openapi.yaml`.

### Out of Scope

- Retries inside the token check.
- The token expiry claim (row 0000060).

### Deferred

Nothing deferred.

## Non-Functional Requirements

- A token that fails its checks still gets `unauthorised`

## Scenario Paths

- Happy path: Keycloak restarts while a person opens a board. The page says the server can't check sign-ins, and the person stays signed in.
- Failure path: A person sends an expired token while Keycloak runs. The server refuses with `unauthorised`, and the page signs the person out.

## Acceptance Criteria

1. A key server outage refuses with `auth-unavailable` and 503, and a bad token still gets `unauthorised`.
2. A token store outage answers 503 `auth-unavailable` on the agent routes and on the WebSocket.
3. The page shows its own sentence for `auth-unavailable` and keeps the sign-in.
