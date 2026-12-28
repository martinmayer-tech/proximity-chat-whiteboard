---
title: "ADR 0085: Voice signalling hardening"
summary: "The page drops stale answers, caps queued candidates at 64, and limits each peer to 3 link rebuilds in 60 s."
status: "superseded"
component: "canvas-web"
version: "0.68.0"
---
# ADR-0085 - Voice signalling hardening

**Feature:** 0000085-voice-signalling-hardening
**Decided by:** agent
**Date:** 2026-12-20T22:48:16Z
**Superseded by:** ADR-0103

## Context

The seventh-goal audit (ADR-0080) found three voice gaps. The page applied any answer, queued candidates without limit, and rebuilt a failing link at once every time. One peer could drive unbounded work on each page in range.

## Decision

- `onSignal` applies an answer only while the link sits in `have-local-offer`.
- A link queues at most 64 candidates before its remote description. It drops the rest.
- Each peer may cause 3 link rebuilds in 60 s. `syncPeers` skips a peer over budget, and one timer syncs again when the window passes.

## Alternatives Considered

| Alternative | Pros | Cons | Why Rejected |
|-------------|------|------|-------------|
| Offer ids in each signal | Exact match of answer to offer | Changes the signal schema and the relay | The state check covers the same case with no schema change |
| Exponential backoff | Smooth | More state, and long waits after a burst | A fixed window is easier to reason about and test |
| Close the link on a full queue | Strict | A busy network could close good links | Dropping extra candidates keeps the link |

## Consequences

**Positive:**
- One peer can't drive unbounded work on a page.

**Negative:**
- A link that flaps more than 3 times a minute stays down until the window passes.

**Risks:**
- A browser that reports another state during an offer would drop real answers. The e2e voice suites cover Chromium, Firefox, and WebKit.
