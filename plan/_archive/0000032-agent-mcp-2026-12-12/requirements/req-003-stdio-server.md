---
title: "Requirement: REQ-003 - stdio server"
summary: "The main entry runs the MCP server over stdio from its two settings, and exits with a clear message on bad settings."
status: "active"
version: "0.18.0"
---
# Requirement: REQ-003 - stdio server

**Feature:** 0000032-agent-mcp
**Source:** US-001, US-003
**Priority:** must-have

## User Story

As an operator, I want the server to start from two settings and never reveal the token.

## Functional Requirements
- `main.ts` reads the settings, builds the client and tools, and connects `StdioServerTransport`.
- It writes start and failure lines to stderr only.

## Acceptance Criteria
- [ ] AC-1: A client starts it
  - Given a real `sync-server` and a write token
  - When an MCP client starts `main.ts` over stdio and calls `list_notes`
  - Then the client lists four tools and gets the board's notes
- [ ] AC-2: Bad settings stop it
  - Given no `AGENT_TOKEN`
  - When the process starts
  - Then it exits with a non-zero code and stderr names `AGENT_TOKEN`
- [ ] AC-3: The token stays hidden
  - Given a run with a revoked token
  - When the client calls a tool and closes
  - Then the tool returns `unauthorised`, and neither stdout nor stderr holds the token

## Non-Functional Requirements
- None.

## Dependencies
- REQ-001, REQ-002.

## Input Validation

- [ ] Input source: environment variables
- [ ] Allowed character pattern: as in REQ-001
- [ ] maximum length: as in REQ-001
- [ ] Failure behaviour: exit code 1 with one stderr line
- [ ] Logging policy: never log the token
