---
title: "Backlog Entry: 0000053 - Presence colour check"
summary: "A discovered-but-out-of-scope item deferred for pickup at a future discovery run."
status: "open"
priority: "low"
theme: "security"
---
# Backlog Entry: 0000053 - Presence colour check

**Source feature:** none (bug hunt pass 2, ADR-0028)

**Source phase:** P0

**Deferral source:** low impact or plausible finding

**Date filed:** 2026-12-12

---

## Problem

`readPresence` accepts any colour string, such as `red;}`.

## Suggested Action

Accept only the colours in `USER_COLOURS`.

## Why Deferred

Plausible only. The server stamps each colour, so a relayed state never skips the rule today.
