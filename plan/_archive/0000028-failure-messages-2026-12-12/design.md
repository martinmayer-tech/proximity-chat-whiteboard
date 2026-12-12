# Design - 0000028-failure-messages

## Feature
- Problem: a refused connection looks connected (backlog 0000019), and a board that can't draw shows nothing (backlog 0000020).
- Adoption mode: standard-iterative (signal: `src/` holds three components and thirteen archived runs)
- Feature ID: 0000028-failure-messages
- Discovery: see `plan/current/discovery.md`
- Version: 0.14.0 (new messages in `canvas-web`, minor bump)

## Product Layer
- User stories: US-001 and US-002 in `plan/current/feature-brief.md`.
- Acceptance criteria confirmed: 3 (see `plan/current/feature-brief.md`)
- Constraints: ADR-0006 keeps an offline copy, so a refused page still holds its edits locally. ADR-0016 sets the `board-too-large` reason.
- Integrations: none new.

## Architecture Layer
- Refusal store: `createRefusal()` in `notices.ts` holds the first refusal reason for one board page. Its handlers go into the provider settings (ADR-0020).
- Sources: `onAuthenticationFailed` records its reason. `onClose` records only the reason `board-too-large`. Other closes are ordinary drops.
- Stickiness: a refusal stays until the page reloads or the board changes. A refused document gets no new connection on the open socket.
- Banner text: `connectionNotice(status, refusal)` returns `{ kind, text }` or `null`. A refusal wins over the socket status.
- Texts: one sentence per known reason, a general sentence for an unknown one, and "Disconnected, retrying" for a down socket.
- Banner element: the existing `connection-banner` with `role="alert"` and a `data-kind` of `offline` or `refused`.
- Board start: `BoardView.create` runs inside `startWithin(promise, 10_000)`. A rejection or the time limit shows the start message.
- Context loss: the board listens for `webglcontextlost` and `webglcontextrestored` on its canvas, and shows or hides the stop message.
- Board message: a `board-error` element with `role="alert"`. The cause goes to `console.error`.
- Renderer fallback: PixiJS already falls back to its 2D canvas renderer when WebGL is missing. The run keeps that fallback and tests it.
- Performance target: the refusal banner within 2 seconds.
- Security: the banner never shows server text. It maps known reasons to fixed sentences. Data class: internal.
- Observability: the console logs each refusal reason and each board start failure.
- Cost boundary: not constrained.

## Engineering Layer
- Stack: unchanged. No new dependencies.
- Components: `canvas-web` only: `notices.ts`, `sync.ts`, `App.tsx`, `board-view.ts`, and `styles.css`.
- Data ownership: unchanged.
- Configuration: none new.
- Dependency order: the notice rules, then the banner, then the board start message, then docs.
- Deployment: unchanged.
- API versioning: none.

## Component Paths
- src/canvas-web/
- docs/
- plan/
- product.yml

## Scope
- In: the refusal banner, the start time limit, the start and stop messages, and a test of the 2D fallback.
- Out: a retry button and server-side reason changes.
- Deferred: nothing.

## Assumptions
- A refused document gets no new connection until the page reloads - impact if wrong: the banner stays after a later success, until the page reloads.

## Risks
- The banner text misleads for an unknown reason. Likelihood low, impact low. Mitigation: a general sentence covers unknown reasons.
- A slow but healthy start passes 10 seconds and shows the message. Likelihood low, impact low. Mitigation: a late start hides the message and shows the board.

## Dependencies
- Upstream: 0000003 sign-in, 0000025 size cap.
- Downstream: none.
- Approved dependencies: none new.
- Approved tool dependencies: none new.
- Build target note: unchanged (ADR-0004).

## Active Skills
None

## Skill Map
| Requirement | Best-fit Skill | Rationale |
|-------------|----------------|-----------|
| REQ-001 - notice-rules | ravintio-orchestrator (light run) | Pure rules and a store with Vitest tests |
| REQ-002 - refused-banner | ravintio-orchestrator (light run) | Banner under Playwright with a refused origin |
| REQ-003 - board-start-message | ravintio-orchestrator (light run) | Board start under Playwright with blocked contexts |

## Repo Instructions: None

Agent confirmed against plan/north-star.md: yes // Date and Time confirmed: 12 Dec 2026 @ 02:18 AM UTC
