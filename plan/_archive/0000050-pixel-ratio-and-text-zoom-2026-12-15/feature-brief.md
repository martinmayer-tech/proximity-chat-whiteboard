---
title: "Feature Brief - 0000050-pixel-ratio-and-text-zoom"
summary: "The board follows the device pixel ratio, and note text stays sharp at high zoom."
---
# Feature Brief - Pixel ratio and text zoom

## Business Goal

The board blurs after a browser zoom or at high board zoom.

## Features

- US-001: As a person who zooms the browser, I want the board redrawn at the new ratio, so that it stays sharp.
- US-002: As a person zoomed far in, I want sharp note text, so that I can read it.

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

- A pixel ratio watcher that resizes the renderer.
- Note text resolution that grows with zoom, up to a cap.

### Out of Scope

- Grid dot sharpness.
- Text resolution below zoom 1.

### Deferred

Nothing deferred.

## Non-Functional Requirements

- Text resolution stays at or under 8

## Scenario Paths

- Happy path: A person zooms the browser. The board redraws at the new ratio.
- Failure path: A person zooms the board far in. Text resolution stops at the cap.

## Acceptance Criteria

1. A watcher reports each device pixel ratio change.
2. Note text resolution follows the zoom up to a cap.
