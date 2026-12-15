---
title: "Feature Brief - 0000053-presence-colour-check"
summary: "A presence state reads only with a colour from `USER_COLOURS`."
---
# Feature Brief - Presence colour check

## Business Goal

A malformed presence colour can reach the page's drawing code.

## Features

- US-001: As a person on a board, I want only listed colours in presence, so that no peer injects text into drawing.

## Target Architecture

### Components

`board-model`.

### Data Ownership

No change.

### Integration Points

None new.

## Stack

Unchanged.

## Scope Boundaries

### In Scope

- A colour check in `readPresence` against `USER_COLOURS`.

### Out of Scope

- Note colours.
- The colour list itself.

### Deferred

Nothing deferred.

## Non-Functional Requirements

- A stamped presence still reads unchanged

## Scenario Paths

- Happy path: `sync-server` stamps a presence with a listed colour. Peers read it unchanged.
- Failure path: A state carries `red;}`. `readPresence` returns `undefined`, and the page drops it quietly.

## Acceptance Criteria

1. `readPresence` accepts only colours from `USER_COLOURS`.
