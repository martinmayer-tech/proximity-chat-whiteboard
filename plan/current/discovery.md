---
title: "Discovery - 0000096-registration-policy"
summary: "Raw discovery-pass findings: what the orchestrator knew before coaching began."
---
# Discovery - 0000096-registration-policy

> Created at the start of discovery (P0), before the first coaching question, in every adoption mode.
> Raw findings only. Decisions belong in `design.md`, the Q&A audit trail in `build-log.md`.
> Unreadable signal: say so, and coaching proceeds.

## Header (all modes)

| Field | Value |
|-------|-------|
| Adoption mode detected | `standard-iterative` |
| Detection signal | `src/ beside plan/_archive/ with seventy-four shipped features` |
| Git pre-flight | `claude/determined-cray-gsbaps, on origin/main after PR 101` |
| Skills inbox | `empty` |
| Track | `full` |

## Mode Findings

### Standard Iterative

- Current version (`product.yml`): `0.76.0`.
- Constraining ADRs: ADR-0007 (Keycloak owns accounts, and the realm file holds no secret), ADR-0086 (locked containers), ADR-0088, ADR-0092, ADR-0093.
- The realm allows open registration. It checks no email address and sets no password rule.
- `bruteForceProtected` is on with the defaults of Keycloak. A wait starts after 30 failures.
- Compose holds no mail server, so a check of email addresses would stop every new account.
- Compose gives Keycloak no volume. A recreated container loses every account, and each person returns with a new `sub`. Since ADR-0093, that locks each team out of its boards.
- A Keycloak 26.4 import fills `${NAME:default}` in the realm file from the environment. A probe confirmed it for the mail settings.
- An import skips a realm that exists, so a kept realm never takes a new realm file.
- A probe registered a person from an invite link and opened the mail link in a second tab. The second tab showed **Sign in** with no board. The first tab came back with `error=temporarily_unavailable` and `authentication_expired`, and also lost the invite.
- `auth.ts` reads only a callback with a `code`. An error callback leaves its query in the address.
- Keycloak ends a mail link after 5 minutes by default, and a sign-in form after 30 minutes.
- Repo instructions: None.
