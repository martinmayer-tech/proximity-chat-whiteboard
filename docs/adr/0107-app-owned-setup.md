---
title: "ADR 0107: App-owned setup"
summary: "The app's repository owns every change to the app's own stack, its Keycloak realm included."
status: "accepted"
component: "proximity-server"
version: "0.88.1"
---
# ADR-0107 - App-owned setup

**Feature:** 0000127-app-owned-setup
**Decided by:** agent
**Date:** 2026-12-30T12:28:26Z

## Context

ADR-0104 set up Keycloak with a script of this repository. A rebuild of the app's server then loses the backend's client, unless someone runs the script again. The human asked for the setup to live with the app.

## Decision

- The app's repository holds both realm changes: the audience of the page's client, and the backend's client.
- Its realm file covers a new server, and its own script covers a running one.
- The realm file names the backend's secret as a variable, so no file in Git holds it.
- The app also owns the Caddy hosts, the subnet, and the relay rule.
- `setup-keycloak.sh` stays for an app with no realm file or script.

## Alternatives Considered

| Alternative | Pros | Cons | Why Rejected |
|-------------|------|------|-------------|
| Keep the script here as the one way | One place to maintain | A rebuild loses the client | The human wants a rebuild to bring it back |
| Realm file only | No script | Keycloak ignores the file on a running server | The human's server already runs |
| Remove `setup-keycloak.sh` | Less to maintain | Another app may have no realm file | CI and other apps use it |

## Consequences

**Positive:** one repository rebuilds the app's whole stack.

**Negative:** each app writes its own small script.

**Risks:** the two realm changes can differ between apps. `setup-keycloak.sh --check` finds that.
