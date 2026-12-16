---
title: "Requirement: REQ-001 - Relay policy"
summary: "`VITE_ICE_POLICY` sets the ICE transport policy, and stats report the path type."
status: "active"
version: "0.53.0"
---
# Requirement: REQ-001 - Relay policy

**Feature:** 0000067-turn-relay
**Source:** US-001
**Priority:** must-have

## User Story

As someone hosting the whiteboard, I want to force relay paths, so that I can test the relay and hide addresses.

## Functional Requirements
- `parseIcePolicy` maps `relay` to `relay` and anything else to `all`.
- The mesh opens each peer connection with that policy.
- Voice stats report the chosen path's local candidate type.

## Acceptance Criteria
- [ ] AC-1: The policy reaches each connection
  - Given the relay policy
  - When the mesh links a peer
  - Then the peer connection carries `iceTransportPolicy: relay`
- [ ] AC-2: Other values keep all paths
  - Given a missing or unknown policy
  - When the mesh links a peer
  - Then the peer connection carries `iceTransportPolicy: all`

## Non-Functional Requirements
- None.

## Dependencies
- None.

## Input Validation

- [ ] Input source: `VITE_ICE_POLICY`
- [ ] Allowed character pattern: `relay` or anything else
- [ ] maximum length: none
- [ ] Failure behaviour: none
- [ ] Logging policy: none
