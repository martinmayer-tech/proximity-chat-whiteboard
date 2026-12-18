# Design - 0000073-browser-voice-load

## Feature
- Problem: no test runs a full voice group in real browsers.
- Adoption mode: standard-iterative (signal: `src/` holds four components and fifty-seven archived runs)
- Feature ID: 0000073-browser-voice-load
- Discovery: see `plan/current/discovery.md`
- Version: 0.58.0 (`canvas-web` 0.38.0)

## Product Layer
- User stories: US-001 in `plan/current/feature-brief.md`.
- Acceptance criteria confirmed: 2 (see `plan/current/feature-brief.md`)
- Constraints: north star limit "Browser load" asks for 6 to 8 real Chromium pages within the link cap. One CI runner draws each page in software WebGL.
- Integrations: none.

## Architecture Layer
- The spec opens 8 pages in separate contexts of one Chromium, with the fake voice file as the microphone.
- The pages stand 60 world units apart on one row, inside the hearing radius.
- Every 2 seconds for 20 seconds, the spec reads `__voice.peers()` on each page.
- The spec runs in its own Playwright project after the `chromium` project, so no other spec shares the runner. Changed in P2 after a 2-worker run failed.
- Latency, availability, and scalability targets: unchanged.
- Security: data class internal. Test only.
- Cost boundary: about 1 minute more CI time.

## Engineering Layer
- Stack: unchanged.
- Components: `src/canvas-web/e2e/test-req-001-browser-voice-load.spec.ts`, `src/canvas-web/e2e/cross-browser.ts`, `src/canvas-web/playwright.config.ts`.
- Data ownership: unchanged.
- Configuration: none.
- Dependency order: one unit, then docs.
- Deployment: unchanged.
- API versioning: unchanged.

## Component Paths
- src/canvas-web/
- docs/
- plan/
- product.yml

## Scope
- In: one spec with a full mesh and a capped mesh.
- Out: other engines and the relay at this size.
- Deferred: nothing.

## Assumptions
- One CI runner holds 8 pages with 28 audio links - impact if wrong: lower the page count to 6

## Risks
- Software WebGL and 28 links load the runner, so link setup may run slow. Likelihood medium, impact low. Mitigation: generous setup timeouts, with the 20-second hold checked after setup.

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
| REQ-001 - browser-voice-load | ravintio-orchestrator | Playwright |

## Repo Instructions: None

Agent confirmed against plan/north-star.md: yes // Date and Time confirmed: 18 Dec 2026 @ 03:06 AM UTC
