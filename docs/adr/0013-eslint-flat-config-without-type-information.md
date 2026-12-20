---
title: "ADR 0013: ESLint flat config without type information"
summary: "One root ESLint flat config applies the recommended sets without type-aware rules, and CI fails on any finding."
status: "accepted"
component: "-"
version: "0.8.0"
---
# ADR-0013 - ESLint flat config without type information

**Feature:** 0000022-workspace-eslint
**Decided by:** agent
**Date:** 2026-12-12T00:32:00Z

## Context

The workspace has no lint step (backlog 0000014). The north star asks for ESLint in CI. The workspace holds three TypeScript components, and `canvas-web` uses React 19 hooks.

## Decision

- One flat `eslint.config.js` at the workspace root lints all three components.
- It applies the recommended sets of `@eslint/js`, `typescript-eslint`, and `eslint-plugin-react-hooks`. React hooks rules apply to `canvas-web` only.
- No rule needs type information. `tsc --noEmit` already checks types in each component.
- The root `lint` script runs `eslint . --max-warnings 0`. The `unit` CI job runs it before type checks.
- Each tool is a root dev dependency at an exact version.

## Alternatives Considered

| Alternative | Pros | Cons | Why Rejected |
|-------------|------|------|-------------|
| `recommendedTypeChecked` rules | Catches floating promises and unsafe `any` | Needs a project service across three tsconfigs, and slows each run | Type checks already run. A later feature can add it |
| One config per component | Each component owns its rules | Three copies of the same rules to keep in step | One root config keeps one rule set |
| Biome in place of ESLint | One fast tool for lint and format | The north star names ESLint | Breaks the goal text |
| Warnings allowed | Fewer fixes now | Warnings pile up unseen | A zero-warning gate keeps the signal clear |

## Consequences

**Positive:**
- Each later feature lands linted, and CI names each finding.

**Negative:**
- Rules that need type information stay off.

**Risks:**
- A future upgrade of `typescript-eslint` may add rules to the recommended set and fail CI. The exact versions stop silent upgrades.

## Revision

On 2026-12-20, ADR-0081 turned on `recommendedTypeChecked` through the project service. The rest of this record still applies.
