---
title: "Story Map - 0000022-workspace-eslint"
summary: "The backbone of activities and steps, with the requirement that covers each step."
---
# Story Map - 0000022-workspace-eslint

> Each row is one step under an activity. The Requirement cell names a requirement or a gap.

## Backbone

| Activity | Step | Story | Requirement |
|----------|------|-------|-------------|
| Lint the workspace | Run one command at the root | US-001 | REQ-001 |
| Lint the workspace | See each finding with its file and rule | US-001 | REQ-001 |
| Gate pull requests | Fail CI on a lint error | US-002 | REQ-002 |
| Gate pull requests | Lint with type information | none | gap: out of scope |

## Gaps

- Lint with type information: ADR-0013 keeps type-aware rules out of this feature.
