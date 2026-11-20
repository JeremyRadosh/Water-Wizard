# Automated testing environment

## Current reproducible scope

The Node.js 22 harnesses in `tests/harness/` execute actual production functions extracted from `src/river-waterfall-builder.js` against synthetic, isolated map fixtures.

Run from the repository root:

```sh
node --check src/river-waterfall-builder.js
node tests/harness/rwb_geometry_tests.js src/river-waterfall-builder.js
node tests/harness/rwb_waterfall_tests.js src/river-waterfall-builder.js
node tests/harness/rwb_routed_tests.js src/river-waterfall-builder.js
node tests/harness/rwb_topology_tests.js src/river-waterfall-builder.js
```

The same commands run automatically via GitHub Actions (`.github/workflows/offline-regression.yml`).

The `tests/harness/rwb_static_regression.py` script is a legacy package-level check. It expects a version-numbered ZIP containing one JS file; it is **not** part of the automated GitHub Actions workflow and its historical packaging assumptions should be reviewed before use.

`tests/scenarios/rwb-regression-matrix.csv` is an inventory of named test selections, not a runnable fixture or evidence that those cases passed.

## Limitations

These Node tests exercise selected extracted planner/geometry functions, **not** actual OpenRCT2 GameActions, map mutations, saved-park replay, scenery placement, or visual rendering. A green CI run is not full acceptance evidence.

The original full-park regression environment and saved park fixtures are **not yet committed**. The files available in the working session are inventoried in `tests/fixtures/AVAILABLE_PARKS.md`. Reproducing saved-park tests requires those binary `.park` files plus any applicable `plugin.store.json` containing saved selections/settings and the offline PARK parser/harness. The older `rwb_regression.py` offline lab was referenced in previous work but its source is not currently present in the available working files.

The saved-park fixtures and original offline lab should be added to this repository when accessible. Do not claim they are archived here until verified.

## Baseline

The tests were originally packaged for plugin v0.9068. Current production code may have comment-only cleanup; tests must continue to exercise the checked-in source and not a historical copy.
