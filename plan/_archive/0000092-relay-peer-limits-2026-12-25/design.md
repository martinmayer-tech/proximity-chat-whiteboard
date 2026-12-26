# Design - 0000092-relay-peer-limits

## Feature
- Problem: the relay forwards traffic to any peer address. A signed-in person can reach private and loopback services on the relay host.
- Adoption mode: standard-iterative (signal: `src/` holds four components and seventy archived runs)
- Feature ID: 0000092-relay-peer-limits
- Discovery: see `plan/current/discovery.md`
- Version: 0.71.0 (minor)

## Product Layer
- User stories: US-001: As an operator, I want the relay to refuse private peers. Then a relay credential can't reach services inside my network.
- Acceptance criteria confirmed: 4.
  - AC-001: `deploy/turn/peer-limits.conf` denies each special-use IPv4 and IPv6 range.
  - AC-002: the file turns off TCP relay and multicast peers, and sets a user and a total quota.
  - AC-003: Compose and CI load the file. Only CI opens 127.0.0.1, for its browser suites.
  - AC-004: the CI relay answers 403 to a permission for a private or metadata address, and refuses a TCP relay allocation.
- Constraints: ADR-0004, ADR-0065, ADR-0069, ADR-0073.
- Integrations: coturn 4.6.

## Architecture Layer
- coturn reads `peer-limits.conf` through `-c`. Command-line flags still set ports, the secret, and TLS.
- `allowed-peer-ip` wins over `denied-peer-ip` in coturn, so CI adds `--allowed-peer-ip=127.0.0.1` beside `--allow-loopback-peers`.
- `user-quota=48` covers 8 links, 3 TURN URLs, and one restart for each. `total-quota=1200` bounds the host.
- Latency, availability, and scalability targets: unchanged.
- Security: closes relay access to private networks, loopback, cloud metadata, and multicast.
- Cost boundary: none.

## Engineering Layer
- Stack: unchanged.
- Components: `docker-compose.yml`, CI, and `canvas-web` tests.
- Data ownership: unchanged.
- Configuration: a new file, `deploy/turn/peer-limits.conf`.
- Deployment: the relay mounts the file read-only.
- API versioning: unchanged.

## Component Paths
- deploy/turn/
- docker-compose.yml
- .github/workflows/app-ci.yml
- src/canvas-web/
- docs/
- plan/
- product.yml

## Scope
- In: the four criteria above.
- Out: a PostgreSQL password, and bandwidth caps.
- Deferred: nothing.

## Assumptions
- coturn 4.6 answers 403 to a CreatePermission for a denied peer - impact if wrong: AC-004 fails in CI and shows the real code.
- The browser suites relay only through 127.0.0.1 - impact if wrong: they fail in CI with no relay candidate.

## Risks
- A host whose relay address is private breaks voice through the relay. Likelihood low, impact medium. Mitigation: `docs/quirks.md` names `allowed-peer-ip` for that case.

## Dependencies
- Upstream: none.
- Downstream: none.
- Approved dependencies: none new.
- Build target note: no Docker daemon here (ADR-0004). The CI `e2e` job runs the relay.

## Active Skills
None

## Skill Map
| Requirement | Best-fit Skill | Rationale |
|-------------|----------------|-----------|
| REQ-001 - relay-peer-limits | ravintio-orchestrator | Inline: config and a file test |
| REQ-002 - relay-peer-refusal | ravintio-orchestrator | Inline: a TURN client test |

## Repo Instructions: None

Agent confirmed against plan/north-star.md: yes // Date and Time confirmed: 25 Dec 2026 @ 09:53 AM UTC
