---
title: "Feature Brief - 0000066-keycloak-feature-tests"
summary: "The token panel, offline copy, own-tab voice skip, and signed-in voice each pass a test against a real Keycloak."
---
# Feature Brief - Keycloak feature tests

## Business Goal

Four signed-in features lack a real Keycloak test.

## Features

- US-001: As a signed-in person, I want the token panel to work with my real sign-in, so that agents can join my boards.
- US-002: As a person who signs out on a shared computer, I want my offline copy gone, so that the next person can't read it.
- US-003: As a signed-in person with two tabs, I want voice with others but not with my own tab, so that I hear no echo.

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

- Four more test users in the sign-in suite setup.
- An agent token secret for the suite's sync server.
- Tests for the token panel, offline copy, and signed-in voice.

### Out of Scope

- Production code changes, unless a test finds a fault.
- Firefox and Safari.

### Deferred

Nothing deferred.

## Non-Functional Requirements

- Each test uses its own Keycloak users

## Scenario Paths

- Happy path: A signed-in person issues a token in the panel. The token reads the board through the API.
- Failure path: The person revokes the token. The API refuses it.

## Acceptance Criteria

1. A real sign-in issues and revokes a token through the panel.
2. The offline copy carries the Keycloak subject, and sign-out deletes it.
3. Signed-in people link voice with each other but not with their own tabs.
