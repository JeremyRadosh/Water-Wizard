# Water Wizard — Product Requirements

This document defines the **desired behavior of the Water Wizard product**. It is not a task list, implementation inventory, or status report. GitHub Issues and the Water Wizard Development Project track the work needed to satisfy these requirements. A single requirement may be addressed by multiple Issues.

## 1. Product vision

Water Wizard is one integrated OpenRCT2 plugin for creating realistic rivers, waterfalls, lakes, and surrounding natural landscapes through automated terrain shaping, water management, and optional scenery placement. It should make complex landscape construction practical while preserving the user's intended geography.

## 2. River construction

**RIV-01 — Flexible river layout.** Users can paint river paths using multiple strokes, including curves, bends, branching channels, and varying widths. Selections remain visible and can be adjusted or cleared before generation.

**RIV-02 — River dimensions.** Users can configure riverbed width, depth, water level, and whether water is generated. The tool calculates and displays the full affected width, including the banks. Invalid combinations, including water level exceeding depth, are prevented.

**RIV-03 — Natural river cross-sections.** Riverbeds are lowered to the requested depth and banks transition smoothly back to surrounding ground. Corner geometry and slopes remain coherent around straight sections, bends, diagonals, and intersections. Unrelated terrain is preserved.

**RIV-04 — Water continuity.** Generated water follows the intended channel and bank geometry without unwanted dry gaps, ridges, or inconsistent water levels.

**RIV-05 — Boundary handling.** Rivers can approach slopes and map edges without unnecessary rejection of otherwise valid paths. Map-edge riverbeds continue appropriately to the boundary.

**RIV-06 — Varied terrain.** River construction accommodates elevation changes and nonuniform surrounding terrain without flattening unrelated land.

**RIV-07 — Bank treatments.** Users can select suitable bank designs, including gentle natural slopes, riverwalks, cliffs, and beaches, with geometry and scenery appropriate to each design.

## 3. Waterfall construction

**WFL-01 — Integrated workflow.** Users can create waterfalls in the same plugin, selecting a region that joins watercourses at different elevations.

**WFL-02 — Waterfall forms.** Support both singular and stepped waterfalls, adapting the number and height of drops and the spacing of intermediate pools to the available vertical and horizontal distance. Constrained footprints should not be rejected merely because they require taller drops.

**WFL-03 — Respect existing geography.** Preserve the positions, relative lateral offsets, and intended widths of the upper and lower river mouths. The connection adapts to the rivers rather than moving them to force alignment.

**WFL-04 — Configurable appearance.** Support intermediate pools and cascading arrangements, with control over drop counts and pool dimensions. Arrangement strategies may favor more drops, larger pools, or natural variation.

**WFL-05 — Continuous terrain and water.** Sculpt the land between elevations, establish appropriate water surfaces, and create a visually continuous connection from the upper watercourse to the lower one.

**WFL-06 — Falling-water visuals.** Use waterfall scenery objects at appropriate heights, including stacked or partially embedded placements, to match the generated geometry.

**WFL-07 — Optional effects.** Users may add waterfall churn using suitable River Rapids trackitecture and mist using suitable visual effects. Decorative effects must not compromise the underlying terrain and water.

## 4. Lake and shoreline connections

**LAK-01 — Same-elevation joins.** A river entering a lake at the same water level forms a smooth, open channel and shoreline without an intervening dry bank or underwater ridge.

**LAK-02 — Different-elevation joins.** A river joining a lake at a different elevation uses suitable drops or waterfalls while preserving the existing geography.

**LAK-03 — Preserve existing water.** Existing lake water elevations remain intact unless the user expressly chooses otherwise. The underlying submerged terrain can be reshaped where necessary to make a proper connection.

**LAK-04 — Generalized transitions.** Connections work across varying shoreline shapes, river angles, diagonals, bends, and widths; they must not depend on particular map coordinates or predefined layouts.

## 5. Landscaping and scenery

**SCN-01 — Optional natural decoration.** Provide suitable vegetation, rocks, sandy shores, pathways, walls, and cliff treatments around generated water features. Users can choose whether decorative scenery is included.

**SCN-02 — Object fidelity.** Preserve the identity, orientation, colors, elevation, and recoloring capabilities of scenery objects. Do not substitute a nonrecolorable object when the intended design requires a recolorable variant.

**SCN-03 — Reliable placement.** Respect OpenRCT2 object-placement constraints and use supported game settings or APIs where necessary. Failures must be visible and understandable.

**SCN-04 — Example-based designs.** Support applying scenery arrangements inspired by user-built example landscapes while adapting their placement to the generated terrain.

## 6. User experience

**UI-01 — Unified interface.** Present River, Waterfall, and Info areas in one consistent window. Switching sections does not unexpectedly move the window.

**UI-02 — Selection control.** Support adding, clearing, undoing selection strokes, and erasing selected tiles using configurable brush sizes so the user can protect terrain from modification.

**UI-03 — Safe editing.** Provide a way to reverse completed terrain and water generation, distinct from editing the pre-generation selection.

**UI-04 — Reproducibility.** Users can save and reload construction selections and relevant settings, and override loaded settings before generation.

**UI-05 — Diagnostics.** Provide accessible, nonintrusive operational feedback and useful performance summaries without overwhelming the user with routine tile-by-tile logging.

## 7. Relationship to development work

These IDs describe product outcomes, not work items. GitHub Issues should reference applicable IDs and contain implementation details, acceptance criteria, test evidence, and workflow status. Updating a Kanban card does not require changing this document.
