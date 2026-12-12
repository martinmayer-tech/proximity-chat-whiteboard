---
title: "Scope - Bundle split"
summary: "Defines explicit boundaries of what is in scope and out of scope."
status: "active"
version: "0.15.0"
---
# Scope - Bundle split

**Feature:** 0000029-bundle-split
**Version:** 0.15.0

## In Scope

- Rolldown `codeSplitting` groups for `react`, `sync`, and `auth` in `vite.config.ts`.
- `oversizeChunks` and `rendererPreloads` in `bundle-report.ts`.
- Build tests for the chunk limit and the renderer preloads.
- A browser test of the split built page.

## Out of Scope

- Loading the sign-in library only when sign-in is on.
- Service worker caching.

## Deferred

- Nothing deferred.
