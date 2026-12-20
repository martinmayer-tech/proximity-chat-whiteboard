---
title: "Requirement: REQ-001 - Trusted relay certificate"
summary: "The TLS relay run checks a certificate signed by a run-time CA that Chromium trusts."
status: "active"
version: "0.63.0"
---
# Requirement: REQ-001 - Trusted relay certificate

**Feature:** 0000078-trusted-relay-certificate
**Source:** US-001, AC-001, AC-002
**Priority:** must-have

## User Story

As an operator, I want the TLS relay test to check the certificate, so that a bad chain fails CI.

## Functional Requirements
- `src/canvas-web/scripts/test-relay-certs.sh` makes a CA and a relay certificate for 127.0.0.1, deletes the CA key, and adds the CA to the NSS store.
- The `e2e` job runs the script, and the TLS run launches Chromium without `--ignore-certificate-errors`.

## Acceptance Criteria
- [ ] AC-1: No ignore flag
  - Given the relay Playwright config and the App CI workflow
  - When a test reads them
  - Then neither holds `--ignore-certificate-errors`, and the workflow runs the script
- [ ] AC-2: The TLS relay run passes with a checked chain
  - Given coturn with the CA-signed certificate and the CA in the NSS store
  - When the relay suite runs with `TURN_TRANSPORT=tls`
  - Then the call connects over TLS

## Non-Functional Requirements
- The script deletes the CA key right after it signs the relay certificate.

## Dependencies
- None.

## Input Validation

- [ ] Input source: script arguments
- [ ] Allowed character pattern: a directory path
- [ ] maximum length: none
- [ ] Failure behaviour: the script exits non-zero on any failed step
- [ ] Logging policy: OpenSSL and certutil output only
