---
title: "Acceptance Evidence - 0000082-coverage-gate"
summary: "Checks, security findings, and execution evidence for the coverage gate."
---
# Acceptance evidence - 0000082-coverage-gate

**Decision:** accepted by the agent. Each package measures coverage with a floor, and ESLint runs typed rules with zero problems.

## Checks

| Check | Result |
|-------|--------|
| Library audit | `pnpm audit`: no known vulnerabilities. Adds `@vitest/coverage-v8` 5.1.2 as a dev dependency |
| Lint | pass with `recommendedTypeChecked` |
| Typecheck | pass |
| Unit tests | 382 passed in a clean clone, 10 PostgreSQL tests skipped. All 162 `sync-server` tests passed with PostgreSQL |
| E2E | 53 passed in a clean clone |
| Archetype gates | none installed |
| Self-correction | 4 (prose length, a batch reason, an index word limit) |

## Coverage

| Requirement | Criterion | Test |
|-------------|-----------|------|
| REQ-001 | AC-1, AC-2 | `src/sync-server/test/test-req-001-coverage-gate.test.ts`, the forced floor run |
| REQ-002 | AC-1, AC-2 | `src/sync-server/test/test-req-001-coverage-gate.test.ts`, `pnpm run lint` |

## Security

No critical or high finding. Three low findings. Typed lint now blocks unsafe `any` flows and floating promises.

## Execution evidence

- A floor of 99% on `board-model` lines failed the run with exit 1.
- ESLint flagged a sample floating promise and an `any`.
- Not verifiable before merge: the coverage summary in the CI unit job log.

## Docs edit pass

9 changed docs, 1 cycle, 3 changes, prose-check exit 0.
