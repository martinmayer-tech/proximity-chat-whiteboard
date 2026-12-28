---
title: "Verification Report - 0000126-sdk-package"
summary: "Each acceptance criterion checked by running the software."
---
# Verification report - 0000126-sdk-package

## What ran

- `package-check`: npm installs the file in a new project, which then checks its types and builds.
- The prototype of the package with all 8 browser tests of the SDK and a real LiveKit.

## Results

| Requirement | Criterion | Outcome | Observation |
|-------------|-----------|---------|-------------|
| REQ-001 | AC-1 one file | verified | The file holds JavaScript, types, and the model, and two runs give the same bytes |
| REQ-001 | AC-2 outside project | verified | Types pass under two module settings, and the project builds |
| REQ-001 | AC-3 late audio | verified | The page's own chunk holds no LiveKit code |
| REQ-002 | AC-1 calls | verified | A test compares the guide's calls with the OpenAPI file |

## Not checked

- An install in the Event Storming repository itself. A small project with its versions built.
- The guide's backend code against a running service. It ran against a stub.
