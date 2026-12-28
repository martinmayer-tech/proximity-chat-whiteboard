# Changelog (0000096-registration-policy, 28 Dec 2026)

**Feature:** Registration policy
**Version:** 0.77.0
**PR:** pending

## Before you upgrade the local stack

The upgrade replaces the Keycloak container, and its accounts lived inside it. A person who registers again gets another user id, so they lose their boards. Pick one way:

- **Keep the accounts.** Stop Keycloak and run `docker compose cp -a keycloak:/opt/keycloak/data/h2 ./keycloak-h2`. After the upgrade, run `docker compose up --no-start keycloak`, then `docker compose cp -a ./keycloak-h2 keycloak:/opt/keycloak/data/h2`, then start the stack. Delete `./keycloak-h2`, because it holds password hashes. CI runs these steps. A kept realm also keeps its old rules, so set the rules below in the admin console.
- **Start again.** People register again, and the operator sets each board owner with the SQL in the `sync-server` quirks file.

Later upgrades keep the accounts in a volume.

## What changed

- A new account opens a mail link before its first sign-in. The link lasts 1 hour.
- A password holds at least 12 characters and differs from the username and email address.
- After 10 failed sign-ins in a row, an account waits 1 minute. The wait grows to 15.
- The local stack catches its mail at `http://localhost:8025`. `SMTP_HOST`, `SMTP_PORT`, `SMTP_FROM`, and `SMTP_STARTTLS` name another mail server.
- The volume `keycloakdata` keeps accounts across container changes.
- A person who registers from an invite link lands on the invited board. The mail tab points back to the first tab.

## Why

The 2026-12-25 security scan found open registration with no email check and no password rule (ADR-0088, ADR-0094).

## Deviations

- The row also adds the volume and the sign-in return. Without them, the email check stops local sign-ups and loses invites.

## Validation results

- A browser test registers an invited person through Keycloak and the mail link.

## Skipped phases

None
