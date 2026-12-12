---
title: "Scope - Startup settings"
summary: "Defines explicit boundaries of what is in scope and out of scope."
status: "active"
version: "0.27.0"
---
# Scope - Startup settings

**Feature:** 0000045-startup-settings
**Version:** 0.27.0

## In Scope

- Blank and malformed settings in `sync-server`.
- The issuer slash in the token check.
- Blank build settings in `canvas-web`, and the `VITE_SYNC_URL` build argument.

## Out of Scope

- New settings.
- The `frame-src` rule (backlog 0000052).

## Deferred

- Nothing deferred.
