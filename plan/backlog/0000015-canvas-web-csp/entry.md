---
title: "Backlog Entry: 0000015 - Content-Security-Policy for canvas-web"
summary: "A discovered-but-out-of-scope item deferred for pickup at a future discovery run."
status: "open"
priority: "low"
theme: "security"
---
# Backlog Entry: 0000015 - Content-Security-Policy for canvas-web

**Source feature:** 0000001-shared-canvas-skeleton

**Source phase:** P3

**Deferral source:** discovered mid-flight

**Date filed:** 2026-12-11

---

## Problem

`src/canvas-web/nginx.conf` sends no security headers. Security finding S-010 of 0000001 records it.

## Suggested Action

Add a `Content-Security-Policy` header with `connect-src` for the sync URL, and check that PixiJS still renders.

## Why Deferred

The stack runs on 127.0.0.1 only. The header matters before a non-local deployment.
