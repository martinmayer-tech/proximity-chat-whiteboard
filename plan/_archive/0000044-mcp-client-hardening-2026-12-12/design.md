# Design - 0000044-mcp-client-hardening

## Feature
- Problem: the MCP client follows redirects, hides body failures, trusts any success body, and drops replies at stdin close.
- Adoption mode: standard-iterative (signal: `src/` holds four components and twenty-five archived runs)
- Feature ID: 0000044-mcp-client-hardening
- Discovery: see `plan/current/discovery.md`
- Version: 0.26.0 (`agent-mcp` 0.2.0)

## Product Layer
- User stories: US-001 to US-003 in `plan/current/feature-brief.md`.
- Acceptance criteria confirmed: 4 (see `plan/current/feature-brief.md`)
- Constraints: ADR-0024 limits the client to the four note routes. ADR-0027 limits the board URL.
- Integrations: none.

## Architecture Layer
- Redirects: each call sets `redirect: "manual"`. A 3xx answer isn't `ok`, so it gives `http-{status}` (ADR-0034).
- Body read: the client reads and parses each body inside the same error mapping as the request. A timeout or a cut body gives `unreachable`.
- Body shape: a zod schema checks each success body against `openapi.yaml`. A mismatch gives the new code `bad-response`.
- Exit: the tools count running calls. On stdin close, `main.ts` waits for the count to reach zero, then closes the server and exits (ADR-0034).
- Latency, availability, and scalability targets: unchanged.
- Security: data class confidential for the token. The token no longer follows a redirect.
- Cost boundary: not constrained.

## Engineering Layer
- Stack: unchanged. `zod` is already a dependency.
- Components: `agent-mcp` `board-client.ts`, `tools.ts`, and `main.ts`.
- Data ownership: unchanged.
- Configuration: none new.
- Dependency order: redirects, then the body read and shape, then the exit wait.
- Deployment: unchanged.
- API versioning: one new error code, `bad-response`.

## Component Paths
- src/agent-mcp/
- docs/
- plan/
- product.yml

## Scope
- In: redirects, the body read, body shapes, and the exit wait.
- Out: retries and route changes.
- Deferred: nothing.

## Assumptions
- Node's `fetch` returns a 3xx response as it is with `redirect: "manual"` - impact if wrong: the code reads `unreachable`. REQ-001 checks the code.

## Risks
- A call that never ends holds the process open after stdin closes. Likelihood low, impact low. Mitigation: each call times out after 10 seconds.
- A stricter body check refuses a valid answer. Likelihood low, impact medium. Mitigation: the schemas follow `openapi.yaml`, and the stdio test runs against a real server.

## Dependencies
- Upstream: `sync-server` note routes, unchanged.
- Downstream: MCP hosts see one new error code.
- Approved dependencies: none new.
- Approved tool dependencies: none new.
- Build target note: unchanged (ADR-0004).

## Active Skills
None

## Skill Map
| Requirement | Best-fit Skill | Rationale |
|-------------|----------------|-----------|
| REQ-001 - no-redirects | ravintio-orchestrator | A local HTTP server that redirects |
| REQ-002 - body-errors | ravintio-orchestrator | Local servers with slow and odd bodies |
| REQ-003 - reply-before-exit | ravintio-orchestrator | The real process over stdio |

## Repo Instructions: None

Agent confirmed against plan/north-star.md: yes // Date and Time confirmed: 12 Dec 2026 @ 02:33 PM UTC
