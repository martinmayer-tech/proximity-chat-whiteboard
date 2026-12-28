---
title: "Verification Report - 0000122-shared-server-deployment"
summary: "Each acceptance criterion checked by running the software."
---
# Verification report - 0000122-shared-server-deployment

## What ran

- The `shared-server` job of CI, with Docker, Caddy, Keycloak 26.4, coturn 4.19.2, and LiveKit 1.14.1.
- The Event Storming edits against the newest version of that repository.
- A security review by a subagent.

## Results

| Requirement | Criterion | Outcome | Observation |
|-------------|-----------|---------|-------------|
| REQ-001 | AC-1 beside | verified | The other stack kept its containers and start times through a restart and a stop |
| REQ-001 | AC-2 through Caddy | verified | Two signed-in people exchanged text and voice, and the private paths answered 404 |
| REQ-001 | AC-3 relay only | verified | Relayed audio arrived over TLS, and failed without the relay rule |
| REQ-002 | AC-1 repeat | verified | The second run of the script changed nothing in the realm |
| REQ-002 | AC-2 tokens | verified | The service took both new tokens, and refused one without the audience |

## Not checked

- The real server, its firewall, and its DNS.
- A phone on a mobile network.
- The memory and processor limits, which are estimates. Row 92 measures them.
