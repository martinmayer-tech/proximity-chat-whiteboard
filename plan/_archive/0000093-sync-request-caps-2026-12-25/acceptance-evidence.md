---
title: "Acceptance Evidence - 0000093-sync-request-caps"
summary: "Checks, security findings, and execution evidence for the sync request and connection caps."
---
# Acceptance evidence - 0000093-sync-request-caps

**Decision:** accepted by the agent. Sync requests and board connections have caps per socket and per person, and a socket with a full board unsent gets no more copies.

## Checks

| Check | Result |
|-------|--------|
| Library audit | No new dependency |
| Lint | pass |
| Typecheck | pass |
| Unit tests | pass locally, except the known `test-req-002-error-log` timeout. CI `unit` passed on PR 92 |
| E2E | CI `e2e`, `cross-browser`, and `long-soak` passed on PR 92 |
| Archetype gates | none installed |
| Self-correction | 5 |

## Coverage

| Requirement | Criterion | Test |
|-------------|-----------|------|
| REQ-001 | AC-1, AC-2, AC-3 | `src/sync-server/test/test-req-001-sync-request-cap.test.ts` |
| REQ-002 | AC-1, AC-2 | `src/sync-server/test/test-req-002-connection-cap.test.ts` |

## Security

No critical or high finding. Two low findings are accepted in `security-report.md`.

## Execution evidence

- The slow-reader test filled a 30 KB board under a 40 KB cap, paused the reader, and saw one `slow-reader` refusal.
- The owner test held 32 person connections on 4 sockets, then saw the agent connection closed with `too-many-connections`.

## Docs edit pass

5 changed docs, 2 cycles for word limits, prose-check exit 0.
