# Design - 0000045-startup-settings

## Feature
- Problem: blank and malformed settings start a server that listens too wide or refuses everyone, and blank build settings break the page.
- Adoption mode: standard-iterative (signal: `src/` holds four components and twenty-six archived runs)
- Feature ID: 0000045-startup-settings
- Discovery: see `plan/current/discovery.md`
- Version: 0.27.0 (`sync-server` 0.18.0, `canvas-web` 0.17.0)

## Product Layer
- User stories: US-001 to US-003 in `plan/current/feature-brief.md`.
- Acceptance criteria confirmed: 3 (see `plan/current/feature-brief.md`)
- Constraints: ADR-0007 fails closed with no issuer. ADR-0017 bakes build settings into the page.
- Integrations: none.

## Architecture Layer
- Settings: `src/sync-server/src/settings.ts` exports `readSettings(env)`. It treats a blank value as unset for every setting (ADR-0035).
- Port and host: `PORT` must be 0 to 65535 and defaults to 1234. Port 0 stays for tests that need a free port. `HOST` defaults to 127.0.0.1.
- Issuer: `OIDC_ISSUER` and `OIDC_JWKS_URL` must use `http` or `https`. The settings drop a trailing slash from the issuer.
- Token check: `jwtVerify` accepts the issuer with and without a trailing slash, since providers differ on the slash (ADR-0035).
- Build: `src/canvas-web/src/settings.ts` treats a blank build value as unset. The Dockerfile takes `VITE_SYNC_URL` as a build argument.
- Latency, availability, and scalability targets: unchanged.
- Security: data class internal. A blank `HOST` no longer opens every interface.
- Cost boundary: not constrained.

## Engineering Layer
- Stack: unchanged.
- Components: `sync-server` `settings.ts`, `main.ts`, and `auth.ts`. `canvas-web` `settings.ts`, `sync.ts`, `auth.ts`, and `Dockerfile`.
- Data ownership: unchanged.
- Configuration: no new setting. `VITE_SYNC_URL` becomes a Docker build argument.
- Dependency order: server settings, then the issuer check, then the build settings.
- Deployment: the image build takes `--build-arg VITE_SYNC_URL`.
- API versioning: unchanged.

## Component Paths
- src/sync-server/
- src/canvas-web/
- docs/
- plan/
- product.yml

## Scope
- In: blank and malformed settings in both components, and the build argument.
- Out: new settings and the `frame-src` rule (backlog 0000052).
- Deferred: nothing.

## Assumptions
- Only tests set `PORT=0`, to get a free port - impact if wrong: none, since 0 stays allowed.

## Risks
- A deployment relies on a blank `HOST` to listen on every interface. Likelihood low, impact medium. Mitigation: the docs say to set `HOST=0.0.0.0`, as the compose file does.
- Two issuer forms widen the `iss` check. Likelihood low, impact low. Mitigation: both forms name the same authority.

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
| REQ-001 - listen-settings | ravintio-orchestrator | Unit runs of the settings parse |
| REQ-002 - issuer-settings | ravintio-orchestrator | A settings parse and a local key set |
| REQ-003 - build-settings | ravintio-orchestrator | Pure functions and the Dockerfile text |

## Repo Instructions: None

Agent confirmed against plan/north-star.md: yes // Date and Time confirmed: 12 Dec 2026 @ 02:48 PM UTC
