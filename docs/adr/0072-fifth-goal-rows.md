---
title: "ADR 0072: Fifth goal rows"
summary: "The human approved a fifth goal for relay TLS, credential renewal, and a long soak. The agent adds three roadmap rows and sets the north star active."
status: "accepted"
component: "-"
version: "0.58.0"
---
# ADR-0072 - Fifth goal rows

**Feature:** none (roadmap upkeep)
**Decided by:** agent
**Date:** 2026-12-19T05:28:22Z

## Context

The fourth goal shipped. The relay carries TURN in clear text, credentials expire during calls longer than their lifetime, and the soak ran 60 clients for 3 minutes. The human approved all three follow-ups from the fourth-goal report.

## Decision

- Row 59 adds TURN over TLS to coturn. CI uses a self-signed certificate made at run time, never one in the repo.
- Row 60 renews credentials before expiry and applies them to live links with `setConfiguration`.
- Row 61 soaks 100 clients for 10 minutes. It runs as its own CI job, so the `unit` job keeps its current length.
- The rows run in that order: renewal builds on the TLS relay suite, and the soak is independent.

## Alternatives Considered

| Alternative | Pros | Cons | Why Rejected |
|-------------|------|------|-------------|
| A real certificate from a public authority | Browsers trust it with no flag | Needs a domain from the human | The human supplied none |
| Restart ICE with new credentials | Works in every engine | Renegotiation on every link | `setConfiguration` changes credentials without a restart |
| A nightly long soak | No PR time | A regression lands before anyone sees it | A parallel job adds little wall clock time |

## Consequences

**Positive:**
- The relay suits a public host with TLS, and long calls keep their relay.

**Negative:**
- CI runs one more job.

**Risks:**
- Chromium must trust the test certificate, so the relay suite needs a launch flag.
