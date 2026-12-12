---
title: "Backlog Entry: 0000047 - Token name format characters"
summary: "A discovered-but-out-of-scope item deferred for pickup at a future discovery run."
status: "open"
priority: "low"
theme: "agent-access"
---
# Backlog Entry: 0000047 - Token name format characters

**Source feature:** none (bug hunt pass 2, ADR-0028)

**Source phase:** P0

**Deferral source:** low impact or plausible finding

**Date filed:** 2026-12-12

---

## Problem

An agent token name can hold bidi controls, zero-width characters, and lone surrogates. The name shows as the agent's presence name, so it can mislead people.

## Suggested Action

Refuse `\p{Cf}`, `\p{Cs}`, `\p{Zl}`, and `\p{Zp}` in token names, as well as `\p{Cc}`.

## Why Deferred

Only the token's owner picks the name, and the presence stamp still names the agent.
