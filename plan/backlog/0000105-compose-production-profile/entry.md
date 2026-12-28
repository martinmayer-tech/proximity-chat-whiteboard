---
title: "Backlog Entry: 0000105 - Compose production profile"
summary: "Compose runs Keycloak in dev mode with open registration, and PostgreSQL trusts its network. No service has a resource limit."
status: "open"
priority: "medium"
theme: "security"
---
# Backlog Entry: 0000105 - Compose production profile

**Source feature:** 0000098-audit-fixes

**Source phase:** P0

**Deferral source:** discovered mid-flight

**Date filed:** 2026-12-26

---

## Problem

Compose runs Keycloak in dev mode with open registration, and PostgreSQL trusts its network. No service has a resource limit.

## Suggested Action

Add a production profile with TLS, a database password, a mail server with a password, and limits. Row 75 already added verified email.

## Why Deferred

Compose serves local use today (ADR-0005).
