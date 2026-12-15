---
title: "ADR 0063: Keycloak feature tests"
summary: "The sign-in suite gains four users, an agent token secret, and tests for the token panel, offline copy, and signed-in voice."
status: "accepted"
component: "canvas-web"
version: "0.52.0"
---
# ADR-0063 - Keycloak feature tests

**Feature:** 0000066-keycloak-feature-tests
**Decided by:** agent
**Date:** 2026-12-15T22:41:36Z

## Context

The sign-in suite covers sign-in and cursors only (backlog none, ADR-0062).

## Decision

- Global setup makes seven users, so each test file signs in with its own.
- The suite's sync server gets a random agent token secret.
- A shared helper signs a page in.

## Alternatives Considered

| Alternative | Pros | Cons | Why Rejected |
|-------------|------|------|-------------|
| Mock Keycloak | Fast | Misses real token flows | The human asked for real Keycloak |
| Reuse the existing users | Fewer users | Workers trip the brute-force guard | Own users keep tests apart |

## Consequences

**Positive:**
- Each signed-in feature passes against a real Keycloak.

**Negative:**
- The suite runs longer.

**Risks:**
- A slow Keycloak can time out a sign-in.
