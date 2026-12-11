---
title: "Backlog Entry: 0000018 - Rate cap for awareness updates"
summary: "A discovered-but-out-of-scope item deferred for pickup at a future discovery run."
status: "open"
priority: "medium"
theme: "security"
---
# Backlog Entry: 0000018 - Rate cap for awareness updates

**Source feature:** 0000004-live-named-cursors

**Source phase:** P3

**Deferral source:** deferred in design

**Date filed:** 2026-12-11

---

## Problem

A client can send many small valid awareness updates. `sync-server` relays each one to every peer on the board. Security finding S-401 of 0000004 records it.

## Suggested Action

Drop awareness updates from one connection above a fixed rate, such as 30 per second, and log the drop once per connection.

## Why Deferred

The design of 0000004 left a rate cap out of scope. The stack runs on 127.0.0.1 only, and the browser sends at most 20 updates per second.
