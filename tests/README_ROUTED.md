# River & Waterfall Builder — Routed geometry regression extension

Reference plugin: v0.9068 (unchanged).

## Run

Requires Node.js. Extract the ZIP, then run:

```
node rwb_geometry_tests.js river-waterfall-builder.js
node rwb_waterfall_tests.js river-waterfall-builder.js
node rwb_routed_tests.js river-waterfall-builder.js
```

## New routed tests

The routed tests extract and execute the production `waterfallFindRoutedCentreline` and `waterfallPlanRoutedCandidate` functions in an isolated VM, using a deterministic fake OpenRCT2 map. There are 56 successful route+plan scenarios (both map axes, four route lengths, seven offsets), including 48 bent/offset routes, and 8 fully blocked scenarios correctly returning no route. The tests assert route endpoints, 4-neighbor connectivity, absence of loops and blocked tiles, source and destination elevations, valid plan structure and positive drop geometry. They also report 4,514 route-search iterations (diagnostic, not an assertion).

## Limits

Synthetic dry-map fixtures only. No game actions, actual park-file terrain, placement, real water changes, scenery, or churn are exercised. The **separate** `waterfallPlanTopologicalCandidate` full-mouth planner is NOT yet covered. This package is a test harness, not a production plugin update. No game-side installation is required.