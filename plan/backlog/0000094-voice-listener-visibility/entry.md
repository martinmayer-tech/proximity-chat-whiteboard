---
title: "Backlog Entry: 0000094 - Voice listener visibility"
summary: "A person can listen to voice with no visible cursor."
status: "open"
priority: "medium"
theme: "security"
---
# Backlog Entry: 0000094 - Voice listener visibility

**Source feature:** none (human request)

**Source phase:** none (human request)

**Deferral source:** human request

**Date filed:** 2026-12-25

---

## Problem

Presence with `cursor: null` and a voice position passes the server check, so a peer can link voice with no cursor on the board. The page has no list of people in voice. Person names keep control and bidirectional characters.

## Suggested Action

Show everyone in voice on the page, or require a cursor for voice. Strip control and bidirectional characters from person names, as ADR-0052 does for agent token names.

## Why Deferred

The human asked to file the security scan findings of 2026-12-25 and fix them as the eighth goal. Row order sets the pickup.
