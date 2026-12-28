---
title: "Acceptance Evidence - 0000095-board-membership"
summary: "Checks, security findings, and execution evidence for board owners, members, and invites."
---
# Acceptance evidence - 0000095-board-membership

**Decision:** accepted by the agent. Only the owner and invited members open a board or use its agent tokens.

## Checks

| Check | Result |
|-------|--------|
| Library audit | no dependency change |
| Lint | pass |
| Typecheck | pass |
| Unit tests | 711 passed in a clean clone, and 24 PostgreSQL tests skipped there |
| PostgreSQL | 301 `sync-server` tests passed with PostgreSQL 16 |
| E2E | 54 passed in the same clone |
| Sign-in suite | 8 specs passed in Chromium with Keycloak 26.4. CI adds Firefox and WebKit |
| Mutation | CI runs it for `agent-mcp`, `board-model`, and `canvas-web`. The nightly job covers `sync-server` |
| Archetype gates | none installed |
| Self-correction | 4 |

## Coverage

| Requirement | Criterion | Test |
|-------------|-----------|------|
| REQ-001 | AC-1, AC-2, AC-3 | `src/sync-server/test/test-req-001-board-access.test.ts`, `src/sync-server/test/test-req-001-membership-store.test.ts`, `src/sync-server/test/test-req-001-storage-faults.test.ts` |
| REQ-002 | AC-1, AC-2, AC-3 | `src/sync-server/test/test-req-002-member-routes.test.ts` |
| REQ-003 | AC-1, AC-2, AC-3 | `src/sync-server/test/test-req-003-agent-membership.test.ts` |
| REQ-004 | AC-1, AC-2, AC-3 | `src/canvas-web/e2e-auth/test-req-004-board-members.spec.ts`, `src/canvas-web/src/test-req-004-member-panel.test.ts` |

## Security

No critical or high finding. An independent review found no way past the membership check. It found 6 lesser faults: 5 have fixes, and the docs record the sixth.

## Execution evidence

- A script drove the real server with PostgreSQL and Keycloak through claims, one-time invites, removals, and a restart.
- The verification report holds each observation.

## Docs edit pass

The agent reviewed the changed docs inline, with no separate reader. `prose-check` and `docs-check` pass.
