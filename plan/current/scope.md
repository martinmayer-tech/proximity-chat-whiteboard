---
title: "Scope - Multi-replica revoke"
summary: "Defines explicit boundaries of what is in scope and out of scope."
status: "active"
version: "0.82.0"
---
# Scope - Multi-replica revoke

**Feature:** 0000088-multi-replica-revoke
**Version:** 0.82.0

## In Scope

- Notices for revokes and removals.
- One listener per server, with recovery.
- A check of all open connections after each connect.

## Out of Scope

- Sync of board edits between servers.

## Deferred

- Nothing.
