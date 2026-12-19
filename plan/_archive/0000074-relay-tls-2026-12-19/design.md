# Design - 0000074-relay-tls

## Feature
- Problem: the relay carries TURN in clear text, and TLS-only networks block it.
- Adoption mode: standard-iterative (signal: `src/` holds four components and fifty-eight archived runs)
- Feature ID: 0000074-relay-tls
- Discovery: see `plan/current/discovery.md`
- Version: 0.59.0 (`canvas-web` 0.39.0)

## Product Layer
- User stories: US-001 in `plan/current/feature-brief.md`.
- Acceptance criteria confirmed: 2 (see `plan/current/feature-brief.md`)
- Constraints: north star limit "Relay TLS". No domain exists, so tests use a self-signed certificate made at run time.
- Integrations: coturn TLS listener.

## Architecture Layer
- Compose: coturn adds `--tls-listening-port=5349 --cert --pkey` when `/certs/cert.pem` and `/certs/key.pem` exist. Otherwise it keeps `--no-tls`.
- CI: a step makes a self-signed certificate for 127.0.0.1 with `openssl`, and coturn listens with it.
- Voice stats add `relayProtocol` from the chosen local candidate.
- The relay suite reads `TURN_TRANSPORT`. With `tls`, `TURN_URLS` holds only `turns:127.0.0.1:5349?transport=tcp`, and the spec checks for a `tls` relay.
- Latency, availability, and scalability targets: unchanged.
- Security: data class internal. The key never enters the repo. Compose mounts it read-only.
- Cost boundary: about 30 seconds more CI time.

## Engineering Layer
- Stack: unchanged.
- Components: `src/canvas-web/src/voice.ts`, `src/canvas-web/playwright.turn.config.ts`, `src/canvas-web/e2e-turn/test-req-002-relay-call.spec.ts`, `docker-compose.yml`, `.github/workflows/app-ci.yml`.
- Data ownership: unchanged.
- Configuration: `TURN_TRANSPORT` for the relay suite. `TURN_CERT_DIR` for Compose.
- Dependency order: stats, then the relay suite, then Compose and CI.
- Deployment: unchanged.
- API versioning: unchanged.

## Component Paths
- src/canvas-web/
- docs/
- plan/
- product.yml
- docker-compose.yml
- .github/
- .gitignore

## Scope
- In: coturn TLS, the relay protocol stat, and a TLS relay run.
- Out: public certificates and DTLS.
- Deferred: nothing.

## Assumptions
- Chromium accepts a self-signed certificate on a TURN TLS server - impact if wrong: the suite needs the certificate in a trust store for Chromium. Proved wrong in P2: Chromium drops the TLS connection. The TLS run launches Chromium with `--ignore-certificate-errors`. A real host needs a certificate that browsers trust.

## Risks
- A Chromium update may start to check TURN certificates. Likelihood low, impact medium. Mitigation: the TLS run fails loudly, and the fix is a trusted test certificate.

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
| REQ-001 - relay-protocol | ravintio-orchestrator | Vitest |
| REQ-002 - tls-relay-call | ravintio-orchestrator | Playwright relay suite |

## Repo Instructions: None

Agent confirmed against plan/north-star.md: yes // Date and Time confirmed: 19 Dec 2026 @ 05:29 AM UTC
