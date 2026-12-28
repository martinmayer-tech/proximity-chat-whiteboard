---
title: "Acceptance Evidence - 0000114-proximity-model"
summary: "Checks, security findings, and execution evidence for the proximity model."
---
# Acceptance evidence - 0000114-proximity-model

**Decision:** accepted by the agent. The rules sit in one package, and the whiteboard sounds the same.

## Checks

| Check | Result |
|-------|--------|
| Library audit | no new library |
| Lint | pass |
| Typecheck | pass |
| Unit tests | 762 passed in a clean clone, and 35 PostgreSQL tests skipped there |
| PostgreSQL | not run here, because only a file list in a `sync-server` test changed. CI runs them |
| E2E | 54 passed in the same clone |
| Mutation | CI runs it for `agent-mcp`, `board-model`, and `canvas-web`. The nightly job covers `sync-server` |
| Archetype gates | none installed |
| Self-correction | 1 |

## Coverage

| Requirement | Criterion | Test |
|-------------|-----------|------|
| REQ-001 | AC-1, AC-2 | `src/proximity-model/test/test-req-001-distance-rules.test.ts` |
| REQ-001 | AC-3 | `src/sync-server/test/test-req-001-mutation-gate.test.ts`, `src/canvas-web/src/test-req-002-protected-main.test.ts` |
| REQ-002 | AC-1 | `src/canvas-web/src/test-req-002-range-rules.test.ts` and the voice specs, unchanged |
| REQ-002 | AC-2 | the `compose` job of CI |

## Security

No finding.

## Execution evidence

- The voice specs ran real calls on the package in Chromium.
- The verification report holds each observation.

## Docs edit pass

The agent reviewed the changed docs inline, with no separate reader. `prose-check` and `docs-check` pass.
