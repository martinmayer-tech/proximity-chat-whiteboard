---
title: "Proximity model test coverage"
summary: "The unit tests, the coverage, and the mutation score of proximity-model."
---
# Test coverage

## Mutation score

`pnpm run mutation` runs Stryker on `src/` (ADR-0082). The App CI `mutation` job runs it on each pull request, and fails below the break threshold.

| Measured on 2026-12-28 | Break threshold |
|------------------------|-----------------|
| 96.77% | 95% |

Three mutants survive, and none changes a result:

- At the fade start, both forms of the check give a volume of 1.
- An unknown distance is out of range with or without its own check.
- Two people never share an id, so `<` and `<=` sort them alike.

## Measured coverage

`pnpm run test` measures V8 coverage of `src/` (ADR-0081). It fails below the floor.

| Metric | Measured on 2026-12-28 | Floor |
|--------|------------------------|-------|
| Lines | 100% | 99% |
| Branches | 100% | 98% |
| Functions | 100% | 99% |
| Statements | 100% | 99% |

The package has 9 tests. `test/test-req-003-nearest.test.ts` checks the choice of the nearest voices with 4 of them. `test/test-req-001-distance-rules.test.ts` holds the other 5. They check the two parsers, and the rules at two sets of distances. `proximity-server` checks their results and speed at the distances of a real app.
