---
title: "ADR 0106: SDK package"
summary: "The SDK ships as one package file that an app keeps in its own repository, with the model inside and no public registry."
status: "proposed"
component: "proximity-client"
version: "0.88.0"
---
# ADR-0106 - SDK package

**Feature:** 0000126-sdk-package
**Decided by:** agent
**Date:** 2026-12-28T11:39:19Z

## Context

Apps in other repositories need the SDK. It exported TypeScript source and needed this workspace.

## Decision

- One command builds ES modules and types, with `proximity-model` inside, and writes a package file.
- `livekit-client` stays a dependency with a fixed version, and loads on the first voice join.
- An app copies the file into its repository and installs it from there.
- The workspace itself keeps using the source.
- CI installs the file in a project outside the workspace, checks its types, and builds it.

## Alternatives Considered

| Alternative | Pros | Cons | Why Rejected |
|-------------|------|------|-------------|
| Publish to npm | Usual for developers | It needs an account of the human, and makes the package public for good | The human can choose it later, with the same file |
| Install from Git | No file to copy | Package managers build a workspace package poorly from Git | It would break in one of the three |
| GitHub Packages | Versions in one place | Each developer and CI needs a token to install | Too much for one or two apps |

## Consequences

**Positive:** any app can install the SDK today.

**Negative:** each app updates its copy by hand.

**Risks:** an app can stay on an old version and miss a fix.
