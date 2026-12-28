# Changelog (0000096-registration-policy, 28 Dec 2026)

**Feature:** Registration policy
**Version:** 0.77.0
**PR:** [#102](https://github.com/martinmayer-tech/proximity-chat-whiteboard/pull/102)

## Before you upgrade the local stack

The upgrade replaces the Keycloak container, and its accounts lived inside it. A person who registers again gets another user id, so they lose their boards. Pick one way:

- **Keep the accounts.** Follow the steps below.
- **Start again.** People register again, and the operator sets each board owner with the SQL in the `sync-server` quirks file.

Later upgrades keep the accounts in a volume.

### Keep the accounts

Copy the data before you start the new version. CI runs steps 1 to 5.

1. Run `docker compose stop keycloak`.
2. Run `docker compose cp -a keycloak:/opt/keycloak/data/h2 ./keycloak-h2`.
3. Get the new version, and run `docker compose up --no-start keycloak`.
4. Run `docker compose cp -a ./keycloak-h2 keycloak:/opt/keycloak/data/h2`.
5. Start the stack, and check that the accounts are there. Then delete `./keycloak-h2`, because it holds password hashes.
6. Open **Realm settings**, **Email** in the admin console. For the local inbox, set the host `mailpit`, the port `1025`, and a From address. Send a test mail.
7. Set the password policy, the failed sign-in rules, and then **Verify email**. Each account that has no verified address opens a mail link at its next sign-in.

If you do step 7 before step 6, those accounts can't sign in. If the new version ran before step 4, the copy lands in a folder inside the new data. Delete the volume `keycloakdata` first in that case.

The volume also keeps the admin password. A later change to `KEYCLOAK_ADMIN_PASSWORD` has no effect on it.

## What changed

- A new account opens a mail link before its first sign-in. The link lasts 1 hour.
- A password holds at least 12 characters and differs from the username and email address. Keycloak checks the address after the form, and then asks for another password.
- After 10 failed sign-ins in a row, an account waits 1 minute. Each 10 more add a minute, up to 15. Two failures within a second also start a 1-minute wait.
- The local stack catches its mail at `http://localhost:8025`. `SMTP_HOST`, `SMTP_PORT`, `SMTP_FROM`, and `SMTP_STARTTLS` name another mail server.
- The volume `keycloakdata` keeps accounts across container changes.
- A person who registers from an invite link lands on the invited board. The mail tab points back to the first tab.
- A sign-in that fails on its way back also keeps the invite.

## Why

The 2026-12-25 security scan found open registration with no email check and no password rule (ADR-0088, ADR-0094).

## Deviations

- The row also adds the volume and the sign-in return. Without them, the email check stops local sign-ups and loses invites.

## Validation results

- A browser test registers an invited person through Keycloak and the mail link.

## Skipped phases

None
