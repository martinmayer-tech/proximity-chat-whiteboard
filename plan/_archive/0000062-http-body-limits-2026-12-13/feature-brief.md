---
title: "Feature Brief - 0000062-http-body-limits"
summary: "An oversized body always gets 413, and the text limit names its unit in the spec and the agent tools."
---
# Feature Brief - HTTP body limits

## Business Goal

Clients can't tell an oversized body from a network fault, and a spec-valid text can fail.

## Features

- US-001: As an agent author, I want an oversized body to get 413, so that my agent can tell it from a network fault.
- US-002: As an API client author, I want the text limit to name its unit, so that a spec-valid text never fails.

## Target Architecture

### Components

`sync-server`, `agent-mcp`.

### Data Ownership

No change.

### Integration Points

None new.

## Stack

Unchanged.

## Scope Boundaries

### In Scope

- A body reader that discards the rest of an oversized body, then answers 413.
- A drain cap of 1 MiB, past which the server closes the connection.
- The UTF-16 unit in the `openapi.yaml` text fields and the agent tool text field.

### Out of Scope

- A code point limit in `board-model`.
- Streaming bodies.

### Deferred

Nothing deferred.

## Non-Functional Requirements

- Every oversized body up to 1 MiB gets 413, in 20 tries of 20 in a test

## Scenario Paths

- Happy path: An agent sends a note of 20 KB. The server answers 413 `body-too-large`, and the next call on the connection works.
- Failure path: A client sends 5 MiB. The server reads 1 MiB, then closes the connection.

## Acceptance Criteria

1. Every oversized body up to 1 MiB gets 413, and the connection stays usable.
2. The spec and the agent tools say note text counts UTF-16 code units, and the server keeps that count.
