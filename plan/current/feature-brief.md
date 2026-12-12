---
title: "Feature Brief - 0000029-bundle-split"
summary: "The canvas-web build splits its libraries into cacheable chunks, none over 500 kB."
---
# Feature Brief - Bundle split

## Business Goal

The next goal in the north star asks for a bundle split. Today the `canvas-web` build ships one 752 kB entry chunk, and Vite warns on every build. Any app change makes browsers fetch the libraries again.

## Features

- US-001: As a person who opens a board, I want library chunks, so that a new release fetches only changed code.
- US-002: As a maintainer, I want a test to fail when a chunk passes 500 kB, so that the bundle can't grow back unseen.

## Target Architecture

### Components

`canvas-web` only. `vite.config.ts` gains Rolldown `codeSplitting` groups. A unit test builds the page and checks the chunks.

### Data Ownership

No change.

### Integration Points

None new.

## Stack

Unchanged. Vite 8.4 with Rolldown, PixiJS 8.23, and React 19.

## Scope Boundaries

### In Scope

- Library chunks for React, the sync libraries, and the sign-in library.
- A 500 kB limit per chunk, checked in a test.
- A check that the split page still draws and syncs under the Content-Security-Policy.

### Out of Scope

- Loading the sign-in library only when sign-in is on. That changes `auth.ts` and its start order.
- Service worker caching.

### Deferred

Nothing deferred.

## Non-Functional Requirements

- No built JavaScript chunk passes 500 kB before compression.
- The PixiJS renderers stay in chunks that load on demand.

## Scenario Paths

- Happy path: the browser loads the entry chunk and its library chunks, and the board draws and syncs.
- Failure path: a new import pushes a chunk past 500 kB. The bundle test fails and names the chunk.

## Acceptance Criteria

1. The build emits separate chunks for React, the sync libraries, and the sign-in library, and no JavaScript chunk passes 500 kB.
2. The built page preloads no PixiJS renderer chunk.
3. The built page draws a note and syncs it under its Content-Security-Policy, with no policy violations.
