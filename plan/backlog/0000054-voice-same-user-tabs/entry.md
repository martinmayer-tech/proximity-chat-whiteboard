---
title: "Backlog Entry: 0000054 - Voice same user tabs"
summary: "A discovered-but-out-of-scope item deferred for pickup at a future discovery run."
status: "open"
priority: "low"
theme: "voice"
---
# Backlog Entry: 0000054 - Voice same user tabs

**Source feature:** none (bug hunt pass 2, ADR-0028)

**Source phase:** P0

**Deferral source:** low impact or plausible finding

**Date filed:** 2026-12-12

---

## Problem

One person in two tabs links voice to themselves, so they may hear an echo.

## Suggested Action

Skip voice peers whose `user.id` matches the local user.

## Why Deferred

Plausible only, and the person can mute one tab.
