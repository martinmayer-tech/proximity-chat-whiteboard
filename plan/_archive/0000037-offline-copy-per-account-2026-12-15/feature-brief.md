---
title: "Feature Brief - 0000037-offline-copy-per-account"
summary: "Each account reads only its own offline copy, and sign-out deletes that account's copies."
---
# Feature Brief - Offline copy per account

## Business Goal

A shared browser can show one account's cached notes to the next account.

## Features

- US-001: As a person on a shared browser, I want my own offline copy, so that no one else's cached notes show on my board.
- US-002: As a person on a shared browser, I want sign-out to delete my offline copies, so that the next person can't read them.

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

- An offline copy name that holds the account's subject and the board name.
- Deletion of the account's copies and any copies from earlier versions at sign-out.

### Out of Scope

- Encryption of the offline copy.
- Moving copies from earlier versions to the new names.

### Deferred

Nothing deferred.

## Non-Functional Requirements

- A signed-in page never opens a copy named for another account

## Scenario Paths

- Happy path: Person A signs out. Person B signs in on the same browser and sees only B's copy and the server's notes.
- Failure path: The browser can't list its databases. Sign-out then deletes the copies of the open board and goes on.

## Acceptance Criteria

1. The offline copy name holds the account's subject and the board name.
2. Sign-out deletes the account's copies and copies from earlier versions, then redirects.
