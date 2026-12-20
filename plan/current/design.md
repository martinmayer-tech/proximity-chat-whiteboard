# Design - 0000083-server-hardening

## Feature
- Problem: `sync-server` can lose an acknowledged agent edit and keeps sockets open past token expiry. It also waits on PostgreSQL without limit and hands out TURN credentials with auth off.
- Adoption mode: standard-iterative (signal: `src/` holds four components and sixty-five archived runs)
- Feature ID: 0000083-server-hardening
- Discovery: see `plan/current/discovery.md`
- Version: 0.66.0 (minor)

## Product Layer
- User stories: US-001: As an operator, I want the server to keep every acknowledged edit and to honour token expiry. Then a stolen or stale token stops working on time.
- Acceptance criteria confirmed: 5.
  - AC-001: an agent edit that meets a reset gets 409, and the server never acknowledges an edit it then drops.
  - AC-002: the server closes a socket or event stream when its token expires, with close reason `token-expired`. The page reconnects with a fresh token.
  - AC-003: PostgreSQL calls fail within set timeouts.
  - AC-004: startup refuses `AUTH_DISABLED=true` with `TURN_SECRET`, unless `TURN_WITHOUT_AUTH=true` also stands.
  - AC-005: the memory store keeps no archive, and `history.ts` drops per-board state at unload.
- Constraints: ADR-0007, ADR-0022, ADR-0069, ADR-0078, ADR-0083.
- Integrations: none new.

## Architecture Layer
- The edit route checks the reset flag and the size cap inside the synchronous transact callback. The size estimate changes only when the edit lands.
- Each connection and event stream gets a timer from its token's expiry. The timer closes it with code 4401 and reason `token-expired`.
- `canvas-web` treats a `token-expired` close like a reset without clearing the offline copy. It rebuilds the provider and reapplies pending notes.
- The pool sets `connectionTimeoutMillis` 5000, `query_timeout` 10000, and `statement_timeout` 10000.
- Latency, availability, and scalability targets: unchanged.
- Security: closes the token-lifetime gap and the open relay. No new data.
- Cost boundary: none.

## Engineering Layer
- Stack: unchanged.
- Components: `sync-server`, with a small `canvas-web` change in `sync.ts` and `playwright.turn.config.ts`.
- Data ownership: unchanged.
- Configuration: `TURN_WITHOUT_AUTH`, default `false`.
- Deployment: unchanged.
- API versioning: unchanged. The close reason is new.

## Component Paths
- src/sync-server/
- src/canvas-web/
- docs/
- plan/
- product.yml
- CHANGELOG.md

## Scope
- In: the five criteria above, with unit tests for each.
- Out: multi-replica revoke (backlog 0000088), per-owner rate cap (backlog 0000089).
- Deferred: nothing.

## Assumptions
- Yjs rethrows an error from inside `transact` - impact if wrong: the 409 check needs a pre-check flag.
- Keycloak's silent renew gives the page a fresh token before reconnect - impact if wrong: people see a sign-in prompt after expiry.

## Risks
- People lose a moment of sync when their token expires. Likelihood high, impact low. Mitigation: the page reconnects at once with pending notes.
- A timer per connection adds memory. Likelihood low, impact low.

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
| REQ-001 - acknowledged-edits | ravintio-orchestrator | Inline: the edit route |
| REQ-002 - token-expiry | ravintio-orchestrator | Server timers and one client branch |
| REQ-003 - bounded-resources | ravintio-orchestrator | Pool timeouts, startup check, and map clean-up |

## Repo Instructions: None

## Confirmation

Agent confirmed against plan/north-star.md: yes // Date and Time confirmed: 20 Dec 2026 @ 09:13 PM UTC
