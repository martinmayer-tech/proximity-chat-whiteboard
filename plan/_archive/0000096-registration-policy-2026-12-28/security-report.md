---
title: "Security Report - 0000096-registration-policy"
summary: "Review of the realm rules, the sign-in return, the mail inbox, and the account volume."
---
# Security report - 0000096-registration-policy

Critical: 0 | High: 0 | Medium: 0 | Low: 1

## What an independent reviewer and the agent checked

- **Sign-in return:** the retry runs once, and only for a sign-in that this tab stored. The restored board address comes from session storage, never from the query. A made-up callback link changes neither the session nor the board address.
- **Realm:** the live Keycloak refuses short passwords, passwords that match the username, and sign-in before the mail check.
- **Inbox:** it runs without root or capabilities, on a read-only disk. Its page listens on the loopback address, and Compose publishes no SMTP port.
- **Credentials:** the change adds none. An existing test refuses a password in the realm file.

## Findings that got a fix

| Finding | Fix |
|---------|-----|
| A crafted callback link hid the session and wiped the board address | The tab keeps both |
| A failed code exchange lost the invite | The page reads the stored sign-in before the exchange |
| With two sign-in tabs, Keycloak refused the first tab's code and the page stopped at **Sign in** | The page starts sign-in again, once |
| Upgrade steps could lock out accounts with no mail server | The changelog orders the steps |
| Two documents overstated the password and wait rules | ADR-0094 and the changelog state what Keycloak does |

## Open

- **Low:** anyone who knows a username can keep that account waiting. ADR-0094 accepts this, because the wait ends by itself and signed-in sessions stay.
