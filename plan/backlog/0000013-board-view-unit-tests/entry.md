---
title: "Backlog Entry: 0000013 - Unit tests for the board view"
summary: "A discovered-but-out-of-scope item deferred for pickup at a future discovery run."
status: "open"
priority: "low"
theme: "quality"
---
# Backlog Entry: 0000013 - Unit tests for the board view

**Source feature:** 0000001-shared-canvas-skeleton

**Source phase:** P2

**Deferral source:** tech debt

**Date filed:** 2026-12-11

---

## Problem

`src/canvas-web/src/board-view.ts` has no unit tests. The Playwright suite alone covers drag, edit, and the banner. `drawNote` also rebuilds every note on each document update.

## Suggested Action

Extract hit testing and drag state into pure functions with Vitest tests, and update only changed notes.

## Why Deferred

The end-to-end suite covers the behaviour, and the board stays small in this feature.
