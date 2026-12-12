---
title: "Backlog Entry: 0000038 - Editor text on board switch"
summary: "A discovered-but-out-of-scope item deferred for pickup at a future discovery run."
status: "open"
priority: "low"
theme: "polish"
---
# Backlog Entry: 0000038 - Editor text on board switch

**Source feature:** none (bug hunt, ADR-0025)

**Source phase:** P0

**Deferral source:** plausible finding without a probe

**Date filed:** 2026-12-12

---

## Problem

Typing in the note editor and then changing the board hash throws the typed text away. `App.tsx` destroys the document before the board view closes the editor.

## Suggested Action

Commit the editor text in the board view cleanup, before the sync cleanup destroys the document.

## Why Deferred

Code reading found it. The fix order needs a test of the React cleanup order.
