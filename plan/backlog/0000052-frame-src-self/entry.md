---
title: "Backlog Entry: 0000052 - Frame source self"
summary: "A discovered-but-out-of-scope item deferred for pickup at a future discovery run."
status: "open"
priority: "low"
theme: "security"
---
# Backlog Entry: 0000052 - Frame source self

**Source feature:** none (bug hunt pass 2, ADR-0028)

**Source phase:** P0

**Deferral source:** low impact or plausible finding

**Date filed:** 2026-12-12

---

## Problem

The Content-Security-Policy `frame-src` leaves out `'self'`, which can block silent sign-in renewal through an iframe.

## Suggested Action

Add `'self'` to `frame-src` when sign-in is on.

## Why Deferred

Plausible only. The client uses the refresh token first, so the iframe path rarely runs.
