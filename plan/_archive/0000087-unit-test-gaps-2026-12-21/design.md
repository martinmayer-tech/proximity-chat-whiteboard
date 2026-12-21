# Design - 0000087-unit-test-gaps

## Feature
- Problem: sign-in, part of sync, and both process entry points run with no unit test. A fault there shows only in e2e runs or in production.
- Adoption mode: standard-iterative (signal: `src/` holds four components and sixty-nine archived runs)
- Feature ID: 0000087-unit-test-gaps
- Discovery: see `plan/current/discovery.md`
- Version: 0.70.0 (minor)

## Product Layer
- User stories: US-001: As a maintainer, I want unit tests on sign-in, sync, and startup. Then a regression fails fast in CI.
- Acceptance criteria confirmed: 3.
  - AC-001: `canvas-web` `auth.ts` and `sync.ts` reach at least 80% line coverage.
  - AC-002: `sync-server` startup decisions move into `startup.ts`, with tests for auth, history, origins, and TURN settings.
  - AC-003: `agent-mcp` startup moves into an exported `run` function, with tests for a bad config, the ready line, and the close on stdin end.
- Constraints: ADR-0007, ADR-0024, ADR-0035, ADR-0081, ADR-0087.
- Integrations: none new.

## Architecture Layer
- `sync-server` `main.ts` keeps only process wiring. `startup.ts` exports pure functions of the settings.
- `agent-mcp` `main.ts` calls `run` with the real process. Tests pass fakes for the transport, streams, and exit.
- Coverage floors rise to the new measured figures.
- Latency, availability, and scalability targets: unchanged.
- Security: tests pin fail-closed auth at startup and token-free logs.
- Cost boundary: none.

## Engineering Layer
- Stack: unchanged.
- Components: `canvas-web`, `sync-server`, `agent-mcp`.
- Data ownership: unchanged.
- Configuration: none.
- Deployment: unchanged.
- API versioning: unchanged.

## Component Paths
- src/canvas-web/
- src/sync-server/
- src/agent-mcp/
- docs/
- plan/
- product.yml
- CHANGELOG.md

## Scope
- In: the three criteria above.
- Out: `board-model` `signal.ts`, already at 100%. PostgreSQL in CI, already on.
- Deferred: nothing.

## Assumptions
- `oidc-client-ts` can run under a fake `sessionStorage` - impact if wrong: auth tests mock `UserManager`.
- Startup behaviour stays the same after the move - impact if wrong: the e2e and compose jobs fail.

## Risks
- The move changes startup order. Likelihood low, impact medium. Mitigation: `main.ts` calls the same steps in the same order, and the compose job starts the stack.

## Dependencies
- Upstream: none.
- Downstream: none.
- Approved dependencies: none new.
- Build target note: unchanged (ADR-0004).

## Active Skills
None

## Skill Map
| Requirement | Best-fit Skill | Rationale |
|-------------|----------------|-----------|
| REQ-001 - page-tests | ravintio-orchestrator | Subagent: auth and sync tests |
| REQ-002 - startup-tests | ravintio-orchestrator | Subagents: one per entry point |

## Repo Instructions: None

## Confirmation

Agent confirmed against plan/north-star.md: yes // Date and Time confirmed: 20 Dec 2026 @ 11:45 PM UTC
