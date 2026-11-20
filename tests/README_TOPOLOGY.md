# RWB Offline Geometry Test Harness — Full-Mouth Topology (v0.9068)

This package preserves the v0.9068 production plugin unchanged and adds tests that execute its actual `waterfallPlanTopologicalCandidate` function in an isolated Node.js VM with a simulated OpenRCT2 map.

Run with Node.js from the repository root:

```sh
node tests/harness/rwb_geometry_tests.js src/river-waterfall-builder.js
node tests/harness/rwb_waterfall_tests.js src/river-waterfall-builder.js
node tests/harness/rwb_routed_tests.js src/river-waterfall-builder.js
node tests/harness/rwb_topology_tests.js src/river-waterfall-builder.js
```

The topology test evaluates 144 fixtures (two axes, five widths, three lengths, four requested drop counts, plus 24 deliberate negative fixtures). Baseline result: 90 valid plans and 54 rejected plans; 80 valid multi-drop and 10 valid single-drop plans. The negative fixtures test missing wet contacts, blocked channels, invalid water-height grid, and excessive requested drops. Valid plans are checked for nonempty drop footprints, unique construction tiles, and authorized/unblocked footprint membership.

IMPORTANT: The 30 non-negative rejected fixtures are not asserted to be defects: the existing shoreline-safety logic may reject synthetic flat-bank corridors. These fixtures are useful as a baseline for future changes, not proof that all plausible real-world terrain is supported. The harness does not simulate actual OpenRCT2 GameActions, scenery placement, or final rendered water walls. No in-game release or production code modification is included.
