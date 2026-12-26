---
title: "Backlog Entry: 0000106 - Token table growth"
summary: "Revoked tokens stay in the table for ever, and the list has no pages."
status: "open"
priority: "low"
theme: "quality"
---
# Backlog Entry: 0000106 - Token table growth

**Source feature:** 0000098-audit-fixes

**Source phase:** P0

**Deferral source:** discovered mid-flight

**Date filed:** 2026-12-26

---

## Problem

Revoked tokens stay in the table for ever, and the list has no pages.

## Suggested Action

Prune old revoked rows and page the list.

## Why Deferred

A delete policy needs a human decision.
