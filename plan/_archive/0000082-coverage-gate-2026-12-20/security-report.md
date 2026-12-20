---
title: "Security Report - 0000082-coverage-gate"
summary: "Security review of the coverage gate and the typed lint fixes."
---
# Security report - 0000082-coverage-gate

## Findings

| Finding | Location | Severity | Mitigation |
|---------|----------|----------|------------|
| A new dev dependency enters the lockfile | `@vitest/coverage-v8` 5.1.2 | Low | Mitigated. It is dev only, pinned exactly, and `pnpm audit` reports no known issue |
| Refusals now throw an `Error` subclass, not a plain object | `src/sync-server/src/server.ts` | Low | Mitigated. `Refusal` keeps `code` and `reason` as own fields. The refusal and close-code tests pass |
| One `eslint-disable` remains for a falsy rejection | `src/sync-server/src/server.ts` | Low | Accepted. Hocuspocus reads an empty rejection as a sent response. The comment names the reason |
| Unsafe `any` flows and a floating promise left the code | all packages | Positive | Typed lint now fails CI on them |

No credential appears in the diff.

## Risk register cross-check

- R-001 lint fixes change behaviour: mitigated. 382 unit tests, the PostgreSQL tests, and 53 e2e tests pass.
- R-002 slower lint: accepted.
- R-003 flaky floors: mitigated. Two runs of `sync-server` gave identical figures.

## Overall risk rating

Low. No critical or high finding.

## Top actions before production

1. Raise the `canvas-web` floor as row 70 adds tests.
