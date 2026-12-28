# Design - 0000122-shared-server-deployment

## Feature
- Problem: The service runs only in the local Compose stack. Event Storming already has a server with Caddy, Keycloak, and coturn, and the service must run beside them.
- Adoption mode: standard-iterative (signal: `src/` holds four components and eighty-three archived runs)
- Feature ID: 0000122-shared-server-deployment
- Discovery: see `plan/current/discovery.md`
- Version: 0.86.0 (minor)

## Product Layer
- User stories:
  - US-001: As an operator, I want to add the service to a server that already runs another app.
  - US-002: As a person behind a strict network, I want voice to work.
  - US-003: As an operator, I want each step to be safe to repeat.
- Acceptance criteria confirmed: 5.
  - AC-001: the service and LiveKit start as their own project beside a running stack, and never stop it.
  - AC-002: two browsers talk and type through the shared Caddy, with sign-in from the shared Keycloak.
  - AC-003: a browser that can use only the relay hears the other one.
  - AC-004: the setup script adds the Keycloak parts, and a second run changes nothing.
  - AC-005: the guide lists each step on the server, and what only the human can do.
- Constraints: ADR-0086, ADR-0100, and ADR-0102.
- Integrations: Caddy, Keycloak, coturn, and LiveKit.

## Architecture Layer
- The service joins the Docker network of the other stack, under its own project name.
- Caddy sends `chat.{domain}` to the service and `media.{domain}` to LiveKit.
- Audio goes straight to LiveKit over UDP 7882, or TCP 7881, or the shared relay.
- Latency target: none new.
- Availability: a restart of the service leaves the other app alone.
- Security: LiveKit's admin calls and the webhook stay off the public hosts. The relay reaches one private address only.
- Cost boundary: about 0.8 GB of memory on the shared server.

## Engineering Layer
- Stack: as in the north star.
- Components: `proximity-server`, with files under `deploy/`.
- Data ownership: unchanged.
- Configuration: one new `.env`, beside the one of the other stack.
- Deployment: Compose, built on the server.
- API versioning: no change.

## Component Paths
- src/proximity-server/
- src/proximity-client/
- src/canvas-web/
- src/sync-server/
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
- Out: changes in the Event Storming repository or on its server.
- Deferred: none.

## Assumptions
- The server runs the current files of Event Storming - impact if wrong: the steps need a change on the day.

## Risks
- The real server differs from the rehearsal. Likelihood medium, impact medium. Mitigation: the guide starts with checks, and each step names its undo.
- The new subnet restarts the other app once. Likelihood high, impact low. Mitigation: the guide says so, and asks for an agreed time.
- The relay opens a way into the private network. Likelihood low, impact high. Mitigation: one allowed address, no TCP relay, and a test that another address fails.

## Dependencies
- Upstream: none.
- Downstream: row 92.
- Approved dependencies: none new.
- Build target note: unchanged (ADR-0004).

## Active Skills
None

## Skill Map
| Requirement | Best-fit Skill | Rationale |
|-------------|----------------|-----------|
| REQ-001 - shared-stack | ravintio-orchestrator | Inline: new Compose project |
| REQ-002 - setup-script | ravintio-orchestrator | Inline: Keycloak setup |

## Repo Instructions: None

Agent confirmed against plan/north-star.md: yes // Date and Time confirmed: 28 Dec 2026 @ 09:25 AM UTC
