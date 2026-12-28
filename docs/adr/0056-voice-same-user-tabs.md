---
title: "ADR 0056: Voice same user tabs"
summary: "`voicePeers` skips peers that share the own user id."
status: "superseded"
component: "canvas-web"
version: "0.46.0"
---
# ADR-0056 - Voice same user tabs

**Feature:** 0000054-voice-same-user-tabs
**Decided by:** agent
**Date:** 2026-12-15T04:34:56Z
**Superseded by:** ADR-0103

## Context

The bug hunt found that two tabs of one person call each other (backlog 0000054).

## Decision

- `voicePeers` takes an optional own user id.
- It skips peers whose presence user id matches.
- `Sync` carries `userId`, and the page sets it on the mesh.

## Alternatives Considered

| Alternative | Pros | Cons | Why Rejected |
|-------------|------|------|-------------|
| Mute the second tab only | Keeps one call | Needs tab election | More moving parts |
| Leave as is | No change | Echo stays | The echo hurts the call |

## Consequences

**Positive:**
- One person's tabs never call each other.

**Negative:**
- A shared account mutes two real people.

**Risks:**
- A signed-in subject that differs from the presence id would bypass the filter.
