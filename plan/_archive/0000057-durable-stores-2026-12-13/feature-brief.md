---
title: "Feature Brief - 0000057-durable-stores"
summary: "An edit whose store fails during a database outage stores once the database returns, and a stop that can't store exits non-zero with a JSON log."
---
# Feature Brief - Durable stores

## Business Goal

A short PostgreSQL outage loses edits today, even after the database returns, and a stop during one reports success. Operators need edits to survive a short outage and a failed stop to show as a failure.

## Features

- US-001: As a person on a board, I want my edit to store after a short database outage, so that it survives the outage.
- US-002: As an operator, I want a stop that can't store a board to fail, so that I know the server lost edits.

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

- A board whose last store failed stays loaded until a store succeeds.
- A timer retries failed stores.
- A stop names the boards it could not store and exits 1.

### Out of Scope

- A store queue that survives a process crash.
- Storage of agent token records.

### Deferred

Nothing deferred.

## Non-Functional Requirements

- A failed store never drops the board from memory while the server runs

## Scenario Paths

- Happy path: PostgreSQL stops for 3 seconds during an edit. The edit stores within 5 seconds of its return, and the last person then leaves.
- Failure path: PostgreSQL stays down during a stop. The server logs `boards not stored` as JSON and exits 1.

## Acceptance Criteria

1. A board whose store failed stays loaded and stores once the store works again.
2. A stop that can't store a board names it and exits 1.
