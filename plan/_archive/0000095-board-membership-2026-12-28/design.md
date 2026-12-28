# Design - 0000095-board-membership

## Feature
- Problem: any signed-in account can read, edit, and delete on any board whose name it knows. It can also issue agent tokens for that board.
- Adoption mode: standard-iterative (signal: `src/` holds four components and seventy-three archived runs)
- Feature ID: 0000095-board-membership
- Discovery: see `plan/current/discovery.md`
- Version: 0.76.0 (minor)

## Product Layer
- User stories:
  - US-001: As a board owner, I want only my members to open the board. Then a stranger who knows its name reads nothing.
  - US-002: As a board owner, I want to invite and remove people from the page. Then my team joins without an operator.
  - US-003: As a board owner, I want agent tokens to follow membership. Then a removed person keeps no way in.
- Acceptance criteria confirmed: 10.
  - AC-001: the first signed-in person to open a board with no recorded member becomes its owner.
  - AC-002: a person who is not a member gets `not-a-member`, and the server sends no board content.
  - AC-003: an invite link admits one person, once, within 7 days.
  - AC-004: only the owner creates invites, cancels them, and removes members.
  - AC-005: a removed member's open connections close, and so do those of their agent tokens on that board.
  - AC-006: a person issues an agent token only for boards they belong to.
  - AC-007: an agent token stops working on a board once its owner leaves that board's members.
  - AC-008: a refused person sees why, and can start a new board.
  - AC-009: a membership check that can't run refuses with `auth-unavailable`.
  - AC-010: with auth off, membership is off, and every board opens as before.
- Constraints: ADR-0007, ADR-0022, ADR-0041, ADR-0049, ADR-0088, ADR-0092.
- Integrations: none new.

## Architecture Layer
- `membership.ts` holds the store interface and its memory form. `storage.ts` holds the PostgreSQL form.
- `onAuthenticate` calls `open`, which returns the role, or claims a board that has no members.
- `identifyAgent` and the board routes check the token owner's membership on each request.
- `member-routes.ts` serves the members and invites of a board to signed-in people.
- The server stores a SHA-256 hash of each invite code, never the code.
- The invite code sits in the address fragment, so no server or proxy log sees it.
- Latency, availability, and scalability targets: a membership check adds one indexed query per connection or agent request.
- Security: Keycloak bearer tokens for people. Member names and account ids are personal data, and only members of the board read them.
- Cost boundary: none.

## Engineering Layer
- Stack: unchanged.
- Components: `sync-server` (membership rules, storage, and routes), `canvas-web` (member panel, invite links, and the refused page).
- Data ownership: `sync-server` owns `board_members` and `board_invites`.
- Configuration: none.
- Deployment: migration 0004 runs at start. It adds two tables and changes no existing one.
- API versioning: new paths under `/api/v1/boards/{id}`. Existing routes gain the 403 code `not-a-member`.

## Component Paths
- src/sync-server/
- src/canvas-web/
- .github/workflows/
- docs/
- plan/
- product.yml
- CHANGELOG.md
- README.md

## Scope
- In: the criteria above, and a longer limit for the nightly mutation job, which stops before it ends.
- Out: more than one owner, read-only members, and a list of a person's boards.
- Deferred: ownership transfer and board lists, as backlog entries (blocked until a goal asks for them).

## Assumptions
- The first person to open an existing board belongs to its team - impact if wrong: the operator sets the owner with one SQL statement.
- Each account keeps one stable `sub` - impact if wrong: the person needs a new invite.

## Risks
- A stranger opens an existing board first and locks its team out. Likelihood low, impact medium. Mitigation: `docs/` shows how the operator lists boards and sets owners.
- Agent tokens stop after the upgrade until their owner opens the board. Likelihood high, impact low. Mitigation: the changelog says so.
- An invite link leaks. Likelihood medium, impact medium. Mitigation: one use, 7 days, and a cancel button.

## Dependencies
- Upstream: none.
- Downstream: 0000088-multi-replica-revoke must also carry member removals.
- Approved dependencies: none new.
- Build target note: unchanged (ADR-0004).

## Active Skills
None

## Skill Map
| Requirement | Best-fit Skill | Rationale |
|-------------|----------------|-----------|
| REQ-001 - board-access | ravintio-orchestrator | Inline: store, claim, and connection checks |
| REQ-002 - invites-and-members | ravintio-orchestrator | Inline: routes over the same store |
| REQ-003 - agent-membership | ravintio-orchestrator | Inline: checks in the token paths |
| REQ-004 - member-page | ravintio-orchestrator | Inline: panel, invite link, and refused page |

## Repo Instructions: None

Agent confirmed against plan/north-star.md: yes // Date and Time confirmed: 28 Dec 2026 @ 12:07 AM UTC
