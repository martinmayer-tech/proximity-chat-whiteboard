---
title: "Verification Report - 0000090-mutation-testing"
summary: "Each acceptance criterion checked by running the software."
---
# Verification report - 0000090-mutation-testing

## What ran

- `pnpm run mutation` in each of the four packages.
- `agent-mcp` with `thresholds.break` set to 99, to force a failure.
- The four `board-model` survivor test files under Stryker, then the full `board-model` run again.

## Results

| Requirement | Criterion | Method | Outcome | Observation |
|-------------|-----------|--------|---------|-------------|
| REQ-001 | AC-1 configs and job | Test reads the files | verified | `src/sync-server/test/test-req-001-mutation-gate.test.ts` passes 5 tests |
| REQ-001 | AC-2 a weak suite fails | Forced floor | verified | "Final mutation score 71.78 under breaking threshold 99" and exit 1 |
| REQ-001 | Scores and floors | Stryker runs | verified | `board-model` 92.87 (92), `agent-mcp` 71.78 (71), `canvas-web` 61.29 (61), `sync-server` 66.23 (66) |
| REQ-002 | AC-1 score rises | Stryker run | verified | `board-model` rose from 78.15% to 92.87%, with 168 survivors down to 60 |
| REQ-002 | AC-2 docs list survivors | Doc read | verified | `src/board-model/docs/test-coverage.md` lists each file's survivors and the reason |
| REQ-001 | CI legs within limits | CI | not-verifiable | Needs the PR run and the first nightly run |
