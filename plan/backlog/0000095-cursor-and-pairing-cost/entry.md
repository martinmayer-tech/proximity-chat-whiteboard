---
title: "Backlog Entry: 0000095 - Cursor and pairing cost"
summary: "Each cursor move from any person redraws every cursor and pairs every voice again."
status: "open"
priority: "medium"
theme: "performance"
---
# Backlog Entry: 0000095 - Cursor and pairing cost

**Source feature:** 0000091-audit-fixes

**Source phase:** P0

**Deferral source:** discovered mid-flight

**Date filed:** 2026-12-26

---

## Problem

Each cursor move from any person redraws every cursor and pairs every voice again.

## Suggested Action

Use the change event for cursors, and pair voices at most every 100 ms.

## Why Deferred

The 20-person load check passes today.
