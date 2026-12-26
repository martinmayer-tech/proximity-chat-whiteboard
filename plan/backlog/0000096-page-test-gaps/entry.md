---
title: "Backlog Entry: 0000096 - Page test gaps"
summary: "App.tsx, TokenPanel.tsx, and board-view.ts have little or no unit coverage. The disallowed origin on board routes, the empty token subject, and the failed reset need tests too."
status: "open"
priority: "medium"
theme: "quality"
---
# Backlog Entry: 0000096 - Page test gaps

**Source feature:** 0000091-audit-fixes

**Source phase:** P0

**Deferral source:** discovered mid-flight

**Date filed:** 2026-12-26

---

## Problem

`App.tsx`, `TokenPanel.tsx`, and `board-view.ts` have little or no unit coverage. The disallowed origin on board routes, the empty token subject, and the failed reset need tests too.

## Suggested Action

Add component tests and the listed server tests. Replace sleep-based waits.

## Why Deferred

The end-to-end suites cover the main paths.
