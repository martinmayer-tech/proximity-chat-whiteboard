---
title: "Domain Glossary - Bundle split"
summary: "Definitions of domain terms used within this feature."
status: "active"
version: "0.15.0"
---
# Domain Glossary - Bundle split

**Feature:** 0000029-bundle-split
**Version:** 0.15.0

## Terms

| Term | Definition | Aliases | Used In |
|------|-----------|---------|---------|
| Chunk | One JavaScript file in the build output | bundle file | REQ-001, REQ-002, REQ-003 |
| Chunk group | A Rolldown rule that puts matching modules into one named chunk | group | REQ-001 |
| Chunk limit | The largest size a chunk may have before compression: 500 000 bytes | size limit | REQ-001 |
| Renderer chunk | A PixiJS chunk that holds one renderer and loads on demand | renderer | REQ-002 |
| Preload | A `modulepreload` link that makes the browser fetch a chunk at once | modulepreload | REQ-002 |
