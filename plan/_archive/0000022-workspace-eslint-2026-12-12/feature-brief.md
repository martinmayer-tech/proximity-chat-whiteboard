---
title: "Feature Brief - 0000022-workspace-eslint"
summary: "ESLint runs across the pnpm workspace and as a CI step."
---
# Feature Brief - ESLint in CI

## Business Goal

The next goal in the north star asks the workspace to run ESLint in CI. A lint step catches defects that type checks miss, before each later feature lands.

## Features

- US-001: As a maintainer, I want one `pnpm run lint` command at the root, so that I can lint every component at once.
- US-002: As a maintainer, I want CI to fail on a lint error, so that no pull request merges with one.

## Target Architecture

### Components

No component changes its runtime code for this feature. The root of the workspace gains `eslint.config.js` and a `lint` script.

### Data Ownership

None. The feature owns no data.

### Integration Points

GitHub Actions runs the lint step in the `unit` job of `app-ci.yml`.

## Stack

ESLint 10 with flat config, `@eslint/js`, `typescript-eslint` 8, `eslint-plugin-react-hooks` 7, and `globals`. Each is a root dev dependency.

## Scope Boundaries

### In Scope

- Root config, root `lint` script, and the CI step.
- Fixes to shipped code for each finding the rule set reports.

### Out of Scope

- Type-aware lint rules. ADR-0013 records why.
- Formatting rules and Prettier.

### Deferred

Nothing deferred.

## Non-Functional Requirements

- `pnpm run lint` finishes in under 60 s on a CI runner.
- The lint step allows zero warnings.

## Scenario Paths

- Happy path: the workspace has no finding, and `pnpm run lint` exits 0.
- Failure path: a file breaks a rule, and `pnpm run lint` exits non-zero with the file and rule.

## Acceptance Criteria

1. `pnpm run lint` exits 0 on the branch.
2. A file that breaks a rule makes `pnpm run lint` exit non-zero.
3. The `unit` job in `app-ci.yml` runs `pnpm run lint`, and the PR check passes.
