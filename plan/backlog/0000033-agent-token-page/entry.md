---
title: "Backlog Entry: 0000033 - Agent token page"
summary: "A discovered-but-out-of-scope item deferred for pickup at a future discovery run."
status: "open"
priority: "low"
theme: "agent-access"
---
# Backlog Entry: 0000033 - Agent token page

**Source feature:** 0000030-agent-tokens

**Source phase:** P0

**Deferral source:** deliberate scope decision

**Date filed:** 2026-12-12

---

## Problem

People issue and revoke agent tokens through HTTP routes only. `canvas-web` has no page for them.

## Suggested Action

Add a token panel to `canvas-web` that calls the `/api/v1/agent-tokens` routes with the sign-in token. Show a new token once, with a copy button.

## Why Deferred

ADR-0022 keeps 0000030 inside `sync-server`. The north star asks for agent access, and the routes give it.
