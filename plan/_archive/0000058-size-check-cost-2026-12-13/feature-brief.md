---
title: "Feature Brief - 0000058-size-check-cost"
summary: "Typing on a board near the size cap costs little, so no board stalls the server."
---
# Feature Brief - Size check cost

## Business Goal

One person typing on a large board stalls every board on the server today. People on other boards wait seconds for each edit. The cap must hold without a full measure on each keystroke.

## Features

- US-001: As a person on a quiet board, I want my edits to arrive fast while someone types on a large board elsewhere.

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

- After a measure, the weighted estimate grows from the measured size, and the next measure waits until it reaches the cap.
- A test hook that counts measures.

### Out of Scope

- A cheaper measure.
- Rate caps on document updates.

### Deferred

Nothing deferred.

## Non-Functional Requirements

- Past 3/4 of the cap, 200 keystrokes cost at most 2 measures while the board has room

## Scenario Paths

- Happy path: A person types on a board at 85% of the cap. The server measures once, then accepts the keystrokes on the estimate.
- Failure path: A person types on a board within a few bytes of the cap. The server measures each update and refuses the one that would pass the cap.

## Acceptance Criteria

1. Past 3/4 of the cap, the server measures only when the estimate would pass the cap, and the cap still holds.
