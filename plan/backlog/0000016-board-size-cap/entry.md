---
title: "Backlog Entry: 0000016 - Size cap for stored boards"
summary: "A discovered-but-out-of-scope item deferred for pickup at a future discovery run."
status: "open"
priority: "medium"
theme: "security"
---
# Backlog Entry: 0000016 - Size cap for stored boards

**Source feature:** 0000002-board-persistence

**Source phase:** P3

**Deferral source:** deferred in design

**Date filed:** 2026-12-11

---

## Problem

A client can grow one board without limit across many small messages. `sync-server` now stores each board in PostgreSQL, so the growth reaches disk. Security finding S-103 of 0000002 records it.

## Suggested Action

Refuse an update in `sync-server` when the encoded board state would pass a fixed size, and log the refusal.

## Why Deferred

The design of 0000002 deferred it. The stack runs on 127.0.0.1 only, so only a local client can send updates.
