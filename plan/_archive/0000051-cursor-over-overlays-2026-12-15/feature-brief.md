---
title: "Feature Brief - 0000051-cursor-over-overlays"
summary: "A cursor over a board overlay stays visible to others."
---
# Feature Brief - Cursor over overlays

## Business Goal

A cursor over the note editor vanishes for others.

## Features

- US-001: As a person on a board, I want to see a peer's cursor over their editor, so that I know where they work.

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

- The board view reads pointer moves and leaves on the board host.
- Drags stay on the canvas.

### Out of Scope

- Touch gestures.
- Cursor shapes.

### Deferred

Nothing deferred.

## Non-Functional Requirements

- The cursor still goes when the pointer leaves the board

## Scenario Paths

- Happy path: A person moves the pointer onto the open editor. Others still see the cursor there.
- Failure path: The pointer leaves the board. Others see the cursor go.

## Acceptance Criteria

1. A cursor over a board overlay stays visible to others.
