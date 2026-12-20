---
title: "Verification Report - 0000082-coverage-gate"
summary: "Each acceptance criterion checked by running the software."
---
# Verification report - 0000082-coverage-gate

## What ran

- `pnpm run test` in each package, with V8 coverage.
- `vitest run --coverage --coverage.thresholds.lines=99` in `board-model`, to force a drop.
- `pnpm run lint` on the workspace, then ESLint on a sample with a floating promise and an `any`.
- The `sync-server` suite against local PostgreSQL 16, so the storage tests ran.

## Results

| Requirement | Criterion | Method | Outcome | Observation |
|-------------|-----------|--------|---------|-------------|
| REQ-001 | AC-1 coverage runs | Package test runs | verified | Each package prints a summary and exits zero. `src/sync-server/test/test-req-001-coverage-gate.test.ts` passes |
| REQ-001 | AC-2 a drop fails | Forced floor | verified | `board-model` exited 1 with "Coverage for lines (97.82%) does not meet global threshold (99%)" |
| REQ-002 | AC-1 typed rules on | Test reads the config | verified | The same test file checks `recommendedTypeChecked` and both error rules |
| REQ-002 | AC-2 clean workspace | Lint run | verified | `pnpm run lint` exits zero. The sample gave 3 errors, including `no-floating-promises` |
| REQ-001 | AC-1 on the CI runner | CI | not-verifiable | Needs the PR run. The unit job log shows it |
