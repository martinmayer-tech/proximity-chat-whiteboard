---
title: "Scope - Repository safeguards"
summary: "Defines explicit boundaries of what is in scope and out of scope."
status: "active"
version: "0.80.0"
---
# Scope - Repository safeguards

**Feature:** 0000097-repo-safeguards
**Version:** 0.80.0

## In Scope

- An audit job and a secret scan in CI.
- The fixed `hono` version.
- A ruleset file with steps for the human.

## Out of Scope

- Changes to the repository settings.
- The open Dependabot pull requests.

## Deferred

- The settings themselves, which only the human changes.
