---
title: "Backlog Entry: 0000021 - Voice peer cap for a crowd"
summary: "A discovered-but-out-of-scope item deferred for pickup at a future discovery run."
status: "open"
priority: "medium"
theme: "security"
---
# Backlog Entry: 0000021 - Voice peer cap for a crowd

**Source feature:** 0000007-proximity-range

**Source phase:** P0

**Deferral source:** deliberate scope decision

**Date filed:** 2026-12-11

---

## Problem

The hearing radius closes links to distant peers. A crowd that gathers in one place still makes each browser hold one peer connection per person in range. Security finding S-501 stays open for that case.

## Suggested Action

Cap the links per browser, keeping the nearest peers. Both ends must agree on each pair, so the rule needs a symmetric order, such as rank by distance and then by client id.

## Why Deferred

The north star asks for one big group to talk together, and a cap would mute some of its members. A cap needs its own design of who drops out.
