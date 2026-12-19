# Design - 0000076-long-soak

## Feature
- Problem: the CI soak is short, so slow leaks can hide.
- Adoption mode: standard-iterative (signal: `src/` holds four components and sixty archived runs)
- Feature ID: 0000076-long-soak
- Discovery: see `plan/current/discovery.md`
- Version: 0.61.0 (`sync-server` unchanged)

## Product Layer
- User stories: US-001 in `plan/current/feature-brief.md`.
- Acceptance criteria confirmed: 2 (see `plan/current/feature-brief.md`)
- Constraints: north star limit "Long soak".
- Integrations: none new.

## Architecture Layer
- A `long-soak` job in `app-ci.yml` runs beside the other jobs. It has a PostgreSQL 16 service and sets `SOAK_CLIENTS=100` and `SOAK_SECONDS=600`.
- The job has a 20-minute limit, so a stalled run fails.
- The short soak stays in the unit job.
- Latency, availability, and scalability targets: unchanged.
- Security: data class internal. No secret.
- Cost boundary: about 12 minutes of runner time for each CI run, in parallel.

## Engineering Layer
- Stack: unchanged.
- Components: `.github/workflows/app-ci.yml`, `src/sync-server/test/`.
- Data ownership: unchanged.
- Configuration: none new.
- Dependency order: the job, then the docs.
- Deployment: unchanged.
- API versioning: unchanged.

## Component Paths
- src/sync-server/
- docs/
- plan/
- product.yml
- .github/

## Scope
- In: the long soak job and a local long run.
- Out: soak code changes.
- Deferred: nothing.

## Assumptions
- A GitHub runner holds 100 clients for 10 minutes within the heap bound - impact if wrong: the job fails, and the bound needs review.

## Risks
- The job becomes the slowest check on each PR. Likelihood high, impact low. Mitigation: it runs in parallel.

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
| REQ-001 - long-soak-job | ravintio-orchestrator | Vitest reads the workflow, and CI runs it |

## Repo Instructions: None

Agent confirmed against plan/north-star.md: yes // Date and Time confirmed: 19 Dec 2026 @ 06:15 AM UTC
