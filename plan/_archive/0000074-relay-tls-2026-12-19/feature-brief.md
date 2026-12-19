---
title: "Feature Brief - 0000074-relay-tls"
summary: "coturn also serves TURN over TLS, and the relay suite connects through a turns URL."
---
# Feature Brief - Relay TLS

## Business Goal

The relay carries TURN in clear text. Networks that allow only TLS on port 443 or 5349 block it, and an observer can read the TURN exchange.

## Features

- US-001: As a person on a TLS-only network, I want the relay to accept TURN over TLS, so that my call connects.

## Target Architecture

### Components

`canvas-web` voice stats, Compose, and CI.

### Data Ownership

No change.

### Integration Points

- coturn listens for TURN over TLS on port 5349.

## Stack

Unchanged.

## Scope Boundaries

### In Scope

- TLS on coturn in Compose and CI, when a certificate exists.
- The relay protocol in voice stats.
- A relay run that uses a `turns:` URL only.

### Out of Scope

- A certificate from a public authority.
- DTLS on the relay.

### Deferred

Nothing deferred.

## Acceptance Criteria

- AC-001: Voice stats report the relay protocol of each chosen path, such as `udp`, `tcp`, or `tls`.
- AC-002: With a `turns:` URL only, a relay-only call connects and each link reports a `tls` relay.
