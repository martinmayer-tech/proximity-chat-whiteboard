---
title: "Scope - Size check cost"
summary: "Defines explicit boundaries of what is in scope and out of scope."
status: "active"
version: "0.30.0"
---
# Scope - Size check cost

**Feature:** 0000058-size-check-cost
**Version:** 0.30.0

## In Scope

- After a measure, the weighted estimate grows from the measured size, and the next measure waits until it reaches the cap.
- A test hook that counts measures.

## Out of Scope

- A cheaper measure.
- Rate caps on document updates.

## Deferred

- Nothing deferred.
