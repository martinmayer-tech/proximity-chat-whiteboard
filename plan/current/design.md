# Design - 0000096-registration-policy

## Feature
- Problem: anyone can create accounts in bulk, with no working email address and a one-letter password.
- Adoption mode: standard-iterative (signal: `src/` holds four components and seventy-four archived runs)
- Feature ID: 0000096-registration-policy
- Discovery: see `plan/current/discovery.md`
- Version: 0.77.0 (minor)

## Product Layer
- User stories:
  - US-001: As an operator, I want each account to prove its email address and hold a long password. Then bulk and guessed accounts cost more.
  - US-002: As a developer, I want the local stack to accept sign-ups and keep accounts. Then a restart locks nobody out of a board.
  - US-003: As an invited person, I want to register and land on the board that invited me. Then the mail step doesn't lose my invite.
- Acceptance criteria confirmed: 8.
  - AC-001: a new account can't sign in before it opens the link in its mail.
  - AC-002: no account opens with a password under 12 characters, or with one that matches the username or email address.
  - AC-003: after 10 failed sign-ins in a row, the account waits, and the right password fails during the wait.
  - AC-004: Compose delivers mail to a local inbox, and an operator can name another mail server.
  - AC-005: accounts survive a recreated Keycloak container.
  - AC-006: the tab that started a registration opens the invited board after the mail link.
  - AC-007: a tab that can't finish a sign-in from another tab says what to do.
  - AC-008: an expired sign-in tries again once, never in a loop.
- Constraints: ADR-0007, ADR-0086, ADR-0088, ADR-0092, ADR-0093.
- Integrations: SMTP from Keycloak to a mail server.

## Architecture Layer
- The realm file sets the email check, the password policy, the wait rules, and the mail settings.
- The mail host, port, sender, and STARTTLS flag come from the environment. The file holds no password.
- Compose adds `mailpit`, a local inbox on 127.0.0.1:8025, and the volume `keycloakdata`.
- `auth.ts` handles an error callback. It restores the board address, and starts sign-in again after `authentication_expired` or `invalid_grant`.
- Latency, availability, and scalability targets: none.
- Security: mail links reach the local inbox only, which listens on the loopback address.
- Cost boundary: none.

## Engineering Layer
- Stack: unchanged. Mailpit runs only in Compose.
- Components: `canvas-web` (sign-in callback). `sync-server` owns the realm and Compose tests.
- Data ownership: Keycloak keeps owning accounts.
- Configuration: `SMTP_HOST`, `SMTP_PORT`, `SMTP_FROM`, `SMTP_STARTTLS`.
- Deployment: an existing Keycloak container loses its accounts once more, unless the operator copies its data into the volume first.
- API versioning: unchanged.

## Component Paths
- src/canvas-web/
- src/sync-server/
- deploy/
- docker-compose.yml
- .github/workflows/
- docs/
- plan/
- product.yml
- CHANGELOG.md
- README.md

## Scope
- In: the criteria above.
- In, added during ship: the WebKit mute test waits for buffered audio, because it failed CI on this PR and on an unrelated branch.
- Out: CAPTCHA, password reset, a list of leaked passwords, and mail servers that need a password.
- Deferred: none.

## Assumptions
- Compose serves local use (ADR-0005) - impact if wrong: row 0000105 adds the production profile.

## Risks
- Someone locks another person out with wrong passwords. Likelihood medium, impact low. Mitigation: the wait starts at 1 minute and ends at 15.
- An operator upgrades and loses accounts. Likelihood medium, impact medium. Mitigation: the changelog gives the copy step.
- The sign-in retry loops. Likelihood low, impact medium. Mitigation: the state carries a mark, and a second failure stops.

## Dependencies
- Upstream: none.
- Downstream: 0000105-compose-production-profile.
- Approved dependencies: none new in the workspace. Compose adds the image `ghcr.io/axllent/mailpit`.
- Build target note: unchanged (ADR-0004).

## Active Skills
None

## Skill Map
| Requirement | Best-fit Skill | Rationale |
|-------------|----------------|-----------|
| REQ-001 - account-policy | ravintio-orchestrator | Inline: realm file and a live Keycloak test |
| REQ-002 - local-accounts | ravintio-orchestrator | Inline: Compose and CI |
| REQ-003 - sign-up-return | ravintio-orchestrator | Inline: one function in the page |

## Repo Instructions: None

Agent confirmed against plan/north-star.md: yes // Date and Time confirmed: 28 Dec 2026 @ 12:56 AM UTC
