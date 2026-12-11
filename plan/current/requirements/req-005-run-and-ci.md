---
title: "Requirement: REQ-005 - Run and CI"
summary: "Docker Compose for the stack and a GitHub Actions app workflow."
status: "active"
version: "0.1.0"
---
# Requirement: REQ-005 - Run and CI

**Feature:** 0000001-shared-canvas-skeleton
**Source:** US-005
**Priority:** must-have

## User Story

As a developer, I start the stack with one command and CI runs each suite, so that later features build on tested code.

## Functional Requirements
- `docker compose up --build` starts `sync-server` on 127.0.0.1:1234 and `canvas-web` on 127.0.0.1:5173.
- Compose waits for the `sync-server` health check before it starts `canvas-web`.
- `.github/workflows/app-ci.yml` runs type checks, unit and integration tests, and Playwright on each pull request.
- The root `package.json` holds `test`, `typecheck`, and `e2e` scripts across the workspace.

## Acceptance Criteria
- [ ] AC-1: Compose stack
  - Given a clean checkout with Docker
  - When a developer runs `docker compose up --build`
  - Then `GET http://127.0.0.1:1234/healthz` returns `ok` and `http://127.0.0.1:5173` serves the board
- [ ] AC-2: CI suites
  - Given a pull request
  - When GitHub Actions runs `app-ci`
  - Then the run executes type checks, Vitest suites, and the Playwright suite

## Dependencies
- REQ-002, REQ-004.
