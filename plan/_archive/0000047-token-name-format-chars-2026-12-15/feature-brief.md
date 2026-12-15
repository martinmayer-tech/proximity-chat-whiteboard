---
title: "Feature Brief - 0000047-token-name-format-chars"
summary: "A token name holds only visible text, so no agent name can reorder or hide its letters."
---
# Feature Brief - Token name format characters

## Business Goal

A token name can make an agent look like a person on the board.

## Features

- US-001: As a person on a board, I want agent names to show as written, so that no agent can pose as someone else.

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

- Refusal of format, surrogate, line separator, and paragraph separator characters in token names.

### Out of Scope

- Names of tokens issued before this release.
- Person names from the sign-in provider.

### Deferred

Nothing deferred.

## Non-Functional Requirements

- Names in other scripts and plain emoji still pass

## Scenario Paths

- Happy path: A person names a token `Build bot`. The issue succeeds.
- Failure path: A person names a token with a right-to-left override. The issue answers 400.

## Acceptance Criteria

1. The token request refuses names with control, format, surrogate, or separator characters.
