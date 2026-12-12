---
title: "Requirement: REQ-002 - Note tools"
summary: "Four MCP tools over the board client, checked against a real sync-server with a person connected."
status: "active"
version: "0.18.0"
---
# Requirement: REQ-002 - Note tools

**Feature:** 0000032-agent-mcp
**Source:** US-001, US-002
**Priority:** must-have

## User Story

As an agent client, I want board tools over MCP, so that I can list and edit notes without HTTP code.

## Functional Requirements
- `tools.ts` exports `createBoardMcpServer(client)`. It registers `list_notes`, `add_note`, `update_note`, and `delete_note` with zod input shapes.
- Each tool returns one text block with the JSON result. A `BoardApiError` returns `isError` true and its code.

## Acceptance Criteria
- [ ] AC-1: Tools reach people
  - Given a real `sync-server`, a write token for board `alpha`, and a person on `alpha`
  - When an MCP client adds, lists, changes, and deletes a note through the tools
  - Then each tool returns the result and the person sees each change
- [ ] AC-2: Refusals become tool errors
  - Given a read token, and a write token for `alpha` only
  - When the client calls `add_note` with the read token, and `list_notes` on board `beta`
  - Then the tools return errors with `read-only` and `out-of-scope`, and the board keeps its notes
- [ ] AC-3: Bad input stops at the tool
  - Given a board id `Alpha`, text of 2001 characters, and `update_note` with `x` and no `y`
  - When the client calls the tools
  - Then each returns an error, and the API receives no request

## Non-Functional Requirements
- NFR-001: a tool call adds under 100 ms over the route it calls.

## Dependencies
- REQ-001.

## Input Validation

- [ ] Input source: MCP tool arguments
- [ ] Allowed character pattern: board and note ids as in REQ-001, and a colour `^#[0-9a-f]{6}$`
- [ ] maximum length: text 2000 characters
- [ ] Failure behaviour: the SDK returns a tool error before the handler runs
- [ ] Logging policy: never log note text
