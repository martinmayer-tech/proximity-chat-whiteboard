---
title: "Acceptance Evidence - 0000001-shared-canvas-skeleton"
summary: "Checks, security findings, execution evidence, and the docs edit result for the PR."
---
# Acceptance evidence - 0000001-shared-canvas-skeleton

**Decision:** accepted by the agent. The agent verified every runnable criterion. Two Compose and CI criteria are not-verifiable in this session, with reasons. No critical or high security finding is open.

## Checks

| Check | Result |
|-------|--------|
| Library audit | Pass. `zod` and `pino` follow the TypeScript prefer list. No avoided library is installed |
| Requirement coverage | Pass. Each of REQ-001 to REQ-005 has tests named by requirement id. Every criterion maps to a test or a verification row |
| Lint | Not configured. The workspace has no ESLint setup. Backlog entry filed |
| Typecheck | Pass, 3 packages |
| Tests, clean clone | Pass. 45 unit and integration tests, 4 end-to-end tests. No baseline failures existed |
| Build | Pass. `canvas-web` builds. The bundle warning is a backlog entry |
| Archetype gates | Pass. No gates installed |
| Self-correct cycles in P3 | 1 (security fixes in `sync-server`) |

## Coverage

| Requirement | Tests |
|-------------|-------|
| REQ-001 | `src/board-model/test/test-req-001-board-schema.test.ts`, 21 tests |
| REQ-002 | `src/sync-server/test/test-req-002-sync-server.test.ts`, `test-req-002-error-log.test.ts`, `test-req-002-origin.test.ts`, 11 tests. `src/canvas-web/src/test-req-002-board-name.test.ts` |
| REQ-003 | `src/canvas-web/src/test-req-003-infinite-canvas.test.ts` |
| REQ-004 | `src/canvas-web/e2e/test-req-004-live-notes.spec.ts`, 4 tests |
| REQ-005 | `docker compose config`, and the `compose` job in `.github/workflows/app-ci.yml` |

## Security

- No critical or high finding.
- Mitigated in this phase: no Origin check (S-002), all-interface bind on a host run (S-003), and no message size cap (S-004).
- Accepted: no sign-in until 0000003 (S-001), and the `window.__board` test hook (S-008).
- Open, low: no document size cap (S-005), and no CSP header (S-010).
- `pnpm audit` found no known vulnerabilities.

## Execution evidence

- The agent ran `sync-server` and the production `canvas-web` build on the host. Two Chromium pages then exercised each UI criterion. See `plan/current/verification-report.md`.
- A note reached the second page in 10 ms. A drag moved it from x 300 to 400 there.
- The banner showed 54 ms after the server stopped and cleared 718 ms after the restart. An offline edit merged 123 ms after reconnect.
- A client on the name `secrets` got `invalid-board-name`. The server logged `refused`.
- Sync latency p95 was 191 ms, 214 ms, and 203 ms across three runs of 20 edits. The target is 500 ms.
- Not-verifiable: REQ-005 AC-1, because the session has no Docker daemon (ADR-0004). The CI `compose` job covers it. REQ-005 AC-2 runs on the PR.

## Search evidence

- No report named a missing program. `docker` exists as a client without a daemon socket, as ADR-0004 records.

## Docs edit pass

- Changed docs: 11 files under `docs/`.
- One cycle. It fixed 5 factual drifts in `docs/api-index.md`, `docs/architecture-overview.md`, and `docs/quirks.md`.
- Final `prose-check.mjs check` exit code: 0.
