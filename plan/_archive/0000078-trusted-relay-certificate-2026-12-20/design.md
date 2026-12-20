# Design - 0000078-trusted-relay-certificate

## Feature
- Problem: the TLS relay run skips the certificate check, so it proves no chain.
- Adoption mode: standard-iterative (signal: `src/` holds four components and sixty-two archived runs)
- Feature ID: 0000078-trusted-relay-certificate
- Discovery: see `plan/current/discovery.md`
- Version: 0.63.0 (minor)

## Product Layer
- User stories: US-001: As an operator, I want the TLS relay test to check the certificate, so that a bad chain fails CI.
- Acceptance criteria confirmed: 2. AC-001: the TLS run launches Chromium without `--ignore-certificate-errors`. AC-002: the TLS relay suite passes with a certificate signed by a run-time CA that Chromium trusts.
- Constraints: ADR-0073, ADR-0079.
- Integrations: none new.

## Architecture Layer
- `src/canvas-web/scripts/test-relay-certs.sh` makes the CA and relay certificate, deletes the CA key, and adds the CA to the NSS store.
- The `e2e` job runs the script in place of the self-signed step.
- `playwright.turn.config.ts` drops the flag.
- Latency, availability, and scalability targets: unchanged.
- Security: data class internal. The CA key lives only until signing. No secret in the repo.
- Cost boundary: none.

## Engineering Layer
- Stack: unchanged. The script needs OpenSSL and NSS `certutil` (`libnss3-tools`).
- Components: `canvas-web` test setup, `.github/workflows/app-ci.yml`.
- Data ownership: unchanged.
- Configuration: none new.
- Dependency order: the script, then the workflow, then the config.
- Deployment: unchanged.
- API versioning: unchanged.

## Component Paths
- src/canvas-web/
- docs/
- plan/
- product.yml
- .github/
- CHANGELOG.md

## Scope
- In: the CA script, the workflow step, the Playwright flag.
- Out: a public certificate.
- Deferred: nothing.

## Assumptions
- Chromium checks TURN TLS certificates against the NSS store - impact if wrong: the TLS run fails, and the trust step needs another store.

## Risks
- The runner image lacks `certutil`. Likelihood medium, impact low. Mitigation: the step installs `libnss3-tools`.

## Dependencies
- Upstream: none.
- Downstream: none.
- Approved dependencies: none new.
- Approved tool dependencies: `libnss3-tools` on the CI runner.
- Build target note: unchanged (ADR-0004).

## Active Skills
None

## Skill Map
| Requirement | Best-fit Skill | Rationale |
|-------------|----------------|-----------|
| REQ-001 - trusted-relay-certificate | ravintio-orchestrator | Inline: a script, a workflow step, and one flag |

## Repo Instructions: None

## Confirmation

Agent confirmed against plan/north-star.md: yes // Date and Time confirmed: 20 Dec 2026 @ 02:33 PM UTC
