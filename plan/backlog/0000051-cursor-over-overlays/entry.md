---
title: "Backlog Entry: 0000051 - Cursor over overlays"
summary: "A discovered-but-out-of-scope item deferred for pickup at a future discovery run."
status: "open"
priority: "low"
theme: "polish"
---
# Backlog Entry: 0000051 - Cursor over overlays

**Source feature:** none (bug hunt pass 2, ADR-0028)

**Source phase:** P0

**Deferral source:** low impact or plausible finding

**Date filed:** 2026-12-12

---

## Problem

A person's cursor disappears for others while it hovers the note editor or the delete button, and their voice listener jumps to the view centre.

## Suggested Action

Listen for pointer moves and leaves on the board host element, not the canvas.

## Why Deferred

The gap lasts only while the pointer sits over an overlay.
