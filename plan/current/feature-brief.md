---
title: "Feature Brief - 0000064-voice-rebuild-gain"
summary: "A rebuilt link plays at its range gain at once, and a closed link's queued signals never go out."
---
# Feature Brief - Voice rebuild gain

## Business Goal

After a link rebuild, a person can hear silence from a near peer, and stale signals can stall the new link.

## Features

- US-001: As a person in voice, I want a rebuilt link to play at once, so that a near peer never goes silent.
- US-002: As a person in voice, I want a closed link's signals dropped, so that a stale offer never stalls the new link.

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

- A voice placement when a signal opens a link.
- Pacer entries keyed by peer, and a drop when a link closes.

### Out of Scope

- ICE restarts.
- Changes to the pacing rate.

### Deferred

Nothing deferred.

## Non-Functional Requirements

- A rebuilt link gets its range gain before its first track plays

## Scenario Paths

- Happy path: A link fails, and the peer sends a fresh offer. The new link plays the peer at its range gain.
- Failure path: A link closes with signals still queued. The pacer drops them, and the peer never sees them.

## Acceptance Criteria

1. A link that a fresh offer rebuilds gets its range gain with no awareness change.
2. The pacer drops a peer's queued signals when its link closes.
