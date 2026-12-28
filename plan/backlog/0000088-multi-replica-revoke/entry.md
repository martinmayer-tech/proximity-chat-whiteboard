---
title: "Backlog Entry: 0000088 - Multi-replica revoke"
summary: "A revoke closes agent sockets only on the local instance. Other replicas keep them open."
status: "open"
priority: "low"
theme: "security"
---
# Backlog Entry: 0000088 - Multi-replica revoke

**Source feature:** none (seventh-goal audit)

**Source phase:** P0

**Deferral source:** discovered mid-flight

**Date filed:** 2026-12-20

---

## Problem

A revoke closes agent sockets only on the local instance. Other replicas keep them open.

## Suggested Action

Broadcast revokes through PostgreSQL LISTEN and NOTIFY in `src/sync-server/src/server.ts`.

## Why Deferred

The product runs as one instance today. Row 65 closes sockets at token expiry, which bounds the gap.

## Note from 0000095

A member removal also closes connections on one instance only. Carry removals on the same notifications (ADR-0093).
