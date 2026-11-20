# River & Waterfall Builder — Independent Geometry Tests

Baseline: v0.9068. No modifications to the production plugin.

## Run

Requires Node.js. Extract the included files and run:

```bash
node rwb_geometry_tests.js river-waterfall-builder.js
```

The harness extracts and executes these **actual functions** from the plugin:
- `rwbWJRotateSlope`
- `rwbWJCorner`
- `rwbRiverFastProfileFromCornersV09023`
- `getTileCornerVertexKey`
- `distancePointToSegment`
- `rwbRasterGeometryV09033`
- `rwbRasterSegmentV09033`

Checks: 800 corner-profile inputs (625 legal round trips, 175 rejected), 324 shared-vertex cases, and 11,700 optimized-raster vs brute-force tile comparisons.

## What this does not prove

This is a **unit-level geometry harness**, not an OpenRCT2 emulator. It does not replay the saved RJTC scenarios, verify waterfall drop placement, simulate GameActions, validate track-placement success, or test scenery/water appearance. The waterfall candidate planner currently depends on game map state and UI state; extracting its pure geometry core is a separate next step. Do not interpret these passing checks as complete park regression coverage.

## Maintenance

Run against any future unversioned plugin JS. Missing/renamed production functions fail loudly. Keep this test harness separate from the release ZIP (which should still contain exactly one `river-waterfall-builder.js`).