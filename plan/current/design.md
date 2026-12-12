# Design - 0000031-agent-api

## Feature
- Problem: an agent needs a Yjs client and the Hocuspocus protocol to read or edit a note.
- Adoption mode: standard-iterative (signal: `src/` holds three components and sixteen archived runs)
- Feature ID: 0000031-agent-api
- Discovery: see `plan/current/discovery.md`
- Version: 0.17.0 (new routes in `sync-server`, minor bump to 0.13.0)

## Product Layer
- User stories: US-001 to US-003 in `plan/current/feature-brief.md`.
- Acceptance criteria confirmed: 3 (see `plan/current/feature-brief.md`)
- Constraints: ADR-0016 caps each board at 4 MiB. ADR-0022 sets the token scope and access.
- Integrations: none new.

## Architecture Layer
- Routes: `GET` and `POST /api/v1/boards/{id}/notes`, and `PATCH` and `DELETE /api/v1/boards/{id}/notes/{noteId}` (ADR-0023).
- Event stream: a WebSocket at `/api/v1/boards/{id}/events`. It sends `{ "type": "notes", "notes": [...] }` on open and after changes.
- Stream rate: at most 10 messages per second. The last change in a window always goes out.
- Callers: an agent token as a bearer token, on the routes and on the stream upgrade. A person token gets 401.
- Checks: the shared `checkAgent` from 0000030 checks the signature and the live record. A board outside the scope gets 403 `out-of-scope`.
- Access: a `read` token may list and stream. A write route with a `read` token gets 403 `read-only`.
- Edits: the server applies each edit to a copy of the board with `board-model` functions. The size cap checks the resulting update, and a direct connection applies it.
- Reads: a loaded board answers from memory. Otherwise the server reads the stored state.
- Request rules: zod schemas for a new note and a change. `board-model` limits apply: text up to 2000 characters, and finite positions.
- Limits: 16 KiB of body, and 20 requests per second per token, else 429.
- Revocation: a revoke closes the token's event streams with code 4401, as for its Hocuspocus connections.
- Spec: `openapi.yaml` gains the note routes and describes the stream.
- Performance target: a REST edit and a stream message each within 500 ms.
- Security: the same `Origin` rule as the token routes. Errors return fixed codes. Data class: internal.
- Observability: each write logs the token id, board, and action, never the text.
- Cost boundary: not constrained.

## Engineering Layer
- Stack: unchanged. `ws` 8.23.2 moves from `devDependencies` to `dependencies`.
- Components: `sync-server` only: `board-routes.ts`, `board-events.ts`, `server.ts`, `token-routes.ts`, and `openapi.yaml`.
- Data ownership: unchanged. `sync-server` writes its own documents.
- Configuration: none new.
- Dependency order: the request rules, then the note routes, then the stream, then docs.
- Deployment: unchanged.
- API versioning: the routes sit under `/api/v1`.

## Component Paths
- src/sync-server/
- docs/
- plan/
- product.yml

## Scope
- In: the note routes, the event stream, the size and rate caps, and the spec.
- Out: presence for REST agents, and note resize and colour changes.
- Deferred: nothing.

## Assumptions
- A direct connection's `disconnect` stores the board and leaves other connections open - impact if wrong: a REST edit could drop people. The route test keeps a person connected.

## Risks
- A copy of a large board per edit slows the server. Likelihood low, impact medium. Mitigation: the rate cap, and the 4 MiB board cap.
- A REST edit bypasses the size cap. Likelihood low, impact high. Mitigation: the same `createSizeCap` check, and a test with a small cap.

## Dependencies
- Upstream: 0000030 agent tokens, 0000025 size cap.
- Downstream: 0000032 agent MCP.
- Approved dependencies: `ws` 8.23.2 as a runtime dependency of `sync-server`.
- Approved tool dependencies: none new.
- Build target note: unchanged (ADR-0004).

## Active Skills
None

## Skill Map
| Requirement | Best-fit Skill | Rationale |
|-------------|----------------|-----------|
| REQ-001 - api-rules | ravintio-orchestrator | Pure rules with Vitest |
| REQ-002 - note-routes | ravintio-orchestrator | HTTP routes on a real server with real providers |
| REQ-003 - event-stream | ravintio-orchestrator | A WebSocket stream on a real server |

## Repo Instructions: None

Agent confirmed against plan/north-star.md: yes // Date and Time confirmed: 12 Dec 2026 @ 03:09 AM UTC
