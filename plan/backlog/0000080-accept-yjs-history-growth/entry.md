---
title: "Backlog Entry: 0000080 - Accept Yjs history growth"
summary: "Record Yjs history growth as known behaviour if the history reset is withdrawn."
status: "open"
priority: "low"
theme: "board-memory"
---
# Backlog Entry: 0000080 - Accept Yjs history growth

**Source feature:** 0000077-board-history-compaction

**Source phase:** P0

**Deferral source:** human request

**Date filed:** 2026-12-20

---

## Problem

Each Yjs map overwrite leaves a tombstone. 30,000 edits add about 13.8 MiB of server heap and 601 KB of stored state.

## Suggested Action

If the history reset is withdrawn, record the growth rate in `quirks.md` and an ADR, and size the soak heap bound to it.

## Why Deferred

The human chose the history reset (option 1) for 0000077. This was option 3, kept as the fallback.
