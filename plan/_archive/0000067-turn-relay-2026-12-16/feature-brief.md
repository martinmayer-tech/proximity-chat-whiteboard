---
title: "Feature Brief - 0000067-turn-relay"
summary: "Compose runs an optional TURN server, and a test proves calls connect through the relay alone."
---
# Feature Brief - TURN relay

## Business Goal

Voice fails for people whose networks block direct paths.

## Features

- US-001: As someone hosting the whiteboard, I want to force relay paths, so that I can test the relay and hide addresses.
- US-002: As a person on a blocked network, I want my call to connect through the relay, so that I can talk.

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

- An optional coturn service in Compose.
- A `VITE_ICE_POLICY` setting that can force relay paths.
- The path type in voice stats.
- A relay suite in CI.

### Out of Scope

- Short-lived TURN credentials from the server.
- TLS on the relay.

### Deferred

Nothing deferred.

## Non-Functional Requirements

- Without the setting, voice keeps every path type

## Scenario Paths

- Happy path: Two people whose direct path fails connect through the relay.
- Failure path: The relay is down. Voice shows the link as failed and rebuilds it.

## Acceptance Criteria

1. `VITE_ICE_POLICY` sets the ICE transport policy, and stats report the path type.
2. Two pages limited to relay paths connect and receive audio through coturn.
