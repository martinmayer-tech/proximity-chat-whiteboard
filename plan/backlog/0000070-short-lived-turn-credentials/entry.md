---
title: "Backlog Entry: 0000070 - Short-lived TURN credentials"
summary: "A discovered-but-out-of-scope item deferred for pickup at a future discovery run."
status: "open"
priority: "medium"
theme: "security"
---
# Backlog Entry: 0000070 - Short-lived TURN credentials

**Source feature:** 0000067-turn-relay

**Source phase:** P1

**Deferral source:** out of scope

**Date filed:** 2026-12-16

---

## Problem

The page carries a static TURN password in its build. Anyone who loads the page can read it and use the relay.

## Suggested Action

Have `sync-server` mint short-lived TURN credentials from a shared secret, with the coturn `use-auth-secret` mode. The page fetches them before it joins voice.

## Why Deferred

ADR-0065 scoped the relay for test and private hosts. A public host needs this first.
