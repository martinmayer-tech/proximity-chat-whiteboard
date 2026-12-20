---
title: "Backlog Entry: 0000081 - Archive retention"
summary: "Bound board_history_archive with retention or a reset rate cap per board."
status: "open"
priority: "medium"
theme: "board-memory"
---
# Backlog Entry: 0000081 - Archive retention

**Source feature:** 0000077-board-history-compaction

**Source phase:** P3

**Deferral source:** discovered mid-flight

**Date filed:** 2026-12-20

---

## Problem

Each history reset adds a row of up to 4 MiB to `board_history_archive`. A client with write access can force many resets by heavy editing. No retention runs.

## Suggested Action

Keep the last few archive rows per board, or cap resets per board per hour in `src/sync-server/src/history.ts`.

## Why Deferred

The security review rated it medium. Retention is a data-deletion choice, so it needs its own design.
