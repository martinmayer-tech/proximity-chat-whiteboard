---
title: "Proximity model test coverage"
summary: "The unit tests, the coverage, and the mutation score of proximity-model."
---
# Test coverage

## Mutation score

`pnpm run mutation` runs Stryker on `src/` (ADR-0082). The App CI `mutation` job runs it on each pull request, and fails below the break threshold.

| Measured on 2026-12-28 | Break threshold |
|------------------------|-----------------|
| 98.59% | 95% |

One mutant survives. At the fade start, both forms of the check give a volume of 1.

## Measured coverage

`pnpm run test` measures V8 coverage of `src/` (ADR-0081). It fails below the floor.

| Metric | Measured on 2026-12-28 | Floor |
|--------|------------------------|-------|
| Lines | 100% | 99% |
| Branches | 100% | 98% |
| Functions | 100% | 99% |
| Statements | 100% | 99% |

`test/test-req-001-distance-rules.test.ts` holds 5 tests. They check the two parsers, and the rules at two sets of distances. The voice tests of `canvas-web` check the rules at the whiteboard's distances.
