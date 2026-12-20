# Design - 0000086-web-and-container-hardening

## Feature
- Problem: a build without a sync URL ships a page that may connect to any host on port 1234. Images float on tags, the web image runs as root, and no tool watches dependencies.
- Adoption mode: standard-iterative (signal: `src/` holds four components and sixty-eight archived runs)
- Feature ID: 0000086-web-and-container-hardening
- Discovery: see `plan/current/discovery.md`
- Version: 0.69.0 (minor)

## Product Layer
- User stories: US-001: As an operator, I want images and builds locked down. Then a tag change or a missing setting can't weaken the site.
- Acceptance criteria confirmed: 4.
  - AC-001: the web image build stops when `VITE_SYNC_URL` is empty. Compose passes one.
  - AC-002: images pin a digest where this host can read one. The web image runs as an unprivileged user.
  - AC-003: compose runs `canvas-web` and `sync-server` read-only, with all capabilities dropped and `no-new-privileges`.
  - AC-004: Dependabot watches npm, Actions, and Docker weekly. Every `app-ci.yml` job has a timeout.
- Constraints: ADR-0004, ADR-0017, ADR-0035, ADR-0086.
- Integrations: Dependabot.

## Architecture Layer
- The web image serves from `public.ecr.aws/nginx/nginx-unprivileged`, which runs as user 101 and listens on 5173 unchanged.
- `node` pins come from the ECR mirror of the official image. `postgres` and `coturn` pin Docker Hub digests.
- Keycloak keeps its tag, because the proxy refuses `quay.io`. Dependabot proposes its digest.
- The compose job checks that the web container runs as a user other than root.
- Latency, availability, and scalability targets: unchanged.
- Security: closes the wildcard connect fallback in images, root nginx, and floating tags.
- Cost boundary: none.

## Engineering Layer
- Stack: unchanged.
- Components: `canvas-web` image, `sync-server` image, compose, CI.
- Data ownership: unchanged.
- Configuration: `VITE_SYNC_URL` becomes required for image builds. Compose defaults it to `ws://localhost:1234`.
- Deployment: images change base. Ports stay.
- API versioning: unchanged.

## Component Paths
- src/canvas-web/
- src/sync-server/
- docker-compose.yml
- .github/
- docs/
- plan/
- product.yml
- CHANGELOG.md

## Scope
- In: the four criteria above, with tests that read each file.
- Out: the Keycloak digest, and a header CSP for the whole policy.
- Deferred: nothing.

## Assumptions
- The ECR mirror of `node` matches Docker Hub - impact if wrong: none, because the images pull from ECR.
- `sync-server` writes nothing to disk at run time - impact if wrong: the read-only container fails its health check in the compose job.

## Risks
- A digest pin goes stale. Likelihood high, impact low. Mitigation: Dependabot proposes updates weekly.
- A read-only root breaks a service. Likelihood low, impact medium. Mitigation: `/tmp` stays writable, and the compose job runs the stack.

## Dependencies
- Upstream: none.
- Downstream: none.
- Approved dependencies: none new.
- Build target note: no Docker daemon here (ADR-0004). The compose CI job builds and runs the images.

## Active Skills
None

## Skill Map
| Requirement | Best-fit Skill | Rationale |
|-------------|----------------|-----------|
| REQ-001 - locked-images | ravintio-orchestrator | Inline: Dockerfiles and compose |
| REQ-002 - dependency-watch | ravintio-orchestrator | Inline: Dependabot and job timeouts |

## Repo Instructions: None

## Confirmation

Agent confirmed against plan/north-star.md: yes // Date and Time confirmed: 20 Dec 2026 @ 11:20 PM UTC
