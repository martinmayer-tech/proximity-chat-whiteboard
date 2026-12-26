---
title: "Backlog Entry: 0000104 - Web header hardening"
summary: "The web host sends no nosniff or Referrer-Policy header, and a production build accepts a ws:// sync URL."
status: "open"
priority: "low"
theme: "security"
---
# Backlog Entry: 0000104 - Web header hardening

**Source feature:** 0000098-audit-fixes

**Source phase:** P0

**Deferral source:** discovered mid-flight

**Date filed:** 2026-12-26

---

## Problem

The web host sends no `nosniff` or `Referrer-Policy` header, and a production build accepts a `ws://` sync URL.

## Suggested Action

Add the headers, send `no-cache` for the page, and require `wss://` outside localhost.

## Why Deferred

No finding shows an exploit.
