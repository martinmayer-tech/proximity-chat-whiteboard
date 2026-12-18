---
title: "Feature Brief - 0000072-board-soak-test"
summary: "60 clients edit one board for 3 minutes, with steady memory and stores."
---
# Feature Brief - Board soak test

## Business Goal

The 20-client load check lasts seconds. Nothing shows that a busy board stays healthy over minutes.

## Features

- US-001: As someone hosting the whiteboard, I want a soak test of a busy board, so that I trust its memory and stores.

## Target Architecture

### Components

`sync-server` tests and CI only.

### Data Ownership

No change.

### Integration Points

None new.

## Stack

Unchanged.

## Scope Boundaries

### In Scope

- A soak suite with its own Vitest config and a `soak` script.
- `SOAK_CLIENTS` and `SOAK_SECONDS` settings, default 60 clients and 180 seconds.
- A CI step in the `unit` job.

### Out of Scope

- Browser pages in the soak. Row 0000073 covers real browsers.
- Server tuning. The soak measures and reports.

### Deferred

Nothing deferred.

## Acceptance Criteria

- AC-001: All clients converge on the same notes within 10 seconds after the edits stop, and no socket closes.
- AC-002: The heap after a forced collection grows at most 25% or 32 MiB, whichever is larger, from the 60-second sample to the end.
- AC-003: No store fails, every 30-second window holds a store, and the stored state matches the clients.
