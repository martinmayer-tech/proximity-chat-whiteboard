---
title: "Backlog Entry: 0000112 - Mutation run time"
summary: "The sync-server mutation run took 141 of its 180 minutes, and four more rows shipped since."
status: "open"
priority: "medium"
theme: "quality"
---
# Backlog Entry: 0000112 - Mutation run time

**Source feature:** 0000088-multi-replica-revoke

**Source phase:** P4

**Deferral source:** discovered mid-flight

**Date filed:** 2026-12-28

---

## Problem

`mutation-nightly.yml` stops after 180 minutes. The run on commit 20c559b took 141 minutes, against 55 on 2026-12-26. Its mutants grew from 1,925 to 2,649. One pass of the tests it repeats takes 95 seconds instead of 34. Rows 75 to 80 add more code and tests. A run past the limit gives no score.

## Suggested Action

- Split the run by source file into parallel jobs, and check the score over all of them.
- Cancel the run of an older commit when a newer one lands on `main`.
- Shorten the tests that wait on a real clock.

## Why Deferred

The roadmap had ended when the cause became clear. No pull request waits for this run.
