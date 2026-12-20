---
title: "Verification Report - 0000087-unit-test-gaps"
summary: "Each acceptance criterion checked by running the tests."
---
# Verification report - 0000087-unit-test-gaps

## What ran

- `vitest run --coverage` in `canvas-web`, `sync-server`, and `agent-mcp`.
- `pnpm run mutation` in `agent-mcp`.
- A clean clone run of lint, typecheck, unit, and e2e tests.

## Results

| Requirement | Criterion | Method | Outcome | Observation |
|-------------|-----------|--------|---------|-------------|
| REQ-001 | AC-1 sign-in coverage | Coverage run | verified | `auth.ts` at 100% |
| REQ-001 | AC-2 sync coverage | Coverage run | verified | `sync.ts` at 100% |
| REQ-002 | AC-1 server startup | Coverage run | verified | `startup.ts` at 100%, 8 tests |
| REQ-002 | AC-2 agent startup | Test run | verified | `test-req-002-run.test.ts` passes 4 tests |
| REQ-002 | AC-3 agent close | Test run | verified | The close test passes, and `main.ts` lines reach about 89% |
| REQ-002 | Floors raised | Config read | verified | `canvas-web` 59, `sync-server` 84, `agent-mcp` 97 lines. The `agent-mcp` mutation score reached 76.21% |
