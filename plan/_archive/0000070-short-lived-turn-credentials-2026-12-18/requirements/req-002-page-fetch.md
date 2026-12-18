---
title: "Requirement: REQ-002 - Page fetch"
summary: "The page fetches fresh TURN credentials on each voice join."
status: "active"
version: "0.56.0"
---
# Requirement: REQ-002 - Page fetch

**Feature:** 0000070-short-lived-turn-credentials
**Source:** US-002, AC-002
**Priority:** must-have

## User Story

As a person joining voice, I want the page to fetch fresh credentials, so that my call still reaches the relay.

## Functional Requirements
- On join, the mesh asks its ICE source for servers before it links any peer.
- A failed, refused, or slow fetch keeps the servers from `VITE_ICE_SERVERS`.

## Acceptance Criteria
- [ ] AC-1: Fetched servers reach each connection
  - Given an ICE source that returns a TURN server
  - When the mesh joins and links a peer
  - Then the peer connection carries the fetched server
- [ ] AC-2: A failure keeps the static servers
  - Given an ICE source that fails
  - When the mesh joins and links a peer
  - Then the peer connection carries the static servers

## Non-Functional Requirements
- NFR-001: the fetch gives up after 5 seconds.

## Dependencies
- REQ-001.

## Input Validation

- [ ] Input source: the route answer
- [ ] Allowed character pattern: the `iceServers` array passes the existing `isIceServer` check
- [ ] maximum length: none
- [ ] Failure behaviour: fall back to the static servers
- [ ] Logging policy: none
