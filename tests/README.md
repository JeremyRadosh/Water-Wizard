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

Six modern `.park` fixtures are committed under `tests/fixtures/` (the inventory in `tests/fixtures/AVAILABLE_PARKS.md` documents their original checksums). The recovered historical real-PARK regression environment is committed under `tests/legacy-park-lab/`, including the parser, saved test definitions, original baseline/result parks, and the historical v0.9008 plugin. See `tests/legacy-park-lab/RESTORE.md` for a reproducible, SHA-256-verified restore procedure and expected outcomes.

**Scope distinction:** the recovered historical lab tests v0.9008 and its saved parks; it is not a full end-to-end simulator for the current v0.9068 plugin. Its historical failures are expected negative-control results, not a CI failure. The Node harnesses exercise current source functions but do not replay the modern saved parks through OpenRCT2. Future work should connect current-version construction to these real-PARK invariants.

## Baseline

The tests were originally packaged for plugin v0.9068. Current production code may have comment-only cleanup; tests must continue to exercise the checked-in source and not a historical copy.
