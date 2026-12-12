# Design - 0000032-agent-mcp

## Feature
- Problem: an agent client that speaks MCP has no tools for boards.
- Adoption mode: standard-iterative (signal: `src/` holds three components and seventeen archived runs)
- Feature ID: 0000032-agent-mcp
- Discovery: see `plan/current/discovery.md`
- Version: 0.18.0 (new component `agent-mcp` at 0.1.0)

## Product Layer
- User stories: US-001 to US-003 in `plan/current/feature-brief.md`.
- Acceptance criteria confirmed: 3 (see `plan/current/feature-brief.md`)
- Constraints: ADR-0022 sets the token scope and access. ADR-0023 sets the note routes.
- Integrations: none new outside the repo.

## Architecture Layer
- Transport: stdio. The agent client starts `agent-mcp` as a child process (ADR-0024).
- Tools: `list_notes`, `add_note`, `update_note`, and `delete_note`. Each takes a `boardId`.
- Routes: each tool calls one route in `src/sync-server/docs/openapi.yaml`. No other endpoint.
- Input rules: zod shapes match the spec limits, so the SDK refuses bad input before any request.
- Output: a text block with the JSON result. Errors return `isError` true and the server's error code.
- Settings: `BOARD_API_URL` and `AGENT_TOKEN` from the environment, checked with zod at start.
- Transport rule: `BOARD_API_URL` must use HTTPS, except for a loopback host.
- Timeouts: each request stops after 10 seconds and returns `unreachable`.
- Latency target: under 100 ms over the route it calls.
- Security: the token goes only in the `Authorization` header. No output or log line holds it. Data class: internal.
- Observability: start and failure lines go to stderr, because stdout carries the protocol.
- Availability and scalability targets: not constrained. One process serves one client.
- Cost boundary: not constrained.

## Engineering Layer
- Stack: Node 22, TypeScript run with `--experimental-strip-types`, `@modelcontextprotocol/sdk` 1.32.2, zod 4.6.7.
- Components: new `src/agent-mcp` with `config.ts`, `board-client.ts`, `tools.ts`, and `main.ts`.
- Tests: Vitest. Tool tests run an MCP client over `InMemoryTransport` against the real `sync-server` from its agent harness.
- Data ownership: `agent-mcp` owns no data. It writes through `sync-server` routes only.
- Configuration: two environment variables. Neither goes in a file.
- Dependency order: settings and the board client, then the tools, then the stdio entry and docs.
- Deployment: none. An agent client runs it on its own machine.
- API versioning: it calls routes under `/api/v1`.

## Component Paths
- src/agent-mcp/
- docs/
- plan/
- product.yml
- pnpm-lock.yaml

## Scope
- In: four note tools, the settings check, error mapping, and the stdio entry.
- Out: the event stream over MCP, a remote MCP transport, and token issue or revoke.
- Deferred: nothing.

## Assumptions
- The SDK refuses tool input that fails its zod shape before the handler runs - impact if wrong: bad input reaches the API. A probe confirmed it, and REQ-002 tests it.

## Risks
- The token leaks through an error message. Likelihood low, impact high. Mitigation: fixed error text, and a test that scans output for the token.
- The SDK pulls a large set of transitive packages. Likelihood high, impact low. Mitigation: `pnpm audit --prod` in P3.

## Dependencies
- Upstream: 0000030 agent tokens, 0000031 agent API.
- Downstream: none.
- Approved dependencies: `@modelcontextprotocol/sdk` 1.32.2 and `zod` 4.6.7 in `agent-mcp`.
- Approved tool dependencies: none new.
- Build target note: unchanged (ADR-0004).

## Active Skills
None

## Skill Map
| Requirement | Best-fit Skill | Rationale |
|-------------|----------------|-----------|
| REQ-001 - board-client | ravintio-orchestrator | Settings and HTTP client rules with Vitest |
| REQ-002 - note-tools | ravintio-orchestrator | MCP tools against a real sync-server |
| REQ-003 - stdio-server | ravintio-orchestrator | A child process over stdio |

## Repo Instructions: None

Agent confirmed against plan/north-star.md: yes // Date and Time confirmed: 12 Dec 2026 @ 03:32 AM UTC
