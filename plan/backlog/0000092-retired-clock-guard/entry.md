---
title: "Backlog Entry: 0000092 - Retired clock guard"
summary: "Any person on a board can edit its meta root. A deleted record lets old history back in. A forged record makes the server refuse another person."
status: "open"
priority: "high"
theme: "security"
---
# Backlog Entry: 0000092 - Retired clock guard

**Source feature:** 0000091-audit-fixes

**Source phase:** P0

**Deferral source:** discovered mid-flight

**Date filed:** 2026-12-26

---

## Problem

Any person on a board can edit its `meta` root. A deleted record lets old history back in. A forged record makes the server refuse another person.

## Suggested Action

Refuse updates that touch `meta`, or keep the retired clocks in the store row.

## Why Deferred

It needs a design for the update check. A store row needs a migration proposal.
