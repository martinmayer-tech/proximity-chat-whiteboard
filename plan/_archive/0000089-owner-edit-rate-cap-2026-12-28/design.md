# Design - 0000089-owner-edit-rate-cap

## Feature
- Problem: the agent routes cap calls per token, and one person may hold 50 tokens. Their calls can copy whole boards 1,000 times a second.
- Adoption mode: standard-iterative (signal: `src/` holds four components and seventy-six archived runs)
- Feature ID: 0000089-owner-edit-rate-cap
- Discovery: see `plan/current/discovery.md`
- Version: 0.79.0 (minor)

## Product Layer
- User stories:
  - US-001: As a person on a busy server, I want one person's agents to have a limit together. Then their tokens can't slow my board.
  - US-002: As an agent owner, I want normal agent work to run as before. Then the limit doesn't break my tools.
- Acceptance criteria confirmed: 5.
  - AC-001: the tokens of one owner share 60 calls a second, and the next call gets 429 `too-many-requests`.
  - AC-002: the calls of one owner handle at most about 8 MiB of board data a second, and the next call gets the same 429.
  - AC-003: the limits of one owner don't touch another owner.
  - AC-004: a refused call changes nothing on the board.
  - AC-005: with auth off, the owner limits don't apply, because everyone shares one id.
- Constraints: ADR-0016, ADR-0023, ADR-0090.
- Integrations: none.

## Architecture Layer
- `allowRequest` checks the token's cap first, then the owner's.
- A byte budget per owner holds a one-second window. A call may start while the window has budget left, and then charges the bytes it handles.
- The check and the charge of an edit run with no pause between them, so parallel calls can't all pass on one budget.
- A read charges the stored state of an unloaded board, or the weight of the notes of a loaded one.
- Latency, availability, and scalability targets: none.
- Security: this closes the gap that the seventh-goal audit found.
- Cost boundary: about 0.2 s of processor time per second and owner, from the measured 10 to 23 ms per MiB.

## Engineering Layer
- Stack: unchanged.
- Components: `sync-server` (`limits.ts`, `board-routes.ts`, `agent-edit.ts`, `server.ts`).
- Data ownership: unchanged.
- Configuration: none.
- Deployment: no steps.
- API versioning: unchanged. The 429 code already exists.

## Component Paths
- src/sync-server/
- src/agent-mcp/
- docs/
- plan/
- product.yml
- CHANGELOG.md
- README.md

## Scope
- In: the criteria above.
- Out: a limit across instances, a cheaper edit that copies no board, and event stream limits.
- Deferred: none.

## Assumptions
- Agents of one person need under 60 calls a second - impact if wrong: an owner sees 429 and must slow down.

## Risks
- A large board gives its agents few edits a second. Likelihood medium, impact low. Mitigation: the docs state the budget, and 429 tells the client to wait.
- A second instance doubles the limits. Likelihood low, impact low. Mitigation: aDR-0004 runs one instance.

## Dependencies
- Upstream: none.
- Downstream: none.
- Approved dependencies: none new.
- Build target note: unchanged (ADR-0004).

## Active Skills
None

## Skill Map
| Requirement | Best-fit Skill | Rationale |
|-------------|----------------|-----------|
| REQ-001 - owner-limits | ravintio-orchestrator | Inline: two small limiters and their call sites |

## Repo Instructions: None

Agent confirmed against plan/north-star.md: yes // Date and Time confirmed: 28 Dec 2026 @ 02:06 AM UTC
