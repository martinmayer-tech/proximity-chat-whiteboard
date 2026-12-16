---
title: "Scope - Cross-browser suites"
summary: "Defines explicit boundaries of what is in scope and out of scope."
status: "active"
version: "0.54.0"
---
# Scope - Cross-browser suites

**Feature:** 0000068-cross-browser-suites
**Version:** 0.54.0

## In Scope

- Firefox and WebKit projects in the main and sign-in Playwright configs.
- A CI job that runs them.

## Out of Scope

- The positional voice tests, which need Chromium's fake audio file.
- Mobile browsers.

## Deferred

- Nothing deferred.
