---
title: "Feature Brief - 0000044-mcp-client-hardening"
summary: "agent-mcp refuses redirects, maps slow and odd bodies to clear errors, and answers every call before it exits."
---
# Feature Brief - MCP client hardening

## Business Goal

Agents rely on each tool result to say what happened on the board. Today a redirect can report a false success and send the token elsewhere. A slow body, an odd body, or a closed stdin can each hide the real outcome.

## Features

- US-001: As an operator, I want the agent token to reach only the board URL I set.
- US-002: As an agent, I want each failed call to give a clear error code.
- US-003: As an agent host, I want every call answered before the server exits.

## Target Architecture

### Components

`agent-mcp`.

### Data Ownership

No change. `sync-server` owns the notes.

### Integration Points

None new. The client still calls only the four note routes.

## Stack

Unchanged.

## Scope Boundaries

### In Scope

- No redirect following.
- Error mapping for the body read.
- A shape check on each success body.
- A stdin close that waits for running calls.

### Out of Scope

- Retries.
- Changes to the note routes.

### Deferred

Nothing deferred.

## Non-Functional Requirements

- No tool result reports success for a body that doesn't match the route's schema.

## Scenario Paths

- Happy path: an agent lists notes and gets them.
- Failure path: the board URL answers with a redirect. The tool returns `Error: http-302`, and no request goes to the target.

## Acceptance Criteria

1. A redirect gives `http-{status}`, and the client sends nothing to its target.
2. A timeout during the body read gives `unreachable`.
3. A success body that doesn't match its schema gives `bad-response`.
4. A call that runs when stdin closes still gets its reply before the process exits.
