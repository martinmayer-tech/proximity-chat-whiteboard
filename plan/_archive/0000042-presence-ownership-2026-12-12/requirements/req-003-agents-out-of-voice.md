---
title: "Requirement: REQ-003 - Agents out of voice"
summary: "An agent presence always has voice set to null, so no signal reaches or leaves an agent."
status: "active"
version: "0.23.0"
---
# Requirement: REQ-003 - Agents out of voice

**Feature:** 0000042-presence-ownership
**Source:** US-003
**Priority:** must-have

## User Story

As a person in voice, I want agents to stay out of voice, so that an agent never hears me.

## Functional Requirements
- The stamp sets `voice` to null for a connection with an agent token.
- The relay's voice check then drops every signal to or from an agent.

## Acceptance Criteria
- [ ] AC-1: The agent shows without voice
  - Given a read-only agent on board `alpha` and a person watching
  - When the agent sends a state with `voice: { muted: false }`
  - Then the watcher sees the agent with `voice` null
- [ ] AC-2: The agent's offer stays out
  - Given that agent and a person in voice
  - When the agent sends a signal to the person
  - Then the person gets no signal
- [ ] AC-3: A person's offer stays out
  - Given that agent and a person in voice
  - When the person sends a signal to the agent
  - Then the agent gets no signal

## Non-Functional Requirements
- None.

## Dependencies
- None.

## Input Validation

- [ ] Input source: awareness updates and stateless signals from agents
- [ ] Allowed character pattern: as `board-model` presence rules define
- [ ] maximum length: 1 KiB per awareness state
- [ ] Failure behaviour: drop the state and warn once per connection and reason
- [ ] Logging policy: log the board and the reason, never the state
