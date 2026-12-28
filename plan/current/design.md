# Design - 0000097-repo-safeguards

## Feature
- Problem: CI checks no library for known faults and no commit for secrets, and anyone with write access can push to `main`.
- Adoption mode: standard-iterative (signal: `src/` holds four components and seventy-seven archived runs)
- Feature ID: 0000097-repo-safeguards
- Discovery: see `plan/current/discovery.md`
- Version: 0.80.0 (minor)

## Product Layer
- User stories:
  - US-001: As a maintainer, I want CI to stop a pull request that adds a library with a serious known fault. Then it never reaches `main`.
  - US-002: As a maintainer, I want CI to stop a pull request that holds a secret. Then I learn of it before the merge.
  - US-003: As the repository owner, I want a ready ruleset for `main` and the steps for the other settings. Then I can turn them on in minutes.
- Acceptance criteria confirmed: 5.
  - AC-001: CI fails when a library has a known fault rated high or critical.
  - AC-002: CI fails when any commit of the branch holds a secret, even one that a later commit removes.
  - AC-003: the made-up test tokens pass the scan, and a real-looking token in the same file fails.
  - AC-004: the ruleset file blocks deletes, forced pushes, and direct pushes to `main`, and allows squash merges only.
  - AC-005: each check that the ruleset requires is a job that runs on every pull request.
- Constraints: ADR-0086, and the rule that the agent never changes repository settings.
- Integrations: the npm advisory service, through `pnpm audit`.

## Architecture Layer
- `app-ci.yml` gains the job `audit` and the job `secrets`.
- `secrets` runs the Gitleaks image, pinned to a digest, with no network and a read-only mount of the full history.
- `.gitleaks.toml` allows two exact made-up values, not files or folders.
- `.github/rulesets/main.json` holds the ruleset in the format that GitHub imports.
- Latency, availability, and scalability targets: none.
- Security: GitHub push protection stops a secret before it leaves a computer. The CI scan is the second check.
- Cost boundary: two short CI jobs.

## Engineering Layer
- Stack: unchanged. Gitleaks runs only in CI.
- Components: `canvas-web` holds the workflow tests, as before. `agent-mcp` gets the fixed `hono`.
- Data ownership: unchanged.
- Configuration: none.
- Deployment: the human imports the ruleset and turns on three settings.
- API versioning: unchanged.

## Component Paths
- .github/
- .gitleaks.toml
- package.json
- pnpm-lock.yaml
- src/canvas-web/
- src/agent-mcp/
- docs/
- plan/
- product.yml
- CHANGELOG.md
- README.md

## Scope
- In: the criteria above.
- Out: changing the repository settings, and merging the open Dependabot pull requests.
- Deferred: the settings themselves, which only the human changes.

## Assumptions
- The jobs keep their names - impact if wrong: a test fails when the ruleset names a job that no longer exists.

## Risks
- A new advisory blocks an unrelated pull request. Likelihood medium, impact low. Mitigation: only high and critical ones block, and an override fixes most.
- A required check that never reports blocks every merge. Likelihood low, impact high. Mitigation: a test compares the ruleset with the jobs.
- The human never applies the settings. Likelihood medium, impact medium. Mitigation: the final report and the row's reply name the steps.

## Dependencies
- Upstream: none.
- Downstream: none.
- Approved dependencies: none new.
- Build target note: unchanged (ADR-0004).

## Active Skills
None

## Skill Map
| Requirement | Best-fit Skill | Rationale |
|-------------|----------------|-----------|
| REQ-001 - ci-safeguards | ravintio-orchestrator | Inline: two CI jobs and one override |
| REQ-002 - protected-main | ravintio-orchestrator | Inline: one JSON file and its steps |

## Repo Instructions: None

Agent confirmed against plan/north-star.md: yes // Date and Time confirmed: 28 Dec 2026 @ 02:39 AM UTC
