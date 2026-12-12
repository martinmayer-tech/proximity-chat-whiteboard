---
title: "Backlog Entry: 0000040 - Stream revoke race"
summary: "A discovered-but-out-of-scope item deferred for pickup at a future discovery run."
status: "open"
priority: "low"
theme: "agent-access"
---
# Backlog Entry: 0000040 - Stream revoke race

**Source feature:** none (bug hunt, ADR-0025)

**Source phase:** P0

**Deferral source:** plausible finding without a probe

**Date filed:** 2026-12-12

---

## Problem

A revoke that lands between the event stream's token check and its socket registration closes nothing. That stream stays open with a revoked token until it closes.

## Suggested Action

Check the token record again after the stream registers, and close it if the token is no longer live.

## Why Deferred

The window lasts a few milliseconds and needs the owner to revoke during an upgrade.
