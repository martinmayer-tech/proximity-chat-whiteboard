---
title: "Verification Report - 0000092-relay-peer-limits"
summary: "Each acceptance criterion checked by running the software or reading the files it governs."
---
# Verification report - 0000092-relay-peer-limits

## What ran

- A test that reads the peer limits file, the Compose file, and the App CI workflow.
- The relay check against coturn 4.6 in the App CI `e2e` job of PR 91.
- Both relay browser suites in the same job, with the limits loaded.
- This host has no Docker daemon (ADR-0004), so the relay ran in CI only.

## Results

| Requirement | Criterion | Method | Outcome | Observation |
|-------------|-----------|--------|---------|-------------|
| REQ-001 | AC-1 denied ranges | Test reads the file | verified | Each special-use range has a line, and no line allows a peer |
| REQ-001 | AC-2 no TCP relay, with quotas | Test reads the file | verified | Both switches and both quotas are set |
| REQ-001 | AC-3 both relays load it | Test reads Compose and CI | verified | Both use `-c`, and only CI opens 127.0.0.1 |
| REQ-002 | AC-1 denied peers | Relay check in CI | verified | The step passed. Each listed address got 403, and 127.0.0.1 got a permission |
| REQ-002 | AC-2 no TCP relay | Relay check in CI | verified | The step passed. The TCP allocation got an error |
| REQ-002 | browser suites | Relay suites in CI | verified | UDP and TLS relay calls still connect through 127.0.0.1 |
