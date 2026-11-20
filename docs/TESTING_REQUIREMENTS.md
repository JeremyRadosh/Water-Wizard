# Regression Testing and Acceptance Requirements

This document defines **how Water Wizard behavior is validated**. It does not record current test status, test runs, or open defects. Those belong in GitHub Issues, CI results, and test reports.

## 1. Testing principles

**TEST-01 — Reproducibility.** Preserve test parks, settings, selected regions, expected invariants, and sufficient evidence to reproduce failures.

**TEST-02 — Independent verification.** Test generated geometry against requirements and terrain invariants rather than against hard-coded expected answers for a single known park layout.

**TEST-03 — Offline first.** Run automated offline regression checks when feasible before asking for repeated manual in-game tests. Offline simulation results must not be presented as actual OpenRCT2 execution.

**TEST-04 — Baseline isolation.** Run spatially overlapping test cases from independent clean park states; do not evaluate them sequentially on an already modified overlapping region.

**TEST-05 — Clear outcomes.** Record pass, fail, blocked, or not-run outcomes with evidence in test artifacts and work items—not in requirements documents.

## 2. Terrain and water invariants

**TEST-06.** Adjacent tiles share compatible terrain-edge and corner elevations; transitions do not introduce unexplained gaps, spikes, or misaligned vertices.

**TEST-07.** Riverbeds, banks, waterfall pools, and lake mouths connect with intended terrain and water continuity.

**TEST-08.** Existing lake water levels are preserved when a connection requires only reshaping submerged ground.

**TEST-09.** Operations do not alter unrelated terrain or scenery outside the intended footprint.

**TEST-10.** Validate straight, curved, branching, diagonal, offset, unequal-width, map-edge, and varied-elevation configurations.

## 3. Named regression scenario families

**TEST-11 — River/lake joins.** Preserve the RJTC01 (same-level lakes), RJTC02 (different-level lakes), and RJTC03/RJTC04/RJTC05 scenario families. RJTC04 and RJTC05 overlap spatially with earlier scenarios and must be run independently from clean baselines.

**TEST-12 — Cliff transitions.** Preserve CLIFFTC01, CLIFFTC02, and CLIFFTC03 scenarios. Include additional previously unseen layouts to ensure algorithms generalize.

**TEST-13 — Waterfalls.** Cover singular and stepped drops, narrow horizontal runs, multiple pools, unequal drop heights, offset mouths, stacked waterfall scenery, and water-level preservation.

**TEST-14 — Decorations and effects.** Validate scenery identity, coloring, elevation, support constraints, and optional churn/mist without altering correct terrain or water.

## 4. Release acceptance

**TEST-15.** A testable release must pass available syntax/static checks and applicable automated regressions, with any outstanding in-game verification explicitly identified.

**TEST-16.** Keep known-good rollback artifacts and do not promote an experimental build without acceptance evidence.

**TEST-17.** Keep regression tests after one-off diagnostic tools have been retired.

## 5. Traceability

Tests should reference product requirement IDs and associated GitHub Issues. Individual run results, screenshots, logs, and defect status are tracked as project artifacts and Issues, not as changes to this document.
