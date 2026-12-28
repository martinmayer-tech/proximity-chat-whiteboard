# Design - 0000088-multi-replica-revoke

## Feature
- Problem: A revoked agent token, or a removed member, keeps its open sockets on every other server that shares the database.
- Adoption mode: standard-iterative (signal: `src/` holds four components and seventy-nine archived runs)
- Feature ID: 0000088-multi-replica-revoke
- Discovery: see `plan/current/discovery.md`
- Version: 0.82.0 (minor)

## Product Layer
- User stories:
  - US-001: As a board owner, I want a removed member off the board on every server. Then the removal holds at once.
  - US-002: As a person, I want a revoked agent token to stop on every server. Then a leaked token does no more harm.
  - US-003: As an operator, I want a lost database link to heal itself. Then no revoke goes missing.
- Acceptance criteria confirmed: 5.
  - AC-001: a revoke on one server closes the token's sockets and streams on another within 1 second.
  - AC-002: a removal on one server closes the person's and their agents' connections to that board on another within 1 second, and no others.
  - AC-003: a revoke or removal that changes nothing sends no notice.
  - AC-004: after a lost link, the server listens again and closes each connection whose right ended meanwhile.
  - AC-005: the server starts and serves people while the listener can't connect, and stops cleanly.
- Constraints: ADR-0053, ADR-0092, and ADR-0093.
- Integrations: PostgreSQL 16 `LISTEN` and `NOTIFY`.

## Architecture Layer
- The revoke statement and the removal transaction send a notice on the channel `board_access`. The notice and the change commit together.
- Each server holds one extra connection that listens. The pool can't do this, because it hands connections out.
- After each connect, the server checks every open connection against the tables. This covers notices that it missed.
- A ping every 30 seconds finds a dead link. A lost link reconnects after 250 ms, and later tries wait up to 5 seconds.
- Latency target: 1 second from the commit to the close.
- Availability: the server works without the listener, as it did before this row.
- Security: only a holder of the database login can send a notice, and a notice can only close connections.
- Cost boundary: one database connection per server.

## Engineering Layer
- Stack: unchanged. The `pg` client already supports `LISTEN`.
- Components: `sync-server`.
- Data ownership: unchanged. No new table.
- Configuration: none.
- Deployment: unchanged. A pooler such as PgBouncer in transaction mode drops `LISTEN`, so the server needs a direct link.
- API versioning: no route changes.

## Component Paths
- src/sync-server/
- src/canvas-web/
- .github/
- docs/
- plan/
- product.yml
- CHANGELOG.md
- README.md

## Scope
- In: the criteria above.
- Out: edits of one board through several servers at once.
- Deferred: nothing.

## Assumptions
- The notice of one change fits in 8,000 bytes - impact if wrong: a longer one fails the removal. A Keycloak user id has 36 characters.

## Risks
- Each server uses one more database connection. Likelihood high, impact low. Mitigation: postgreSQL allows 100 by default, and a server now uses 6.
- An operator reads this row as support for several servers. Likelihood medium, impact medium. Mitigation: the quirks and the ADR say that board edits don't sync between servers.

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
| REQ-001 - shared-revoke | ravintio-orchestrator | Inline: the notice and its use |
| REQ-002 - revoke-recovery | ravintio-orchestrator | Inline: the listener's life |

## Repo Instructions: None

Agent confirmed against plan/north-star.md: yes // Date and Time confirmed: 28 Dec 2026 @ 03:20 AM UTC
