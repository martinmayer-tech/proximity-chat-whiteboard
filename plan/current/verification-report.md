---
title: "Verification Report - 0000078-trusted-relay-certificate"
summary: "Each acceptance criterion checked by running the software."
---
# Verification report - 0000078-trusted-relay-certificate

## What ran

- `src/canvas-web/scripts/test-relay-certs.sh` on this host, then `openssl verify` and `certutil -L`.
- coturn 4.6.1 on 127.0.0.1 with the CA-signed certificate, TLS on 5349.
- The relay suite with `TURN_TRANSPORT=tls`, once with the CA trusted and once without it. Then the plain relay suite.
- coturn stopped after the runs.

## Results

| Requirement | Criterion | Method | Outcome | Observation |
|-------------|-----------|--------|---------|-------------|
| REQ-001 | AC-1 no ignore flag | Test reads the files | verified | `src/canvas-web/src/test-req-001-trusted-relay-certificate.test.ts` passes. Neither file holds the flag |
| REQ-001 | AC-1 CA key deleted | Script run | verified | The output folder held `ca.pem`, `cert.pem`, and `key.pem`, and no CA key |
| REQ-001 | AC-2 TLS run with a checked chain | Relay suite | verified | `openssl verify` returned OK. The TLS relay call passed. With the CA removed from NSS, the same call failed |
| REQ-001 | AC-2 on the CI runner | CI | not-verifiable | Needs the PR run. The e2e job shows it |
