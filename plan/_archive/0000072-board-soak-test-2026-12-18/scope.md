---
title: "Scope - Board soak test"
summary: "Defines explicit boundaries of what is in scope and out of scope."
status: "active"
version: "0.57.0"
---
# Scope - Board soak test

**Feature:** 0000072-board-soak-test
**Version:** 0.57.0

## In Scope

- A soak suite with its own Vitest config and a `soak` script.
- `SOAK_CLIENTS` and `SOAK_SECONDS`, default 60 and 180.
- A CI step in the `unit` job.

## Out of Scope

- Browser pages in the soak.
- Server tuning.

## Deferred

- Nothing deferred.
