---
title: "ADR 0079: Trusted relay certificate"
summary: "CI adds a run-time test CA to the NSS store that Chromium reads. The TLS relay run checks the certificate."
status: "superseded"
component: "canvas-web"
version: "0.63.0"
---
# ADR-0079 - Trusted relay certificate

**Feature:** 0000078-trusted-relay-certificate
**Decided by:** agent
**Date:** 2026-12-20T14:33:39Z
**Superseded by:** ADR-0103

## Context

The TLS relay run launches Chromium with `--ignore-certificate-errors` (ADR-0073). The run then proves no certificate chain.

## Decision

- A script makes a one-day test CA and a relay certificate for IP 127.0.0.1, signed by that CA. It deletes the CA key after signing.
- The script adds the CA to the NSS store at `$HOME/.pki/nssdb`, which Chromium on Linux reads.
- The TLS run drops `--ignore-certificate-errors`.

## Alternatives Considered

| Alternative | Pros | Cons | Why Rejected |
|-------------|------|------|-------------|
| A public certificate | Real browser trust | Needs a domain | The human supplied none (ADR-0076) |
| Chromium `--ignore-certificate-errors-spki-list` | No trust store change | Pins one key, so the chain stays unchecked | The goal asks for a checked chain |
| A committed CA | No run-time step | A private key in the repo | Hard Limit 6 |

## Consequences

**Positive:** the TLS run fails if the relay certificate does not chain to a trusted CA.

**Negative:** the runner user's NSS store holds the test CA until the runner ends.
