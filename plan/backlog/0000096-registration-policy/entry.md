---
title: "Backlog Entry: 0000096 - Registration policy"
summary: "The realm allows open registration with no email check or password policy."
status: "open"
priority: "medium"
theme: "security"
---
# Backlog Entry: 0000096 - Registration policy

**Source feature:** none (human request)

**Source phase:** none (human request)

**Deferral source:** human request

**Date filed:** 2026-12-25

---

## Problem

`deploy/keycloak/whiteboard-realm.json` sets `registrationAllowed: true`. It sets no email verification and no password policy, so anyone can make accounts in bulk.

## Suggested Action

Turn on email verification and a password policy, and add brute-force protection. Keep the test realm working for the end-to-end suites.

## Why Deferred

The human asked to file the security scan findings of 2026-12-25 and fix them as the eighth goal. Row order sets the pickup.
