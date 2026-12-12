---
title: "Feature Brief - 0000045-startup-settings"
summary: "Empty or malformed settings stop startup or fall back to the documented default, in sync-server and the canvas-web build."
---
# Feature Brief - Startup settings

## Business Goal

Operators expect a blank setting to mean its documented default, and a bad one to stop startup. Today a blank `HOST` opens the server on every interface, and a blank `PORT` picks a random port. A bad issuer starts a server that refuses every person.

## Features

- US-001: As an operator, I want blank `PORT` and `HOST` to mean their defaults, so that the server never opens wider than I set.
- US-002: As an operator, I want a bad issuer to stop startup, and a trailing slash to work.
- US-003: As an operator, I want blank build settings to mean their defaults, and the image to take a sync URL.

## Target Architecture

### Components

`sync-server` and `canvas-web`.

### Data Ownership

No change.

### Integration Points

None new.

## Stack

Unchanged.

## Scope Boundaries

### In Scope

- A settings module in `sync-server` that treats blank as unset and checks each value.
- An issuer check that accepts the issuer with or without a trailing slash.
- Build settings in `canvas-web` that treat blank as unset.
- A `VITE_SYNC_URL` build argument in the `canvas-web` Dockerfile.

### Out of Scope

- New settings.
- The `frame-src` rule (backlog 0000052).

### Deferred

Nothing deferred.

## Non-Functional Requirements

- No blank setting widens what the server listens on.

## Scenario Paths

- Happy path: an operator leaves `HOST` blank, and the server listens on 127.0.0.1:1234.
- Failure path: an operator sets `OIDC_ISSUER` without a scheme. Startup stops with a message that names `OIDC_ISSUER`.

## Acceptance Criteria

1. Blank `PORT` and `HOST` give 1234 and 127.0.0.1, and a `PORT` that isn't a number stops startup.
2. An issuer without `http` or `https` stops startup. A token passes whether or not the setting ends in a slash.
3. Blank `VITE_SYNC_URL` and `VITE_OIDC_CLIENT_ID` give their defaults, and the Dockerfile passes `VITE_SYNC_URL` to the build.
