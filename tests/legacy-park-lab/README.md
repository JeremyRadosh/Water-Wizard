# River & Waterfall Builder — offline regression lab

This is a **working, repeatable offline terrain test harness** for the supplied 150×150 OpenRCT2 park. It reads native `.park` surface elements, preserved named-test settings, and tests any **proposed candidate geometry** against the original park before a plugin ZIP is produced.

It does **not run the OpenRCT2 game or its `GameAction` engine**. Passing the tests means modeled terrain has passed the defined geometry/water checks; it cannot establish that the real plugin will apply the model unchanged or look attractive in-game.

## Setup

Python 3 with `numpy` and the `zstd` executable are required. Run from this directory (or pass complete paths):

```bash
python rwb_regression.py --baseline Flatland_lake_test.park --candidate Flatland_lake_test_results.park --json audit.json --report audit.txt
```

This reproduces the **known imperfect v0.9008 park outcome**: RJTC01 and RJTC02 fail terrain continuity, while RJTC03 passes. Failing this known-bad reference is *the expected result* and validates that the checks can detect the regression. Add `--strict` to return nonzero when checks fail (useful in CI).

## Iterating a new terrain algorithm locally

Have a proposed junction planner output a small JSON file containing only the tiles it wants to change:

```json
{
  "tiles": [
    {"x": 70, "y": 100, "baseHeight": 32, "slope": 3},
    {"x": 70, "y": 101, "waterHeight": 18}
  ]
}
```

Then run:

```bash
python rwb_regression.py --baseline Flatland_lake_test.park --patch proposed.json --case RJTC01 --strict --json proposal-audit.json
```

The lab applies proposed edits to an **in-memory copy** of the actual park. Nothing is modified on disk. A future planner can also output a full candidate `terrain.json` with two-dimensional `bh`, `slope`, and `water` arrays instead of patches.

Do **not** use a patch that merely reproduces an old bad result. The objective is to improve terrain continuity *while connecting the waterways*.

## Checks per case

- Exact OpenRCT2 terrain `baseHeight`, raw slope mask, and water-height comparison.
- 180°-corrected orientation of the four physical tile corners.
- Newly introduced severe tile-edge discontinuities (gap > 2 base-height units).
- Any worsening of shared-edge geometry, even when other edges improve.
- Original water elevations preserved, and water not exposed by a newly elevated base.
- Actual water-component connectivity: RJTC01's two original water bodies at level 18 should become **one**. RJTC02 should retain water surfaces at distinct levels 17 and 18; waterfall behavior requires additional validation.
- RJTC03 corner-batching regression: no new severe shared-edge gaps.
- Changes outside the selected case's test region are flagged.

The resulting analysis zones were calibrated to the supplied before/after parks. If a new construction footprint legitimately extends outside a zone, update the `zone` rectangle in `rjtc_test_cases.json` after reviewing its geographic extent. Conversely, a patch affecting a disjoint area should be rejected.

### Limitations / next tests

The OpenRCT2 engine may reject a terrain assignment, produce a different slope-bit pattern, or interfere with water and scenery. A faithful game-action simulator or an actual OpenRCT2 executable is needed to verify those behaviors. RJTC02 intentional cliff edges at the waterfall should eventually be whitelisted by **exact edge location**, rather than ignoring all abrupt transitions. Visual naturalness likewise requires in-game inspection.

The harness can be expanded to replay isolated plugin terrain-planning functions under Node.js with a mocked map API. For now it can execute independently and score candidate geometry patches on **real park data**, without contacting the user for each attempt.

## Harness self-tests

```bash
python -m unittest -v test_rwb_regression.py
```

Expected: five tests succeed. An attempted candidate patch that does nothing will pass seam continuity but **fail RJTC01 connectivity**; this is intentional. The known results park connects the water but fails seam continuity. A future successful candidate needs to pass **both**.

## Engine-in-the-loop extension

If an OpenRCT2 executable becomes available, launch the exact baseline park and execute saved named cases in a controlled test harness (preferably a dedicated in-game diagnostic plugin). Export the resulting surface elements and feed them to this CLI. The machine has an X virtual framebuffer available, but no OpenRCT2 executable is installed; Xvfb alone does not run the game. A faithful build/action replay would also need the game's object and plugin runtime dependencies. The supplied park data is enough to start rigorous offline geometry testing **now**.

## Smoothness metrics (vertex-based; added November 2026)

The lab now measures the four **physical tile corners meeting at every interior
map vertex**. A vertex is *aligned* only when all four reported corner heights
agree. The primary percentage is `misaligned vertices / all interior vertices`
within each test region. **This measures terrain continuity, not the absence of
slopes**; a natural sloped bank can score 100% aligned.

For each named case the JSON audit also emits:

- `smoothness.fullRegion`: percent aligned/misaligned, gap RMS, maximum gap,
  and number of gaps larger than one normal corner-height step (2 baseHeight units).
- `smoothness.affectedVertices`: the same measures restricted to vertices next to
  **at least one actually modified tile**. This prevents good unchanged terrain
  from diluting the score around a small but broken junction.
- `smoothness.newlyMisaligned`: previously aligned vertices that have become
  misaligned; `smoothness.worsened`: vertices whose mismatch increased.

A high-level **noNewMisalignedSharedVertices** gate has been added to the case
checks. We recommend starting with *zero newly misaligned vertices*, *zero
worsened vertices*, *no changes to old water levels*, and correct waterways
connectivity. A known intentional waterfall drop must eventually be recorded
with its **exact permitted boundary**, not exempted by disabling all continuity
checks in RJTC02. Additional visual/naturalness assessment is needed because
perfect continuity alone does not guarantee attractive curvature.

**Observed real result park** (before → after, full-region percentage):

| Case | Misaligned vertices | Touched-area misalignment | After RMS | Maximum gap |
| --- | --- | --- | --- | --- |
| RJTC01 | 4/952 (0.420%) → 61/952 (6.408%) | 58/311 (18.650%) | 0.756 | 4 |
| RJTC02 | 10/440 (2.273%) → 63/440 (14.318%) | 54/169 (31.953%) | 1.348 | 8 |
| RJTC03 | 0/484 → 0/484 | 0/385 (0%) | 0 | 0 |

The normal slope elevation increment is **2 baseHeight units**. Do not confuse
`maximum gap` with a legitimate elevation difference between the centers of two
fully connected sloped tiles. An individual steep/cliff surface requires special
handling beyond the standard slope model used here.

## Actual plugin planner replay

The included `plugin_replay.js` and `run_replay.py` run **real unchanged v0.9008
section-selection, lake-detection, bank-geometry, and terrain-action planning**
against your saved RJTC selections restored from the provided config data. To
run these offline (Python, `numpy`, `zstd`, and Node.js required):

```bash
python run_replay.py --baseline Flatland_lake_test.park --plugin river-waterfall-builder.js
```

Its GameActions are **projections**, not game-engine execution; post-build
shoreline and waterfall passes are not yet faithfully replayed. Consequently,
only the actual saved result park should be described as the final in-game
outcome; planner replay validates the first stage of construction only.