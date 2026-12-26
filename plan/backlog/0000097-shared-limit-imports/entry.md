---
title: "Backlog Entry: 0000097 - Shared limit imports"
summary: "sync-server and agent-mcp copy limits and patterns that board-model exports. The board id pattern has 5 copies."
status: "open"
priority: "low"
theme: "quality"
---
# Backlog Entry: 0000097 - Shared limit imports

**Source feature:** 0000091-audit-fixes

**Source phase:** P0

**Deferral source:** discovered mid-flight

**Date filed:** 2026-12-26

---

## Problem

`sync-server` and `agent-mcp` copy limits and patterns that `board-model` exports. The board id pattern has 5 copies.

## Suggested Action

Import them from `board-model`, and add one board id pattern there.

## Why Deferred

The copies match today.
