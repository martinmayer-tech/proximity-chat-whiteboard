---
title: "Requirement: REQ-001 - Lint command"
summary: "One root command lints every component and fails on any finding."
status: "active"
version: "0.8.0"
---
# Requirement: REQ-001 - Lint command

**Feature:** 0000022-workspace-eslint
**Source:** US-001
**Priority:** must-have

## User Story

As a maintainer, I want one `pnpm run lint` command at the root, so that I can lint every component at once.

## Functional Requirements
- The root `package.json` has a `lint` script that runs `eslint . --max-warnings 0`.
- `eslint.config.js` lints `.ts` and `.tsx` files in `src/` with the recommended sets.
- The config ignores build output, test output, and the pipeline pack.

## Acceptance Criteria
- [ ] AC-1: Clean workspace
  - Given the branch with every fix
  - When the agent runs `pnpm run lint`
  - Then it exits 0
- [ ] AC-2: Finding fails
  - Given a `.ts` file in `src/board-model/src/` with an unused variable
  - When the agent runs `pnpm run lint`
  - Then it exits non-zero and names the file and the rule

## Non-Functional Requirements
- NFR-001 and NFR-002.

## Dependencies
- None.

## Input Validation

- [ ] Input source: repository source files
- [ ] Allowed character pattern: not applicable
- [ ] maximum length: not applicable
- [ ] Failure behaviour: a finding makes the command exit non-zero
- [ ] Logging policy: none new
