---
title: "Risk Register - Pixel ratio and text zoom"
summary: "Technical, operational, and security risks with their mitigations."
status: "active"
version: "0.50.0"
---
# Risk Register - Pixel ratio and text zoom

**Feature:** 0000050-pixel-ratio-and-text-zoom
**Version:** 0.50.0
**Overall Risk Level:** low

## Risks

| ID | Category | Description | Likelihood | Impact | Mitigation | Status |
|----|----------|------------|------------|--------|-----------|--------|
| R-001 | technical | Large text textures cost memory at high zoom | low | low | A cap of 8 bounds each texture | open |
