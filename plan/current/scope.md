---
title: "Scope - ESLint in CI"
summary: "Defines explicit boundaries of what is in scope and out of scope."
status: "active"
version: "0.8.0"
---
# Scope - ESLint in CI

**Feature:** 0000022-workspace-eslint
**Version:** 0.8.0

## In Scope

- A flat `eslint.config.js` at the root, with the recommended sets of `@eslint/js`, `typescript-eslint`, and `eslint-plugin-react-hooks`.
- A root `lint` script with `--max-warnings 0`.
- A lint step in the `unit` job of `app-ci.yml`.
- Fixes to shipped code for each finding.

## Out of Scope

- Type-aware lint rules (ADR-0013).
- Formatting rules.

## Deferred

- Nothing deferred.
