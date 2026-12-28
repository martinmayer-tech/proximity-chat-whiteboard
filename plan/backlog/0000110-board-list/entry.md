---
title: "Backlog Entry: 0000110 - Board list"
summary: "A person can't see which boards they own or joined."
status: "open"
priority: "low"
theme: "membership"
---
# Backlog Entry: 0000110 - Board list

**Source feature:** 0000095-board-membership

**Source phase:** P1

**Deferral source:** deliberate scope decision

**Date filed:** 2026-12-28

---

## Problem

A person finds a board only by its address. An account that reaches the cap of 200 owned boards gets `too-many-boards` and can't see or delete any of them.

## Suggested Action

Add a route that lists the caller's boards and roles, a panel for it, and a way to delete an owned board. The delete destroys data, so it needs a confirm step.

## Why Deferred

The row covers who may open a board, not how a person finds one. ADR-0093 leaves it out.
