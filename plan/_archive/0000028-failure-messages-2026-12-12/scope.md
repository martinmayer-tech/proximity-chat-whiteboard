---
title: "Scope - Failure messages"
summary: "Defines explicit boundaries of what is in scope and out of scope."
status: "active"
version: "0.14.0"
---
# Scope - Failure messages

**Feature:** 0000028-failure-messages
**Version:** 0.14.0

## In Scope

- `createRefusal`, `connectionNotice`, and `startWithin` in `notices.ts`.
- The refusal banner, with a fixed sentence per reason.
- The board start limit of 10 seconds, the start message, and the stop message.
- A test of the PixiJS 2D canvas fallback.

## Out of Scope

- A retry button. A reload retries.
- Server-side changes to the refusal reasons.

## Deferred

- Nothing deferred.
