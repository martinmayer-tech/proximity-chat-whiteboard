# Design - 0000070-short-lived-turn-credentials

## Feature
- Problem: the page bundle holds a static TURN password that anyone can reuse.
- Adoption mode: standard-iterative (signal: `src/` holds four components and fifty-five archived runs)
- Feature ID: 0000070-short-lived-turn-credentials
- Discovery: see `plan/current/discovery.md`
- Version: 0.56.0 (`sync-server` 0.29.0, `canvas-web` 0.37.0)

## Product Layer
- User stories: US-001 to US-002 in `plan/current/feature-brief.md`.
- Acceptance criteria confirmed: 3 (see `plan/current/feature-brief.md`)
- Constraints: north star limit "Relay security".
- Integrations: coturn `use-auth-secret`.

## Architecture Layer
- `sync-server`: `GET /api/v1/turn-credentials` needs a person bearer token and an allowed origin, as the agent token routes do. It answers `{ iceServers, expiresAt }`. Agent tokens get 401.
- Credential: username `{unix expiry}:{userId}`, credential base64 HMAC-SHA1 of the username under `TURN_SECRET`.
- `canvas-web`: `VoiceMesh` takes an optional ICE source. On join it fetches before it builds links. A failure keeps `VITE_ICE_SERVERS`.
- Latency, availability, and scalability targets: unchanged.
- Security: data class internal. `TURN_SECRET` comes from the environment, never the repo. Each credential lasts `TURN_TTL_SECONDS`, default 3600.
- Cost boundary: not constrained.

## Engineering Layer
- Stack: unchanged. `node:crypto` only.
- Components: `src/sync-server/src/turn-credentials.ts`, `settings.ts`, `server.ts`, `main.ts`, `openapi.yaml`. `src/canvas-web/src/voice.ts`, `sync.ts`, `App.tsx`, `playwright.turn.config.ts`. `docker-compose.yml`, `.github/workflows/app-ci.yml`.
- Data ownership: unchanged.
- Configuration: `TURN_SECRET`, `TURN_URLS`, `TURN_TTL_SECONDS` on `sync-server`.
- Dependency order: the server route, then the page fetch, then Compose and the relay suite.
- Deployment: unchanged.
- API versioning: additive route under `/api/v1/`.

## Component Paths
- src/sync-server/
- src/canvas-web/
- docs/
- plan/
- product.yml
- docker-compose.yml
- .github/
- README.md
- CHANGELOG.md

## Scope
- In: the credential route, the page fetch, Compose, and the relay suite.
- Out: TLS on the relay. Renewal during a call.
- Deferred: nothing.

## Assumptions
- coturn 4.6 accepts `--use-auth-secret` with `--static-auth-secret` - impact if wrong: the relay suite fails and Compose needs another flag

## Risks
- A signed-in person can still mint credentials and share them. Likelihood low, impact low. Mitigation: credentials expire after one hour by default.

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
| REQ-001 - credential-route | ravintio-orchestrator | Vitest |
| REQ-002 - page-fetch | ravintio-orchestrator | Vitest |
| REQ-003 - relay-secret | ravintio-orchestrator | Playwright relay suite |

## Repo Instructions: None

Agent confirmed against plan/north-star.md: yes // Date and Time confirmed: 18 Dec 2026 @ 02:19 AM UTC
