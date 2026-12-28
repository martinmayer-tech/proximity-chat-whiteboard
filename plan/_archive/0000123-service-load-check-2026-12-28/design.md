# Design - 0000123-service-load-check

## Feature
- Problem: The next deployment may serve a company of 20 people. Nobody has measured 20 people who talk in one space, and an operator has no numbers to size a server.
- Adoption mode: standard-iterative (signal: `src/` holds four components and eighty-four archived runs)
- Feature ID: 0000123-service-load-check
- Discovery: see `plan/current/discovery.md`
- Version: 0.87.0 (minor)

## Product Layer
- User stories:
  - US-001: As an operator, I want to know what 20 people cost, so that I can size the server.
  - US-002: As a company, I want 20 people in one space to hear each other without gaps.
- Acceptance criteria confirmed: 6.
  - AC-001: 20 people talk in one space for the length of the check, and each hears the 19 others.
  - AC-002: the check records join time, lost audio, processor use, memory, and traffic, and fails past a limit.
  - AC-003: CI runs the check on each pull request.
  - AC-004: the docs hold the measured numbers and a size for the server.
  - AC-005: kept messages stay under a fixed amount of memory, and a listener takes one voice track per person.
  - AC-006: each review finding above low has a fix, or a backlog entry with a reason.
- Constraints: ADR-0100, ADR-0102, and ADR-0104.
- Integrations: LiveKit.

## Architecture Layer
- The check starts the real service and LiveKit, and opens pages that each hold several people.
- The people use the SDK, as an app does.
- Latency target: a join gives sound within 3 seconds for 95% of people.
- Availability: the check stops cleanly and leaves no process.
- Security: random secrets, on the loopback only.
- Cost boundary: under 4 minutes in CI.

## Engineering Layer
- Stack: as in the north star.
- Components: `proximity-client` for the check, and `proximity-server` for the docs.
- Data ownership: unchanged.
- Configuration: none for an operator.
- Deployment: none.
- API versioning: no change.

## Component Paths
- src/proximity-client/
- src/proximity-server/
- src/proximity-model/
- src/canvas-web/
- src/sync-server/
- deploy/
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
- Out: more than one LiveKit server, and video.
- Deferred: none.

## Assumptions
- One LiveKit process on one machine carries 20 people - impact if wrong: the docs name the real limit.

## Risks
- Browsers in the check use more processor than the service, and hide its limit. Likelihood high, impact medium. Mitigation: the check reads the use of each process apart.
- A busy runner fails the check with no fault in the code. Likelihood medium, impact medium. Mitigation: limits leave room, and each number has its own message.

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
| REQ-001 - twenty-voices | ravintio-orchestrator | Inline: new check |
| REQ-002 - shared-limits | ravintio-orchestrator | Inline: review findings |
| REQ-003 - sizing-guide | ravintio-orchestrator | Inline: docs and review |

## Repo Instructions: None

Agent confirmed against plan/north-star.md: yes // Date and Time confirmed: 28 Dec 2026 @ 10:35 AM UTC
