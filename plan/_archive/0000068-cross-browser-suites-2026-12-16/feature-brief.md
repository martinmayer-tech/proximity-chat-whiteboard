---
title: "Feature Brief - 0000068-cross-browser-suites"
summary: "The voice and sign-in suites run in Firefox and WebKit in CI."
---
# Feature Brief - Cross-browser suites

## Business Goal

Voice and sign-in have no test outside Chromium.

## Features

- US-001: As a person on Firefox or Safari, I want voice and sign-in tested in my engine, so that they work for me.

## Target Architecture

### Components

`canvas-web`.

### Data Ownership

No change.

### Integration Points

None new.

## Stack

Unchanged.

## Scope Boundaries

### In Scope

- Firefox and WebKit projects in the main and sign-in Playwright configs.
- A CI job that runs them.

### Out of Scope

- The positional voice tests, which need Chromium's fake audio file.
- Mobile browsers.

### Deferred

Nothing deferred.

## Non-Functional Requirements

- The Chromium runs stay as they are

## Scenario Paths

- Happy path: CI runs the voice mesh and sign-in tests in Firefox and WebKit, and they pass.
- Failure path: A test fails in one engine. The run fixes it or files a backlog entry.

## Acceptance Criteria

1. Firefox and WebKit projects run the voice and sign-in specs in CI.
