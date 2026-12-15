---
title: "Requirement: REQ-001 - Pixel ratio watch"
summary: "A watcher reports each device pixel ratio change."
status: "active"
version: "0.50.0"
---
# Requirement: REQ-001 - Pixel ratio watch

**Feature:** 0000050-pixel-ratio-and-text-zoom
**Source:** US-001
**Priority:** must-have

## User Story

As a person who zooms the browser, I want the board redrawn at the new ratio, so that it stays sharp.

## Functional Requirements
- `watchPixelRatio` calls back with the new ratio on each change.
- The board view resizes the renderer at that ratio.

## Acceptance Criteria
- [ ] AC-1: A ratio change reaches the board
  - Given a watcher on a window
  - When the device pixel ratio changes
  - Then the watcher calls back with the new ratio
- [ ] AC-2: The watcher stops
  - Given a stopped watcher
  - When the ratio changes
  - Then the watcher calls nothing

## Non-Functional Requirements
- None.

## Dependencies
- None.

## Input Validation

- [ ] Input source: none, local pointer events
- [ ] Allowed character pattern: none
- [ ] maximum length: none
- [ ] Failure behaviour: none
- [ ] Logging policy: none
