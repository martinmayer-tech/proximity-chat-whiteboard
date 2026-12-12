---
title: "Feature Brief - 0000028-failure-messages"
summary: "A refused connection shows a banner that says why, and a board that can't draw says so."
---
# Feature Brief - Failure messages

## Business Goal

The next goal in the north star asks for a banner on a refused connection and a message when WebGL can't start. Today a refused page looks connected, and edits stay on the device with no sign. A board that can't start its renderer shows a blank page.

## Features

- US-001: As a person on a board, I want to see when the server refuses me, so that I know others miss my changes.
- US-002: As a person on a board, I want a message when the board can't draw, so that I know what to try.

## Target Architecture

### Components

`canvas-web` only. `sync.ts` records the refusal reason. A pure function picks the banner text. The board start gains a time limit and an error message.

### Data Ownership

No change.

### Integration Points

None new. The page reads the refusal reasons that `sync-server` already sends.

## Stack

Unchanged. Hocuspocus provider 4, PixiJS 8.23, and React 19.

## Scope Boundaries

### In Scope

- A banner for each refusal reason, which stays for the life of the board page.
- A message when the board renderer fails to start or takes over 10 seconds.
- A message when the WebGL context stops.

### Out of Scope

- A retry button. A reload retries.
- Server-side changes to the refusal reasons.

### Deferred

Nothing deferred.

## Non-Functional Requirements

- The refusal banner shows within 2 seconds of the refusal.
- Each message uses role `alert`, so screen readers announce it.

## Scenario Paths

- Happy path: the page connects, syncs, and shows no banner.
- Failure path: the server refuses the page's origin. The banner names the cause and says changes stay on this device.
- Failure path: the board can't get a drawing context. The page says to close other board tabs and reload.

## Acceptance Criteria

1. A page that the server refuses shows a banner with the cause within 2 seconds, and keeps it.
2. A page that the server accepts shows no banner once connected.
3. A board whose renderer can't start, or whose WebGL context stops, shows a message that says what to do.
