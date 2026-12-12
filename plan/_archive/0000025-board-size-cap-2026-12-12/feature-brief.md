---
title: "Feature Brief - 0000025-board-size-cap"
summary: "sync-server refuses an update that would grow a board past 4 MiB, so one board can't fill the database."
---
# Feature Brief - Board size cap

## Business Goal

The next goal in the north star asks for a size cap on stored boards before a hosted deployment. Today a client can grow one board without limit across many small messages, and the growth reaches PostgreSQL (S-103).

## Features

- US-001: As an operator, I want each board capped in size, so that one client can't fill the database.
- US-002: As a person on a full board, I want to still delete and edit content, so that I can make room.

## Target Architecture

### Components

`sync-server` only. `limits.ts` gains the size check. `server.ts` calls it from the `beforeSync` hook.

### Data Ownership

No change. `sync-server` owns each board document and its stored state.

### Integration Points

None new.

## Stack

Unchanged. Hocuspocus 4.10 and Yjs 13.

## Scope Boundaries

### In Scope

- A cap of 4 MiB on a board's encoded state.
- A refusal that closes the connection with reason `board-too-large`, and one log line per connection.
- Updates that do not grow a full board still apply.

### Out of Scope

- A banner for the refusal in `canvas-web` (row 14).
- A per-person quota across boards.

### Deferred

Nothing deferred.

## Non-Functional Requirements

- A stored board never passes 4 MiB.
- The check adds under 1 ms per update while a board stays under 3 MiB.

## Scenario Paths

- Happy path: a board under the cap takes every update as before.
- Failure path: an update would grow a board past the cap. The server refuses it, logs it, and closes that connection.

## Acceptance Criteria

1. An update that would grow a board past the cap does not apply, and the connection closes with reason `board-too-large`.
2. An update on a full board that does not grow it applies.
3. Updates under the cap apply as before, and the existing sync tests pass.
