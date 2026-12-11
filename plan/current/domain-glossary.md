---
title: "Domain Glossary - Shared infinite canvas"
summary: "Definitions of domain terms used within this feature."
status: "active"
version: "0.1.0"
---
# Domain Glossary - Shared infinite canvas

**Feature:** 0000001-shared-canvas-skeleton
**Version:** 0.1.0

## Terms

| Term | Definition | Aliases | Used In |
|------|-----------|---------|---------|
| Board | One shared infinite canvas, stored as one Yjs document | canvas | all |
| Board name | The Hocuspocus document name `board:{id}` | document name | sync-server, canvas-web |
| Note | A text card on the board with a position and size in world units | sticky | board-model, canvas-web |
| World point | A position on the board, independent of pan and zoom | world coordinates | canvas-web |
| Screen point | A position in CSS pixels in the browser window | screen coordinates | canvas-web |
| Camera | The pan offset and zoom that map world points to screen points | viewport | canvas-web |
