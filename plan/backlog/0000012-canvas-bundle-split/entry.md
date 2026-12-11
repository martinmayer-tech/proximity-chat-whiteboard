---
title: "Backlog Entry: 0000012 - Split the canvas-web bundle"
summary: "A discovered-but-out-of-scope item deferred for pickup at a future discovery run."
status: "open"
priority: "low"
theme: "performance"
---
# Backlog Entry: 0000012 - Split the canvas-web bundle

**Source feature:** 0000001-shared-canvas-skeleton

**Source phase:** P2

**Deferral source:** tech debt

**Date filed:** 2026-12-11

---

## Problem

The `canvas-web` build emits one chunk of about 620 kB, because PixiJS is not code-split.

## Suggested Action

Split PixiJS into its own chunk with the Rolldown `codeSplitting` option, and measure first load.

## Why Deferred

The skeleton has no load-time target. The bundle works on a local stack.
