---
title: "Acceptance Evidence - 0000090-mutation-testing"
summary: "Checks, security findings, and execution evidence for mutation testing."
---
# Acceptance evidence - 0000090-mutation-testing

**Decision:** accepted by the agent. Each package runs Stryker with a score floor, and `board-model` rose from 78.15% to 92.87%.

## Checks

| Check | Result |
|-------|--------|
| Library audit | `pnpm audit`: no known vulnerabilities after the `qs` and `minimatch` overrides |
| Lint | pass |
| Typecheck | pass |
| Unit tests | 428 passed in a clean clone, 10 PostgreSQL tests skipped |
| E2E | 53 passed in a clean clone |
| Mutation | `board-model` 92.87%, `agent-mcp` 71.78%, `sync-server` 66.23%, `canvas-web` 61.29% |
| Archetype gates | none installed |
| Self-correction | 5 |

## Coverage

| Requirement | Criterion | Test |
|-------------|-----------|------|
| REQ-001 | AC-1, AC-2 | `src/sync-server/test/test-req-001-mutation-gate.test.ts`, the forced floor run |
| REQ-002 | AC-1, AC-2 | `src/board-model/test/test-req-002-*-survivors.test.ts`, `src/board-model/docs/test-coverage.md` |

## Security

No critical or high finding. One moderate finding, fixed with overrides. Survivor tests now cover hostile peer input in signal and presence parsing.

## Execution evidence

- A break threshold of 99% on `agent-mcp` failed the run with exit 1.
- `git status` showed no source change after each in-place run.
- Not verifiable before merge: the CI mutation legs and the first nightly run.

## Docs edit pass

10 changed docs, 1 cycle, 3 changes, prose-check exit 0.
