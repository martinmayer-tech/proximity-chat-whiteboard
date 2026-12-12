---
title: "Feature Brief - 0000036-voice-link-recovery"
summary: "Voice releases a cancelled microphone, rebuilds failed links, paces its signals under the relay cap, and rejoins after a return from the cache."
---
# Feature Brief - Voice link recovery

## Business Goal

People expect voice to recover on its own and to release the microphone when they leave. Today a cancelled join keeps the microphone on, and a failed link stays silent. A full mesh of 8 links loses set-up signals, and a page back from the cache shows no presence. Each gap breaks the spatial voice the north star promises.

## Features

- US-001: As a person, I want a cancelled join to release my microphone, so that nothing records me after I leave.
- US-002: As a person in voice, I want a failed link to rebuild itself, so that I hear my neighbours again without a rejoin.
- US-003: As a person among 8 close voices, I want every link to connect, so that I hear all of them.
- US-004: As a person who returns to a board page, I want my cursor and voice to show again.

## Target Architecture

### Components

`canvas-web`.

### Data Ownership

No change. Each page owns its own awareness state.

### Integration Points

None new. Signals still go through the `sync-server` relay.

## Stack

Unchanged.

## Scope Boundaries

### In Scope

- A join that stops the new microphone tracks if a leave came during the wait.
- A link rebuild on `failed`, and a fresh link for a new offer on an answered link.
- A catch on every offer step.
- A client pace for outbound signals under the relay cap.
- A presence restore on a `pageshow` from the cache, and a voice link rebuild.

### Out of Scope

- The same user in two tabs (backlog 0000054).
- Any change to the relay cap in `sync-server`.

### Deferred

Nothing deferred.

## Non-Functional Requirements

- No voice step leaves an unhandled promise rejection.
- No page sends more than 50 signals in any 1000 ms window.

## Scenario Paths

- Happy path: a person joins voice beside 8 others, and all 8 links connect.
- Failure path: one link fails. The page closes it and builds a fresh one, and the voice returns.

## Acceptance Criteria

1. A leave during the microphone wait stops the new tracks and leaves voice off.
2. A failed link closes, and the pair builds a fresh one with a new offer and answer.
3. A rejected offer step raises no unhandled rejection.
4. The page sends every queued signal in order, with at most 50 in any 1000 ms window.
5. A return from the cache restores the presence, and voice links rebuild.
