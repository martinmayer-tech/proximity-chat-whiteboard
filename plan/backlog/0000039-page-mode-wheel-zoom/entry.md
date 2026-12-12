---
title: "Backlog Entry: 0000039 - Page-mode wheel zoom"
summary: "A discovered-but-out-of-scope item deferred for pickup at a future discovery run."
status: "open"
priority: "low"
theme: "polish"
---
# Backlog Entry: 0000039 - Page-mode wheel zoom

**Source feature:** none (bug hunt, ADR-0025)

**Source phase:** P0

**Deferral source:** minor finding

**Date filed:** 2026-12-12

---

## Problem

A wheel event with `deltaMode` 2 (page) carries a `deltaY` near 1. `board-input.ts` scales it by 1, so the zoom step is about 0.01 and the board barely zooms.

## Suggested Action

Scale page-mode deltas by the viewport height, as line-mode deltas use a line height.

## Why Deferred

Few devices send page-mode wheel events.
