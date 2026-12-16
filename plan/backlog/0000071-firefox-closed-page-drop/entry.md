---
title: "Backlog Entry: 0000071 - Firefox closed-page link drop"
summary: "A discovered-but-out-of-scope item deferred for pickup at a future discovery run."
status: "open"
priority: "low"
theme: "reliability"
---
# Backlog Entry: 0000071 - Firefox closed-page link drop

**Source feature:** 0000069-board-load-check

**Source phase:** P4

**Deferral source:** out of scope

**Date filed:** 2026-12-16

---

## Problem

In CI, the Firefox run of "a closed page drops its peer connection on the other side" failed once in 3 runs. The other page kept the link for over 2 seconds.

## Suggested Action

Find what ends the link when a Firefox page closes. Consider a `pagehide` handler that clears the page's presence, so peers drop the link at once.

## Why Deferred

The test passed on the rerun and on PR 59. Row 55 covered load, not teardown.
