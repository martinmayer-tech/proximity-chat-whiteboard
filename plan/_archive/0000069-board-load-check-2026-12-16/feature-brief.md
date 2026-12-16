---
title: "Feature Brief - 0000069-board-load-check"
summary: "A test puts 20 people on one board and checks sync, presence, and the voice link cap."
---
# Feature Brief - Board load check

## Business Goal

No test shows how a busy board behaves.

## Features

- US-001: As a person on a busy board, I want every edit to reach me, so that the board stays the same for everyone.
- US-002: As a person in a crowd, I want voice to link only my nearest people, so that my browser copes.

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

- A sync test with 20 clients on one board.
- A voice cap check with 20 people in range.

### Out of Scope

- Soak tests over hours.
- Load across many servers.

### Deferred

Nothing deferred.

## Non-Functional Requirements

- Twenty clients converge within 5 seconds

## Scenario Paths

- Happy path: Twenty clients add notes at once, and every client holds every note within 5 seconds.
- Failure path: A client misses notes, or the rate cap closes a normal client. The run fixes the cause.

## Acceptance Criteria

1. Twenty clients on one board converge and see each other.
2. With 20 people in range, links stay mutual and within the cap.
