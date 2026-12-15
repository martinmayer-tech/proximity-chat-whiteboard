---
title: "Feature Brief - 0000048-http-edge-answers"
summary: "Every edge request under `/api/` gets the documented JSON answer, and no answer gets cached."
---
# Feature Brief - HTTP edge answers

## Business Goal

Edge requests reach Hocuspocus or get answers that the spec doesn't name.

## Features

- US-001: As an agent author, I want a JSON answer to a wrong upgrade, so that my client reports a clear error.
- US-002: As an agent author behind a proxy, I want absolute-form requests routed, so that my calls work.
- US-003: As an operator, I want no cache to keep health or refusal answers, so that clients see the current state.
- US-004: As an agent author, I want the spec to list every answer, so that my client handles each one.

## Target Architecture

### Components

`sync-server`.

### Data Ownership

No change.

### Integration Points

None new.

## Stack

Unchanged.

## Scope Boundaries

### In Scope

- A JSON 404 for an upgrade on any `/api/` path other than the event stream.
- The path of an absolute-form request line.
- `Cache-Control: no-store` on `/healthz` and on upgrade refusals.
- 415 on the note writes in `openapi.yaml`.

### Out of Scope

- Board sync on the root path.
- New routes.

### Deferred

Nothing deferred.

## Non-Functional Requirements

- The board WebSocket on the root path still upgrades

## Scenario Paths

- Happy path: A client asks for an upgrade on the notes path. It gets 404 `not-found` as JSON with `no-store`.
- Failure path: An absolute-form request names a host. The server reads its path and routes it as usual.

## Acceptance Criteria

1. An upgrade on an `/api/` path other than the event stream gets 404 JSON.
2. An absolute-form request line routes by its path.
3. `/healthz` and upgrade refusals send `Cache-Control: no-store`.
4. The note writes list 415 in `openapi.yaml`.
