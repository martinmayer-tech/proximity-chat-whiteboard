---
title: "ADR 0073: Relay TLS"
summary: "coturn also serves TURN over TLS on 5349 when a certificate exists, and voice stats report the relay protocol."
status: "superseded"
component: "canvas-web"
version: "0.59.0"
---
# ADR-0073 - Relay TLS

**Feature:** 0000074-relay-tls
**Decided by:** agent
**Date:** 2026-12-19T05:30:14Z
**Superseded by:** ADR-0103

## Context

coturn runs with `--no-tls` (ADR-0065). TLS-only networks block the relay, and an observer can read the TURN exchange. No domain exists for a trusted certificate (ADR-0072).

## Decision

- coturn listens for TURN over TLS on 5349 when `/certs/cert.pem` and `/certs/key.pem` exist. Compose mounts `TURN_CERT_DIR` read-only at `/certs`.
- Without them, coturn keeps `--no-tls`, so a stack with no certificate starts as before.
- CI makes a self-signed certificate for 127.0.0.1 at run time, and runs the relay suite twice: plain and `TURN_TRANSPORT=tls`.
- Voice stats add `relayProtocol`, so a test can prove the TLS path.
- Chromium checks the TURN server certificate and drops a self-signed one. The TLS run alone launches Chromium with `--ignore-certificate-errors`. A real host needs a certificate that browsers trust.
- DTLS stays off. Browsers use TURN over TLS on TCP, not DTLS.

## Alternatives Considered

| Alternative | Pros | Cons | Why Rejected |
|-------------|------|------|-------------|
| TLS on 443 | Passes the strictest firewalls | Needs root or a port map, and clashes with a web server | A host can map 443 to 5349 |
| Require a certificate in Compose | One relay shape | Breaks the `turn` profile for hosts with no certificate | TLS stays optional |
| A certificate committed for tests | No run-time step | A private key in the repo | Hard Limit 6 forbids credentials in context |

## Consequences

**Positive:**
- Calls connect where only TLS passes.

**Negative:**
- CI runs the relay suite twice.

**Risks:**
- The TLS run skips the certificate check, so it proves the TLS transport, not the certificate chain.

## Revision

- 0000078 (ADR-0079): CI signs the relay certificate with a run-time CA in the NSS store. The TLS run drops `--ignore-certificate-errors`.
