---
title: "Feature Brief - 0000054-voice-same-user-tabs"
summary: "Voice skips peers that share the person's own user id."
---
# Feature Brief - Voice same user tabs

## Business Goal

A person with two tabs hears their own voice echo.

## Features

- US-001: As a person with two tabs, I want no call between my tabs, so that I hear no echo.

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

- `voicePeers` skips peers with the own user id.
- The voice mesh takes the own user id from the sync.

### Out of Scope

- A choice of which tab carries the call.
- Other awareness features.

### Deferred

Nothing deferred.

## Non-Functional Requirements

- Anonymous people keep their voice calls

## Scenario Paths

- Happy path: A person opens two tabs on one board. The tabs open no call to each other.
- Failure path: Two anonymous people share a board. Their calls stay open.

## Acceptance Criteria

1. Voice skips peers that share the own user id.
