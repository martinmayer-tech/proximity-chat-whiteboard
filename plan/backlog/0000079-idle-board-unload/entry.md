---
title: "Backlog Entry: 0000079 - Idle board unload"
summary: "Unload boards that no client uses, as a further limit on server heap."
status: "open"
priority: "low"
theme: "board-memory"
---
# Backlog Entry: 0000079 - Idle board unload

**Source feature:** 0000077-board-history-compaction

**Source phase:** P0

**Deferral source:** human request

**Date filed:** 2026-12-20

---

## Problem

Each loaded board holds its Yjs history in `sync-server` heap. A board that no client uses still holds that heap until Hocuspocus unloads it.

## Suggested Action

Unload a board in `sync-server` once it has no connection and its last store succeeded. Set the soak heap bound from the measured rate.

## Why Deferred

The human chose the history reset (option 1) for 0000077. This was option 2. Keep it in case the reset alone does not hold memory flat.
