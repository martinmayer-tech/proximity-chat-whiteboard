---
title: "Feature Brief - 0000075-credential-renewal"
summary: "The page fetches fresh TURN credentials before they expire and applies them to live links."
---
# Feature Brief - Credential renewal

## Business Goal

A TURN credential lasts one hour by default. A relayed call that outlives it can lose its relay when the browser next refreshes the allocation.

## Features

- US-001: As a person on a long relayed call, I want the page to renew relay credentials, so that my call stays up.

## Target Architecture

### Components

`canvas-web` voice and the relay suite.

### Data Ownership

No change.

### Integration Points

- The page calls `GET /api/v1/turn-credentials` again before `expiresAt`.

## Stack

Unchanged.

## Scope Boundaries

### In Scope

- A renewal timer in voice, and `setConfiguration` on each live link.
- A relay run whose call outlives its first credential.

### Out of Scope

- Server changes.
- ICE restarts.

### Deferred

Nothing deferred.

## Acceptance Criteria

- AC-001: Before a fetched credential expires, voice fetches a new one and applies it to every live link. A failed fetch keeps the old servers and tries again.
- AC-002: A relay-only call stays connected and keeps receiving audio past the expiry of its first credential.
