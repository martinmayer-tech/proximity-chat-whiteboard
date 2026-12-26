---
title: "Backlog Entry: 0000093 - Agent edit cost"
summary: "Each agent edit copies the whole board, about 53 ms on a 1.2 MB board. It also stores the board at once. Several tokens can fill the database pool."
status: "open"
priority: "medium"
theme: "performance"
---
# Backlog Entry: 0000093 - Agent edit cost

**Source feature:** 0000091-audit-fixes

**Source phase:** P0

**Deferral source:** discovered mid-flight

**Date filed:** 2026-12-26

---

## Problem

Each agent edit copies the whole board, about 53 ms on a 1.2 MB board. It also stores the board at once. Several tokens can fill the database pool.

## Suggested Action

Apply the edit to the live document, size-check its own update, and let the store debounce it. Join it with 0000089.

## Why Deferred

A later store changes how durable an answered edit is, so it needs a decision.
