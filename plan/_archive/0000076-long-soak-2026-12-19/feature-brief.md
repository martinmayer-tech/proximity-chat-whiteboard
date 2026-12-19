---
title: "Feature Brief - 0000076-long-soak"
summary: "A separate CI job soaks one board with 100 clients for 10 minutes against PostgreSQL."
---
# Feature Brief - Long soak

## Business Goal

The soak runs 60 clients for 3 minutes. A slow leak or a stalled store loop can hide in that window.

## Features

- US-001: As an operator, I want a long soak at the top client count, so that slow leaks show before release.

## Target Architecture

### Components

`sync-server` soak and CI.

### Data Ownership

No change.

### Integration Points

- A CI job with its own PostgreSQL service.

## Stack

Unchanged.

## Scope Boundaries

### In Scope

- A `long-soak` CI job at 100 clients for 600 seconds.
- A run of the same soak on this host as evidence.

### Out of Scope

- Soak code changes beyond what the long run needs.

### Deferred

Nothing deferred.

## Acceptance Criteria

- AC-001: CI runs the soak in its own job with 100 clients for 600 seconds against PostgreSQL.
- AC-002: The long soak passes its heap and store checks.
