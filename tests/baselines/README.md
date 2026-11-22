# Accepted regression baselines

This directory is the project's **user-accepted outcome registry**, not a
collection of arbitrary successful JavaScript test exits. A reported
`failed=0` in an OpenRCT2 GameAction log does **not** constitute visual or
terrain acceptance.

## Registering each accepted test

1. Start from a fresh named **original** `.park` and saved test-case settings.
   Do not run spatially overlapping tests in the same used park.
2. After the user has inspected the waterfall/river in OpenRCT2 and explicitly
   accepted its appearance and behavior, save a separate **accepted result**
   `.park`. Store the original, result and saved test definition in
   `tests/fixtures` (or reference their existing exact paths).
3. Run `python tests/baselines/verify.py --propose TCXX tests/fixtures/ORIGINAL.park tests/fixtures/RESULT.park`.
   This reports the surface and scenery fingerprints, water-level histogram,
   and count of changed tiles. **It does not record acceptance automatically.**
4. Review and commit the result park plus a new manifest entry in
   `tests/baselines/accepted.json` only after explicit in-game acceptance.
   Record original/result filenames, version, steps/settings, spillover choices,
   and intended special geometry in `notes`.
5. The CI baseline verification protects committed approved snapshots from
   accidental changes. During subsequent development, produce the new result
   park from the same original, and compare it using
   `python tests/baselines/verify.py --compare TCXX NEW_RESULT.park`.
   Review every reported changed tile/water level/scenery element. A changed
   result is a regression **unless** the user explicitly approves the intended
   change and a replacement baseline is committed.
6. For core planner behavior, maintain an executable real-PARK test (e.g.
   `tests/harness/tc04_accepted_pool_regression.js`) that compares candidate
   output against the accepted reference. A mere snapshot integrity check
   does not prove the latest constructor reproduces the snapshot.

## What gets compared

- Every map surface tile's baseHeight, slope and waterHeight (canonical
  geometry hash, independent of PARK save timestamps).
- Small scenery/wall/track/other non-surface elements by position, direction,
  height and object identity (excluding animation/time-based metadata).
- Water-level histogram, number of wet tiles and changed surfaces.
- Candidate-to-accepted diffs include counts and the first 30 exact (x,y)
  terrain/water differences to aid diagnosis.

A raw `.park` SHA256 is recorded for archival provenance but semantic
snapshots intentionally ignore unrelated save metadata.

## Current registry

- **TC04** — `Flatland_terrain_TC04_success.park`, committed historical
  accepted result. Two spillover approvals; reference stepped waterfall places
  its falling faces at x=110 and x=113, with a two-row pool at x=111–112.
- Other repository files with names like `result`, `fixed`, or numbered
  versions are **not** automatically added. They need explicit acceptance and
  a reproducible original/result pair.

**Goal:** every approved regression test should eventually have both a
baseline park pair and an automated planner/terrain assertion where feasible.
