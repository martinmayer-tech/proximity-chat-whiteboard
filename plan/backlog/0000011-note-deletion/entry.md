---
title: "Backlog Entry: 0000011 - Note deletion"
summary: "A discovered-but-out-of-scope item deferred for pickup at a future discovery run."
status: "open"
priority: "medium"
theme: "board-editing"
---
# Backlog Entry: 0000011 - Note deletion

**Source feature:** 0000001-shared-canvas-skeleton

**Source phase:** P1

**Deferral source:** deliberate scope decision

**Date filed:** 2026-12-11

---

## Problem

People cannot delete a note. The story map of 0000001 found the step with no user story.

## Suggested Action

Add a `deleteNote` function to `board-model` and a Delete key binding on a selected note in `canvas-web`.

## Why Deferred

The brief neither states nor implies deletion. See `scope.md` of 0000001.
