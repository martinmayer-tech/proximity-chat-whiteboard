---
title: "Backlog Entry: 0000100 - Sync message cap"
summary: "A person can resend a full board that the server already holds. Each copy costs a full measure, and no cap applies."
status: "open"
priority: "medium"
theme: "security"
---
# Backlog Entry: 0000100 - Sync message cap

**Source feature:** 0000098-audit-fixes

**Source phase:** P0

**Deferral source:** discovered mid-flight

**Date filed:** 2026-12-26

---

## Problem

A person can resend a full board that the server already holds. Each copy costs a full measure, and no cap applies.

## Suggested Action

Cap sync bytes for each connection.

## Why Deferred

The cap needs load data, so it never cuts off a person who edits fast.
