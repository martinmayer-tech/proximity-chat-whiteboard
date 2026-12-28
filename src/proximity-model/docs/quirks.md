---
title: "Proximity model quirks"
summary: "Behaviours of proximity-model that callers depend on."
---
# Quirks

## An open voice can be silent

`inRange` keeps an open voice up to `close`, but `rangeGain` gives 0 from `silence`. The gap stops a voice from opening and closing at the edge.

## Two fades add up

The browser's audio node lowers the volume from `reference` on. `rangeGain` then takes it to 0 between `fadeStart` and `silence`.
