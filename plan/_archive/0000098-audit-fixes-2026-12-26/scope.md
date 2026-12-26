---
title: "Scope - Audit fixes"
summary: "Defines explicit boundaries of what is in scope and out of scope."
status: "active"
version: "0.74.0"
---
# Scope - Audit fixes

**Feature:** 0000098-audit-fixes
**Version:** 0.74.0

## In Scope

- Session continuity: the page sends each renewed token over its open socket.
- Reset safety: a failed reset stores the live document.
- Smooth drawing: a position-only change moves the note container.
- Relay guard: PR 91 shipped it first, so this row keeps that version (ADR-0089).
- Hostile notes: a rebuild copies only known note fields.

## Out of Scope

- Schema changes.
- New features.

## Deferred

- The other audit findings, as backlog entries.
