---
title: "Backlog Entry: 0000056 - Range timing check"
summary: "A discovered-but-out-of-scope item deferred for pickup at a future discovery run."
status: "open"
priority: "low"
theme: "testing"
---
# Backlog Entry: 0000056 - Range timing check

**Source feature:** 0000043-note-text-schema (CI on PR 27)

**Source phase:** P3

**Deferral source:** a flaky test outside the feature's component

**Date filed:** 2026-12-12

---

## Problem

The range rules NFR test in `canvas-web` times 10000 cold calls once. On PR 27, a CI runner measured 1.09 µs a call against a 1 µs limit, and a re-run passed.

## Suggested Action

Warm the functions up before the timed loop, and take the best of several timed rounds. Keep the 1 µs limit.

## Why Deferred

The failure came from runner noise, and PR 27 touched only `board-model`.
