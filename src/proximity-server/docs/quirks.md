---
title: "Proximity server quirks"
summary: "Behaviours of proximity-server that operators and callers depend on."
---
# Quirks

## Keycloak

- Keycloak reads the realm file only for an empty volume. For a realm that exists, add the mappers and the backend client by hand.
- If the variable of a client secret has no value, Keycloak starts anyway and accepts a secret that anyone can guess. Compose refuses to start without it.
- A realm file with its own `clientScopes` loses the built-in ones. Tokens then have no id and no name.

## LiveKit

- LiveKit needs `token_revocation` on. Without it, a removed person can return with an old token.
- LiveKit renews the token of an open connection by itself, for 10 minutes at a time. A short token alone ends nothing.
- LiveKit accepts an expired token for about a minute. A revoked one fails at once.

## Spaces

- A restart clears spaces, tickets, and messages.
- A busy app can lose messages before they reach `keep` or `hours`, because all apps share 8 MiB. That holds about 11,000 short messages.
- In a space with entry `open`, a removed person can come back.
