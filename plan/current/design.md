# Design - 0000098-audit-fixes

## Feature

- Problem: a token refresh drops voice and resets the view every 5 minutes. A failed history reset can lose edits, and an event stream can lock people out of a board. The relay can reach private networks.
- Adoption mode: standard-iterative (signal: `src/` holds four components and seventy archived runs)
- Feature ID: 0000098-audit-fixes
- Discovery: see `plan/current/discovery.md`
- Version: 0.74.0 (minor)

## Product Layer

- User stories:
  - US-001: As a person on a board, I want my call and view to survive a token refresh. Then a long talk never cuts out.
  - US-002: As a person on a board, I want each edit kept when the server tidies history. Then no work goes missing.
  - US-003: As a person on a board, I want drags and pans to stay smooth. Then a full board stays usable.
  - US-004: As an operator, I want the relay to refuse private addresses. Then a stranger cannot reach my network.
  - US-005: As a person on a board, I want one bad note to stay harmless. Then my other notes stay safe.
- Acceptance criteria confirmed: 10.
  - AC-001: Token refresh. After the page renews its token, the same socket stays open past the old expiry, and voice, camera, and editor stay.
  - AC-002: Wrong or missing refresh. After the page sends a token of another user, or none, the server closes the socket.
  - AC-003: Silent peer. After the answer timeout passes, the page sends the same offer again, and a late answer still fits.
  - AC-004: Failed reset. After its history reset fails, the store receives the live document.
  - AC-005: Stream in reset. After an agent opens an event stream, the server refuses it and the board can unload.
  - AC-006: Revoke race. After the socket joins the board, the server closes it.
  - AC-007: Note drag. After only its position changes, its container moves and its text does not redraw.
  - AC-008: Pan. After the frame draws, the grid draws once.
  - AC-009: Private peers. After it starts, its command denies private, link-local, and shared ranges.
  - AC-010: Hostile note. After history rebuilds or pending notes reapply, neither throws, and the other notes stay.
- Constraints: ADR-0053, ADR-0065, ADR-0078, ADR-0083, ADR-0085, ADR-0092.
- Integrations: none new.

## Architecture Layer

- The Hocuspocus `onTokenSync` hook takes a renewed token on the open socket.
- The rebuild on `token-expired` stays as the fallback.
- History resets keep their flow. The failure path gains a store.
- Failed stores retry while people are on the board. A review found this gap in P3.
- Latency, availability, and scalability targets: unchanged.
- Security: a refresh never switches the user on a socket.
- Cost boundary: none.

## Engineering Layer

- Stack: unchanged.
- Components: `sync-server`, `canvas-web`, `board-model`.
- Data ownership: unchanged. No schema change.
- Configuration: none.
- Deployment: none. PR 91 shipped the relay limits first (ADR-0089), so this row keeps that version.
- API versioning: unchanged.

## Component Paths

- src/sync-server/
- src/canvas-web/
- src/board-model/
- docker-compose.yml
- docs/
- plan/
- product.yml
- CHANGELOG.md

## Scope

- In: the criteria above.
- Out: schema changes and new features.
- Deferred: the other audit findings, as backlog entries.

## Assumptions

- The provider can send a token on an open socket - impact if wrong: the fallback rebuild stays, and voice still drops.

## Risks

- A refresh weakens the expiry check. Likelihood low, impact high. Mitigation: tests cover another user, a bad token, and no token.
- Denied ranges break a private relay. Likelihood medium, impact low. Mitigation: `--allowed-peer-ip` opens one address (ADR-0089).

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
| REQ-001 - session-continuity | ravintio-orchestrator | Subagents, split by component |
| REQ-002 - reset-safety | ravintio-orchestrator | Subagents, split by component |
| REQ-003 - smooth-drawing | ravintio-orchestrator | Subagents, split by component |
| REQ-004 - relay-guard | ravintio-orchestrator | Subagents, split by component |
| REQ-005 - hostile-notes | ravintio-orchestrator | Subagents, split by component |

## Repo Instructions: None

## Confirmation

Agent confirmed against plan/north-star.md: yes // Date and Time confirmed: 26 Dec 2026 @ 04:46 PM UTC
