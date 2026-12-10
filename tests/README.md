# Automated testing environment

## Current reproducible scope

The automated offline suite in `.github/workflows/offline-regression.yml` runs three verification groups against `src/water-wizard.js`:

1. **Node.js 22 regression harnesses (`tests/harness/*.js`):** Syntax checks (`node --check src/water-wizard.js`) plus 25+ isolated VM harnesses covering geometry, straight/routed/stepped waterfall planning, full-mouth topology, churn shorelines, Forest/Sandy Shore painting, landscaping width/halos, UI workflows, and main-promotion doc guards.
2. **ESLint static analysis (`tests/static-analysis/`):** Positive/negative analyzer fixtures (`test.js`) and baseline diff analysis (`check.js`) against `src/water-wizard.js`.
3. **Real-PARK baseline & replay lab (`tests/baselines/`, `tests/legacy-park-lab/`, `tests/fixtures/`):** Python 3.11+/3.12 (`numpy` + `zstd`) scripts that verify accepted `.park` terrain/scenery digests (`tests/baselines/verify.py --verify`) and export real `.park` surface arrays for offline replay harnesses (RJTC05, TC04, TC06, TC07, CLIFFTC01–03).

Run core checks from the repository root:

```sh
node --check src/water-wizard.js
node tests/harness/rwb_geometry_tests.js src/water-wizard.js
node tests/harness/rwb_waterfall_tests.js src/water-wizard.js
node tests/harness/rwb_routed_tests.js src/water-wizard.js
node tests/harness/rwb_topology_tests.js src/water-wizard.js
python tests/baselines/verify.py --verify
```

See `.github/workflows/offline-regression.yml` for the authoritative full command list.

`tests/scenarios/rwb-regression-matrix.csv` is an inventory of named test selections, not a runnable fixture or evidence that those cases passed.

## Limitations

These offline tests exercise extracted planner/geometry/UI functions and `.park` surface exports, **not** actual OpenRCT2 `GameActions`, live scenery rendering, or interactive visual layout. A green CI run is necessary before promotion, but does not replace in-game OpenRCT2 acceptance.

Modern `.park` fixtures live under `tests/fixtures/` (inventory and checksums in `tests/fixtures/AVAILABLE_PARKS.md`). The recovered historical v0.9008 real-PARK regression lab lives under `tests/legacy-park-lab/` (see `tests/legacy-park-lab/RESTORE.md`); its historical v0.9008 failures are expected negative-control results, not CI failures.
