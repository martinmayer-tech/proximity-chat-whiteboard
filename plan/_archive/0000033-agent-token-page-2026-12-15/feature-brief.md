---
title: "Feature Brief - 0000033-agent-token-page"
summary: "People issue and revoke agent tokens from a panel in `canvas-web`."
---
# Feature Brief - Agent token page

## Business Goal

People need a command-line tool to manage agent tokens.

## Features

- US-001: As a person on the board page, I want my browser to reach the token routes, so that the page can manage tokens.
- US-002: As a signed-in person, I want to issue and revoke agent tokens on the page, so that I need no other tool.

## Target Architecture

### Components

`sync-server`, `canvas-web`.

### Data Ownership

No change.

### Integration Points

None new.

## Stack

Unchanged.

## Scope Boundaries

### In Scope

- Cross-origin answers on the token routes for allowed origins.
- A token client and panel in `canvas-web`.
- The sync HTTP origin in the page's `connect-src`.

### Out of Scope

- Token editing.
- Board pickers beyond a typed list.

### Deferred

Nothing deferred.

## Non-Functional Requirements

- The panel shows a new token once and never stores it

## Scenario Paths

- Happy path: A signed-in person opens the panel and issues a token. The panel shows it once with a copy button.
- Failure path: The server refuses the request. The panel names the refusal.

## Acceptance Criteria

1. The token routes answer preflight and allow listed origins.
2. A token client and panel in `canvas-web` list, issue, and revoke tokens.
