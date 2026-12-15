---
title: "Backlog Entry: 0000065 - Voice test limits"
summary: "A discovered-but-out-of-scope item deferred for pickup at a future discovery run."
status: "open"
priority: "low"
theme: "testing"
---
# Backlog Entry: 0000065 - Voice test limits

**Source feature:** none (CI on PR 40)

**Source phase:** P4

**Deferral source:** a flaky test outside the PR's scope

**Date filed:** 2026-12-15

---

## Problem

Two voice end-to-end tests failed on PR 40 by small margins. The zoom level check read 1.18 dB and 1.02 dB against a 1 dB limit. The range link check took 3.4 s against a 3 s limit. Both passed 16 of 16 local repeats, and a re-run passed.

## Suggested Action

Average the level over several reads before the comparison. Measure the link time from the move that brings the peer into range.

## Why Deferred

PR 40 held only plan documents, and the failures came from runner noise.
