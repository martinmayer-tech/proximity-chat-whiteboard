# Design - 0000026-production-build-hardening

## Feature
- Problem: the page runs with no Content-Security-Policy (S-010), and every build exposes test hooks (S-008, S-1002).
- Adoption mode: standard-iterative (signal: `src/` holds three components and eleven archived runs)
- Feature ID: 0000026-production-build-hardening
- Discovery: see `plan/current/discovery.md`
- Version: 0.12.0 (new policy in `canvas-web`, minor bump)

## Product Layer
- User stories: US-001 and US-002 in `plan/current/feature-brief.md`.
- Acceptance criteria confirmed: 3 (see `plan/current/feature-brief.md`)
- Constraints: ADR-0004 sets the build target. ADR-0007 turns sign-in off when the build has no authority.
- Integrations: none new.

## Architecture Layer
- Policy: `contentSecurityPolicy({ syncUrl, oidcAuthority })` in `csp.ts` returns the policy text. It is a pure function.
- Directives: `default-src 'self'`, `script-src 'self'`, `style-src 'self'`, `img-src 'self' data: blob:`, `worker-src 'self' blob:`, `object-src 'none'`, and `base-uri 'self'`.
- Connections: `connect-src 'self'` plus the sync URL origin and the OIDC authority origin. With no sync URL, it allows `ws://*:1234` and `wss://*:1234`, to match the page's fallback.
- Sign-in: with an authority, `form-action` and `frame-src` also allow its origin. Without one, `frame-src 'none'`.
- Delivery: a Vite plugin with `apply: "build"` writes the policy into `index.html` as a `<meta http-equiv>` tag. The build knows the sync URL and authority, and nginx does not (ADR-0017).
- Frames: a meta policy can't set `frame-ancestors`, so `nginx.conf` sends `Content-Security-Policy: frame-ancestors 'none'`.
- PixiJS: `main.tsx` imports `pixi.js/unsafe-eval`, so the renderer needs no `'unsafe-eval'`.
- Test hooks: `App.tsx` sets `window.__board` and `window.__voice` only when `import.meta.env.DEV` holds. Vite replaces the flag with `false` in a build, and the bundler drops the code (ADR-0018).
- Performance target: no change.
- Security: closes S-008, S-010, and S-1002. Data class: internal.
- Observability: the browser reports each violation in the console.
- Cost boundary: not constrained.

## Engineering Layer
- Stack: unchanged. No new dependencies.
- Components: `canvas-web` only: `csp.ts`, `vite.config.ts`, `main.tsx`, `App.tsx`, `nginx.conf`, and `playwright.config.ts`.
- Data ownership: unchanged.
- Configuration: none new. The policy reads the existing `VITE_SYNC_URL` and `VITE_OIDC_AUTHORITY`.
- Dependency order: the policy, then the built page under it, then the hook gate.
- Deployment: the image build writes the policy. The compose smoke test checks the header and the tag.
- API versioning: none.

## Component Paths
- src/canvas-web/
- .github/workflows/
- docs/
- plan/
- product.yml

## Scope
- In: the policy, its delivery, PixiJS without eval, and the hook gate.
- Out: HSTS and other headers, and a policy for `sync-server`.
- Deferred: nothing.

## Assumptions
- `oidc-client-ts` renews with a refresh token - impact if wrong: renewal needs a frame, and `frame-src` already allows the provider.

## Risks
- A missing source blocks part of the page. Likelihood medium, impact high. Mitigation: an e2e test drives the built page and fails on any violation.
- PixiJS still needs eval in a path the swap doesn't cover. Likelihood low, impact high. Mitigation: the same e2e test draws notes and the grid.

## Dependencies
- Upstream: 0000001 skeleton, 0000003 sign-in.
- Downstream: rows 16 and 18 keep the policy when they add bundles and agent access.
- Approved dependencies: none new.
- Approved tool dependencies: none new.
- Build target note: unchanged (ADR-0004).

## Active Skills
None

## Skill Map
| Requirement | Best-fit Skill | Rationale |
|-------------|----------------|-----------|
| REQ-001 - csp-policy | ravintio-orchestrator (light run) | Pure function with Vitest tests |
| REQ-002 - csp-board | ravintio-orchestrator (light run) | Built page under Playwright |
| REQ-003 - no-test-hooks | ravintio-orchestrator (light run) | Build output check and a Playwright check |

## Repo Instructions: None

Agent confirmed against plan/north-star.md: yes // Date and Time confirmed: 12 Dec 2026 @ 01:41 AM UTC
