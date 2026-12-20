---
title: "Backlog Entry: 0000089 - Owner edit rate cap"
summary: "The edit route caps calls per token, not per owner. One owner with 50 tokens can force about 1,000 full-board copies per second."
status: "open"
priority: "medium"
theme: "security"
---
# Backlog Entry: 0000089 - Owner edit rate cap

**Source feature:** none (seventh-goal audit)

**Source phase:** P0

**Deferral source:** discovered mid-flight

**Date filed:** 2026-12-20

---

## Problem

The edit route caps calls per token, not per owner. One owner with 50 tokens can force about 1,000 full-board copies per second.

## Suggested Action

Add a per-owner cap, or build agent updates as a diff inside the transaction.

## Why Deferred

The audit rated it medium. It needs load data before a design.
