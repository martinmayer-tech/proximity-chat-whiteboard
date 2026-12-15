---
title: "Feature Brief - 0000065-voice-test-limits"
summary: "The two voice tests keep their limits, and one slow read on a busy runner no longer fails CI."
---
# Feature Brief - Voice test limits

## Business Goal

A busy CI runner can fail two voice tests that the code passes, which blocks merges.

## Features

- US-001: As a maintainer, I want voice tests that ignore one slow read, so that CI fails only on real faults.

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

- A helper that takes up to three reads and stops at the first one within its limit.
- The zoom level check and the range link check use the helper with their current limits.

### Out of Scope

- Changes to the voice code.
- Looser limits.

### Deferred

Nothing deferred.

## Non-Functional Requirements

- Each voice test keeps its limit: 1 dB for zoom and 3 s for a link

## Scenario Paths

- Happy path: A runner pauses during one read. The next read falls within the limit, and the test passes.
- Failure path: The code breaks a limit. All three reads miss it, and the test fails with the closest read.

## Acceptance Criteria

1. The voice tests retry a read up to three times against their current limits.
