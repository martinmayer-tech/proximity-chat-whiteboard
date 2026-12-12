---
title: "Backlog Entry: 0000037 - Offline copy per account"
summary: "A discovered-but-out-of-scope item deferred for pickup at a future discovery run."
status: "open"
priority: "medium"
theme: "security"
---
# Backlog Entry: 0000037 - Offline copy per account

**Source feature:** none (bug hunt, ADR-0025)

**Source phase:** P0

**Deferral source:** plausible finding without a probe

**Date filed:** 2026-12-12

---

## Problem

`canvas-web` keys its IndexedDB copy by board name only (`src/canvas-web/src/sync.ts`). After one person signs out, the next person on the same browser sees the cached notes of a board that the server refuses them. Unsynced edits could later reach the server under the second session.

## Suggested Action

Key the offline copy by user id and board name, and clear copies at sign-out. Reproduce it first in a Playwright test with two accounts.

## Why Deferred

Code reading found it. A probe needs two Keycloak accounts in one browser profile.
