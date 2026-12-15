---
title: "Feature Brief - 0000040-stream-revoke-race"
summary: "A revoke closes every event stream of its token, even one that registers during the revoke."
---
# Feature Brief - Stream revoke race

## Business Goal

A revoked token can keep reading a board through one event stream.

## Features

- US-001: As a person who revokes a token, I want every stream of it closed, so that the agent reads nothing more.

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

- A second token check once the stream registers, which closes it with 4401 when the token is gone.

### Out of Scope

- The same window on the Hocuspocus WebSocket.
- Stream rate limits.

### Deferred

Nothing deferred.

## Non-Functional Requirements

- A stream with a live token stays open after the second check

## Scenario Paths

- Happy path: A revoke lands while a stream upgrades. The stream registers, checks again, and closes with 4401.
- Failure path: The token store fails during the second check. The stream closes with 4401, as a check failure can't prove the token live.

## Acceptance Criteria

1. The event stream checks its token again once it registers, and closes with 4401 when the token is gone.
