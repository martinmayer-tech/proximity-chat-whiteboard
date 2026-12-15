---
title: "Feature Brief - 0000039-page-mode-wheel-zoom"
summary: "Page-mode wheel events zoom the board by a full step."
---
# Feature Brief - Page-mode wheel zoom

## Business Goal

A page-mode wheel barely zooms the board.

## Features

- US-001: As a person with a page-mode wheel, I want the wheel to zoom the board, so that I can zoom at all.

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

- `wheelSteps` scales page-mode deltas by the view height.
- The board view passes its height.

### Out of Scope

- Horizontal wheel deltas.
- Pinch gestures.

### Deferred

Nothing deferred.

## Non-Functional Requirements

- Pixel and line wheel steps stay the same

## Scenario Paths

- Happy path: A person scrolls one page with a page-mode wheel. The board zooms by the largest step.
- Failure path: A pixel-mode wheel scrolls. The step stays as before.

## Acceptance Criteria

1. Page-mode wheel deltas scale by the view height.
