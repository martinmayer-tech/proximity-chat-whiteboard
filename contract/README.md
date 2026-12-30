# Contract

This folder states what an app can count on when it uses the service or the SDK. One version covers the whole folder (ADR-0108).

| File | What it holds |
|------|---------------|
| `openapi.yaml` | The HTTP routes, and the contract version in `info.version` |
| `live-frames.yaml` | The frames and close codes of the socket |
| `limits.yaml` | The limits, and the defaults that an operator can change |
| `guarantees.yaml` | Behaviour that no schema can show |
| `sdk.json` | The exported names and types of the SDK |

Tests compare the service and the SDK with these files, so a change to one side alone fails.

## Read the version

The contract version is not the product version. The product version grows with each release, and the contract version only when this folder changes.

- `GET /api/v1/me` and the `welcome` frame name the version of a running service.
- `proximityContract` in the `package.json` of the SDK file names the version that the SDK speaks.
- Each entry in `plan/changelog/` names it from product version 0.89.0 on.

The SDK compares the major versions when a person joins. If they differ, the join fails with `contract-mismatch`. A service from before 0.89.0 names no version, and the SDK accepts it.

## Choose the next version

| Change | Version |
|--------|---------|
| Remove or rename a route, field, frame, code, or export | Major |
| Change a type, or the default of a parameter | Major |
| Need a field or option that an app may leave out today | Major |
| Lower a limit | Major |
| Add a route, frame, code, or export | Minor |
| Add a field to an answer, or an optional one to a call | Minor |
| Raise a limit | Minor |
| Change the notes only | None |

Error codes can grow in a minor version. An app must treat a code that it doesn't know as a general failure.

The tool can't judge the words in `guarantees.yaml`. It asks for a minor version when they change. If the new words promise less, choose a major version yourself.

## Make a change

1. Change the code and the files in this folder.
2. If you changed the types of the SDK, run `pnpm --filter proximity-client run sdk-surface`.
3. Run `pnpm contract-check --base origin/main`. It lists each change and the version that the changes need.
4. Set that version in `info.version` of `openapi.yaml` and in `src/proximity-model/src/contract.ts`.
5. Write the line `**Contract:** {version}` in the new changelog entry.

CI runs the same check on each pull request.

## Move to a new major version

The service must support the old major version until every app that uses it has moved. This is a rule for whoever makes the change. No code enforces it.
