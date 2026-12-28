---
title: "Backlog Entry: 0000111 - Event stream limits"
summary: "Agent event streams send every note up to 10 times a second, with no check for a slow reader and no limit per owner."
status: "open"
priority: "medium"
theme: "security"
---
# Backlog Entry: 0000111 - Event stream limits

**Source feature:** 0000089-owner-edit-rate-cap

**Source phase:** P0

**Deferral source:** discovered mid-flight

**Date filed:** 2026-12-28

---

## Problem

Each stream in `src/sync-server/src/board-events.ts` builds and sends the full note list up to 10 times a second. One owner may hold 50 tokens with 5 streams each. On a large board, 250 streams repeat the same work, and a reader that never reads leaves whole lists in memory.

## Suggested Action

- Build the message once per board and window, and send it to every stream.
- Skip a stream whose `bufferedAmount` is past a limit, as ADR-0090 does for sync replies.
- Cap the open streams per owner.

## Why Deferred

Row 0000089 covers calls, not open streams. The streams need their own load data.
