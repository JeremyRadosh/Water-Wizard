# Water Wizard — Product Requirements

> **Status: Draft for owner review** · 2026-11-20  
> **Authority:** This file is a proposed consolidation of prior project decisions and reported test results. It is **not** an independently verified inventory of the current source code. Statements marked *Reported implemented* need confirmation against the source and regression tests. GitHub Issues track work; this document defines desired behavior.

## 1. Purpose and scope

Water Wizard is an OpenRCT2 plugin for creating rivers, waterfalls, and connected water landscapes by automating terrain sculpting, water placement, and (in planned phases) naturalistic scenery placement. The end product is one integrated plugin, not a collection of separately operated river and waterfall generators.

**Companion tools** such as Park Object Inventory Probe (POIP) and offline regression utilities are development aids. They may be retired when no longer needed, while useful automated regression tests should remain.

## 2. Status vocabulary

- **Required** — accepted target behavior, whether or not the current code achieves it.
- **Reported implemented** — behavior previously exercised or described as working; reverify against the current source and tests.
- **Planned** — agreed direction or backlog item not established as implemented.
- **Open decision** — implementation details not yet settled.
- **Regression** — behavior that must be protected by repeatable testing.

A requirement can be both **Required** and **Reported implemented**. No entry here is a claim that the latest code was inspected.

## 3. River creation

### RIV-01 — Path selection and editing
**Required; reported implemented in earlier builds.** The user paints/drags a river path on the map; selection remains highlighted across multiple strokes and supports multiple segments, bends, variable-width runs, and branches. Selection tools include Undo Last Selection and Clear All. Generation clears the highlight when complete.

### RIV-02 — Configurable cross-section
**Required; reported implemented in earlier builds.** River controls include Bed Width (including one tile), Depth, Water Level, and Generate Water. Water level must not exceed the selected depth. Display **Total River Width**, accounting for bed width plus bank rings needed to return to original terrain elevation. The highlighted footprint should represent the computed width.

### RIV-03 — Terrain and banks
**Required; reported implemented for tested flatland cases.** Lower the riverbed relative to the original terrain by the configured depth. Form banks outward in rings, rising toward the original surrounding ground. Preserve unrelated surrounding terrain; do not globally flatten it. Bank corners and orientation must handle straights, bends, diagonals, and inner/outer corners. Expand the required bank footprint when necessary to reach original ground.

### RIV-04 — Water placement
**Required; reported implemented in earlier builds.** Generate water across the appropriate river cross-section (bed and wetted bank tiles) efficiently. Respect the chosen water level and avoid unnecessary per-ring water-setting passes.

### RIV-05 — Terrain boundaries
**Required; slope-aware selection reported tested.** Permit river painting up to the boundary of a slope, ignoring non-flat boundary tiles rather than rejecting the entire selection. Preserve correct river termination at map edges; the specific map-edge continuation corner case remains subject to verification.

### RIV-06 — Elevated/irregular terrain
**Planned.** Extend river construction beyond the proven flatland cases to varied ground elevations without corrupting adjacent terrain.

### RIV-07 — River bank styles
**Required as product direction; implementation status unverified.** Gentle Slope is the initial style. Riverwalk, Cliffs, and Beach are planned variants, with distinct geometry/decoration rules as appropriate.

## 4. Waterfalls

### WFL-01 — Integrated waterfall workflow
**Required; implementation status unverified.** A Waterfall tab belongs to the same plugin as River construction. The user selects a region connecting an upper river and a lower river; the plugin detects relevant elevations and geometry and joins them with a waterfall.

### WFL-02 — Singular and stepped forms
**Required.** Support **Singular** and **Stepped** waterfalls. Use the available elevation difference and horizontal distance to choose feasible drop/pool geometry. A large elevation difference in a short run is not by itself grounds to reject a design; taller drops may use vertically stacked waterfall scenery.

### WFL-03 — Preserve existing river mouths
**Required.** Preserve the upper/lower river positions, including lateral offset and potentially unequal widths. Do not move river mouths solely to force one-to-one alignment. The detailed width-matching strategy is an **open decision**.

### WFL-04 — Pools and drop arrangement
**Required for stepped waterfalls.** Intermediate pools are the default between drops; unequal drop heights are permitted. Planned user choices include pool-focused versus continuous-cascade styling and arrangement strategies such as maximize drops, maximize pool size, and random. User-adjustable drop counts and pool widths are part of the evolving design; verify which controls currently exist.

### WFL-05 — Terrain, water, and visible falling water
**Required.** Sculpt the connecting terrain, set water at the appropriate elevations, and preserve continuity from upper to lower water bodies. Place waterfall small-scenery objects to represent falling water. Those objects have a fixed height but may be stacked, buried, or partly underwater as needed for the design.

### WFL-06 — Optional waterfall effects
**Planned.** Offer **Add Waterfall Churn**, using River Rapids ride-track pieces at suitable waterfall locations. Reuse an existing trackitecture ride where appropriate or create an underscore-prefixed descriptive ride (e.g. `_waterfall_churn_river_rapids`). Optionally place mist effects using suitable smoke scenery/effects. The API feasibility and placement rules require implementation and testing.

## 5. Lakes and shoreline connections

### LAK-01 — Same-level river-to-lake joining
**Required; known regression area.** When a river meets a lake at the same water elevation, remove the separating dry bank and form a smooth, continuous underwater bed and shoreline transition. The result must not contain abrupt ridges, gaps, or misaligned terrain vertices.

### LAK-02 — Different-level river-to-lake joining
**Required; known regression area.** When water bodies have different elevations, connect them with suitable waterfall/drop geometry rather than forcing a flat connection. Preserve lateral alignment and existing lake water levels.

### LAK-03 — Existing water protection
**Required.** Existing lake water elevations must be preserved unless the operation explicitly requires and authorizes a change. Underwater ground/shoreline may be terraformed to make a proper connection; existing water is not a prohibition on reshaping the bed.

### LAK-04 — Generalized geometry
**Required.** Shoreline solutions must work for varied mouth angles, bends, diagonals, and previously unseen layouts—not only hard-coded test coordinates.

## 6. Scenery and natural landscaping

### SCN-01 — Decorative landscape styles
**Planned.** Add optional vegetation, rocky shores, sandy banks, pathways/walls, cliffs, and naturalistic rock formations. Keep decoration separate from core terrain/water correctness so it can be enabled or disabled.

### SCN-02 — Object compatibility and coloring
**Required for scenery phase.** Respect available object identifiers, orientations, colors, elevations, and recolorable variants. Do not blindly substitute original RCT2 objects for Fidwell/DKSO or other recolorable scenery variants.

### SCN-03 — Scenery placement constraints
**Required for scenery phase.** Check OpenRCT2 placement rules and the actual `cheats.disableSupportLimits` API state when unusual support heights are necessary. Verify successful configuration and report a meaningful failure instead of silently skipping required scenery.

### SCN-04 — Learn from exemplar landscapes
**Planned.** Use POIP to capture user-built scenery arrangements and their geometry as reproducible design references/recipes; apply appropriately varied versions to Water Wizard landscaping.

## 7. User interface and persistence

### UI-01 — Integrated window
**Required; earlier tab implementation reported usable.** Provide River, Waterfall, and Info tabs. Preserve window position when switching tabs. Use legible controls, contained group boxes, and visually distinguish the selected tab.

### UI-02 — Diagnostics
**Required.** Keep diagnostic logging available without intrusive pop-ups. Record useful per-operation timing and terrain/action counts; avoid excessive tile-by-tile output by default.

### UI-03 — Test-case save/load
**Required as development workflow.** Persist river selections and per-waterfall settings (including drop counts and pool widths where available). Restore saved settings on load but allow the user to override them before generation.

### UI-04 — Eraser brush
**Planned.** An Erase selection mode with selectable 1×1, 2×2, or 3×3 footprint removes selected/highlighted tiles (bed or bank) to protect user-chosen terrain.

### UI-05 — Undo generated operations
**Planned.** Add undo/redo for completed terrain/water generation, distinct from undoing selection strokes.

## 8. Supporting diagnostic tools

### TOOL-01 — Park Object Inventory Probe
**Development support; verify against current code.** Inventory loaded scenery/object identifiers and capture user-selected regions for future scenery recipes. Selection supports additive and erase strokes and configurable brush footprints. Capture terrain, water, object identity, placement, direction, and colors as available. Capture ride-track data only for trackitecture rides whose names begin with an underscore; exclude ordinary guest rides.

### TOOL-02 — Retirement policy
**Required.** Supporting probes and one-off diagnostics are not permanent user-facing dependencies. Archive them when their investigative purpose is complete; keep repeatable automated regression coverage.

## 9. Regression and acceptance expectations

**REG-01 — River/lake scenarios.** Retain RJTC01 (same-level lakes), RJTC02 (different-level lakes), and subsequent RJTC03, RJTC04, and RJTC05 scenarios. RJTC04/05 overlap the map regions of earlier scenarios and must run from clean baseline states, not concurrently on the same modified park.

**REG-02 — Cliff scenarios.** Retain CLIFFTC01, CLIFFTC02, and CLIFFTC03. A pass for known cases does not establish generalization; include unseen layouts.

**REG-03 — Geometry invariants.** Test shared terrain vertices, shoreline continuity, preservation of water levels, correct bank transitions, and absence of underwater ridges.

**REG-04 — Test discipline.** Automated offline testing is preferred before asking for repeated manual in-game trials. Distinguish simulated/offline passes from actual OpenRCT2 game-engine verification. Preserve reproducible fixtures, test-case settings, and result logs.

**REG-05 — Known-good rollback.** Earlier designated rollback versions included v0.863 and later v0.867. These are **historical references only**, not assertions that either is the current last-known-good release. Confirm current rollback base from actual repository/source and owner acceptance before using it.

## 10. Open questions for review

1. Which requirements above are already implemented in the **latest** Water Wizard source, rather than only in earlier builds?
2. What is the authoritative current Water Wizard version and last-known-good rollback build?
3. Which waterfall arrangement controls and river-bank types are actually available in the current UI?
4. What is the final policy for matching unequal upper/lower waterfall widths?
5. Which POIP selection/capture capabilities have passed user acceptance?
6. Which regression fixtures and logs should be committed first?

## 11. Traceability and maintenance

Each implementation or verification task should be a GitHub Issue linked to the single Water Wizard Development board. Issues should reference requirement IDs (e.g. `LAK-01`) and specify acceptance criteria. Update this file when requirements change, and record confirmed shipped changes in `CHANGELOG.md`. Do not use this document as a running task list.
