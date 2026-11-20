# River & Waterfall Builder — Extended Independent Geometry Tests

Baseline: v0.9068. Production plugin is unchanged.

## Run

Requires Node.js. Extract the ZIP, then run:

```bash
node rwb_geometry_tests.js river-waterfall-builder.js
node rwb_waterfall_tests.js river-waterfall-builder.js
```

## Tested using extracted production functions

- Original geometry suite: 800 corner-profile cases, 324 shared-vertex cases, 11,700 raster comparisons (12,824 checks).
- New straight-waterfall planner suite: 1,800 valid synthetic scenarios covering both axes, five mouth separations, three lateral offsets, three pairs of mouth widths, five height differences, and four drop-count override values.
- Planner invariants: legal drop counts, exact total vertical descent, correct first and last water heights, correct number of intermediate pools, complete dry-row coverage, connected adjacent rows, and axis-coordinate consistency.
- Two negative scenarios: completely water-occupied corridor rejected; invalid 8-Z upper-water elevation rejected.

The planner suite invokes the *actual* `waterfallPlanCandidate` function extracted from the plugin. It uses controlled mock surfaces and disables route discovery to exercise the straight planner specifically. The synthetic scenarios intentionally use modest offsets so the topological/routed planner is not selected.

## Important limitations

- Does **not** cover topological/routed waterfall planners, actual park-file fixtures, real GameActions, waterfall wall placement, River Rapids ride placement, or visual correctness.
- The churn footprint is not yet independently tested by this harness because the churn planner is still embedded in an action-heavy function; extracting a pure candidate-planning helper in a future plugin version would make that possible.
- A pass does not establish that RJTC01–RJTC05 or CLIFFTC01–CLIFFTC03 pass in OpenRCT2.
- `valid` is a planner-validity result in synthetic conditions, not a promise of successful construction.

Keep these scripts separate from the single-JS production release ZIP.