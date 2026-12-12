---
title: "Requirement: REQ-002 - Renderers on demand"
summary: "The built page preloads no PixiJS renderer chunk."
status: "active"
version: "0.15.0"
---
# Requirement: REQ-002 - Renderers on demand

**Feature:** 0000029-bundle-split
**Source:** US-001
**Priority:** must-have

## User Story

As a person who opens a board, I want library chunks, so that a new release fetches only changed code.

## Functional Requirements
- `bundle-report.ts` exports `rendererPreloads(html)`.
- It returns each preloaded or entry script whose name starts with `WebGLRenderer`, `WebGPURenderer`, or `CanvasRenderer`.

## Acceptance Criteria
- [ ] AC-1: Preload rule
  - Given a page with a `modulepreload` link to `WebGLRenderer-x.js` and one to `react-x.js`
  - When `rendererPreloads` runs
  - Then it returns only `WebGLRenderer-x.js`
- [ ] AC-2: Built page
  - Given a production build
  - When `rendererPreloads` reads its `index.html`
  - Then it returns an empty list, and the build still holds the WebGL and 2D canvas renderer chunks

## Non-Functional Requirements
- None.

## Dependencies
- REQ-001 for `bundle-report.ts`.

## Input Validation

- [ ] Input source: the built `index.html`
- [ ] Allowed character pattern: not applicable. The rule reads `src` and `href` values
- [ ] maximum length: not applicable
- [ ] Failure behaviour: the test fails and names each renderer chunk
- [ ] Logging policy: none
