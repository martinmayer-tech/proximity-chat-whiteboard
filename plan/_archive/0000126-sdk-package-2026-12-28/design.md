# Design - 0000126-sdk-package

## Feature
- Problem: The SDK is a private package that exports TypeScript source and needs this workspace. An app in another repository can't install it, so the service has no way to reach its first outside user.
- Adoption mode: standard-iterative (signal: `src/` holds four components and eighty-five archived runs)
- Feature ID: 0000126-sdk-package
- Discovery: see `plan/current/discovery.md`
- Version: 0.88.0 (minor)

## Product Layer
- User stories:
  - US-001: As a developer of another app, I want to install the SDK as one file, so that my repository needs nothing from this one.
  - US-002: As a developer of another app, I want one page that takes me from nothing to voice.
- Acceptance criteria confirmed: 4.
  - AC-001: one command writes a package file with JavaScript, types, and the model inside.
  - AC-002: a project outside the workspace installs it, checks its types, and builds.
  - AC-003: a page that never joins voice loads no audio code.
  - AC-004: one guide covers Keycloak, the ticket call, the page, and an update.
- Constraints: ADR-0100 and ADR-0102.
- Integrations: none.

## Architecture Layer
- The package holds the SDK and the model as ES modules.
- LiveKit's client stays a dependency with a fixed version, and loads on the first voice join.
- Latency target: no change.
- Availability: no change.
- Security: no test hook, and no publishing.
- Cost boundary: under 2 minutes in CI.

## Engineering Layer
- Stack: as in the north star.
- Components: `proximity-client`.
- Data ownership: unchanged.
- Configuration: none.
- Deployment: none. An app copies the file into its own repository.
- API versioning: the package version follows `product.yml`.

## Component Paths
- src/proximity-client/
- src/proximity-model/
- .github/
- package.json
- pnpm-lock.yaml
- eslint.config.js
- .gitignore
- src/proximity-server/
- deploy/
- docs/
- plan/
- product.yml
- CHANGELOG.md
- README.md

## Scope
- In: the criteria above.
- Out: a public package on npm.
- Deferred: none.

## Assumptions
- An app can keep a package file in its repository - impact if wrong: it needs a private registry instead.

## Risks
- The package differs from the source that the tests cover. Likelihood medium, impact medium. Mitigation: a test compares the exported names, and an outside project builds with it.
- An app keeps an old file and misses a fix. Likelihood medium, impact medium. Mitigation: the guide has an update section.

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
| REQ-001 - package-file | ravintio-orchestrator | Inline: new package |
| REQ-002 - app-guide | ravintio-orchestrator | Inline: docs |

## Repo Instructions: None

Agent confirmed against plan/north-star.md: yes // Date and Time confirmed: 28 Dec 2026 @ 11:39 AM UTC
