---
title: "ADR 0001: Roadmap feature split"
summary: "The agent splits the proximity chat whiteboard goal into seven vertical slices. A shared canvas comes first and voice features build on cursors and identity."
status: "accepted"
component: "-"
version: "0.1.0"
---
# ADR-0001 - Roadmap feature split

**Feature:** roadmap
**Decided by:** agent
**Date:** 2026-12-11T00:05:13Z

## Context

The north star asks for an infinite whiteboard with proximity voice chat. Each voice must sound from the direction and at the volume of its cursor. The repo holds no application code. The roadmap must order the work so each feature ships one visible outcome.

## Decision

The roadmap holds seven features in this order:

1. Shared infinite canvas: the walking skeleton across `canvas-web`, `board-model`, and `sync-server`, with Compose and CI.
2. Board persistence: PostgreSQL storage and the y-indexeddb offline copy.
3. Sign-in: OpenID Connect, so each connection has a known person.
4. Live named cursors: Yjs awareness carries cursor positions, names, and colours.
5. Voice chat: a WebRTC mesh with signalling over Hocuspocus stateless messages.
6. Positional audio: Web Audio panning and distance gain from cursor positions.
7. Proximity range: a hearing radius that silences and closes distant peers.

The agent API and `agent-mcp` stay out of this roadmap. The goal does not need them. The Limits table fixes their stack if a later goal adds them.

## Alternatives Considered

| Alternative | Pros | Cons | Why Rejected |
|-------------|------|------|-------------|
| Voice first, canvas later | Proves the riskiest part early | No cursor to position voices against, so no visible proximity outcome | Positional audio depends on cursors |
| Sign-in last | Faster path to voice | Cursors and voices would carry no stable names, and a later auth change would touch every feature | Identity is part of "identify each other" |
| One feature for voice and positional audio | Fewer PRs | One large slice with two risks | Thin slices keep each P3 small |
| Include agent API and MCP | Covers every row in the Limits table | Work the goal does not ask for | The goal names people talking, not agents |

## Consequences

**Positive:**
- Each feature builds on a shipped one, and each adds a visible outcome.

**Negative:**
- Voice arrives at feature 5, so audio risk shows late.

**Risks:**
- A WebRTC mesh may not scale to large groups. Feature 7 limits peers to the hearing radius.
