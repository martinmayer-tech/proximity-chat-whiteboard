# Design - 0000052-frame-src-self

## Feature
- Problem: the policy blocks the last step of silent sign-in renewal.
- Adoption mode: standard-iterative (signal: `src/` holds four components and thirty-nine archived runs)
- Feature ID: 0000052-frame-src-self
- Discovery: see `plan/current/discovery.md`
- Version: 0.40.0 (`canvas-web` 0.25.0)

## Product Layer
- User stories: US-001 to US-001 in `plan/current/feature-brief.md`.
- Acceptance criteria confirmed: 1 (see `plan/current/feature-brief.md`)
- Constraints: ADR-0017 builds the policy from the build settings. ADR-0007 renews tokens through oidc-client-ts.
- Integrations: none.

## Architecture Layer
- Policy: `contentSecurityPolicy` lists `'self'` and the sign-in origin in `frame-src` when sign-in is on (ADR-0050).
- With sign-in off, `frame-src` stays `'none'`.
- Latency, availability, and scalability targets: unchanged.
- Security: data class internal. Allows frames from the page's own origin only when sign-in is on. `frame-ancestors 'none'` still stops other sites from framing the page.
- Cost boundary: not constrained.

## Engineering Layer
- Stack: unchanged.
- Components: `src/canvas-web/src/csp.ts`, `src/canvas-web/src/test-req-001-csp-policy.test.ts`.
- Data ownership: unchanged.
- Configuration: none.
- Dependency order: the policy only.
- Deployment: unchanged.
- API versioning: unchanged.

## Component Paths
- src/canvas-web/
- docs/
- plan/
- product.yml

## Scope
- In: the `frame-src` source list.
- Out: other directives.
- Deferred: nothing.

## Assumptions
- Silent renewal ends on the redirect URI - impact if wrong: a frame on another own-origin page also passes

## Risks
- A same-origin frame could load a page of the app inside itself. Likelihood low, impact low. Mitigation: only same-origin pages load, and they follow the same policy.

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
| REQ-001 - frame-self | ravintio-orchestrator | A pure policy function |

## Repo Instructions: None

Agent confirmed against plan/north-star.md: yes // Date and Time confirmed: 15 Dec 2026 @ 03:40 AM UTC
