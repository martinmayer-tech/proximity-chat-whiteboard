---
title: "Scope - Keycloak feature tests"
summary: "Defines explicit boundaries of what is in scope and out of scope."
status: "active"
version: "0.52.0"
---
# Scope - Keycloak feature tests

**Feature:** 0000066-keycloak-feature-tests
**Version:** 0.52.0

## In Scope

- Four more test users in the sign-in suite setup.
- An agent token secret for the suite's sync server.
- Tests for the token panel, offline copy, and signed-in voice.

## Out of Scope

- Production code changes, unless a test finds a fault.
- Firefox and Safari.

## Deferred

- Nothing deferred.
