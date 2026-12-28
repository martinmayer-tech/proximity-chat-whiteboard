---
title: "ADR 0094: Registration policy"
summary: "New accounts prove their email address and hold a long password. Compose gains a local inbox and a Keycloak volume."
status: "accepted"
component: "canvas-web"
version: "0.77.0"
---
# ADR-0094 - Registration policy

**Feature:** 0000096-registration-policy
**Decided by:** agent
**Date:** 2026-12-28T00:56:36Z

## Context

The realm took any account, with no email check and any password. An email check needs a mail server, and Compose had none. Compose also kept accounts inside the Keycloak container, so a new container gave each person a new id. Since ADR-0093, a new id loses every board.

## Decision

- **Email:** a new account opens a mail link before its first sign-in. The link lasts 1 hour.
- **Password:** at least 12 characters, and never the username or email address. No rule asks for symbols. The form names the length and the username. Keycloak 26.4 checks the address after the form, and then asks for another password before the account opens.
- **Waits:** 10 failures in a row start a wait of 1 minute. Each 10 more add a minute, up to 15. Keycloak's own default also starts a 1-minute wait after 2 failures within a second. No lock is permanent.
- **Mail:** `SMTP_HOST`, `SMTP_PORT`, `SMTP_FROM`, and `SMTP_STARTTLS` fill the realm file at import. Compose runs Mailpit as the default, on the loopback address.
- **Accounts:** the volume `keycloakdata` holds the Keycloak data.
- **Return:** after `authentication_expired` or `invalid_grant`, the page starts sign-in again once and keeps the invite. A tab with no record of the sign-in points to the first tab.

## Alternatives Considered

| Alternative | Pros | Cons | Why Rejected |
|-------------|------|------|-------------|
| Close registration | No unknown accounts | An operator must create each account | Invites need new people to register |
| Rules for symbols and digits | Common | People choose guessable patterns | Length does more, as NIST SP 800-63B says |
| A permanent lock after failures | Stops guessing | Anyone can lock another person out for good | A wait slows guessing enough |
| Keep the sign-in state in local storage | The mail tab could finish | A shared computer keeps the PKCE verifier | ADR-0092 keeps it in the tab |
| Store accounts in PostgreSQL | One database to back up | Keycloak and boards share a server, and the change is larger | Entry 0000105 covers production |

## Consequences

**Positive:**
- An invited person registers and lands on the board.

**Negative:**
- An import skips a realm that exists. A later change to the realm file needs the admin console.
- The upgrade to 0.77.0 recreates Keycloak once more. The operator copies the old data first, or accounts start again.

**Risks:**
- Open registration still lets one person verify many addresses.
