---
title: "Verification Report - 0000074-relay-tls"
summary: "Each acceptance criterion checked by running the software."
---
# Verification report - 0000074-relay-tls

## What ran

- Playwright relay suite in Chromium against a local coturn, once over UDP and once over TLS on port 5349.
- Vitest for the stats change and the setup files.

## Results

| Requirement | Criterion | Method | Outcome | Observation |
|-------------|-----------|--------|---------|-------------|
| REQ-001 | AC-1 relay protocol | Unit run | verified | `test-req-001-relay-protocol.test.ts:29` passes. A relay path reports `tls` |
| REQ-001 | AC-2 no protocol off relay | Unit run | verified | `test-req-001-relay-protocol.test.ts:35` passes. A host path reports null |
| REQ-002 | AC-1 TLS relay | Browser run | verified | The relay suite passed with `TURN_TRANSPORT=tls`. coturn logged 2 TLS allocations, and the page saw `relayProtocol` `tls` |
| REQ-002 | AC-1 setup | Unit run | verified | `test-req-002-tls-relay.test.ts:7` and `:15` pass |
