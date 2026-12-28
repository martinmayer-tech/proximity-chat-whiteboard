---
title: "agent-mcp interface contract"
summary: "The MCP tools, settings, and error codes of agent-mcp."
---
# Interface contract

`agent-mcp` speaks MCP over stdio. Its server name is `agent-mcp`. Every log line goes to stderr, because stdout carries the protocol.

## Settings

| Variable | Rule |
|----------|------|
| `BOARD_API_URL` | The `sync-server` base URL. HTTPS, or HTTP to `127.0.0.1`, `localhost`, or `[::1]`. No query, fragment, or credentials |
| `AGENT_TOKEN` | An agent token from `POST /api/v1/agent-tokens`. Never logged |

A bad setting stops the process with exit code 1 and one stderr line that names the setting.

## Tools

| Tool | Input | Route | Result |
|------|-------|-------|--------|
| `list_notes` | `boardId` | `GET /api/v1/boards/{id}/notes` | `{ "notes": [...] }` |
| `add_note` | `boardId`, `x`, `y`, and optional `w`, `h`, `text`, `colour` | `POST /api/v1/boards/{id}/notes` | `{ "note": {...} }` |
| `update_note` | `boardId`, `noteId`, and `text`, `x` with `y`, or both | `PATCH /api/v1/boards/{id}/notes/{noteId}` | `{ "note": {...} }` |
| `delete_note` | `boardId`, `noteId` | `DELETE /api/v1/boards/{id}/notes/{noteId}` | `{ "deleted": "{noteId}" }` |

Each result is one text block that holds JSON. The input shapes follow the limits in `src/sync-server/docs/openapi.yaml`. `text` counts UTF-16 code units, as the server does (ADR-0044).

## Errors

A failed call returns `isError` true and the text `Error: {code}`.

- A refusal from `sync-server` gives its code, such as `read-only`, `out-of-scope`, `not-a-member`, or `unauthorised`.
- An answer without a code gives `http-{status}`. A redirect gives `http-{status}` too, since the client never follows one (ADR-0034).
- No answer within 10 seconds gives `unreachable`. A body that stalls or breaks off gives the same code.
- A success body that doesn't match its schema in `openapi.yaml` gives `bad-response`.
- A body past 8 MiB gives `bad-response`, and the read stops there (ADR-0084).
- A note must keep the `board-model` limits. These cover the id and colour patterns, sizes from 40 to 2,000, text up to 2,000 characters, and positions within 1e9. Any other note gives `bad-response`.
- `update_note` gives `x-and-y-together` or `nothing-to-change` before any request.
- Input that fails a shape gives the SDK's validation error before any request.

When stdin closes, the process waits for each running call to send its reply. It then exits with code 0 (ADR-0034).
