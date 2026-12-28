---
title: "Backlog Entry: 0000101 - Cursor redraw cost"
summary: "Each cursor move from any person redraws every cursor."
status: "open"
priority: "low"
theme: "performance"
---
# Backlog Entry: 0000101 - Cursor redraw cost

**Source feature:** 0000098-audit-fixes

**Source phase:** P0

**Deferral source:** discovered mid-flight

**Date filed:** 2026-12-26

---

## Problem

Each cursor move from any person redraws every cursor. The pairing of voices is gone since the move to the proximity service (ADR-0103).

## Suggested Action

Redraw only the cursors that the change event names, at most once per frame.

## Why Deferred

The 20-person load check passes today.
