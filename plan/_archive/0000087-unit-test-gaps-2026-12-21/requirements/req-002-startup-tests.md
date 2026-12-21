---
title: "Requirement: REQ-002 - Startup tests"
summary: "Both process entry points move their decisions into testable functions."
status: "active"
version: "0.70.0"
---
# Requirement: REQ-002 - Startup tests

**Feature:** 0000087-unit-test-gaps
**Source:** US-001, AC-002, AC-003
**Priority:** must-have

## User Story

As a maintainer, I want unit tests on sign-in, sync, and startup. Then a regression fails fast in CI.

## Functional Requirements
- `sync-server` `startup.ts` exports the auth, history, origin, and TURN decisions. `main.ts` calls them in the same order.
- `agent-mcp` `main.ts` exports `run`, which takes the environment, streams, transport, and exit.

## Acceptance Criteria
- [ ] AC-1: Server startup
  - Given settings with no issuer and no `AUTH_DISABLED=true`
  - When `authSettings` runs
  - Then it throws, and the other decisions match their settings
- [ ] AC-2: Agent startup
  - Given a bad `AGENT_TOKEN`
  - When `run` starts
  - Then it logs the config message without the token and exits 1
- [ ] AC-3: Agent close
  - Given a running server
  - When stdin ends
  - Then `run` closes the server and exits 0

## Non-Functional Requirements
- None.

## Dependencies
- None.

## Input Validation

- [ ] Input source: process environment
- [ ] Allowed character pattern: unchanged
- [ ] maximum length: unchanged
- [ ] Failure behaviour: exit 1 with a named setting
- [ ] Logging policy: never a token or secret
