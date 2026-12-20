---
title: "ADR 0081: Coverage gate"
summary: "Each package measures V8 coverage with a floor at the measured figure. ESLint runs type-aware rules across the workspace."
status: "proposed"
component: "-"
version: "0.64.0"
---
# ADR-0081 - Coverage gate

**Feature:** 0000082-coverage-gate
**Decided by:** agent
**Date:** 2026-12-20T19:04:14Z

## Context

No package can measure unit coverage. ESLint uses the rule set with no type information (ADR-0013), so it misses unhandled promises and unsafe `any` flows. A probe with type-aware rules found 134 problems.

## Decision

- Each package adds `@vitest/coverage-v8` and runs `vitest run --coverage` as its `test` script.
- Coverage counts `src/` only. The floor for each metric is the measured figure, rounded down to a whole percent.
- ESLint uses `recommendedTypeChecked` with the project service. Plain JavaScript files skip typed rules.
- `no-explicit-any` and `no-floating-promises` are errors. The run fixes every problem instead of turning rules off.

## Alternatives Considered

| Alternative | Pros | Cons | Why Rejected |
|-------------|------|------|-------------|
| One floor of 80% for all | One number | Fails today, or hides weak packages | Floors per package can only rise |
| Istanbul provider | Exact branch counts | Slower, needs instrumentation | V8 needs no build change |
| A separate coverage CI job | Clear log | Runs the suite twice | The `test` script enforces it once |
| `strictTypeChecked` rules | More checks | Far more noise for this pass | Recommended set first |

## Consequences

**Positive:**
- A drop in coverage or an unhandled promise fails CI.

**Negative:**
- Type-aware lint takes longer, because it builds each program.

**Risks:**
- Lint fixes touch server code. The full suite guards them.
