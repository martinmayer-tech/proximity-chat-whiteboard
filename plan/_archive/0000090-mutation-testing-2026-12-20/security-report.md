---
title: "Security Report - 0000090-mutation-testing"
summary: "Security review of the mutation testing gate."
---
# Security report - 0000090-mutation-testing

## Findings

| Finding | Location | Severity | Mitigation |
|---------|----------|----------|------------|
| Two new dev dependencies enter the lockfile | `@stryker-mutator/core` and `@stryker-mutator/vitest-runner` 10.2.0 | Low | Mitigated. Dev only and pinned exactly |
| Stryker pulled in `qs` and `minimatch` with 6 moderate advisories | `package.json` `pnpm.overrides` | Moderate | Mitigated. Overrides pin `qs` 6.17.2 and `minimatch` 11.0.19. `pnpm audit` now reports no known vulnerabilities, and Stryker still runs |
| In-place runs rewrite source files while they run | `agent-mcp` and `canvas-web` Stryker configs | Low | Mitigated. Stryker restores each file. `git status` showed no source change after each run |
| The nightly workflow runs on a schedule | `.github/workflows/mutation-nightly.yml` | Low | Mitigated. Read-only `contents` permission, pinned actions, and no secrets |
| Survivor tests now cover hostile peer input | `board-model` signal and presence parsing | Positive | Null, arrays, wrong types, and oversized text each have a test |

No credential appears in the diff.

## Risk register cross-check

- R-001 slow `sync-server` run: mitigated by the nightly workflow.
- R-002 Stryker and Vitest 5: mitigated. All four packages ran.
- R-003 timeouts: accepted. Stryker counts a timeout as killed.

## Overall risk rating

Low. No critical or high finding.

## Top actions before production

1. Raise the `canvas-web` and `sync-server` floors as rows 66 to 70 add tests.
