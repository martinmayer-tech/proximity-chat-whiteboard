---
title: "Feature Brief - 0000056-timing-checks"
summary: "The canvas-web timing tests warm up and take the best of several rounds, so runner noise no longer fails CI."
---
# Feature Brief - Timing checks

## Business Goal

A shared CI runner sometimes pauses a test for a moment. A cold, single timed loop then fails a limit that the code meets. Three failed CI runs each needed a manual re-run.

## Features

- US-001: As a maintainer, I want timing tests that ignore runner pauses, so that CI fails only on real slowdowns.

## Target Architecture

### Components

`canvas-web`.

### Data Ownership

No change.

### Integration Points

None new.

## Stack

Unchanged.

## Scope Boundaries

### In Scope

- A test helper that warms a function up and returns the best average of several timed rounds.
- The three timing tests use the helper with their current limits.

### Out of Scope

- New limits.
- Timing checks in other components.

### Deferred

Nothing deferred.

## Non-Functional Requirements

- Each timing test keeps its current limit

## Scenario Paths

- Happy path: A runner pauses during one timed round. The helper keeps the fastest round, and the test passes.
- Failure path: A change makes a function slow in every round. The best round still passes the limit, and the test fails.

## Acceptance Criteria

1. Timing tests warm up and keep the best of several rounds, with their current limits.
