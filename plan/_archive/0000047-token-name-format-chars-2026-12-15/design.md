# Design - 0000047-token-name-format-chars

## Feature
- Problem: a token name can hold characters that reorder or hide text.
- Adoption mode: standard-iterative (signal: `src/` holds four components and forty-one archived runs)
- Feature ID: 0000047-token-name-format-chars
- Discovery: see `plan/current/discovery.md`
- Version: 0.42.0 (`sync-server` 0.24.0)

## Product Layer
- User stories: US-001 to US-001 in `plan/current/feature-brief.md`.
- Acceptance criteria confirmed: 1 (see `plan/current/feature-brief.md`)
- Constraints: ADR-0022 checks token requests with zod. ADR-0031 shows the token name as the agent's presence name.
- Integrations: none.

## Architecture Layer
- Rule: the name pattern refuses `\p{Cc}`, `\p{Cf}`, `\p{Cs}`, `\p{Zl}`, and `\p{Zp}` (ADR-0052).
- The OpenAPI name field states the rule.
- Latency, availability, and scalability targets: unchanged.
- Security: data class internal. Closes misleading agent names in presence. No storage change.
- Cost boundary: not constrained.

## Engineering Layer
- Stack: unchanged.
- Components: `src/sync-server/src/agent-tokens.ts`, `src/sync-server/docs/openapi.yaml`.
- Data ownership: unchanged.
- Configuration: none.
- Dependency order: the pattern, then the spec.
- Deployment: unchanged.
- API versioning: unchanged.

## Component Paths
- src/sync-server/
- docs/
- plan/
- product.yml

## Scope
- In: the token name pattern.
- Out: older tokens and person names.
- Deferred: nothing.

## Assumptions
- Token names never need zero-width joiners - impact if wrong: emoji sequences with joiners fail. Single emoji still pass

## Risks
- A real name with a joiner fails. Likelihood low, impact low. Mitigation: the answer names the field, and the person picks another name.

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
| REQ-001 - visible-name | ravintio-orchestrator | A pure zod check |

## Repo Instructions: None

Agent confirmed against plan/north-star.md: yes // Date and Time confirmed: 15 Dec 2026 @ 03:57 AM UTC
