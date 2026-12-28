---
title: "ADR 0104: Shared server deployment"
summary: "The service runs as its own Compose project on the network of another stack, and shares its Caddy, Keycloak, and coturn."
status: "proposed"
component: "proximity-server"
version: "0.86.0"
---
# ADR-0104 - Shared server deployment

**Feature:** 0000122-shared-server-deployment
**Decided by:** agent
**Date:** 2026-12-28T09:25:49Z

## Context

The human has one server, which runs Event Storming with Caddy, Keycloak, and coturn. ADR-0100 asks for one service that other apps share.

## Decision

- The service and LiveKit are one Compose project named `proximity`. It joins the other stack's network as an external one.
- Caddy serves two new hosts, `chat` and `media`. The media host passes only `/rtc`.
- LiveKit gets a fixed private address and offers it beside the public one. coturn allows that one address and no TCP relay.
- A script sets up Keycloak through its admin tool. It never prints a secret.
- A CI job runs the production files beside a stub of the other stack.

## Alternatives Considered

| Alternative | Pros | Cons | Why Rejected |
|-------------|------|------|-------------|
| A second Caddy and coturn | No change to the other stack | Two programs want ports 443 and 3478 | One server has one of each port |
| LiveKit inside coturn's network | No relay rule | LiveKit stops with each restart of coturn | The two stacks must stay apart |
| LiveKit's own relay | One program less | It needs its own certificate and port 443 or 5349 | The shared relay already has both |

## Consequences

**Positive:** one server runs both, and each restarts alone.

**Negative:** the other stack needs a fixed subnet, two hosts, and a relay rule.

**Risks:** CI runs a stub, so the real server can still differ. One signed-in person can take every place on the shared relay (backlog 0000125).
