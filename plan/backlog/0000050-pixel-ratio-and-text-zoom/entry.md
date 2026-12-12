---
title: "Backlog Entry: 0000050 - Pixel ratio and text zoom"
summary: "A discovered-but-out-of-scope item deferred for pickup at a future discovery run."
status: "open"
priority: "low"
theme: "polish"
---
# Backlog Entry: 0000050 - Pixel ratio and text zoom

**Source feature:** none (bug hunt pass 2, ADR-0028)

**Source phase:** P0

**Deferral source:** low impact or plausible finding

**Date filed:** 2026-12-12

---

## Problem

The board keeps its first device pixel ratio, so browser zoom or a move to another monitor blurs it. Note text also blurs at high zoom.

## Suggested Action

Watch for ratio changes and resize the renderer, and scale text resolution with zoom.

## Why Deferred

The board still works, and only sharpness suffers.
