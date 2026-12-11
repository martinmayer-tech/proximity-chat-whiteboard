---
title: "Backlog Entry: 0000017 - Sync-server docs for the auth flag order"
summary: "A discovered-but-out-of-scope item deferred for pickup at a future discovery run."
status: "open"
priority: "high"
theme: "quality"
---
# Backlog Entry: 0000017 - Sync-server docs for the auth flag order

**Source feature:** 0000003-oidc-sign-in

**Source phase:** P4

**Deferral source:** deferred in ship

**Date filed:** 2026-12-11

---

## Problem

Commit 818ff50 lets `AUTH_DISABLED=true` win over `OIDC_ISSUER` and adds one test. The `sync-server` docs still describe the old order and count 24 tests.

## Suggested Action

Update these files in the next feature that touches `sync-server`:

- `src/sync-server/docs/interface-contract.md`: state that `AUTH_DISABLED=true` wins over `OIDC_ISSUER` and logs a warning.
- `src/sync-server/docs/test-coverage.md`: change the count from 24 to 25 tests.
- `src/sync-server/component.yml`: change `integration` from 24 to 25.

## Why Deferred

The fix landed after the run archive. The `gate-write` hook then blocks writes under `src/` until a new design exists.
