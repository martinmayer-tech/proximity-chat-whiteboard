---
title: "ADR 0110: Voice service only"
summary: "The board moved to its own repository. This one holds the proximity service, its SDK, and their contract."
status: "accepted"
component: "proximity-server"
version: "0.91.0"
---
# ADR-0110 - Voice service only

**Feature:** 0000130-voice-service-only
**Decided by:** human and agent. The human chose the split and both names. The agent chose what goes where.
**Date:** 2026-12-31T06:12:29Z

## Context

This repository held a board and the proximity service. Other apps use the service too. A change of the board alone raised the version that those apps follow, and each side ran the tests of the other.

## Decision

- [Live Board](https://github.com/martinmayer-tech/live-board) holds the board, with the history of its files. It uses the service as any other app does.
- This repository is now `proximity-voice-service`. GitHub redirects its old address, `proximity-chat-whiteboard`. No new repository may take that name, because the redirect would end.
- It keeps `proximity-server`, `proximity-client`, `proximity-model`, `contract/`, and `deploy/shared-server`.
- The product version goes on from 0.90.0. The contract stays at 1.1.0, because no route, frame, or SDK type changed.
- Both repositories keep the decision records up to ADR-0109 and the archived plans, because code on both sides cites them.
- The `shared-server` job is the test of a whole stack. The Compose stack of the board left with it.

## Alternatives Considered

| Alternative | Pros | Cons | Why Rejected |
|-------------|------|------|-------------|
| One repository with two versions | No move | The release rules and CI stay mixed | Apps could not tell which change concerns them |
| Move the service instead | The board keeps its address | Event Storming and a live server already point here | More people would have to act |

## Consequences

**Positive:** a new version here always concerns the service, and CI is shorter.

**Negative:** a change that needs both sides takes two pull requests.

**Risks:** no test here opens a page of a real app. Live Board runs that test at the commit that it pins.
