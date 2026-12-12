---
title: "Feature Brief - 0000055-size-cap-estimate"
summary: "Delete-heavy updates count towards the size cap, and a full board's first sync fits in one message."
---
# Feature Brief - Size cap estimate

## Business Goal

ADR-0016 promises that no board passes 4 MiB. Deletes break that promise, so one client can grow a board to about 12 MiB in PostgreSQL. A person with a large offline copy also can't upload it at all.

## Features

- US-001: As an operator, I want every board to stay under its cap, whatever updates clients send.
- US-002: As a person with an offline copy, I want my board to upload when it fits the cap.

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

- A size estimate that weighs each struct and delete range in an update.
- A WebSocket message limit that fits a board at its cap.

### Out of Scope

- Splitting sync step 2 on the client.
- Shrinking boards that already pass the cap.

### Deferred

Nothing deferred.

## Non-Functional Requirements

- No board passes its cap through any sequence of accepted updates.

## Scenario Paths

- Happy path: a person deletes text in a large note, and the board stays under its cap.
- Failure path: a client deletes every other character in batches. The batch that would pass the cap closes with `board-too-large`.

## Acceptance Criteria

1. Batches of scattered deletes never grow a board past its cap.
2. The batch that would pass the cap closes the connection with 4413 `board-too-large`.
3. A delete that shrinks a full board still applies.
4. A first sync of 1.5 MiB reaches a board with a 4 MiB cap.
