# Design - 0000037-offline-copy-per-account

## Feature
- Problem: the offline copy of a board is shared by every account on one browser.
- Adoption mode: standard-iterative (signal: `src/` holds four components and thirty-eight archived runs)
- Feature ID: 0000037-offline-copy-per-account
- Discovery: see `plan/current/discovery.md`
- Version: 0.39.0 (`canvas-web` 0.24.0)

## Product Layer
- User stories: US-001 to US-002 in `plan/current/feature-brief.md`.
- Acceptance criteria confirmed: 2 (see `plan/current/feature-brief.md`)
- Constraints: ADR-0006 keeps the offline copy in IndexedDB through y-indexeddb. ADR-0007 signs people in through OIDC, and the subject claim names the account.
- Integrations: none.

## Architecture Layer
- Name: `offlineCopyName(board, subject)` returns `offline:{subject}:{board}` with the subject URI-encoded, and the board name alone when sign-in is off (ADR-0049).
- Sync: `createSync` opens the copy under that name. `SyncAuth` gains the subject.
- Sign-out: `clearOfflineCopies(subject, factory)` deletes the subject's copies and any copies from earlier versions before the redirect.
- Latency, availability, and scalability targets: unchanged.
- Security: data class internal. Closes a cross-account read of cached notes on a shared browser. No network or schema change.
- Cost boundary: not constrained.

## Engineering Layer
- Stack: unchanged.
- Components: `src/canvas-web/src/offline-copy.ts`, `src/canvas-web/src/sync.ts`, `src/canvas-web/src/auth.ts`, `src/canvas-web/src/App.tsx`.
- Data ownership: unchanged.
- Configuration: none.
- Dependency order: the name, then the sign-out clear.
- Deployment: unchanged.
- API versioning: unchanged.

## Component Paths
- src/canvas-web/
- docs/
- plan/
- product.yml

## Scope
- In: the copy name and the sign-out clear.
- Out: encryption and copy moves.
- Deferred: nothing.

## Assumptions
- The subject claim is stable for one account - impact if wrong: a new subject would start an empty copy, and the server still holds the notes

## Risks
- Sign-out deletes edits that never reached the server. Likelihood medium, impact low. Mitigation: the person chose to sign out, and the account's data must not stay on a shared browser.

## Dependencies
- Upstream: none.
- Downstream: none.
- Approved dependencies: none new.
- Approved tool dependencies: none new.
- Build target note: unchanged (ADR-0004).

## Active Skills
None

## Skill Map
| Requirement | Best-fit Skill | Rationale |
|-------------|----------------|-----------|
| REQ-001 - copy-name | ravintio-orchestrator | A pure naming function |
| REQ-002 - sign-out-clear | ravintio-orchestrator | A fake IndexedDB factory |

## Repo Instructions: None

Agent confirmed against plan/north-star.md: yes // Date and Time confirmed: 15 Dec 2026 @ 03:31 AM UTC
