---
title: "Scope - Durable stores"
summary: "Defines explicit boundaries of what is in scope and out of scope."
status: "active"
version: "0.29.0"
---
# Scope - Durable stores

**Feature:** 0000057-durable-stores
**Version:** 0.29.0

## In Scope

- A board whose last store failed stays loaded until a store succeeds.
- A timer retries failed stores.
- A stop names the boards it could not store and exits 1.

## Out of Scope

- A store queue that survives a process crash.
- Storage of agent token records.

## Deferred

- Nothing deferred.
