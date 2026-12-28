---
title: "Risk: sync-server"
summary: "Lists the risks in the feature risk register that touch sync-server, with their mitigations."
---
# Risk

Rows come from the risk registers of 0000001-shared-canvas-skeleton and later features. The 0000002 rows carry the prefix P2-, the 0000004 rows carry P4-, and the 0000005 rows carry P5-.

| ID | Category | Description | Likelihood | Impact | Mitigation | Status |
|----|----------|-------------|------------|--------|------------|--------|
| R-003 | security | Any client can open any valid board name with no sign-in | high | medium | 0000003 checks an access token on each connection | mitigated |
| R-005 | security | A client writes malformed notes into the shared map | medium | low | `listNotes` validates each note and skips malformed ones | open |
| P2-R-002 | technical | Two servers start at once and race on migrations | low | medium | `pg_advisory_lock` around the runner | open |
| P2-R-003 | technical | A crash drops edits that the debounce has not stored | medium | low | `maxDebounce` 10 s bounds the loss | accepted |
| P2-R-004 | security | A client grows a stored board without limit | medium | medium | A 4 MiB cap per board (ADR-0016) | mitigated |
| P25-R-001 | security | Many boards each up to the cap still fill the disk | low | medium | Sign-in limits who can open boards. A quota stays out of scope | open |
| P2-R-005 | security | A database password lands in the repo | low | high | `trust` auth on a private network with no host port | open |
| P3-R-001 | technical | The browser and the container see different Keycloak URLs | medium | high | `KC_HOSTNAME` fixes the issuer. `OIDC_JWKS_URL` names the internal host | open |
| P3-R-004 | security | `AUTH_DISABLED` stays on in a shared stack | low | high | Only an explicit `true` turns it on, with a warning line | open |
| P30-R-001 | security | A leaked `AGENT_TOKEN_SECRET` lets someone sign tokens | low | high | Each token also needs a live record with its id. A new secret voids every token | open |
| P30-R-002 | security | A read token edits a board | low | high | `connectionConfig.readOnly`, checked by a test that sends an edit | mitigated |
| P30-R-003 | security | A token outlives its owner's account | medium | medium | Every token expires within 90 days, and its owner can revoke it | open |
| P30-R-004 | operational | An open agent connection stays past its token's expiry | medium | low | A revoke closes it | open |
| P31-R-001 | security | A REST edit passes the size cap | low | high | The same `createSizeCap` check on a copy, and a test with a small cap | mitigated |
| P31-R-002 | operational | Copies of a large board per edit load the server | low | medium | 20 requests per second per token, 60 requests and 8 MiB per second per owner (ADR-0096), and the 4 MiB cap | mitigated |
| P31-R-003 | operational | Open streams keep boards in memory | medium | low | Revocation closes them. Each stream holds one board | open |
| P3-R-005 | security | A token stays valid on an open socket after sign-out | medium | low | Tokens expire after 5 minutes. A new socket needs a new token | accepted |
| P4-R-001 | security | A client claims another person's name on its cursor | medium | high | `beforeHandleAwareness` replaces `user` from the connection context | open |
| P4-R-002 | security | A client floods peers with large or many awareness updates | medium | medium | The 1024-byte cap and a cap of 30 updates per second per connection | mitigated |
| P5-R-002 | security | A client floods a peer or the server with messages | medium | medium | A cap of 30 awareness updates per second | open |
| P74-R-001 | security | A stranger opens an existing board first and owns it | low | high | An operator lists owners and frees a board with SQL (ADR-0093) | open |
| P74-R-002 | security | Someone forwards an invite link | medium | medium | One use, 7 days, and a cancel button. The owner sees and removes members | accepted |
| P74-R-003 | security | A removed person keeps a socket on another server instance | low | medium | A PostgreSQL notice closes it on every instance (ADR-0099) | mitigated |
| P90-R-001 | security | The server stops or crashes before a removal reaches the voice service, so the person stays in voice while their sign-in lasts | low | medium | Tries until one works, and once more at a clean stop. A crash during the tries loses them, which is a known limit. The owner can repeat the removal. The page of a removed person leaves by itself | open |
| P90-R-002 | security | A leaked backend secret lets someone issue tickets for any board space | low | high | It reaches only this server and Keycloak, and no log holds it. The service still needs a person's own token for a join | open |

The server admits a client only with a valid access token and a board membership, unless `AUTH_DISABLED=true`. The 0000003 rows carry the prefix P3-.
