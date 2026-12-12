# Design - 0000046-editor-input-fixes

## Feature
- Problem: input method Enter closes the editor mid-word, Delete fails after an edit, and any refusal signs the person out.
- Adoption mode: standard-iterative (signal: `src/` holds four components and twenty-seven archived runs)
- Feature ID: 0000046-editor-input-fixes
- Discovery: see `plan/current/discovery.md`
- Version: 0.28.0 (`canvas-web` 0.18.0)

## Product Layer
- User stories: US-001 to US-003 in `plan/current/feature-brief.md`.
- Acceptance criteria confirmed: 3 (see `plan/current/feature-brief.md`)
- Constraints: ADR-0007 fails closed on a bad token. ADR-0019 deletes the selected note on Delete or Backspace.
- Integrations: none.

## Architecture Layer
- Sign-out: `notices.ts` exports `signsOut(reason)`, true only for `unauthorised`. `sync.ts` calls `onRefused` only then (ADR-0036).
- Composition: the editor's key handler ignores a key event with `isComposing` set or key code 229 (ADR-0036).
- Focus: when the editor closes while it holds focus, the canvas takes focus. A close by blur leaves focus where the person put it.
- Latency, availability, and scalability targets: unchanged.
- Security: data class internal. A bad token still signs the person out.
- Cost boundary: not constrained.

## Engineering Layer
- Stack: unchanged.
- Components: `canvas-web` `notices.ts`, `sync.ts`, and `board-view.ts`.
- Data ownership: unchanged.
- Configuration: none.
- Dependency order: sign-out, then composition, then focus.
- Deployment: unchanged.
- API versioning: unchanged.

## Component Paths
- src/canvas-web/
- docs/
- plan/
- product.yml

## Scope
- In: the sign-out rule, composition keys, and focus after an edit.
- Out: other shortcuts and the refusal sentences.
- Deferred: nothing.

## Assumptions
- Chromium, Firefox, and Safari set `isComposing` or key code 229 on a composing Enter - impact if wrong: one browser keeps the old fault.

## Risks
- A future refusal reason needs sign-out. Likelihood low, impact low. Mitigation: `signsOut` names the rule in one place.

## Dependencies
- Upstream: none.
- Downstream: none.
- Approved dependencies: none new.
- Approved tool dependencies: none new.
- Build target note: unchanged (ADR-0004).

## Active Skills
None

## Skill Map
| Requirement | Best-fit Skill | Rationale |
|-------------|----------------|-----------|
| REQ-001 - refusal-sign-out | ravintio-orchestrator | A pure function with unit tests |
| REQ-002 - composing-keys | ravintio-orchestrator | A browser test with composition key events |
| REQ-003 - delete-after-edit | ravintio-orchestrator | A browser test of focus and Delete |

## Repo Instructions: None

Agent confirmed against plan/north-star.md: yes // Date and Time confirmed: 12 Dec 2026 @ 03:01 PM UTC
