# Design - 0000115-proximity-server

## Feature
- Problem: Other apps can't use proximity chat, because it needs a board, a board membership, and browser links that reach 8 people.
- Adoption mode: standard-iterative (signal: `src/` holds four components and eighty-one archived runs)
- Feature ID: 0000115-proximity-server
- Discovery: see `plan/current/discovery.md`
- Version: 0.84.0 (minor)

## Product Layer
- User stories:
  - US-001: As an app developer, I want voice and text nearby in a few calls, with the sign-in that my app already has.
  - US-002: As an app owner, I want only my app to decide who enters its spaces.
  - US-003: As a person in a space, I want to hear and read the people near me.
  - US-004: As an agent, I want to read and send messages in a space through the app's backend.
- Acceptance criteria confirmed: 7.
  - AC-001: the service refuses a token for another audience, from an unlisted app, or from an unlisted origin.
  - AC-002: a ticket admits one person to one space once, and two apps with the same space name stay apart.
  - AC-003: people in a space see each other come, move, and go, and nobody outside it does.
  - AC-004: 20 voices or more can reach one listener, a speaker's list decides who hears them, and a removed person stays out.
  - AC-005: people and agents send text from a point, with the limits of the app.
  - AC-006: the SDK gives a page all of this, and a sample page on another origin uses it in Chromium, Firefox, and WebKit.
  - AC-007: CI tests, mutates, builds, and starts the service with Keycloak and LiveKit.
- Constraints: ADR-0100, no database, and no credential in the repository.
- Integrations: Keycloak 26.4 and LiveKit 1.14.1.

## Architecture Layer
- `proximity-server` is one Node process. It holds spaces in memory, so it runs as one instance.
- `proximity-client` is a browser library with no framework. It loads the LiveKit client only when a person joins voice.
- LiveKit carries the audio. The service calls its room API and takes its webhooks.
- Latency target: a position reaches the others within 100 ms on one host.
- Availability: a restart drops the spaces, and each page joins again by itself.
- Security: audience, app, origin, and ticket checks before a person enters.
- Cost boundary: two containers on a server that already runs.

## Engineering Layer
- Stack: TypeScript, Node.js 22, `ws`, `jose`, `zod`, and `pino`, as in `sync-server`.
- Components: `proximity-server` (new), `proximity-client` (new), and `proximity-model`.
- Data ownership: `proximity-server` owns live positions, tickets, and recent messages. It stores nothing on disk.
- Configuration: environment variables and a JSON list of apps.
- Deployment: one image, and the Compose stack of this repository.
- API versioning: `/api/v1`.

## Component Paths
- src/proximity-server/
- src/proximity-client/
- src/proximity-model/
- src/sync-server/test/
- src/canvas-web/src/
- src/canvas-web/e2e-auth/
- deploy/
- docker-compose.yml
- .github/
- package.json
- pnpm-lock.yaml
- eslint.config.js
- docs/
- plan/
- product.yml
- CHANGELOG.md
- README.md

## Scope
- In: the criteria above.
- Out: the move of the whiteboard (row 90), the setup on a shared server (row 91), and the load check (row 92).
- Deferred: none.

## Assumptions
- One instance is enough for every app - impact if wrong: live data needs a shared store.
- The apps can send a point in two dimensions - impact if wrong: the contract needs a new field.

## Risks
- A page reaches a space that its person may not enter. Likelihood low, impact high. Mitigation: tickets come only from the app's backend, and tests try each wrong path.
- LiveKit changes a rule that the design needs. Likelihood low, impact high. Mitigation: cI runs the checks of the trial against a fixed version.
- One large pull request hides a fault. Likelihood medium, impact medium. Mitigation: separate subagents review the code for faults and for security before the merge.

## Dependencies
- Upstream: none.
- Downstream: rows 90 to 92.
- Approved dependencies: none new.
- Build target note: unchanged (ADR-0004).

## Active Skills
None

## Skill Map
| Requirement | Best-fit Skill | Rationale |
|-------------|----------------|-----------|
| REQ-001 - service-sign-in | ravintio-orchestrator | Inline: new service |
| REQ-002 - spaces-and-tickets | ravintio-orchestrator | Inline: new service |
| REQ-003 - live-positions | ravintio-orchestrator | Inline: new service |
| REQ-004 - space-audio | ravintio-orchestrator | Inline: new service |
| REQ-005 - space-messages | ravintio-orchestrator | Inline: new service |
| REQ-006 - proximity-sdk | ravintio-orchestrator | Inline: new package |
| REQ-007 - service-in-ci | ravintio-orchestrator | Inline: CI and Compose |

## Repo Instructions: None

Agent confirmed against plan/north-star.md: yes // Date and Time confirmed: 28 Dec 2026 @ 06:11 AM UTC
