---
title: "Backlog Entry: 0000093 - Sync request caps"
summary: "Sync requests and connections per socket have no cap."
status: "open"
priority: "medium"
theme: "security"
---
# Backlog Entry: 0000093 - Sync request caps

**Source feature:** none (human request)

**Source phase:** none (human request)

**Deferral source:** human request

**Date filed:** 2026-12-25

---

## Problem

Each sync request makes `sync-server` encode the whole board for the reply. No rate cap covers these messages. One socket can also open many board connections through session ids, and each gets its own awareness and signal caps.

## Suggested Action

Cap sync requests per connection, and cap connections per socket and per user. Measure the heap under a slow reader.

## Why Deferred

The human asked to file the security scan findings of 2026-12-25 and fix them as the eighth goal. Row order sets the pickup.
