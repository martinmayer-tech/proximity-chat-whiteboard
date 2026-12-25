---
title: "Backlog Entry: 0000092 - Relay peer limits"
summary: "The TURN relay has no peer address limits or quotas."
status: "open"
priority: "high"
theme: "security"
---
# Backlog Entry: 0000092 - Relay peer limits

**Source feature:** none (human request)

**Source phase:** none (human request)

**Deferral source:** human request

**Date filed:** 2026-12-25

---

## Problem

The `turn` service in `docker-compose.yml` runs coturn on the host network. It sets no `--denied-peer-ip` range, no quotas, and allows TCP relay. A signed-in person can ask it to relay to private or loopback addresses on the host.

## Suggested Action

Deny loopback, private, link-local, and other special ranges as relay peers. Turn off TCP relay, and set user and total quotas. Consider a PostgreSQL password as a second layer.

## Why Deferred

The human asked to file the security scan findings of 2026-12-25 and fix them as the eighth goal. Row order sets the pickup.
