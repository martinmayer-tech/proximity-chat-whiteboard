---
title: "Feature Brief - 0000070-short-lived-turn-credentials"
summary: "sync-server mints expiring TURN credentials, and the page fetches them before it joins voice."
---
# Feature Brief - Short-lived TURN credentials

## Business Goal

The page carries a static TURN password in its build. Anyone who loads the page can read it and use the relay. A public host needs credentials that expire.

## Features

- US-001: As someone hosting the whiteboard, I want sync-server to mint expiring TURN credentials, so that a leaked credential stops working soon.
- US-002: As a person joining voice, I want the page to fetch fresh credentials, so that my call still reaches the relay.

## Target Architecture

### Components

`sync-server` and `canvas-web`.

### Data Ownership

No change. sync-server derives each credential and stores none.

### Integration Points

- New route `GET /api/v1/turn-credentials` on `sync-server`.
- coturn `use-auth-secret` mode shares `TURN_SECRET` with `sync-server`.

## Stack

Unchanged.

## Scope Boundaries

### In Scope

- The credential route and its settings.
- The page fetch on voice join, with fallback to `VITE_ICE_SERVERS`.
- Compose and the relay suite on the shared secret.

### Out of Scope

- TLS on the relay.
- Credential renewal during a call. A live allocation keeps working after the credential expires.

### Deferred

Nothing deferred.

## Acceptance Criteria

- AC-001: With `TURN_SECRET` set, a signed-in request gets a username of `{expiry}:{userId}` and an HMAC-SHA1 credential. Without it, the route answers 503.
- AC-002: The page fetches credentials on voice join and uses them. On any failure it keeps the static servers.
- AC-003: The relay suite connects through coturn with minted credentials and no static password.
