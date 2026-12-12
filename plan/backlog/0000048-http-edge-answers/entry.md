---
title: "Backlog Entry: 0000048 - HTTP edge answers"
summary: "A discovered-but-out-of-scope item deferred for pickup at a future discovery run."
status: "open"
priority: "low"
theme: "agent-access"
---
# Backlog Entry: 0000048 - HTTP edge answers

**Source feature:** none (bug hunt pass 2, ADR-0028)

**Source phase:** P0

**Deferral source:** low impact or plausible finding

**Date filed:** 2026-12-12

---

## Problem

A WebSocket upgrade on the notes path gets 101 from Hocuspocus. An absolute-form request line gets the welcome text. `/healthz` and upgrade refusals send no Cache-Control header. `openapi.yaml` lists no 415 or 503 on the note routes.

## Suggested Action

Answer each with the documented JSON error, add `no-store`, and list the missing codes.

## Why Deferred

None of them leaks data or breaks a client that follows the spec.
