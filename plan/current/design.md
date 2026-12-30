# Design - 0000127-app-owned-setup

## Feature
- Problem: The guides explain the commands, but not how a person gets in, which addresses are public, or which repository owns each part. They leave the backend's Keycloak client to a script that a rebuild of the app's server forgets.
- Adoption mode: standard-iterative (signal: `src/` holds four components and eighty-six archived runs)
- Feature ID: 0000127-app-owned-setup
- Discovery: see `plan/current/discovery.md`
- Version: 0.88.1 (patch)

## Product Layer
- User stories:
  - US-001: As an operator, I want one page that explains the parts, the addresses, and the sign-in, so that I know what is public.
  - US-002: As an app developer, I want the realm changes in my own repository, so that a rebuild brings them back.
- Acceptance criteria confirmed: 3.
  - AC-001: one page covers the parts, the public addresses, the join, the protection, and the ownership.
  - AC-002: the install guide and the Event Storming guide let the app's own files and script do the Keycloak step.
  - AC-003: each new claim about a setting matches the code or the Compose files.
- Constraints: ADR-0104 and ADR-0106.
- Integrations: none.

## Architecture Layer
- No change of the running parts.
- The app's repository owns every change to the app's own stack.
- Latency target: no change.
- Availability: no change.
- Security: the guides hold no secret, and the app's realm file names its secret as a variable.
- Cost boundary: none.

## Engineering Layer
- Stack: as in the north star.
- Components: `proximity-server` for the deployment guides, and `proximity-client` for the app guide.
- Data ownership: unchanged.
- Configuration: none.
- Deployment: guides only.
- API versioning: no change.

## Component Paths
- deploy/
- src/proximity-client/
- src/proximity-server/
- src/sync-server/test/
- docs/
- plan/
- product.yml
- CHANGELOG.md
- README.md

## Scope
- In: the criteria above.
- Out: changes in the Event Storming repository.
- Deferred: none.

## Assumptions
- The app keeps a realm file and a script of its own - impact if wrong: it uses `setup-keycloak.sh`, which stays.

## Risks
- The guide names a script that the app doesn't have yet. Likelihood medium, impact low. Mitigation: the guide keeps `setup-keycloak.sh` as the other way.
- The page drifts from the code. Likelihood low, impact medium. Mitigation: a test compares its numbers and ports with the code.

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
| REQ-001 - how-it-works | ravintio-orchestrator | Inline: docs |
| REQ-002 - app-owns-setup | ravintio-orchestrator | Inline: docs |

## Repo Instructions: None

Agent confirmed against plan/north-star.md: yes // Date and Time confirmed: 30 Dec 2026 @ 12:28 PM UTC
