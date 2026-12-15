---
title: "Feature Brief - 0000052-frame-src-self"
summary: "Silent sign-in renewal through an iframe can finish on the page's own origin."
---
# Feature Brief - Frame source self

## Business Goal

A blocked renewal iframe can sign a person out when the refresh token path fails.

## Features

- US-001: As a signed-in person, I want silent renewal to finish, so that I stay signed in.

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

- `'self'` in `frame-src` when sign-in is on.

### Out of Scope

- Other policy directives.
- The `frame-ancestors` header from nginx.

### Deferred

Nothing deferred.

## Non-Functional Requirements

- With sign-in off, `frame-src` stays `'none'`

## Scenario Paths

- Happy path: The refresh token fails. The renewal iframe goes to the sign-in origin and back to the page's origin, and the new token arrives.
- Failure path: Sign-in is off. The policy still allows no frames.

## Acceptance Criteria

1. `frame-src` lists `'self'` and the sign-in origin when sign-in is on.
