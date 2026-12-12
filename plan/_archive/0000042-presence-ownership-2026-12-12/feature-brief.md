---
title: "Feature Brief - 0000042-presence-ownership"
summary: "Each awareness client id belongs to one connection, malformed states drop quietly, and agents stay out of voice."
---
# Feature Brief - Presence ownership

## Business Goal

People trust that a named cursor and voice belong to that person. Today any signed-in person can take over another's presence and send voice signals in their name. An agent can also join voice and hear people. Each gap breaks that trust.

## Features

- US-001: As a person on a board, I want my presence and voice signals to stay mine, so that no one can pose as me.
- US-002: As an operator, I want malformed presence to drop quietly, without stack traces in the log.
- US-003: As a person in voice, I want agents to stay out of voice, so that an agent never hears me.

## Target Architecture

### Components

`sync-server` and `board-model`.

### Data Ownership

No change. `sync-server` owns awareness state.

### Integration Points

None new.

## Stack

Unchanged.

## Scope Boundaries

### In Scope

- A check that refuses a client id held by another connection on the board.
- A type check in `stampPresence` for states that aren't plain objects.
- A stamp that sets `voice` to null for agents.

### Out of Scope

- The colour check in `readPresence` (backlog 0000053).
- Voice limits for people (row 0000036).

### Deferred

Nothing deferred.

## Non-Functional Requirements

- No awareness message can make the server print a stack trace.

## Scenario Paths

- Happy path: Alice moves her cursor, and Carol sees Alice's name on it.
- Failure path: Mallory sends an awareness state with Alice's client id. The server drops it, and Carol still sees Alice.

## Acceptance Criteria

1. A connection can't set, clear, or sign signals with a client id that another connection on the board holds.
2. A state that isn't a plain object drops as malformed, and the connection stays open.
3. An agent's presence always has `voice` set to null, and no signal reaches or leaves an agent.
