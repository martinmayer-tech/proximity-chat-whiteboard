---
title: "Backlog Entry: 0000109 - Ownership transfer"
summary: "An owner can't hand a board to another member."
status: "open"
priority: "medium"
theme: "membership"
---
# Backlog Entry: 0000109 - Ownership transfer

**Source feature:** 0000095-board-membership

**Source phase:** P1

**Deferral source:** deliberate scope decision

**Date filed:** 2026-12-28

---

## Problem

Each board has one owner, and `DELETE /members/{userId}` refuses the owner. If the owner leaves the team, an operator must change the owner with SQL. Nobody else can invite or remove people until then.

## Suggested Action

Add a route and a button that make another member the owner in one transaction. Decide what happens to a board whose owner's account no longer exists.

## Why Deferred

The human chose an owner and invited members. ADR-0093 leaves transfer out, because the operator SQL covers it and it needs its own rules.
