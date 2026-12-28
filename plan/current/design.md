# Design - 0000081-archive-retention

## Feature
- Problem: the history archive grows by one row of up to 4 MiB per reset, and nothing deletes a row.
- Adoption mode: standard-iterative (signal: `src/` holds four components and seventy-five archived runs)
- Feature ID: 0000081-archive-retention
- Discovery: see `plan/current/discovery.md`
- Version: 0.78.0 (minor)

## Product Layer
- User stories:
  - US-001: As an operator, I want each board to keep a bounded number of archived states. Then one busy board can't fill the disk.
  - US-002: As an operator, I want states from earlier days to survive a burst of resets. Then I can restore a board that someone damaged on purpose.
- Acceptance criteria confirmed: 4.
  - AC-001: a board holds at most 9 archive rows after any reset.
  - AC-002: the 3 newest rows always stay.
  - AC-003: the last row of each of the 7 latest days with a reset stays, however many resets run today.
  - AC-004: a reset of one board deletes no row of another board, and a failed reset deletes nothing.
- Constraints: ADR-0077, ADR-0078, ADR-0083.
- Integrations: none.

## Architecture Layer
- The reset transaction inserts the new row and then deletes the board's rows past the rule. Both commit together, or neither does.
- Days follow UTC. The rule counts days that hold a reset, so a quiet board keeps old states for good.
- Latency, availability, and scalability targets: none.
- Security: a member who forces resets can't push out the states of earlier days before 7 days pass.
- Cost boundary: 36 MiB of archive per board. The newest row is also the last of its day, so 3 rows and 7 days make 9 rows.

## Engineering Layer
- Stack: unchanged.
- Components: `sync-server` (`storage.ts`).
- Data ownership: `sync-server` keeps owning `board_history_archive`.
- Configuration: none.
- Deployment: no migration. The first reset of a board after the upgrade trims its old rows.
- API versioning: unchanged.

## Component Paths
- src/sync-server/
- src/canvas-web/
- docs/
- plan/
- product.yml
- CHANGELOG.md
- README.md

## Scope
- In: the criteria above.
- Out: a restore page, a limit across all boards, and a trim of boards that never reset again.
- Deferred: none.

## Assumptions
- One instance resets a board (ADR-0078) - impact if wrong: two resets at once can leave a row over the limit until the next one.

## Risks
- The rule deletes a state that an operator wants. Likelihood low, impact medium. Mitigation: the changelog says how to export old rows before the upgrade.
- The delete slows a reset. Likelihood low, impact low. Mitigation: it uses the index and reads no state.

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
| REQ-001 - archive-limit | ravintio-orchestrator | Inline: one SQL statement and its tests |

## Repo Instructions: None

Agent confirmed against plan/north-star.md: yes // Date and Time confirmed: 28 Dec 2026 @ 01:43 AM UTC
