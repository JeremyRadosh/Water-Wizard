# Archived development comments — Water Wizard v0.9068

Historical and explanatory comments removed from `src/river-waterfall-builder.js` during comment cleanup. The source logic is unchanged. Line numbers refer to the pre-cleanup file.

```text
    1 | // v0.9068: Initialize terminal churn notch track elevation and direction before placement.
    2 | // v0.9066: Limit churn to original lip/corner pieces plus isolated terminal notches.
    3 | // v0.9065: Lower-water waterfall-wall adjacency churn and bounded dry shoulder slope candidates.
    4 | // v0.9062: Guard against long, unsupported upper-water reaches in tall singular waterfalls; churn untouched.
    5 | // v0.9061: Limit TC04 tall-drop excavation guard to tall single drops; churn untouched.
    6 | // v0.9059: Prevent disconnected single-drop approach land from being excavated as low runout. Churn unchanged.
    7 | // v0.9053: Two downstream churn rows for drops taller than three 32-Z waterfall scenery objects.
    8 | // v0.9051: Move global churn checkbox to River/Waterfall Properties on River tab.
    9 | // v0.9048: Lower only fully-wet shared shoreline crest vertices under existing water, no water-level changes.
   10 | // v0.9047: Guarded upstream bank shoulder continuation, preserving v0.9046 shoreline and waterfalls.
   11 | // v0.9046: Guarded, connected downstream shoreline reconstruction from saved TC06 terrain geometry.
   12 | // v0.9045: Guarded short wet-to-wet mouth shoulder smoothing, consistent four-owner vertex cap and preserved waterfall geometry.
   13 | // v0.9044: Exact shared-vertex shoreline rounding at hybrid lower-lake joins; preserves every other corner and existing water.
   14 | // v0.9043: Locally refine connected pool banks on steep, turning topologies; retain single-drop and hybrid fixes.
   15 | // v0.9042: Remove hybrid confirmation, restore continuous downstream water; topological waterfall waterline-risk planning for adjustable drop counts.
   16 | // v0.9041-HYBRID-EXPERIMENTAL: Downstream RJ mouth keeps newly excavated shallow outer-bank crests dry; preserve riverbed water and prior waterfalls. Simplify hybrid trial notice.
   17 | // v0.9040-HYBRID-EXPERIMENTAL: TC06 duplicate waterfall already-covered detection and plugin-close preview cleanup. No terrain, water or scenery layout changes.
   18 | // v0.9038-HYBRID-EXPERIMENTAL: Dynamic wet-contact route segmentation, near-shore RJ joins after middle river, preserved waterfall approach excavation, rollback. EXPERIMENTAL.
   19 | // v0.9038-TC05 EXPERIMENTAL ONLY: Excavate and water downstream dry approach islands instead of rejecting waterfall #4; isolated runout connectivity audit.
   20 | // v0.9036-TC05 EXPERIMENTAL ONLY: explicitly confirmed partial fallback on 207-point TC05 route; invalid waterfall highlight and skip. NOT RELEASE SAFE.
   21 | // v0.9035: Cache exact shared-edge option-pair scores in the guarded waterfall geometry solver; preserve deterministic search and independent final audit.
   22 | // v0.9034: Remove the duplicate build-time diagnostic plan; retain fresh live-water preflight. Instrument click, timer, plan, action, and wizard handoff latency. Geometry and safety checks unchanged.
   23 | // v0.9033: Exact spatially bounded footprint rasterization; preserve row-major tile order and live terrain checks.
   24 | // v0.9032: Preconstruction, independent terrace meshes for multi-water-level sheer-cliff river joins; physical-corner audit and direct waterfall detection.
   25 | // v0.9031: Reference-calibrated, topology-verified overlap shoreline, transactional and explicitly approved.
   26 | // v0.9030: Correct 180-degree physical-corner audit and directional edge scoring;
   27 | // coordinate the existing riverbed with new wet banks and approved dry bank rings.
   28 | // v0.9029: Previewed shoreline infill, spur removal, bounded exterior bank grading.
   29 | // v0.9028: Validated, approved connected overlap mesh; shared legal corners, protected cliff faces, atomic bridge/bank edits.
   30 | // v0.9027: Preview and explicitly authorize small same-level junction bridges outside the highlighted footprint; transactional water/terrain updates with cliff protection. Replaces rejected v0.9026 finishing approach.
   31 | // v0.9025: Repair zero-action performance diagnostic; detect cardinal wet-to-wet sheer cliffs with no painted slope guide; use verified scenery-only waterfall faces and preserve fast river terrain.
   32 | // v0.9023: Optional direct terrain application for ordinary surface-only rivers.
   33 | // Original bank-ring targets and legal slope profiles are preserved; complex or occupied sections fall back to GameActions.
   34 | // v0.9022: Final waterfall completion appears in the existing Working window and dismisses automatically; no completion dialog or Close button. Terrain/water/scenery unchanged.
   35 | // v0.9021: Cooperative enclosed-landform detection: time-sliced footprint
   36 | // rasterization and flood searches keep OpenRCT2 responsive, preserve full
   37 | // enclosed-feature classification, and do not change terrain or water logic.
   38 | // v0.9020: Open transient Working, spillover and waterfall dialogs BESIDE the
   39 | // main Builder window (right, left or another available side), not over it.
   40 | // Retain the main window as the anchor but account for the sizes of both windows
   41 | // and the available OpenRCT2 screen. Keep manually moved wizard positions.
   42 | // v0.9019: Keep Working and spillover decision dialogs anchored to the current
   43 | // main plugin window. Do not let a child dialog overwrite the shared anchor;
   44 | // retain the last main position when the main window is temporarily closed.
   45 | // v0.9018: Immediate waterfall-build acknowledgement, live stage/progress labels,
   46 | // and UI-tick yields during slope verification/terrain GameActions. The actual
   47 | // waterfall layout, elevations, water, placement and safety rules are unchanged.
   48 | // v0.9017: Preserve even tile base heights (16-Z land grid) in shore-anchored waterfalls.
   49 | // Restrict connected-bed, downstream-tip, and final-coordination options to even
   50 | // bases; permit a full one-step submerged wet/dry lip transition where needed
   51 | // to avoid exposing waterline peaks. Final guarded audit blocks odd outcomes.
   52 | // v0.9016: Bounded coordinated final terrain-corner reconciliation AFTER waterfall
   53 | // bed construction, tip lowering, and near-lip repairs. Whole-group proposals
   54 | // are applied only if no same-water, shoreline, dry-land, or falling-water
   55 | // shared edge becomes worse. Preserve the selected footprint and original lake
   56 | // water. Based on actual v0.9015 RJTC02 saved-park terrain diagnostics.
   57 | // v0.9015: Guarded repair of waterline-height wet bank tips at waterfall lips.
   58 | // v0.9014: Dynamic water-join shoreline lip, source-fed falls, no dry gaps.
   59 | // Preserves accelerated water-joining banks, all original lake water, and legacy rivers.
   60 | /* v0.9012 TEST: outer-bank seam anchors; strict exact-match perimeter audit; bounded water join. */
   61 | // v0.9008: Fix 180-degree slope-bit mismatch between original bank-gameaction planner and direct-write junction mesh.
   62 | // Strictly reject any worsened shared edge and protect fully submerged water floors.
   63 | // v0.9007: Joint river-and-original-lake floor blueprint, shared-bank field with exterior constraints and water-safe transaction.
   64 | // v0.9006: Junction-local shared-vertex terrain reconstruction across wet/dry banks; preserve water levels and waterfall divides.
   65 | // v0.9006: Retain workflow screen position across Working, Spillover, Waterfall and Completed dialogs.
   66 | // v0.9005: Fix bank-ring rectangle batching: preserve non-contiguous row intervals that repeat at the same X coordinates.
   67 | // RJTC03 proof: all three planned raised-corner actions now reach each of the four symmetric bank-tip tiles.
   68 | // v0.9004: Rebuild internal same-level waterway junction banks as one merged channel; preserve existing beds and water levels.
   69 | // v0.9003: Deterministic common-corner river-to-waterway bank construction, with exact shared-vertex guards.
   70 | // v0.9001: Junction-first dual-waterway preflight and guarded joint shoreline corner repair.
   71 | // v0.9000: Detailed waterway/waterfall working-status phases and per-phase timing diagnostics. No terrain algorithm changes.
   72 | // v0.892: Bounded, prefiltered lake-mouth dry-shoulder repair with time/candidate limits and checkpoints; v0.890 fallback.
   73 | // v0.891: Guarded dry-bank shoulder finishing at existing lake / newly flooded mouth transitions.
   74 | // v0.889: DIAGNOSTIC ONLY on v0.887 terrain behavior. Capture full junction topology and stage-by-stage bank continuity, without any v0.888 dry-seam edits.
   75 | // v0.887: Surgical lake-mouth policy: do not re-terraform constructed wet river cross-sections or submerged lake interiors; only reshape original lake rim immediately adjacent to dry banks and the constructed channel. Waterfalls and existing water levels untouched.
   76 | // v0.886: Correct lake-joining N/E/S/W slope-bit decoding (OpenRCT2: 1,2,4,8) and shore direction masks, including real shared-edge audit; preserve existing water heights and normal river/waterfall algorithms.
   77 | // v0.885 diagnostic build: trace actual tile heights/corners around RJTC02 shore (49,64), and why the lake solver includes/excludes the focal tile. Terrain behavior identical to v0.884.
   78 | // v0.884 experimental: include upper dry shoreline transition rings (up to two steps above water) in the coordinated lake mesh, preserving outer hillside and foreign waterfall-level water. Track dry bank changes separately.
   79 | // v0.883 experimental: prevent waterline-height peaks inside a wet lake mouth and uphill-facing shoreline bank corners; include visual shoreline defects in joint geometry validation.
   80 | // v0.882: Partition coordinated lake-bank smoothing by original lake mouth; admit shallow dry corner-lip tiles with guarded water heights.
   81 | // v0.881: Joint shoreline-edge solver replaces independent dry/wet ramp edits; guarded mesh-wide commit.
   82 | // v0.880: Guard ridge-opening against NEW dry-bank shared-edge discontinuities and vertical rock faces.
   83 | // v0.879: Excavate painted one-tile dry ridges separating same-level water, matching wet neighbor corner heights.
   84 | // v0.878: Reopen painted, still-dry shoreline-core tiles into existing same-level lakes without moving existing water surfaces.
   85 | // v0.877: Correct OpenRCT2 shoreline corner bits and locally reconcile lake/river dry-bank shared edges.
   86 | // v0.876: Painted lake-mouth reconciliation; fill sloped dry mouth barriers, grade exposed wet corners,
   87 | //          reorient one-step shoreline slopes using correct shared-edge corner masks, and audit AFTER joining.
   88 | // v0.875: Shape painted-path shoreline crossings using adjacent lake-water continuity, including sloped dry mouths; preserve all existing lake water heights.
   89 | // v0.874: Separate wet lake tiles from dry riverbed planning; protect water levels while permitting bounded underwater lake-mouth grading.
   90 | // v0.873: Remove selected one-edge diagonal shoreline spurs only when lake and river water surround the spur at a common level.
   91 | // v0.872: Match lake mouths to local river water levels independently; never globally block joins when lakes differ.
   92 | // v0.871: Finish lake-mouth dry bank tiles with constrained one-step corner slopes, rather than further shoreline excavation.
   93 | // v0.870: Extend tightly guarded lake-mouth bank-tip removal to cover overlooked inner shoreline corners.
   94 | // v0.869: Blend user-selected river bank corners at lake mouths; avoid pointed shoreline remnants.
   95 | // v0.868: Lake-aware river-mouth recognition and selected-shoreline connection; lake regions join waterfall discovery.
   96 | // v0.867: Globally optimize all eligible same-water pool edges with terrain-safe connected-surface planning.
   97 | // v0.864: Connected underwater corner-height planning across adjacent pool cells; v0.863 remains rollback base.
   98 | // v0.863: Include enclosed, unpainted bump cells in the accepted riverbed footprint; preserve external land.
   99 | // v0.856: Trace full directly adjacent wet cliff boundaries, including corners; allocate faces between independent waterfall candidates.
  100 | // v0.861: Correct edge/corner orientation in underwater slope planner; validate all four directions.
  101 | // v0.860: Solve entire connected transition rows together; prevent isolated slope tile conflicts.
  102 | // v0.859: Plan pool-bed corner transitions from FINAL neighboring elevations before any terrain action.
  103 | // v0.858: Mandatory river water; automatically smooth underwater pool-to-river joins.
  104 | // v0.857: Prefer existing-water spillover over unnecessary excavation; block disproportionate narrow excavations to preserve side land.
  105 | // v0.855: Wrap spillover dialog text into separate short lines; detect and place scenery on directly adjoining wet spillover edges without excavation.
  106 | // v0.854: Per-section spillover decisions for rivers blocked by cliff-edge bank rings.
  107 | // v0.853: Protect waterfall-source plateaus in bump resolution; smooth new underwater pool beds against existing rivers.
  108 | // v0.852: Fix scripting ownership flags (landOwned=0x02, not raw-map 0x20); restore river highlighting.
  109 | // v0.851: Read actual named test dropdown choice at load; audit selection and highlight restoration.
  110 | // v0.850: Ownership-aware river footprint and iterative post-plan enclosed-bump resolution.
  111 | // v0.849: Keep new water inside the river corridor, protect outer-bank tiles, and trim straight-row overshoot.
  112 | // v0.848: Respect the user-painted full river footprint as a hard boundary for every waterfall operation.
  113 | // v0.847: Discover missing mouth pairs and construct irregular waterfalls from connected tile edges.
  114 | // v0.846: Preserve full-width mouth connections and prefer proven straight geometry.
  115 | // v0.844: Routed waterfall faces: local directions, turning/corner/zig-zag channels; preserve river preflight.
  116 | // v0.843: Named saved test data with legacy migration, name prompt, and load dropdown.
  117 | // v0.840: Validate actual water feeding each waterfall face; trim unsupported face cells before preview and construction.
  118 | // v0.839: Audit height units; plan drops/pools on the representable 16-world-Z water grid; add persistent Save Settings.
  119 | // v0.836: Waterfall construction wizard, top-to-bottom per-candidate drop/pool choices.
  120 | /*
  121 |  * River & Waterfall Builder (development build v0.9058)
  122 |  * OpenRCT2 plugin - slope-aware river boundaries with automatic highlight removal
  123 |  *
  124 |  * V0.46 changes:
  125 |  * - Revert cross-ring/pass corner batching after v0.45 produced incorrect bank-edge slopes.
  126 |  * - Restore the original tile selection when generation completes, removing the preview highlight.
  127 |  * - Retain the v0.44 threshold-batched terrain lowering optimization.
  128 |  *
  129 |  * V0.44 changes:
  130 |  * - Batch riverbed and bank pre-lowering by lowering pass rather than by
  131 |  *   exact per-tile depth. Each tile is included in exactly the number of
  132 |  *   passes required to reach its calculated target height.
  133 |  * - Allow adjacent riverbed and bank tiles to share a lowering rectangle
  134 |  *   when both require that pass.
  135 |  * - Leave corner target calculations, corner action batching, ring/pass
  136 |  *   boundaries, and water placement unchanged.
  137 |  * - Report lowering batch count and tile coverage for comparison.
  138 |  *
  139 |  * V0.43 changes:
  140 |  * - Fix corner rectangle grouping inputs: buildRectGroups requires x/y,
  141 |  *   while the per-tile diagnostic records use tileX/tileY.
  142 |  *
  143 |  * V0.42 changes:
  144 |  * - Group identical corner-shaping steps across rectangular tile regions.
  145 |  * - Keep each tile's own corner-action sequence in the same step order.
  146 |  * - Preserve ring/pass boundaries and all calculated corner targets.
  147 |  * - Log logical corner operations versus grouped GameAction calls.
  148 |  * - Experimental: in-game validation is required because adjacent tile
  149 |  *   corner actions may interact through shared vertices.
  150 |  *
  151 |  * V0.40 changes:
  152 |  * - Set water height through the writable SurfaceElement.waterHeight API in
  153 |  *   one synchronous pass for unobstructed single-player river tiles.
  154 |  * - Retain watersetheight GameAction fallback for multiplayer, obstructed tiles,
  155 |  *   litter, and any tile where direct mutation is unavailable.
  156 |  * - Report water tiles, direct updates, and fallback GameActions separately.
  157 |  *
  158 |  * V0.39 changes:
  159 |  * - Lower bank tiles directly to their calculated minimum corner height.
  160 |  * - Group bank lowering actions by required depth into rectangular batches.
  161 |  * - Keep the riverbed full-depth lowering and existing corner-shaping order.
  162 |  * - Remove per-tile debug snapshots and the unused tile-highlight helper.
  163 |  * - Report terrain action counts by operation category.
  164 |  *
  165 |  * V0.38 changes:
  166 |  * - Extend optional water placement across the complete river cross-section,
  167 |  *   including the sloped bank tiles, at the selected absolute water height.
  168 |  * - Retain the v0.37 performance instrumentation and reduced-refresh behavior.
  169 |  * - Remove verbose per-tile planned-ring logging; keep concise plan and
  170 |  *   performance summaries.
  171 |  *
  172 |  * V0.37 changes:
  173 |  * - Measure planning and terrain execution separately with elapsed times.
  174 |  * - Report riverbed tiles, bank tiles, terrain actions, water actions, and
  175 |  *   average terrain-action time in the diagnostic log.
  176 |  * - Preserve the v0.36 reduced-refresh/no-moving-highlight performance test.
  177 |  *
  178 |  * V0.35 changes:
  179 |  * - Keep Total River Width inside River Dimensions with readable mixed-case
  180 |  *   yellow emphasis.
  181 |  * - Rename River Bed Width to Bed Width and add a 1-tile option.
  182 |  * - Add optional water generation across the flat riverbed after terrain work.
  183 |  * - Replace the free-form water-level box with a depth-limited dropdown.
  184 |  * - Keep water generation disabled unless the user checks Generate Water.
  185 |  *
  186 |  * V0.34 changes:
  187 |  * - Preview/highlight the full river footprint, including bank slope width,
  188 |  *   while keeping the lowered riverbed footprint unchanged for generation.
  189 |  * - Use the same width geometry for the total-width preview and the bed path.
  190 |  *
  191 |  * V0.33 changes:
  192 |  * - Make the selected width the flat riverbed width, not the overall channel.
  193 |  * - Display the calculated total cross-section width, including both banks.
  194 |  * - Apply the riverbed and every bank ring automatically in one generation run.
  195 |  * - Remove the Next Tile control and manual bank-stepping workflow.
  196 |  * - Preserve per-tile ring diagnostics and report progress during generation.
  197 |  *
  198 |  * V0.30 changes:
  199 |  * - Keep the v0.28 shared-corner coordinate mapping unchanged.
  200 |  * - Reverse bank corner-raise actions by 180 degrees: each requested corner
  201 |  *   action is applied to its opposite corner (0<->2, 1<->3).
  202 |  * - Leave riverbed lowering, target heights, and diagnostic stepping unchanged.
  203 |  *
  204 |  * V0.28 changes:
  205 |  * - Correctly map N/E/S/W terrain corners to shared map vertices.
  206 |  * - Keep every newly exposed first-ring corner at one step above the riverbed;
  207 |  *   processing order can no longer make a straight bank climb progressively.
  208 |  * - Preserve the existing riverbed-lowering and step-through diagnostic flow.
  209 |  *
  210 |  * V0.27 changes:
  211 |  * - Revised the map-vertex mapping (superseded by the corrected v0.28 mapping).
  212 |  *
  213 |  * V0.26 changes:
  214 |  * OpenRCT2 plugin - interactive first-bank-ring terrain diagnostic
  215 |  *
  216 |  * V0.26 changes:
  217 |  * - Calculate newly exposed corners from the two neighboring corner heights
  218 |  *   when both are already known, interpolating between them instead of
  219 |  *   blindly adding two units to the highest known corner. This fixes the
  220 |  *   straight-bank case where three corners are known and the fourth was
  221 |  *   incorrectly pushed above the surrounding ground.
  222 |  *
  223 |  * V0.25 changes:
  224 |  * - Add a persistent in-window diagnostic log with error/history review dialogs.
  225 |  * - Record first-ring tile calculations, successful applications, and action failures.
  226 |  * - Provide Clear Log, View/Copy Error, and View/Copy All controls.
  227 |  *
  228 |  * V0.24 changes:
  229 |  * - Calculate only the first bank ring; do not pre-calculate later rings.
  230 |  * - Include ring/pass, known corner heights, target heights, and offsets in any unsupported-shape diagnostic.
  231 |  * - Preserve the v0.23 interactive first-ring stepping behavior.
  232 |  *
  233 |  * V0.21 changes:
  234 |  * - Convert shared-corner targets into valid normal or steep OpenRCT2 tile shapes.
  235 |  * - Use full-tile raises for common elevation and corner actions only for shape.
  236 |  * - Account for automatic adjacent-corner changes when a corner is raised twice.
  237 |  * - Continue bank-ring discovery across disconnected footprint components.
  238 |  * - Add a sequential corner-action fallback for mixed steep/normal target patterns.
  239 |  * - Keep water placement disabled while the terrain algorithm is being tested.
  240 |  *
  241 |  * V0.20 changes:
  242 |  * - Lower the complete selected river footprint uniformly to create the flat bed.
  243 |  * - Build the banks outward from the bed, one connected ring at a time.
  244 |  * - Process horizontally/vertically adjacent tiles before diagonal-only tiles.
  245 |  * - Match shared corner heights to already-processed neighboring tiles.
  246 |  * - Raise each newly exposed corner by one terrain increment, capped at the
  247 |  *   original surrounding-ground height. This naturally handles straight runs,
  248 |  *   inner bends, and outer bends without nearest-path direction guesses.
  249 |  * - Water placement remains disabled during terrain debugging.
  250 |  *
  251 |  * V0.15 changes:
  252 |  * - Preserve original path selections before expanding river width.
  253 |  * - Allow drawing and terrain operations on the outermost playable map row/column.
  254 |  * - Raise the river footprint safety limit to 2,000 tiles.
  255 |  * - Remove redundant selected-value labels from River Dimensions.
  256 |  * - Keep water placement disabled during terrain debugging.
  257 |  *
  258 |  * V0.13 changes:
  259 |  * - Replace uniform tile lowering with a symmetrical cross-section profile.
  260 |  * - Keep a broad, flat bottom and use RCT2 edge-slope actions for the banks.
  261 |  * - River depth is measured in visible land-lowering increments.
  262 |  * - Allocate more of the selected width to slopes as depth increases, while
  263 |  *   keeping at least a central flat-bottom strip whenever the width permits.
  264 |  * - Batch contiguous terrain changes into rectangular land actions instead of
  265 |  *   issuing a separate action for every tile and every depth increment.
  266 |  * - Place a common water level over channel tiles low enough to hold it.
  267 |  * - Limit this first profile implementation to uniformly flat, level terrain.
  268 |  * - When the mouse is released outside the map, use its last valid map position.
  269 |  *
  270 |  * V0.11 changes:
  271 |  * - Use the full-tile selection (selectionType 4), not corner 0.
  272 |  * - Generate immediately on the first click; remove the double-click confirmation.
  273 |  * - Keep water level tied to the resulting riverbed height.
  274 |  *
  275 |  * V0.10 changes:
  276 |  * - Clear the river path highlight and stop the drawing tool when the window closes.
  277 |  *
  278 |  * V0.09 changes:
  279 |  * - Apply the classic Scenery Manager blue window colour scheme.
  280 |  * - Evenly align and space the Landscaping checkboxes.
  281 |  * - Remove Path Stats and prototype/placeholder explanatory text.
  282 |  * - Add Riverwalk, Cliffs, and Beach as mutually exclusive bank profiles.
  283 |  * - Reflow the window to use the space more efficiently.
  284 |  *
  285 |  * V0.08 changes:
  286 |  * - Redesign the window around the compact classic Scenery Manager layout.
  287 |  * - Place River Width and River Depth together in a River Dimensions group.
  288 |  * - Keep bank type and multi-select landscaping in separate group boxes.
  289 |  * - Add a depth selector; terrain generation does not apply it yet.
  290 |  *
  291 |  * V0.07 changes:
  292 |  * - Add River Bank Type and Landscaping group boxes.
  293 |  * - Default the bank profile to Gentle Slope.
  294 |  * - Add selectable landscaping placeholders (multi-select; no generation effect yet).
  295 |  *
  296 |  * V0.06 changes:
  297 |  * - Preview the full river-width footprint, not only the drawn centreline.
  298 |  * - Recalculate and refresh the footprint immediately when river width changes.
  299 |  * - Remove Stop Drawing; Generate River ends the drawing session.
  300 |  * - Use the same footprint calculation for preview and river generation.
  301 |  *
  302 |  * V0.05 changes:
  303 |  * - Allow multiple drag gestures to append to the existing river route.
  304 |  * - Clear the route only when Draw River Path is first activated, not on each drag.
  305 |  *
  306 |  * V0.04 changes:
  307 |  * - Keep the plugin window open and update its existing widgets in place.
  308 |  * - Reapply the route highlight after the drawing tool is cancelled.
  309 |  * - Keep the route preview until Undo Point or Clear Path is used.
  310 |  *
  311 |  * V0.03 changes:
  312 |  * - Correct map-selection coordinates to use world units (32 game units per tile).
  313 |  * - Use individual selected-tile markers instead of a rectangular selection range.
  314 |  *
  315 |  * V0.02 changes:
  316 |  * - Draw one continuous river path by click-and-drag.
  317 |  * - Sample map tiles automatically while the mouse is held.
  318 |  * - Smooth the sampled centreline automatically (no straight/curved setting).
  319 |  * - Attempt to display the route through OpenRCT2's tile-selection overlay.
  320 |  * - Keep the existing river-width and generation workflow.
  321 |  *
  322 |  * Proof-of-concept notes:
  323 |  * - The custom-tool mouse callbacks are defined in the API used by OpenRCT2
  324 |  *   v0.5.7 build 5df376f311: onDown, onMove, and onUp.
  325 |  * - ui.tileSelection is exposed by that API. This version attempts to set its
  326 |  *   tile list and range; the in-game visual result still needs user testing.
  327 |  * - Test first on clean, flat, unobstructed terrain. Waterfalls, branching,
  328 |  *   bank decoration, project undo, and terrain restore are not included.
  329 |  */
  331 | /* v0.54: Treat sloped terrain as a hard boundary for river footprints and bank expansion. */
  332 | /* v0.53: Align the tab frame, inset content group boxes, and preserve window position when switching tabs. */
  333 | /* v0.47: Added River Construction / Waterfall workspaces and angled waterfall guide selection. */
  334 | /* v0.28: Corrected tile-corner vertex coordinates and first-ring height propagation. */
  336 | /* v0.9039: Eliminate disconnected intermediate-pool islands and reduce the outer flooded bank of a hybrid lake-entry mouth. */
  357 | // Height-unit contract (one authoritative conversion boundary):
  358 | // SurfaceElement.baseHeight and landsetheight.height: 8 world-Z per unit.
  359 | // SurfaceElement.waterHeight and wallplace.z: world-Z.
  360 | // Water is packed in 16-world-Z increments (not 8). River water actions
  361 | // take the corresponding 8-world-Z height-step count.
  384 | // v0.9024: Do not redraw a completed river selection unless the user edits it.
  403 | // Explicit, persistent settings. Separate from the saved river test selection.
  478 | // Export is intentionally on-demand. OpenRCT2 plugins cannot write arbitrary .txt
  479 | // paths; sharedStorage persists this snapshot in the external plugin.store.json.
  561 | // Full land ownership is required for terrain excavation and water placement.
  562 | // OpenRCT2 scripting exposes surface.hasOwnership directly. Its scripting
  563 | // surface.ownership value uses OwnershipFlag::landOwned = 0x02, NOT the
  564 | // underlying surface map byte's shifted 0x20 flag (the v0.850 regression).
  565 | // Construction rights alone do not permit changing the ground surface.
  582 |     // The selected width is now the flat riverbed itself. Every depth level
  583 |     // is formed by one outward bank ring on each side of that bed.
  609 |     // Double-height slopes have extra corner height; mark these as complex.
  614 | // v0.827: restore the simple v0.822 working window lifecycle. Keep the
  615 | // v0.823+ terrain planner and its asynchronous preparation sequence intact.
  617 | // v0.9019: The main Builder window is the stable screen-space anchor.
  618 | // The previous code remembered each transient child window as the new anchor.
  619 | // If a spillover modal was placed at the game's default upper-left position,
  620 | // it silently moved all subsequent Working / wizard windows there too.
  631 |     // Do not overwrite a known Builder anchor with child-popup coordinates.
  646 | // v0.9020: First try a completely separate position; only permit any
  647 | // overlap when the entire screen physically cannot accommodate two windows.
  668 |         // With a sufficiently large screen, prefer the first side that
  669 |         // completely avoids the Builder. The viewport clamp only moves
  670 |         // perpendicular to the side when there is enough room.
  769 | // Selection feedback uses its own classification so it cannot close the
  770 | // construction status window. The expensive highlight algorithm is unchanged.
  785 |     // Allow the window one UI tick to appear before running the unchanged
  786 |     // synchronous footprint calculation. No timers, percentages or batching.
  848 |     // Only describe topology, not a construction-ready waterfall plan.
  880 |     // Each stroke is rasterized independently: never connect unrelated strokes.
  895 | // A spillover decision is attached to an independently detected flat river
  896 | // section, not a global bank-type setting. Only cliff-related bank failures
  897 | // are offered to the user. Normal river sections keep the proven bank logic.
  917 |             // The first exposed tile may be a sloped cliff lip, with lower
  918 |             // terrain further away. Confirm downhill terrain within three
  919 |             // tiles; don't confuse a park boundary with a waterfall outlet.
  937 |     // v0.821: Treat painted riverbed as a 2D union, not linear runs.
  938 |     // Group by actual flat elevation AFTER enclosed landform normalization.
  940 |     // Enclosed raised components can extend one tile beyond the brush stroke.
  941 |     // These are explicitly detected enclosed tiles, NOT arbitrary unpainted land.
  942 |     // Include them in both the bed grouping and bank-exclusion mask.
  947 |         // Water is an elevation anchor, not a reason to reject the entire
  948 |         // adjacent dry section. Lake-mouth tiles remain in the painted mask.
  968 |     // Planning uses the complete painted-bed exclusion mask, so a bank can
  969 |     // never overwrite a tile selected as riverbed (even across elevations).
  974 |         // v0.874: Wet cells have already been removed from eligible dry
  975 |         // regions. They remain untouched water anchors for lake joining.
  988 |         // Retain the already validated bank footprint as geometry metadata.
  989 |         // Waterfall-mouth detection uses the complete constructed river
  990 |         // opening, NOT the narrow painted bed across the slope.
  991 |         // This does not alter the river terrain plan or actions.
  998 | // v0.868: Lake sections are existing, protected wet surfaces. They must not
  999 | // be excavated as ordinary flat riverbeds (especially near minimum land Z).
 1000 | // A virtual elevation makes the existing water level compatible with the
 1001 | // waterfall planner's river-section surface offset. Only selected wet tiles
 1002 | // are exposed as candidate mouths: never treat the entire lake as editable.
 1021 |         // Virtual river reference Z is chosen so its water Z remains exact.
 1032 | // v0.889: Diagnostic-only trace. No writes to any map element.
 1033 | // Snapshot the ORIGINAL highlighted footprint (plus two tiles of context),
 1034 | // then audit the terrain after the standard river, the lake-mouth preparation,
 1035 | // and the conservative v0.887 blend. This separates bank design from local
 1036 | // shared-edge error minimization and avoids assuming one "bad" coordinate.
 1057 |     // Do not assume bad slopes must occur within four tiles of a lake seed.
 1058 |     // Capture the whole full-width selection and a two-tile outside collar.
 1103 |     // Separate wet/wet elevation changes from bank/water and dry/dry seams.
 1131 |     // Log all edits at each phase (capped to keep logs manageable).
 1144 |         // A full spatial grid allows later reconstruction of every shoreline
 1145 |         // cross section; it does not depend on a previously guessed tile.
 1175 | // v0.890: Adjust only shoreline cells that were DRY after normal river
 1176 | // generation and became wet during the lake-mouth opening passes. No normal
 1177 | // riverbed, original lake, dry bank or waterfall boundary is edited.
 1273 | // v0.891: A separate, guarded DRY shoulder finish. The v0.890 wet-ramp
 1274 | // solver cannot repair dry bank edges; this pass changes only dry tiles
 1275 | // immediately at an original-lake/new-mouth junction. Never change water.
 1283 |     // This helper was previously scoped inside the diagnostic inspector,
 1284 |     // so the shoreline repair could not access it (v0.893 ReferenceError).
 1293 |     // v0.897: scan actual post-construction wet/dry shared edges, not
 1294 |     // a radius around newly flooded cells (which was 81/86 wet in RJTC01).
 1336 |     // v0.897: diagnostics only; no relaxation of any existing guard.
 1356 |         // Identify lake water height from a directly adjacent wet tile,
 1357 |         // and require that this water connects spatially to an original lake.
 1373 |         // Do not touch boundaries with a different lake elevation or cliffs.
 1380 |         // This is a one-step shoreline lip, not a hillside reshaper.
 1386 |     // Filter first; the raw seed radius is not a meaningful safety count.
 1387 |     // Rank only eligible dry shoreline tiles by existing edge discontinuity,
 1388 |     // with a preference for those directly touching a newly opened mouth.
 1406 |         // An actual lake-mouth shoulder must touch water and have a
 1407 |         // measurable discontinuity; untouched inland banks are excluded.
 1423 |     // v0.897: read-only pre-solver geometry snapshot for every eligible shoreline tile.
 1436 |     // Fix only discontinuities, never manufacture a new one on another side.
 1466 |                     // A dry tile cannot drop below the waterline or have a
 1467 |                     // raised corner along the shared water-facing edge.
 1495 |     // Recheck against the live map after each edit. A prior edit can change
 1496 |     // the score of its neighbors, so no optimistic simultaneous application.
 1523 | // v0.898 experimental coordinated dry shoreline patch. Unlike the single-tile
 1524 | // solver, evaluate simultaneous changes on a small connected patch; unchanged
 1525 | // exterior edges may never worsen. No wet tile or water level is modified.
 1565 |     // Extend each connected core by one dry ring, only if it meets the same
 1566 |     // ownership, waterline, lake-height and cliff protections.
 1575 |     // Work in independent connected components so patches cannot accidentally
 1576 |     // couple distant lakes. Enumerate local slope alternatives using bounded
 1577 |     // coordinate descent, permitting temporary internal-edge deterioration.
 1610 |         // Two complete coordinate sweeps; preserve best feasible *whole patch*
 1611 |         // state, rather than rejecting temporary internal-edge worsening.
 1628 |         // v0.899: simultaneous two-tile search. Both trial tiles are changed
 1629 |         // BEFORE scoring or checking the exterior; neither intermediate state
 1630 |         // needs to be an improvement. This differs from coordinate descent.
 1631 |         // Evaluate only true edge-adjacent pairs; cap attempts and wall time.
 1634 |             // Start from original map state for every independent pair.
 1665 |         // Restore grid before deciding whether to apply a patch.
 1670 |         // Preflight all surfaces, then commit atomically with rollback on error.
 1691 | // v0.9001: identify original waterway mouths BEFORE modifying terrain.
 1692 | // Only water bodies actually touched by the painted selection count.
 1718 | // Junction-first repair: score the whole two-tile neighborhood against its
 1719 | // unchanged exterior. Unlike the old patch optimizer, allow the two tiles to
 1720 | // exchange edge mismatch so long as the total boundary score decreases.
 1721 | // Only dry, empty, selected bank tiles at the original wet mouth are editable.
 1727 |     // Correct actual shared corner correspondence for E,W,S,N.
 1769 |             // Keep the dry surface above the neighboring water's floor.
 1806 | // The normal flat-bank planner intentionally stops at slopes and existing
 1807 | // water. Complete only the user-painted dry shoreline tiles that connect
 1808 | // ordinary constructed water to an existing lake at the SAME actual height.
 1809 | // A different-height lake is left untouched and routed to waterfall discovery.
 1810 | // v0.9003: Construct a shared corner-height field outward from BOTH existing
 1811 | // same-level waterway beds and the new riverbed.  The field, not a per-tile
 1812 | // mismatch score, determines every candidate tile's four corner heights.
 1813 | // Existing waterways, riverbeds, water elevations and exterior land are fixed.
 1814 | // A transaction is committed only when no affected shared vertex gets worse.
 1843 |     // A mixed-height build may contain an upper mouth requiring a waterfall.
 1844 |     // Until the junction pass is proven, avoid changing ANY of that build.
 1870 |     // One shared height per map vertex.  Each waterbed vertex contributes a
 1871 |     // cone rising by at most one normal terrain step (2 base-height units)
 1872 |     // per grid vertex.  Take the lowest cone and cap it at the established
 1873 |     // land/waterline height.  This is a deterministic distance construction,
 1874 |     // not a search over possible corner rotations.
 1923 |         // Never drain a currently wet bank or silently flood a dry one.
 1924 |         // The original water surface is a fixed input, not a variable.
 1928 |         // A bank already rising in one direction cannot be inverted by the
 1929 |         // new construction (the exact v0.9002 failure mechanism).
 1934 |     // Audit the actual shared physical corner, including all four diagonal
 1935 |     // incident tiles, rather than scoring a pair of tile edges.  A patch is
 1936 |     // permitted only where it DOES NOT INCREASE the height spread of any
 1937 |     // affected map vertex, even on its unmodified outer boundary.
 2025 | // v0.9004: Construct the river/lake junction from their UNION, not from
 2026 | // independently surviving bank shapes.  The blueprint is captured BEFORE
 2027 | // terrain construction so the original wet mouth and the new bed are distinct.
 2028 | // The post-build execution removes only submerged, formerly-dry INNER banks
 2029 | // trapped between those two beds.  The banks outside the junction retain the
 2030 | // original validated bank-ring construction; a strictly guarded one-ring
 2031 | // transition may be added when its shared corners are demonstrably improved.
 2048 |     // v0.9004 is deliberately a same-level construction experiment.
 2049 |     // RJTC02 (different elevations) continues through the proven waterfall.
 2096 |     // Exact two-mouth overlap.  A tile must be near an original selected wet
 2097 |     // mouth AND the newly built flat bed, be inside the selected cross-section,
 2098 |     // and have been DRY before construction.  Original underwater lake beds,
 2099 |     // unselected land, scenery and non-matching water are not candidates.
 2115 |         // Do not fill in deeper water, raise lake floors, or cut large hills.
 2128 |     // Grow a single outward bank ring from the unified flat channel, sharing
 2129 |     // vertex heights with its inner bed.  This ring is OPTIONAL: it can only
 2130 |     // replace a newly constructed bank that passes strict direction and edge
 2131 |     // checks; the normally generated outer riverbank stays untouched.
 2168 |     // Check shared corners across ALL four affected sides against the plan
 2169 |     // with the core already removed. A new outer bank is accepted only when
 2170 |     // it doesn't create any new >2-unit discontinuity and reduces the sum.
 2227 |     // Preflight entire plan, then apply as one transaction.  All water
 2228 |     // heights (including already-wet lake and waterfall levels) remain exact.
 2262 | // v0.9006 EXPERIMENT: Rebuild each selected river-to-waterway mouth from a
 2263 | // single shared-corner height field.  Water is an attribute, not a veto on
 2264 | // shaping the terrain below it.  A waterway at another elevation is handled
 2265 | // separately; waterfall cliff transitions are never flattened across levels.
 2266 | // The existing river builder and v0.9006 corner-batch fix are not changed.
 2282 |     // Read one CURRENT terrain snapshot.  The PRE-river trace supplies roles
 2283 |     // only.  Never mistake today's wet tile for an originally wet lake tile.
 2329 |             // A fixed flat lake/river floor serves as an anchor.  Sloping
 2330 |             // ORIGINAL wet shoreline tiles may be reshaped, just like dry ones.
 2332 |             // Protect the actual waterfall break, but not the entire case.
 2343 |         // All noneditable vertices touching this patch are fixed boundary
 2344 |         // anchors.  Flat original-waterway and constructed riverbed floors
 2345 |         // supply the low elevation anchors for the combined channel.
 2354 |         // Extend the riverbed anchors through all nearby original selected
 2355 |         // waterway floor tiles, even where they lie outside the editable patch.
 2376 |         // Compute one and only one target elevation for every physical
 2377 |         // map vertex: lowest bed-to-land slope cone, constrained by the
 2378 |         // immutable perimeter of this junction patch.
 2401 |             // Water is never a disqualification, but its actual height is
 2402 |             // immutable and must still be above the new underwater floor.
 2410 |         // A single tile should not be blamed for an incompatibility caused
 2411 |         // by its neighbor. Remove the proposal that decreases excess shared-
 2412 |         // corner disagreement most, then re-evaluate the whole joint patch.
 2457 |         // Preflight is separate from commit: no partial construction when
 2458 |         // any candidate was altered by another routine or a scenery object.
 2495 | // v0.9007/v0.9008: Blueprint the ORIGINAL wet lake floor and planned new dry bed
 2496 | // BEFORE river construction. Reconstruct their shared bank height field as
 2497 | // one junction mesh once the ordinary riverbed has been constructed, replacing
 2498 | // the independent post-build mouth tips/ramp/vertex repairs for eligible joins.
 2499 | // The outside shoreline is a hard boundary. Existing water levels are never
 2500 | // altered. Water is not grounds to exclude a surface from terrain reshaping.
 2524 |         // Flat originally-wet lake floors, including immediately adjacent
 2525 |         // original wet floor outside the painted mouth, are bed anchors.
 2550 |     // v0.9008: OpenRCT2's actual surface slope bits are 180 degrees
 2551 |     // opposite to the action-space corner coordinates in v0.28's bank
 2552 |     // planner. Original bank construction deliberately uses (corner+2)%4
 2553 |     // for this reason (v0.30). The v0.9007 mesh omitted that rotation when
 2554 |     // decoding *and* writing direct surface.slope, producing reversed banks.
 2573 |             // These riverbed tiles are immutable anchors, not bank tiles.
 2579 |         // An immutable exterior height anchors every border vertex. A corner
 2580 |         // shared by several outside tiles uses their nearest even-unit mean;
 2581 |         // any pre-existing discrepancy stays visible in the audit below.
 2610 |             // Impose an exterior-constrained smooth slope field, rather than
 2611 |             // allowing the riverbed cone to cut an abrupt vertical step at
 2612 |             // the edge of the editable footprint.
 2639 |             // Corner targets are in map-vertex (planner) orientation; direct
 2640 |             // surface.slope writes must use the inverse game bit orientation.
 2643 |             // Wet and dry surfaces use the SAME corner planner. The only
 2644 |             // difference is that the resulting floor must still hold its
 2645 |             // water, never drying out an existing wet surface.
 2716 |         // All-or-nothing terrain transaction, water left EXACTLY as read.
 2743 |     // Water-ONLY final join. Do not alter any original wet level and never
 2744 |     // use this as a way to flatten terrain: the mesh above shapes the bed.
 2786 |     // v0.872: Water levels are local to each shoreline. A mixed-height lake
 2787 |     // selection must NOT globally turn off a safe same-level mouth. Only
 2788 |     // match a lake's height to a built river segment at that same height.
 2812 |     // v0.874: Existing lake water HEIGHTS are immutable, but their bottom
 2813 |     // terrain is not. Only already-wet, painted lake-mouth tiles near an
 2814 |     // actually constructed, same-level river may be graded. Limit excavation
 2815 |     // to a shallow, two-tile transition and never raise the existing bed or
 2816 |     // alter an unrelated lake, cliff, or occupied tile.
 2823 |         // Preserve already-deep lake bottoms and sloped shore shapes.
 2824 |         // Only a flat raised underwater lip is a candidate for lowering.
 2845 |     // At most two passes: the immediately adjacent dry lip and any next
 2846 |     // painted lip exposed after that edit. No global hillside flood-fill.
 2858 |             // Never join two distinct lake elevations by assigning one
 2859 |             // arbitrary water level to a shared crossing tile.
 2875 |             // Explicitly selected shoreline only; lake water is unchanged.
 2891 |     // v0.869: A painted bed is narrower than the selected river footprint.
 2892 |     // The first pass can connect the water but leave thin bank projections at
 2893 |     // the mouth. Trim ONLY small bank tips close to BOTH an existing lake
 2894 |     // mouth and the newly built channel, within the selected footprint.
 2912 |     // v0.870: The lake's selected wet mouth may lie several tiles from the
 2913 |     // last bank corners. Count actual wet edges and limit edits to selected
 2914 |     // tiles that still form thin exposed spikes, not the outer lake perimeter.
 2915 |     // The old 2-tile lake radius missed the two middle pairs in Test 01.
 2935 |             // v0.873: A diagonal spur may only meet water along ONE cardinal
 2936 |             // edge, with two additional wet neighbours across diagonals.
 2937 |             // The previous >=2 cardinal-edge rule missed these saw-tooth
 2938 |             // protrusions. Admit them only where wet contacts on three sides
 2939 |             // agree on one level and the dry tile is part of a thin lip.
 2977 |     // v0.875: Shoreline crossing continuation. Rather than looking for
 2978 |     // isolated protrusions, trace the user's selected river corridor where it
 2979 |     // intersects a SAME-HEIGHT lake. Existing lake water is only a reference
 2980 |     // surface: excavate dry, even sloped, terrain inside the painted channel
 2981 |     // and its immediate one-tile shoulder, provided it actually borders water
 2982 |     // of the same height and the matching constructed river is nearby.
 2983 |     // Never bridge different water elevations or cut a high outside cliff.
 3033 |     // v0.871: Separate dry-bank finish from the water-opening pass. The
 3034 |     // previous releases made a continuous waterway by flattening selected
 3035 |     // protrusions, but left full-height square lips at the water boundary.
 3036 |     // A one-height-step bank can instead be represented by a single RCT2
 3037 |     // slope: the water-facing edge stays at the lake surface while the
 3038 |     // landward edge retains its original height. No lake water, high cliffs,
 3039 |     // or tiles outside the painted cross-section are edited here.
 3044 |     // Snapshot eligible changes before applying any of them; prevents
 3045 |     // artificial pass-order effects along the two connected shorelines.
 3061 |         // Only the normal two-base-height-unit bank step can form an
 3062 |         // accurate non-steep slope. Do not lower taller natural cliffs.
 3065 |         // Keep the corners touching water at the waterline. Intersecting
 3066 |         // the land-facing corner masks handles two adjacent wet sides.
 3073 |         // Support the raised landward corners with nearby high ground;
 3074 |         // a detached tip surrounded by water is not a bank to slope.
 3112 | // v0.876: Reconcile the actual river/lake seam after the normal flat
 3113 | // river and the original mouth-opening stages have finished. The previous
 3114 | // stages used distance-to-both-seeds tests: at an oblique lake mouth those
 3115 | // can exclude exactly the bank tiles that need reshaping. This stage instead
 3116 | // starts from the user's *painted corridor*, detects real same-level water
 3117 | // contacts, and finishes the shared bank edge with the correct corner mask.
 3118 | // It never changes existing water heights or joins different-height lakes.
 3147 |     // For a water neighbour, the corners on that shared edge stay LOW.
 3148 |     // getTileCornerVertexKey: N=(x,y), E=(x,y+1), S=(x+1,y+1), W=(x+1,y).
 3149 |     // +X water -> raise N,E (1|2=3); -X -> raise S,W (4|8=12);
 3150 |     // +Y water -> raise N,W (1|8=9); -Y -> raise E,S (2|4=6).
 3151 |     // Corner indices N/E/S/W match OpenRCT2's bit order 1/2/4/8.
 3163 |     // The painted bed plus its immediate shoulder is the only region where
 3164 |     // new water can be introduced. Farther bank rings stay land.
 3174 |     // Multi-pass opening treats already-wet shoreline as the source and may
 3175 |     // advance across several contiguous selected sloped mouth cells. Each
 3176 |     // tile must border matching water and must stay below the existing
 3177 |     // surface; it is never allowed to flood across a foreign water level.
 3199 |             // At a waterfall lip, preserve the water-level divide.
 3205 |             // No need for the OLD requirement of proximity to both the lake
 3206 |             // and its flat riverbed at every candidate. The painted centre
 3207 |             // line itself is an authorization to join at a matching level.
 3210 |             // Limit this to the actual mouth neighbourhood, not the entire
 3211 |             // external bank of a lake encountered along the selected path.
 3233 |     // A selected *existing wet* lake tile can still carry a dry projecting
 3234 |     // corner at the connection. Only grade such exposed wet mouths, not the
 3235 |     // whole lake. Its original water height is kept unchanged throughout.
 3242 |         // An exposed raised corner at/above the water surface is unsafe as a
 3243 |         // river mouth; the user painted this tile as riverbed, not dry bank.
 3255 |     // Finish the *dry* boundary, too. Previously v0.871 handled only a
 3256 |     // completely flat high tile. Most actual lake and river banks are ALREADY
 3257 |     // sloped, with one or more corners facing the wrong way. Reorient these
 3258 |     // one-step bank tiles to the observed matching-water edge, keeping the
 3259 |     // landward corners high and the waterward corners at the waterline.
 3275 |         // A single non-steep bank step: either level at waterline with a
 3276 |         // raised corner, or one level higher and flat (the old uncut lip).
 3299 |     // Audit AFTER every mouth modification: older BUMP POSTBUILD AUDIT ran
 3300 |     // before the opening and therefore described defects already repaired.
 3337 | // v0.877: Blend a *band* of existing lake shoreline into newly built river banks.
 3338 | // v0.886 correction: the original v0.877 claim about slope bits was WRONG.
 3339 | // OpenRCT2 Slope.h and MapGetCornerHeight use N=1, E=2, S=4, W=8.
 3340 | // Shared-edge comparisons must decode these real bits, not [2,4,8,1].
 3341 | // Dry bank tiles may move by up to two terrain steps; existing wet tiles,
 3342 | // foreign water levels, steep cliff tiles and terrain outside the complete
 3343 | // painted cross-section are immovable boundary conditions.
 3372 |     // Indices 0=N, 1=E, 2=S, 3=W; OpenRCT2 slope BITS 1,2,4,8.
 3374 |     // Shared physical vertices on each cardinal boundary.
 3381 |             // Steep slope: missing one corner, opposite high corner +2.
 3396 |             // The lake side of a mouth is within 2 cells of a painted wet
 3397 |             // lake anchor, and the constructed river within 7 cells.
 3400 |             // Never blend in a waterfall transition or beside foreign water.
 3424 |                 // A dry bank properly meets lake WATERLINE, not its deeper
 3425 |                 // submerged lake floor. Otherwise an optimizer would carve
 3426 |                 // all surrounding dry land down to the lake's bottom.
 3443 |                 // Never optimize to a water surface from a different lake.
 3461 |                     // Dry bank should not be pushed farther UNDER a nearby
 3462 |                     // lake's water surface; allow its original condition.
 3471 |         // Whole-band coordinate descent avoids one tile's corner fix
 3472 |         // introducing the same mismatch on the next tile along the shore.
 3500 |         // Account for immutable neighbors using originals for the before
 3501 |         // score, and proposed states for the after score.
 3509 |         // Never commit a non-improvement or a suspiciously broad operation.
 3546 | // v0.878: Rehabilitate paint-selected dry shoreline tiles which remained
 3547 | // outside the flat-only bed plan and were never reached by the old lake mouth
 3548 | // cleanup. These are not arbitrary banks: the user explicitly painted them
 3549 | // as riverBED. Make the first seam tile a shallow, same-level wetted slope,
 3550 | // bridging the deeper original lake floor to the dry bank. All original
 3551 | // lake water levels remain exactly unchanged. Waterfall divides are avoided.
 3556 |         // Four physical corner bits: N=1 E=2 S=4 W=8.
 3587 |     // Repeat once to let an internal diagonal mouth open after its first
 3588 |     // immediately-water-adjacent selected tile has been completed.
 3606 |             // Never turn a waterfall divide or a neighboring unrelated lake
 3607 |             // into a flat river mouth. Includes diagonal foreign-water lip.
 3614 |             // A bounded connection zone, not a flood-fill over arbitrary
 3615 |             // painted slopes or an entire lake perimeter.
 3619 |             // Only cut the existing shoreline rim. High exterior hills and
 3620 |             // cliffs are not suitable for the flat mouth pass.
 3622 |             // The new wet bank descends one terrain step below the lake
 3623 |             // surface, with its landward corners rising to the waterline.
 3624 |             // For lower existing ground, never raise it just to connect.
 3626 |             // Masks 0,3,6,9,12 etc are supported non-steep slope patterns.
 3660 |     // Audit residual painted bed cells based on FINAL neighbors, not a
 3661 |     // pre-join temporary state. Samples identify a specific remaining gap.
 3687 | // v0.878: Join the DRY bank shoulder (outside the painted narrow bed)
 3688 | // to the adjacent SUBMERGED shoreline (inside it) with two complementary
 3689 | // one-step slopes. Older versions cut the painted bed but left the bank on
 3690 | // its old corner pattern, producing the long repeated triangular rock faces.
 3691 | // A matching Z water surface is a fixed boundary; only its terrain may move.
 3749 |         // A one-step shoreline, not a quarry through hills or cliffs.
 3754 |     // Only reshape a submerged tile if it meets one of the eligible dry
 3755 |     // bank cells above. Its dry-facing corners become waterline-height, and
 3756 |     // its remaining corners become one step deeper. This creates a terrace
 3757 |     // between the original deep lakebed and the dry bank.
 3797 |     // Sculpt the wet floor first, then the adjoining dry bank. Even if the
 3798 |     // second tile is already ideal, the first can still need its ramp.
 3817 | // v0.879: A dry, already-painted one-tile ridge between two bodies of
 3818 | // SAME-LEVEL water is not a bank. v0.871-v0.878 shore finishing explicitly
 3819 | // skipped its zero slope mask, leaving sawtooth rock projections. Open only
 3820 | // these bounded, water-surrounded painted cells. Solve their submerged corners
 3821 | // against the actual wet neighbours instead of assuming a flat tile floor.
 3822 | // Never transfer water levels across a waterfall lip or into nonpainted land.
 3827 |         // For each water-side neighbor: [current corner, neighbor corner].
 3829 |         // The OpenRCT2 slope bits are N=1, E=2, S=4, W=8.
 3847 |     // v0.881: A new wet tile must fit ALL four adjacent edges, not just
 3848 |     // the existing wet neighbors used to choose its underwater geometry.
 3849 |     // The v0.879-only wet-side optimizer could create a two-level vertical
 3850 |     // face against a dry shoulder. Reject every candidate that introduces
 3851 |     // or increases a mismatch on an unchanged dry neighbor; even an
 3852 |     // improved edge must finish within one normal (2 base-height) step.
 3886 |     // Re-evaluate after each committed pass: opening a central ridge tile
 3887 |     // may reveal a neighboring triangular cap with water on three sides.
 3907 |             // No foreign water in the immediate two-tile shoreline neighborhood.
 3908 |             // Otherwise this could be a deliberate waterfall divide.
 3919 |             // Search supported, nonsteep underwater configurations. A valid
 3920 |             // outcome must not protrude above the existing lake waterline.
 3921 |             // Matching each wet neighbor's *actual* two shared vertices avoids
 3922 |             // introducing another sharp face on the opposite side of the ridge.
 3945 |         // Limit this pass to localized one-tile rims. Do not excavate an
 3946 |         // entire drawn river just because it happens to cross other lakes.
 3953 |             // Another ridge cell may have changed since planning. Recheck
 3954 |             // against the live neighboring surfaces before every write.
 3989 | // v0.881: Diagnostic ONLY. Unlike the early BUMP POSTBUILD counts,
 3990 | // this samples the ACTUAL completed shoreline after all mouth passes.
 3991 | // Logs shared-corner differences that produce visible exposed rock faces.
 3992 | // v0.881: Coordinated lake-mouth terrain solve.  The former v0.878 pass
 3993 | // independently changed each wet ramp after planning its dry partner, which
 3994 | // can leave a four-unit cliff on its OTHER wet edge.  Instead, solve the
 3995 | // complete local band as one discrete mesh, then commit it transactionally.
 4046 |         // The edit zone is the existing full river footprint near BOTH the
 4047 |         // selected lake mouth and the constructed channel. This excludes
 4048 |         // remote shoreline and the independent waterfall mouth.
 4053 |             // v0.887: this is a MOUTH repair, not a second riverbank generator.
 4054 |             // The prior 7/12 tile proximity envelope admitted over a hundred
 4055 |             // already-correct riverbank tiles and created alternating rock bands.
 4065 |             // Wet tiles may form the underwater ramp; dry tiles must stay
 4066 |             // at the surface, rather than being indiscriminately drowned.
 4068 |                 // Protect EVERY tile the regular river generator wetted (unless
 4069 |                 // it was an original lake tile). The ordinary riverbank geometry
 4070 |                 // has already been verified in unrelated test cases.
 4072 |                 // A broad underwater lake floor must not be reshaped just to
 4073 |                 // reduce an arbitrary mathematical edge gap. Only wet tiles
 4074 |                 // physically touching the dry shoreline may enter this solver.
 4083 |                 // A dry shoreline slope can begin one base-height step BELOW
 4084 |                 // water level yet have one or more raised, dry corners at it.
 4085 |                 // The old solver silently omitted every such partial bank.
 4086 |                 // Include only actual one-step shore lips, touching same-level
 4087 |                 // water, near the original painted lake mouth.
 4098 |             // The previous solver stopped at one dry step above the water
 4099 |             // surface. This left the surrounding upper-bank ring out of the
 4100 |             // mesh, even where the ring shared an edge with the water mouth.
 4101 |             // A two-step bank may be reshaped by at most ONE height step and
 4102 |             // only if it is close to an actual same-level wet tile.
 4116 |         // Seed around real water/dry borders AND unusually mismatched wet
 4117 |         // edges. This is substantially narrower than the entire lake.
 4132 |                 // Two-cell band, but do not expand diagonally five tiles.
 4140 |         // v0.885 diagnostic ONLY: record the exact filter result at the
 4141 |         // user's bad tile, not just the summary of the whole lake mouth.
 4165 |         // Split the planned work by ORIGINAL, independently painted lake
 4166 |         // mouths. Combining both mouths into one large repair made RJTC01
 4167 |         // reject 135 improvements en masse. Each mouth is now planned and
 4168 |         // audited separately, without crossing the other mouth's boundary.
 4212 |                         // A wet rim may reach but never exceed water level;
 4213 |                         // a dry bank may touch but never dip below it.
 4224 |         // The old objective only minimized shared-edge height gaps. It could
 4225 |         // create a continuous series of above-water triangular terrain peaks
 4226 |         // even when every neighboring edge matched exactly. A submerged
 4227 |         // vertex surrounded only by wet tiles MUST NOT reach the waterline.
 4228 |         // A dry bank should not rise on the edge facing the water.
 4247 |                     // The interior of a lake must stay below the water
 4248 |                     // surface. Otherwise a matching vertex-height solution
 4249 |                     // still renders as a floating grass/rock triangle.
 4285 |         // Coordinate descent over a shared, immutable snapshot. Evaluating
 4286 |         // all four neighbors for every option prevents the old one-sided
 4287 |         // wet-ramp / dry-bank oscillation.
 4300 |         // Audit every affected pair in both directions, including edges to
 4301 |         // unchanged neighbors. Accept ONLY if the completed patch reduces
 4302 |         // total error, creates no new >1-step edge and lowers large gaps.
 4341 |         // Zero net improvement, a new severe face, or unexpectedly broad
 4342 |         // earthworks are not acceptable for an automatic shoreline tool.
 4347 |         // Allow a modest increase in harmless, one-step underwater mismatch
 4348 |         // only if it removes actual shoreline surface protrusions. Never
 4349 |         // introduce a new >1-step vertical seam or enlarge the worst face.
 4363 |         // Verify every current state before any write. The new lake/river
 4364 |         // water level is never assigned here; only the underlying surface.
 4382 |             // Restore the currently failing tile as well as prior edits.
 4417 | // v0.885: Focused, read-only instrumentation for the user's RJTC02 shoreline.
 4418 | // Every coordinate and height below is obtained from actual game surfaces.
 4470 |     // v0.9030: diagnostic corner heights must use the same 180-degree
 4471 |     // physical-corner conversion as the actual terrain generators.
 4476 |     // Limit to the local neighborhood of original selected lake mouths;
 4477 |     // not every ordinary bank along a long standalone river.
 4513 | // v0.817: Evaluate connected raised features against the *full* highlighted
 4514 | // bed-and-bank footprint, never the narrow riverbed alone. Only a component
 4515 | // completely contained by the footprint and surrounded by a level reference
 4516 | // plateau can be normalized. Hillsides extending beyond it remain untouched.
 4524 |         // Seek a reference elevation on either side of the elevated feature.
 4555 | // v0.823: Supplement centerline-seeded detection with the full painted bed.
 4556 | // A raised island need not lie on a recorded mouse path point. Only normalize
 4557 | // enclosed components with a consistent, lower, flat surrounding plateau.
 4567 |         // Candidate plateau must have at least one lower, level neighbor.
 4595 |             // Require multiple level neighbors to avoid reclassifying waterfall edges.
 4606 | // v0.9021: Read-only, cooperative counterpart of the original two enclosed-
 4607 | // landform detectors. No code below mutates a surface. The original sync
 4608 | // detectors remain available as an independent regression oracle.
 4609 | // Keep *exactly* the original raster row order, stroke order, BFS topology,
 4610 | // component cap (500), and acceptance checks.
 4621 |             // The geometry phase is read-only and cooperatively scheduled.
 4627 |             // Skip empty geometry without accessing any map tiles. The live
 4628 |             // surface reads are ordered identically to the original raster.
 4810 | // v0.820: Diagnostic-only footprint audit. No construction geometry changes.
 4818 |     // The actual painted bed, including overlapping strokes, is the reference.
 4874 | // v0.832: Use painted slopes ONLY to identify an upper/lower connection.
 4875 | // Once connected, calculate the prospective waterfall footprint from the
 4876 | // complete river openings (bed + validated bank rings), including offsets.
 4877 | // No terrain or water is modified by this preview.
 4881 |     // Sample successive cross-sections INWARD from the river mouth. At a
 4882 |     // cliff boundary, the last row of bank tiles can be truncated by the
 4883 |     // natural slope; the next few rows reveal the full channel opening.
 4901 |         // A non-adjacent river branch on the same scan line must not be
 4902 |         // mistaken for the mouth of the connection being inspected.
 4916 |     // Mouth position is the riverbed face at the natural slope. The opening
 4917 |     // interval is measured from the full channel slightly inside that face.
 4930 |     // Use the shared slope/river opening edges to determine orientation.
 4931 |     // A large LATERAL mouth offset must not rotate a cross-channel waterfall
 4932 |     // into the wrong axis. Stroke direction is never used.
 4940 |         // Very short/diagonal connections can yield coincident averages.
 4941 |         // Use the farthest opposite pair of actual contact cells instead.
 4973 |             // The preview is the potential *gap*, not existing river water.
 4974 |             // Preserve already constructed channel and other water bodies.
 4982 | // v0.848: The user's full-width highlighted selection is an AUTHORIZATION
 4983 | // mask, not a suggestion. Waterfall terrain and scenery may never be created
 4984 | // outside it. Existing wet river mouth tiles are contacted, never modified.
 5007 | // v0.849: The bank highlight authorizes bank shaping, not automatically
 5008 | // flooding its outermost row. A new water tile must either have been painted
 5009 | // as riverbed, or lie inside the highlighted footprint on all four sides.
 5010 | // Existing wet mouth tiles are used as sources and are never modified.
 5027 | // Trim edge overshoot from a STRAIGHT row plan, preserving the user's drop
 5028 | // count. Source-water validation subsequently verifies every remaining row;
 5029 | // if trimming breaks the connection, the wizard reports that exact reason.
 5044 |     // v0.9039: Corridor clipping is a tile mask, not a connectivity test.
 5045 |     // An isolated bank-ring tile may survive the mask (e.g. the raised pool
 5046 |     // island in TC05) and acquire the high intermediate-pool water level.
 5047 |     // Require every intermediate pool to be ONE 4-connected component,
 5048 |     // anchored to its neighbouring waterfall faces, before any excavation.
 5142 | // The painted slope is a CONNECTIVITY GUIDE, not a waterfall's width or shape.
 5143 | // v0.847: Discover ALL neighbouring river-region pairs, including a pair
 5144 | // separated by a short, irregular or split slope component. Never choose
 5145 | // only the highest and lowest region of a multi-region component.
 5179 |             // Independent contacts on the same rivers may represent distinct waterfalls.
 5195 |         // Cross-section collapse is a bad proxy for a V-shaped or turning mouth.
 5196 |         // The complete guide (not just its first water contact) is preserved.
 5213 |         // A V-shaped painted slope can have a bent lip even though the two
 5214 |         // sampled wet contacts look like straight parallel rows. Examine the
 5215 |         // advance of its painted slope edge at EACH transverse position.
 5231 |         // Short, compact guides with a pronounced V should not be collapsed
 5232 |         // to a straight row; keep the accepted long straight-river behavior.
 5240 |         // Do not let the preview hide painted slope tiles outside a straight
 5241 |         // rectangle. The topology builder will fill the connected gap.
 5251 |             // These are EXISTING wet tiles, not proposed excavation. Highlight
 5252 |             // the verified lower lip so the user can inspect a zero-gap fall.
 5305 |         // A single connected painted slope can touch three terraces. The
 5306 |         // two extrema are not necessarily direct neighbours. Find each
 5307 |         // neighbouring elevation pair instead, preserving existing cases.
 5313 |             // Never leap over an intermediate river terrace touched by this
 5314 |             // same slope guide. That creates a false giant waterfall.
 5319 |         // Prioritize adjacent levels so a middle terrace isn't jumped over.
 5324 |     // A corner/perpendicular connection can be split into multiple painted
 5325 |     // slope components, or come within one/two tiles of a river's constructed
 5326 |     // bank before touching its bed. Expand discovery by a small radius, but
 5327 |     // only create a connection when BOTH real flat river regions exist.
 5343 |     // The user paints a river PATH. Consecutive flat beds separated by one
 5344 |     // or more sloped path cells are a direct connectivity hint even when the
 5345 |     // slope is cut into disconnected diagonal islands. Each stroke is handled
 5346 |     // independently; unrelated strokes are never connected implicitly.
 5361 |                     // Include painted width around this stroke segment.
 5380 |     // v0.9025: Sheer cliff with NO sloped guide tiles. After ordinary river
 5381 |     // construction, a flat upper bed can share a CARDINAL edge with a lower
 5382 |     // flat bed. Earlier discovery required a painted slope component or a
 5383 |     // sloped path sample, and silently missed this legitimate spillover.
 5384 |     // Require both tiles to be painted, owned, inside the water corridor, and
 5385 |     // ACTUALLY wet at their section's expected elevations. Never infer a
 5386 |     // waterfall from proximity, diagonal touch or dry terrain.
 5412 |         // Divide separate cliffs into connected edge runs. A diagonal-only
 5413 |         // contact never qualifies and unrelated drops stay independent.
 5459 | // v0.834: proposed waterfall drops and intermediate pools. Preview only.
 5460 | // The painted slope is a connectivity guide, never a width constraint.
 5465 | // Saved baseline is deliberately separate from the editable wizard state.
 5506 | // v0.844: Determine each connection's actual route through the PAINTED slope
 5507 | // guide and the two REAL water bodies. Four-neighbour movement keeps the
 5508 | // channel physically joined. Both the first and final dry cells must touch
 5509 | // the correct live river water surface; a nominal mouth envelope alone does
 5510 | // not count. A route can bend repeatedly; there is no global waterfall axis.
 5524 |     // No arrays or storage on the map are modified by route discovery.
 5552 |     // Dijkstra state includes approach direction to discourage gratuitous
 5553 |     // zigzags but never prohibits a legitimate corner, hairpin, or diagonal
 5554 |     // staircase. Guide adherence is much more valuable than straightness.
 5599 | // Build a WAVEFRONT across a routed channel, not a series of parallel rows.
 5600 | // Each distance layer can be bent or stepped: an L-shaped face is simply a
 5601 | // layer whose tiles receive source water from different cardinal directions.
 5602 | // The original straight-row planner is kept for connections already proven.
 5615 |     // A bend must not be widened so much that one leg overlaps a separate
 5616 |     // elevation stage. Start with the real opening width, reduce locally
 5617 |     // where the path sharply changes direction, then validate connectivity.
 5623 |         // A bend is NOT permission to pinch the channel to half width.
 5624 |         // Preserve the opening width through corners; overlapping sweeps
 5625 |         // naturally form an L-shaped or zigzag full-width footprint.
 5638 |     // Flood from actual upstream water. The level-front corners, and hence
 5639 |     // the wall orientations, are computed per CELL rather than per candidate.
 5677 |     // Do not stop at the first (often one-tile) contact with the lower river.
 5678 |     // A wide mouth must be connected by a wide terminal front. Choose the
 5679 |     // deepest contact layer with meaningful lower-mouth coverage, preferring
 5680 |     // the layer that touches the most distinct lower-river tiles.
 5725 |         // Source-fed tiles per wavefront; only retain a cell if it can be
 5726 |         // reached from the preceding layer. This prevents isolated drops.
 5748 |                 // Prefer continuing the locally routed flow direction; allow
 5749 |                 // a second edge at a real corner of a falling-water face.
 5776 |         // A geometrically valid channel must connect its final wavefront
 5777 |         // to REAL lower-river water, not just end near the nominal mouth.
 5823 |                 // For some cells more than one edge is source-fed, creating
 5824 |                 // the right-angle corner of a single continuous falling face.
 5851 | // v0.835: Build a reusable, connected row/stage plan before highlighting.
 5852 | // Rows are assigned to drop faces, intermediate pools, or the approach/runout
 5853 | // for a singular fall. A pool must occupy >=1 actual map row.
 5854 | // v0.847: A waterfall connection is a region of dry map tiles between TWO
 5855 | // existing water regions, not a straight row and not a single centerline.
 5856 | // Compute the whole 4-connected region, then assign each tile a water stage.
 5857 | // Finally derive falling-water scenery from EVERY directed height-change EDGE.
 5858 | // This supports a V-shaped lip, orthogonal mouths, and staircase diagonals.
 5871 |     // The mask is seeded by ALL guide tiles, not just the first wet tile found.
 5872 |     // The old straight interpolation is a proposal, not a boundary constraint.
 5873 |     // Radius only limits SEARCH COST. It never authorizes construction.
 5935 |     // Retain alternative arms of a V: they may take longer than the shortest
 5936 |     // path. A single first-contact shortest path would discard those arms.
 5943 |     // Count actual, distinct wet RIVER tiles contacted along the whole outlet.
 5950 |     // Keep a measurable full-mouth rule, rather than accepting one outlet
 5951 |     // cell after a pathfinder touches the first lower-river tile.
 5965 |     // v0.9013: Singular falls terminate the upper-water reach immediately
 5966 |     // before the LOWER lake, rather than placing the drop at the upper mouth.
 5967 |     // Use the ACTUAL lake water heights, NOT section-derived c.upper.z/lower.z:
 5968 |     // the latter are offset by (waterLevel - riverDepth) * 16 world-Z.
 5992 |         // v0.9059: Never turn an upper-approach dry spur into a low-water
 5993 |         // runout merely because the source-fed flood cannot reach it.
 5994 |         // That used to silently excavate a side bank and could also create
 5995 |         // falling faces on an unrelated edge of that spur. A valid single
 5996 |         // drop must instead use a source-connected, drained split.
 6018 |         // An upper tile cannot touch lower original lake water without a drop.
 6028 |         // A pool or runout may span several tiles: only the component, not
 6029 |         // every individual tile, must touch a drop face or original lower water.
 6067 |     // v0.9042: A singular waterfall must not hold a long, unsupported
 6068 |     // upper-level aqueduct above downhill terrain. Try moving the single
 6069 |     // falling face upslope, leaving a low-water runout with connected access
 6070 |     // to the lower lake. The terrain preflight is preserved in its entirety.
 6105 |             // All low-water tiles must drain to the actual lower lake.
 6115 |             // Every lower tile touching upper water becomes an actual face.
 6128 |             // One upper-water tile cannot directly touch the original lower lake.
 6136 |             // Avoid trading a floating upper-water reach for a high, disconnected
 6137 |             // falling face, but prefer the shoreline-friendly supported split.
 6163 |         // A strict water-join shoreline can still require a lake-anchored
 6164 |         // falling face. Preserve that established design until it is rebuilt.
 6172 |             // A safer single-drop split may exist further upstream. Use the
 6173 |             // existing bank-exposure planner instead of lowering disconnected
 6174 |             // land. It checks source/lower mouth constraints and low drainage.
 6185 |         // v0.9061: On tall drops, a lower-shore split with BOTH an excavated upper
 6186 |         // approach and an excavated downstream runout can cut a dry island
 6187 |         // into two artificial water shelves. This is the TC04 one-drop case:
 6188 |         // 6 approach / 4 faces / 4 runout. Use the existing fully connected,
 6189 |         // bank-exposure-scored split instead. Never fall through to the
 6190 |         // dangerous shoreline plan if no supported split exists. Short drops
 6191 |         // (e.g. 304 -> 288, only two terrain levels) do not trigger this
 6192 |         // tall-drop safeguard: their short shoreline join remains supported.
 6206 |         // v0.9064: Bounded dry shoreline shoulder candidate repair and terminal churn corner completion.\n// v0.9063: Short, long-approach mouth joins (RJTC05) were excluded
 6207 |         // from the v0.9062 upstream bank-exposure comparison. Compare them
 6208 |         // too, but retain the existing plan unless an upstream split has
 6209 |         // strictly less exposed-edge risk and a shorter upper approach.
 6231 |         // v0.9062: A long upper-water approach on a tall single drop can
 6232 |         // form an unsupported elevated channel with an invisible pool edge.
 6233 |         // Compare the actual exposed bank-edge risk of the lower-shore plan
 6234 |         // against the existing connected, bank-supported split. Never accept
 6235 |         // an alternative that does not improve that physical exposure.
 6254 |             // A lower-lake-anchored high aqueduct without a demonstrably
 6255 |             // better supported split must not be constructed silently.
 6270 |             // Hard mouth constraints: ALL upper boundary tiles must fall at
 6271 |             // the first lip; ALL lower boundary tiles must reach lower water.
 6272 |             // The first water tile is never the stopping condition.
 6300 |         // Preserve the whole wet connection and use the same data structure
 6301 |         // consumed by the existing safe terrain and scenery builder.
 6333 |     // A small shift can restore at least one full pool cell between stage
 6334 |     // boundaries; it never moves the first drop away from the upper mouth.
 6349 |     // v0.9043: Whole-band offsets cannot follow a meandering hillside bank.
 6350 |     // Refine only the elevated perimeter cells at the chosen step count.
 6351 |     // Every move is re-built and checked for a complete source-fed stage
 6352 |     // network. Existing river and non-channel terrain are immutable.
 6471 |     // The fall must end at the actual lower lake; direct water levels are
 6472 |     // checked against the live map so a mistaken coordinate offset or stale
 6473 |     // protected corridor cannot produce an apparently valid preview.
 6490 | // v0.855: Spillover may leave two separately constructed RIVER water tiles
 6491 | // touching at a cliff edge. That boundary has no intervening DRY tile; the
 6492 | // ordinary terrain waterfall planner must not reject it for lack of dry seeds.
 6493 | // Only construct the waterfall *scenery* on the pre-existing lower wet tiles;
 6494 | // never alter either water surface, riverbed, bank, or unselected tile.
 6495 | // This fallback is deliberately exact: it requires cardinally adjacent water
 6496 | // at the two candidate mouth elevations. A diagonal or disconnected mouth is
 6497 | // never treated as a confirmed waterfall merely because it is nearby.
 6499 |     // v0.856: Trace the entire boundary of already-constructed river water,
 6500 |     // rather than restricting falling water to a 3-tile slope-guide radius.
 6501 |     // Every face must be an ACTUAL cardinal edge between the two live water
 6502 |     // levels, and both sides must belong to the authorized river footprint.
 6510 |     // Only examine the painted water corridor; never search arbitrary map
 6511 |     // terrain or create new water/land tiles to extend a waterfall face.
 6524 |     // Independent candidates can represent different sides of the same
 6525 |     // upper/lower river pair. Allocate each edge to its nearest mouth/guide
 6526 |     // rather than constructing duplicate scenery on overlapping candidates.
 6541 |         // Contacts are more reliable than the original slope-guide shape.
 6542 |         // Guide proximity only breaks ties among otherwise similar mouths.
 6556 |     // Split the owned boundary into connected runs. This prevents one
 6557 |     // candidate from claiming an unrelated cliff on a distant landform.
 6558 |     // Two edges connect when their lower tiles are cardinal neighbours or
 6559 |     // when they share an upper tile (for turns around a corner).
 6578 |     // Only retain runs actually associated with this candidate's mouth.
 6579 |     // A broad trace is fine, but a distant disconnected waterfall isn't.
 6625 |     // Irregular lips and missing-axis connections are planned as full tile
 6626 |     // regions. Straight/aligned mouths retain the v0.842-v0.846 row planner.
 6637 |     // A route is discovered once per live candidate. Repeated UI refreshes
 6638 |     // must not run an expensive pathfinder over the same dry footprint.
 6647 |         // The already-accepted straight planner remains the default. A
 6648 |         // genuine perpendicular source, strong corner offset, or repeated
 6649 |         // diagonal zig-zag changes to the locally oriented wavefront planner.
 6652 |         // A centreline bend alone must not replace the proven full-width
 6653 |         // straight planner. The route can zigzag even where the mouths are
 6654 |         // aligned; v0.845 turned that incidental bend into a narrow outlet.
 6655 |         // Only use routed geometry when mouth alignment demands it.
 6667 |     // Every still-water surface must be expressible as an OpenRCT2 water
 6668 |     // level. Splitting an even number of 8-Z terrain steps into odd halves
 6669 |     // previously generated impossible pools such as Z=568 (read back 560).
 6675 |     // Auto prefers two longitudinal rows per intermediate pool; explicit
 6676 |     // user overrides can use the full geometric maximum (including 1-row pools).
 6691 |         // The first face always adjoins the existing upper mouth (row 1).
 6692 |         // Allocate spare rows evenly to intermediate pools. When space
 6693 |         // permits, each pool receives >=2 rows; a requested drop count is
 6694 |         // never silently reduced just to enforce that preference.
 6710 |         // Every longitudinal row between the mouths belongs to exactly one stage.
 6719 |                 // Pool after drop stageIndex-1 and before drop stageIndex.
 6723 |             // A single vertical fall is straight: the face is constrained by
 6724 |             // the aligned mouth overlap. The approach/runout may widen toward
 6725 |             // their respective mouth openings.
 6730 |                         // Mouths do not overlap: keep a narrow one-column fall
 6731 |                         // and warn that its approaches must turn into it.
 6745 |                 // An intermediate pool is where the channel can turn. Give
 6746 |                 // the pool the complete lateral envelope between neighboring
 6747 |                 // straight drop faces, including offsets and unequal widths.
 6753 |             // Grid rounding must not make a legitimate channel vanish.
 6791 |             // Prefer widening the water pool/approach, never a drop face.
 6837 |         // Attach stage heights to rows for construction without replanning.
 6855 |     // v0.842: Compare nearby drop positions against the terrain enclosing
 6856 |     // intermediate pools. v0.841 spaced pool rows arithmetically but never
 6857 |     // checked whether the banks beside the last row could retain its water.
 6858 |     // This can leave an apparently floating, invisible pool edge.
 6875 |                 // Water on the same level is a valid continuation of the pool.
 6877 |                 // Terrain baseHeight is in 8-world-Z units. Raised corners
 6878 |                 // can add up to 16 Z; use the highest possible edge as a
 6879 |                 // conservative screening bound, not a terrain mutation.
 6897 |         // Try one and two tiles upstream/downstream, preserving at least
 6898 |         // one pool row and never moving the first drop off the upper mouth.
 6918 |                 // Preserve the preferred >=2-tile pool depth unless the
 6919 |                 // alternative actually reduces an exposed water boundary.
 6945 | // v0.836: top-to-bottom staged construction, one confirmed waterfall at a time.
 6967 |     // v0.9014: After the water-join algorithm has already constructed the
 6968 |     // upper river to the lower-lake frontier, the old axis-aligned straight
 6969 |     // planner may leave some reserved dry riverbed cells unfinished. Require
 6970 |     // a complete connected topology including EVERY selected dry corridor
 6971 |     // cell from upper water to lower lake for the default singular layout.
 6997 |     // v0.857: A cliff already carrying upper and lower river water needs
 6998 |     // falling-water scenery, not an excavated side channel. The older routed
 6999 |     // proposal can cover a large dry peninsula for just one face. Prefer the
 7000 |     // real wet boundary only when it provides at least as many falling edges
 7001 |     // as the excavation proposal; otherwise retain the original proposal.
 7015 |     // Enlarge only intermediate pools, never the drop face or existing rivers.
 7042 |     // Construct at the water SURFACE, not the original plateau ground Z.
 7043 |     // River water is below original ground by (depth-waterLevel)*16 world-Z.
 7044 |     // Shore-anchored plans already store live lake WATER elevations; do not
 7045 |     // apply the legacy section-ground-to-water offset a second time.
 7072 |     // v0.848: Never let any planner or optional pool-width setting escape
 7073 |     // the exact highlighted footprint. This runs BEFORE source validation.
 7076 |     // v0.857: Do not destroy a broad, dry side landform merely to construct
 7077 |     // one or two isolated falling-water edges. This is a conservative safety
 7078 |     // guard, not an attempt to guess which bank the user intended to erase.
 7079 |     // A genuine long/narrow excavated waterfall can be revisited with an
 7080 |     // explicit preview/approval later. Scenery-only plans are unaffected.
 7091 |     // v0.840: A falling-water face is only valid where the upstream cell
 7092 |     // contains water at precisely the face's upper water elevation. This is
 7093 |     // checked against REAL river water for the first row, and against the
 7094 |     // previously planned, water-bearing row for subsequent rows. Never infer
 7095 |     // waterfall width from a dry bank or the nominal mouth envelope.
 7133 |             // A waterfall tile must have water directly behind it. For a
 7134 |             // preceding pool or approach, use its actual planned tile set;
 7135 |             // for the first row, use the existing water surface in the map.
 7152 |             // Pools and approach/runout rows can expand sideways across their
 7153 |             // own continuous water surface, provided they touch the source.
 7164 |     // Rebuild the public preview lists from the VALIDATED row geometry so
 7165 |     // preview and construction use precisely the same supported face cells.
 7187 |         // Experimental partial-build mode: show the actual blocked transition
 7188 |         // footprint even when its construction plan has no executable rows.
 7189 |         // This is PREVIEW ONLY; it does not modify a tile.
 7206 |     // Logging must describe the exact plan being built. No extra live-map
 7207 |     // traversal here; the independent final source-water check remains below.
 7252 | // v0.9040: A broad painted slope and a separately detected painted-path
 7253 | // candidate can describe the *same* fall. After the first is built, the
 7254 | // second can lose its dry upper seeds. Classify that as already constructed
 7255 | // ONLY with strong mutual footprint overlap and matching water elevations.
 7256 | // Distinct nearby waterfalls at the same levels remain independently buildable.
 7279 |     // Cover the duplicate BEFORE displaying its unbuildable highlight. This
 7280 |     // is not an exemption from the geometry validator; a different fall that
 7281 |     // fails safety checks still requires explicit Skip and stays unbuilt.
 7283 |         // The overlap check is cheap and normally fails. Only perform the
 7284 |         // extra geometry check for a plausible duplicate, avoiding extra
 7285 |         // expensive layout planning for ordinary waterfalls.
 7302 |     // Preserve a manually moved waterfall wizard. On first open, use the
 7303 |     // same non-overlapping placement used for Working/spillover dialogs.
 7309 |         // v0.9022: The final result is a brief Working-window message, not
 7310 |         // another modal that needs a Close click. Reuse the existing Working
 7311 |         // window after a successful build; create one only when every
 7312 |         // waterfall was skipped (there is no construction window then).
 7331 |         // Timer runs after the UI has had a chance to draw the completion.
 7332 |         // Do not close a new operation's Working window if the user starts
 7333 |         // something else during the brief confirmation interval.
 7386 |     // Wizard layout: save at 267, status at 296, actions at 321.
 7387 |     // Churn is a global Waterfall-tab option, not a per-fall control.
 7397 | // v0.853: Plan-only underwater seam blending. The river builder's water
 7398 | // is commonly deeper than the waterfall planner's default 16-Z depth.
 7399 | // Lower ONLY new, authorized, still-dry waterfall tiles. Existing river
 7400 | // tiles, external banks, water levels and waterfall scenery are unchanged.
 7401 | // Propagate a one-base-unit maximum upward ridge from each existing mouth,
 7402 | // constrained to tiles with the SAME planned water level. This generates
 7403 | // a gradual underwater transition without additional GameActions.
 7415 |             // Never copy a suspect exposed surface or an excessively deep
 7416 |             // terrain height into the waterfall planning model.
 7423 |     // Monotonic relaxation; each update lowers a bed by at least one unit.
 7424 |     // No new tile is admitted during the walk. A finite depth bound ensures
 7425 |     // this cannot loop indefinitely even when two mouths have different beds.
 7437 |         // Preserve original target for diagnostic consistency and audit.
 7448 | // v0.858: Only touch existing underwater riverbed cells at the SAME water
 7449 | // level as newly constructed pool cells. This is intentionally conservative:
 7450 | // do not alter cliffs, dry banks, occupied tiles, or any tile outside the
 7451 | // explicitly authorized water corridor. Existing wet cells are considered
 7452 | // only when they directly meet a new pool tile and a deeper wet neighbor.
 7466 |             // Find an existing deep reference at the same water level, or
 7467 |             // the newly planned bed on the other side of this shallow ridge.
 7476 |             // Keep at least one full 8-Z terrain unit below the water.
 7478 |             // Avoid broad regrading: no more than two height units per tile.
 7491 | // v0.859: Convert the characteristic flat 16/15/14 pool-bed staircase
 7492 | // into a slope *during planning*, not by retrospectively modifying terrain.
 7493 | // The v0.853 blending pass can create a one-base-unit-height middle tile;
 7494 | // RCT2's ordinary two-corner slope spans TWO such units. Therefore the
 7495 | // middle tile needs base=14 with two raised corners at 16, not flat base=15.
 7496 | //
 7497 | // All elevations and water levels come from the complete virtual plan first.
 7498 | // We never infer target heights from the partly constructed map. This is
 7499 | // deliberately conservative: only a straight transition between TWO FLAT,
 7500 | // SAME-WATER neighboring beds exactly two base units apart is eligible.
 7501 | // Drop-face rows, different-water interfaces, dry banks, off-footprint and
 7502 | // unowned land are not modified. Shared corner heights are checked against
 7503 | // other candidate transitions before any action is issued.
 7504 | // v0.867: Admit the immediately adjoining, already-wet river mouth to the
 7505 | // same-water corner solver. v0.867 treated it as an immutable wall, so a
 7506 | // mathematically smooth connection was often impossible. Only flat,
 7507 | // unoccupied, owned, explicitly painted mouth cells touching a planned
 7508 | // pool/approach/runout are admitted; surrounding river remains unchanged.
 7523 |             // The source river mouth is part of the same actual water surface.
 7524 |             // No new water is created here, and the original surface is
 7525 |             // captured so the action phase can read back the exact result.
 7539 | // v0.864: Connected underwater terrain planner. Solve a *neighborhood* of
 7540 | // planned pool cells as one corner-height constraint system. In contrast to
 7541 | // v0.861's isolated middle-row proposal, this permits adjacent planned pool
 7542 | // cells to slope too. Original river, dry land, different-water drop faces,
 7543 | // and outside-corridor tiles are immutable boundary constraints.
 7544 | // All edits are planned before the first landsetheight action.
 7546 |     // v0.867: Solve one complete same-water pool domain at a time. No
 7547 |     // special 16/15/14 seed and no patch radius. Dry land, drops, and the
 7548 |     // existing unmodified river are fixed; only already-approved terrain
 7549 |     // construction cells may be changed. Plan before landsetheight executes.
 7551 |     // v0.9013: Correct physical N/E/S/W corner pairs for the NEW
 7552 |     // shore-anchored singular plan. Keep the legacy options untouched for
 7553 |     // existing stepped-waterfall builders until separately regression-tested.
 7590 |         // Flat one-unit adjustments let a longer shallow seam bridge an
 7591 |         // odd-height strip; without these, two adjacent height-15 cells
 7592 |         // between 16 and 14 could not reach a consistent solution.
 7601 |             // Limit construction to the already authorized bed, with at
 7602 |             // least one base unit of water above the highest corner.
 7610 |                 // The original flat is preferred unless smoothing actual
 7611 |                 // neighboring wet edges justifies changing it.
 7637 |         // All cells in this wet domain are optimized simultaneously. The
 7638 |         // state includes the full component, not an arbitrary radius cap.
 7650 |                 // Never regrade dry land or an existing river tile just to
 7651 |                 // satisfy a slope. Such tiles are immutable constraints.
 7660 |                 // Fixed river beds must remain fixed; mismatches at their
 7661 |                 // contacts are counted and discouraged, not silently
 7662 |                 // discarded by an all-or-nothing patch rejection.
 7676 |                     // Each mutable/mutable edge counted once.
 7686 |         // Deterministic multi-start search prevents the flat start from
 7687 |         // trapping the whole component in its first local minimum.
 7695 |                 // Seed a *whole* channel cross-section at once. A one-cell
 7696 |                 // improvement can be uphill in cost even when a two-cell
 7697 |                 // ramp + flattened approach eliminates a staircase.
 7701 |                     // Look for high-to-low gradients in either axis. This
 7702 |                     // does not require the exact 16/15/14 pattern.
 7718 |                         // If the current height is an intermediate shelf
 7719 |                         // next to a lower floor, seed a modest flat lowering.
 7787 | // v0.9013: A few originally wet lake-mouth riverbed tiles can have a raised
 7788 | // corner reaching the lake's surface. When the selected river opens that
 7789 | // shoreline these become visible triangular islands. Only regrade the
 7790 | // explicitly selected RIVERBED (not the lake bank), within three cardinal
 7791 | // tiles of a confirmed lower-shoreline waterfall face. No water edits.
 7884 | // v0.9017: Even base heights require up to two base units (one 16-Z land
 7885 | // step) at wet/dry bank joins to submerge the previously odd-height tips.
 7886 | // v0.9015: Remove waterline-height triangular land tips immediately beside a
 7887 | // constructed singular waterfall. This is NOT a global lake-bank flatten.
 7888 | // Only already-wet, owned, painted water-corridor tiles touching the newly
 7889 | // built approach/drop at the SAME water level are eligible. No original
 7890 | // water height or dry-bank terrain is touched. All proposed edits are cut-only.
 7926 |                     // Adjacent dry ground remains immutable. Limit any submerged
 7927 |                     // shoreline recession to a single 8-Z base step, with
 7928 |                     // no newly severe wet/dry shared-edge discontinuity.
 7929 |                     // Underwater wet/wet edges are optimized below.
 7933 |                         // Planned waterfall tiles are currently dry on the live
 7934 |                         // map, but will be WET when this action runs. Compare
 7935 |                         // against the virtual completion, not the old surface.
 7941 |                             // v0.9017: Up to one full 16-Z land step (two
 7942 |                             // base units) is necessary to avoid odd heights
 7943 |                             // while keeping the wet lip below the waterline.
 7944 |                             // The neighboring dry bank remains untouched.
 7955 |     // Strict safety budget. No automatic spreading to arbitrary lake banks.
 7979 |     // Small, bounded coordinate descent; all candidate options already have
 7980 |     // valid slopes, preserved water, no corner raises, and capped dry edges.
 8016 | // v0.9017: Final, selected-footprint-only terrain repair. Generate several
 8017 | // coordinated legal-slope proposals and select only whole groups whose final
 8018 | // shared edges are NO WORSE than the fully finished v0.9015 plan.
 8019 | // No tile's water, the waterfall faces, any scenery, or unselected terrain may
 8020 | // change. The strict edge guard applies to wet, dry, and shoreline joins.
 8040 |     // v0.9064: Permit only a tightly bounded dry shoulder directly next
 8041 |     // to selected, newly wetted mouth tiles. Never authorize outside wet
 8042 |     // tiles, waterfall faces, or remote hillsides.
 8059 |     // Include the underwater bed AND the adjoining selected dry bank: a
 8060 |     // wet-only optimizer cannot repair their common corners. Limit to seven
 8061 |     // Manhattan steps from an actual waterfall face, with a hard tile cap.
 8072 |             // Do not admit an unrelated dry plateau. Every dry candidate must
 8073 |             // border a staged, selected water-bearing reach within two tiles.
 8124 |     // Every edge touched by a proposed tile must be audited, including
 8125 |     // unmodified dry bank tiles. Different-water edges are deliberate water
 8126 |     // level boundaries and never used to drive an adjustment.
 8131 |         // Across waterfall faces, each physical boundary corner must stay
 8132 |         // exactly where the preceding construction pass put it.
 8161 |     // Every option and physical corner is immutable during this solve.
 8162 |     // Precompute the exact integer scores once for each ordered edge pair.
 8163 |     // The independent final audit continues to calculate mismatch directly.
 8208 |             // even when one isolated tile would initially look worse.
 8232 |         // Optimize coherent candidate GROUPS. A single tile cannot change
 8233 |         // when its three neighbors must move simultaneously to keep all the
 8234 |         // originally aligned edges intact.
 8253 |                 // A very large proposal is outside the bounded search; keep
 8254 |                 // its terrain completely unchanged rather than half-apply it.
 8297 |     // Final, complete audit before making even one change. This also guards
 8298 |     // against grouping/beam-search implementation errors.
 8325 | // v0.9018: Work-window acknowledgement must precede expensive layout and
 8326 | // corner planning; the original builder is intentionally retained as the core.
 8327 | // A short next-tick dispatch lets the UI paint before synchronous planning.
 8344 |             // A held-down button should never be the only progress feedback.
 8345 |             // Some older OpenRCT2 builds expose this as a read-only field.
 8355 | // v0.9050: Global waterfall churn option and corrected wizard layout.\n// v0.9049: Optional base-of-waterfall churn; decorative actions never alter terrain.
 8362 |     // Each falling face is recorded on the LOWER tile, with an edge pointing
 8363 |     // back to the upper river. 0/2 => X-axis flow (track dir 1);
 8364 |     // 1/3 => Y-axis flow (track dir 0).
 8385 |     // Authoritative lower-water lip tiles, before any visual expansions.
 8389 |     // v0.9054: Include diagonal upper-water contacts at a turning lip.
 8390 |     // Fill missing lower-water corner tiles at a turn in the falling lip.
 8391 |     // A corner must touch two existing churn tiles at right angles and
 8392 |     // border higher water on its other side. This prevents decorating
 8393 |     // ordinary pool edges or arbitrarily widening the falls.
 8411 |             // At a zig-zag corner the upper lip may touch the missing
 8412 |             // lower-water tile only diagonally. Requiring a cardinally
 8413 |             // adjacent upper-water tile excluded exactly those bends.
 8434 |     // v0.9055: Extend churn one tile past the ends of the falling lip.
 8435 |     // This is a bounded visual end-cap, not another waterfall face. Build
 8436 |     // candidates from the ORIGINAL lip and confirmed corner fills only;
 8437 |     // never extend from an extension, so this cannot spread indefinitely.
 8438 |     // Never grow an end-cap from an inferred corner: that was allowing
 8439 |     // decorative expansion to propagate two tiles beyond a real face.
 8444 |         // Move ALONG the lip, perpendicular to downstream flow.
 8453 |             // Only cap a true terminal: the candidate has exactly one
 8454 |             // lip neighbor along this lateral axis.
 8457 |             // A nearby upper pool or falling lip is required, so this
 8458 |             // doesn't put churn along unrelated lake shorelines.
 8479 |     // v0.9053: A drop taller than three waterfall scenery objects (>96 world Z)
 8480 |     // receives one additional churn row downstream. Preserve the original
 8481 |     // first row and corner fills; do not expand laterally into shore tiles.
 8482 |     // A second row may grow from an actual face or a verified corner,
 8483 |     // but NEVER from an end cap (which is already a lateral extension).
 8492 |         // Find the upper-water direction at the actual lip, then extend
 8493 |         // away from it. If a lip edge is unavailable (corner fill), infer
 8494 |         // from a directly adjacent higher-water tile instead.
 8510 |             // Prefer directions consistent with the local waterfall face.
 8525 |     // v0.9056 hard boundary: a churn tile must touch a REAL waterfall
 8526 |     // wall scenery tile, including diagonal corner contact. The former
 8527 |     // "near higher water within two tiles" test was only a heuristic and
 8528 |     // could extend churn beyond the waterfall itself.
 8542 |                         // A wall from a different vertical waterfall stage
 8543 |                         // must not qualify churn in this lower pool.
 8554 |     // v0.9068: Unified candidate planning. Terminal corners are included before
 8555 |     // orientation/elevation finalization, so every candidate uses the same path.
 8556 |     // Repair only a one-tile terminal corner notch. The full
 8557 |     // eight-neighbor wall scan in v0.9065 overfilled the pool. A notch
 8558 |     // requires an original falling-face tile on a cardinal side AND an
 8559 |     // independently validated corner-fill tile on a diagonal. It must
 8560 |     // touch upper water, and each original lip endpoint may contribute at
 8561 |     // most one such extra tile. No new candidate can seed another.
 8589 |     // Deterministic ordering and one completion per original endpoint.
 8601 |     // Corner tiles can have two perpendicular falling edges. Prefer the
 8602 |     // dominant orientation among neighboring faces (local flow).
 8611 |         // Confirm final water height after the terrain construction.
 8637 |         // Set the actual ride Main color scheme (index 0), including supports.
 8693 |             // Recheck against the LIVE map immediately before placement:
 8694 |             // the earlier candidate pass is only a planning filter.
 8713 |         // Name immediately after creation so later waterfalls can reuse it.
 8777 |             // The pending-click guard is needed only until this UI tick;
 8778 |             // synchronous test/game callbacks may finish construction before
 8779 |             // the dispatcher itself returns.
 8793 |                 // Synchronous callbacks can finish the last waterfall inside
 8794 |                 // this dispatcher. Keep the completion message up until its
 8795 |                 // own dismissal timer, instead of closing it immediately.
 8834 |     // Defense in depth: preview authorization is not a construction permit.
 8838 |     // Do a COMPLETE preflight before touching terrain or water.
 8849 |             // v0.867: Match the river's actual configured water-column depth.
 8850 |             // The old fixed 16-Z pool bed was one water increment too
 8851 |             // shallow in Test Case 01 (waterLevel=2), leaving an
 8852 |             // underwater shelf at every river/pool connection.
 8857 |             // Hard cap limits a malformed layout to no more than 40 baseHeight units per tile.
 8869 |         // Existing-water adjustments are planned only after new-bed blending,
 8870 |         // and are appended to the same verified terrain execution sequence.
 8874 |         // All final *flat* target bases are now known. Shape safe, entirely
 8875 |         // submerged midpoint rows before any landsetheight GameAction.
 8885 |     // v0.9017: All new shore-anchored terrain uses the standard 16-Z
 8886 |     // (two base-height unit) grid. The former odd (8-Z) tiles were a
 8887 |     // solver artifact, not required by the waterfall or water surface.
 8898 |     // Recheck against live water immediately before any terrain action.
 8899 |     // A plan validated at preview time is not permission to build if the
 8900 |     // river was subsequently edited.
 8927 |     // Waterfall scenery is also limited to the selected footprint.
 8939 |     // landsetheight.height is specified in the SAME height-step units as
 8940 |     // SurfaceElement.baseHeight, not world-Z. In v0.837 multiplying by eight
 8941 |     // caused catastrophic terrain changes. NEVER retry a mismatched write.
 8981 |                 // The action may also clear existing water. We have already
 8982 |                 // preflighted all intended tiles as dry and unoccupied.
 8997 |                     // Yield after verified groups: allow OpenRCT2 to redraw
 8998 |                     // the stage text without changing GameAction ordering.
 9006 |     // New corner styles are first queried on untouched terrain. If OpenRCT2
 9007 |     // rejects an orientation or height, stop without changing any tile.
 9008 |     // The normal per-action query/readback checks still run on execution.
 9051 |         // Direct water setters are already proven in river generation. The
 9052 |         // Water height uses world-Z quantized at 16-Z; landsetheight uses
 9053 |         // 8-Z baseHeight steps. Never pass a terrain-step count to waterHeight.
 9074 |     // Reuse the proven wall placement path, one action at a time.
 9082 |         // Decoration is non-critical: do not delay/undo verified terrain.
 9083 |         // Capture plan now, before the wizard advances to the next candidate.
 9113 |         // This measures when the host responds again, not when pixels were
 9114 |         // actually drawn. Never use it to trigger another construction action.
 9151 | // v0.850: Resolve enclosed raised painted islands against the VIRTUAL
 9152 | // river that the first planning pass would produce. No terrain GameActions
 9153 | // occur during this process. Only isolated elevated painted components
 9154 | // bordered on at least three sides by the same planned bed level qualify.
 9155 | // Elevated land connected to unselected hillside remains protected.
 9171 |         // Group only a connected raised FLAT plateau. Never absorb the
 9172 |         // sloped lips between two elevations: those are waterfall guides.
 9203 |         // All surrounding planned water must be at one flat level.
 9208 |         // The plateau cannot run into unpainted higher/sloped terrain.
 9209 |         // Paint holes are not silently bridged.
 9220 |         // v0.853: A plateau near another planned river at its OWN height
 9221 |         // is a waterfall source, not an isolated obstruction.  The earlier
 9222 |         // loop could consume the entire upper peninsula into the lower bed.
 9223 |         // Test both full riverbed sections and sloped transition lips; a
 9224 |         // sloped lip can sit between the preserved upper mouth and candidate.
 9241 |                         // Do not use the sloped lip ALONE as evidence of an
 9242 |                         // upper source: require an actual planned upper bed
 9243 |                         // nearby, even if it is three more tiles away.
 9254 |         // A very large raised area is not an isolated nuisance bump. Only
 9255 |         // short, genuinely enclosed islands should be auto-normalized.
 9268 | // Only river sections actually blocked by a downhill cliff present choices.
 9269 | // Every choice is local to this Build River operation, like the waterfall
 9270 | // construction wizard; nothing is saved as a global river bank preference.
 9336 | // v0.862 diagnostic-only snapshots. These routines never modify terrain.
 9349 |     // Audit the actual map only after every river section has completed.
 9366 |         // A raised, dry tile adjacent to lower wet terrain is a candidate,
 9367 |         // not proof of a bug; legitimate islands/banks can also match.
 9379 | // v0.9012 TEST: correct outer-bank join to untouched terrain, no widening.
 9380 | // The true physical terrain vertices are shared among all *affected* tiles.
 9381 | // Bank rings are distance-to-riverbed limits; corner elevations are calculated
 9382 | // first, then a legal OpenRCT2 base-height / slope mask is derived for each tile.
 9383 | // Unlike v0.9009 there is NO "unsupported => slope=0" fallback.
 9384 | // The repair footprint expands only along a remaining large perimeter seam.
 9386 | // SurfaceElement.slope bits and the action/physical-vertex corner order
 9387 | // differ by 180 degrees. The established legacy river planner explicitly
 9388 | // uses (corner+2)%4; apply the SAME rotation on both read and write.
 9426 |     // The original user scenario is a reach joining two existing water bodies.
 9427 |     // An open-ended stream against a hill must use the legacy branch.
 9431 |         // Water-join does not require a previously saved waterfall location.
 9432 |         // Draw direction is irrelevant: the higher lake feeds the lower lake.
 9444 |         // Never reserve an old waterfall coordinate strip: it has no bearing
 9445 |         // on the new shoreline and may no longer correspond to this selection.
 9453 |     // The painted full-width selection is the ONLY authorized terrain area.
 9454 |     // v0.9010 used a 37-tile search margin plus unrestricted repair growth:
 9455 |     // its zero-gap metric could be obtained by mutilating terrain far away.
 9458 |     // Hybrid-only lake mouths may need a narrower outer wet-bank ring.
 9459 |     // Keep the user's riverbed depth and waterfall settings unchanged.
 9493 |     // v0.9014: Reserve only the actual dry, painted bed frontier touching the
 9494 |     // EXISTING downstream water, never a stale saved-coordinate corridor.
 9495 |     // The rest of the new channel continues right to the downstream lake.
 9496 |     // The reserved tiles are filled by waterfall construction AFTER its
 9497 |     // source/face validation succeeds. This is a single-cell dry lip.
 9517 |     // Do not allow bank water to bypass the falling lip. River water extends
 9518 |     // beyond painted bed tiles across its inner bank rings: the older lip mask
 9519 |     // covered only painted bed, allowing a ring water tile to touch the lower
 9520 |     // lake directly without waterfall scenery. Protect the short *actual*
 9521 |     // lower-lake shoreline strip in the selected river cross-section too.
 9558 |     // A single fall joins upper water directly to the original lower lake.
 9559 |     // There is no artificial lower-water river section or old saved gap.
 9575 |         // Apply the bed-and-bank ceiling ONLY at vertices attached to the
 9576 |         // actual authorized footprint. Every vertex outside is immutable.
 9598 |         // Every shared vertex on the construction boundary belongs to an
 9599 |         // untouched outside tile. It MUST finish at that untouched height.
 9600 |         // If the original map had a pre-existing small discrepancy, choose
 9601 |         // the lower existing height so no old tile corner is raised.
 9613 |         // Keep any *pre-existing* cross-border height discrepancy exactly
 9614 |         // as it was. The planner is not authorized to change outside tiles,
 9615 |         // and forcing a lower outside height at the boundary could make an
 9616 |         // inside tile physically impossible. Matching the inside's original
 9617 |         // boundary vertex avoids creating a new crack in that situation.
 9634 |         // Propagate the minimum allowable height INWARD from the fixed
 9635 |         // perimeter. A slope can change by at most one height level across
 9636 |         // any pair of corners on one tile. The prior algorithm only lowered
 9637 |         // vertices, causing its final ring to stop BELOW the untouched plain.
 9658 |         // Enforce legal tile slopes while keeping perimeter anchors fixed.
 9659 |         // Two opposite high corners are a checkerboard saddle; resolve by
 9660 |         // lowering a flexible high corner or raising a flexible low corner
 9661 |         // no higher than its ORIGINAL elevation.
 9671 |                     // Prefer bringing a high corner down, unless its fixed
 9672 |                     // boundary or required lower bound forbids doing so.
 9775 |             // Only broaden the zone where a real cliff remains. Never widen
 9776 |             // the entire ring and never cross an incompatible water level.
 9799 |             // Hybrid-only downstream shoreline: on an OUTER BANK tile,
 9800 |             // water should not reach a terrain corner exposed at the nominal
 9801 |             // waterline. Such cells are dry, sloped shoreline, not pool water.
 9802 |             // Painted bed tiles and pre-existing water are always protected.
 9803 |             // The shared-corner terrain solve itself remains unchanged.
 9823 |         // These exact painted-bed lip cells MUST be constructed by the
 9824 |         // waterfall phase. They must never silently remain a dry river gap.
 9859 |         // Validate EVERY tile before editing ANYTHING.
 9890 |         // Lowering the underwater terrain must NEVER change any preexisting
 9891 |         // water level, including when the terrain API itself normalizes data.
 9911 | // v0.9027: An already-watered river and a newly built river can overlap in
 9912 | // space yet leave a narrow DRY finger between their same-level wet banks.
 9913 | // The standard old shoreline passes do not touch this finger if it is OUTSIDE
 9914 | // the painted/full-width selection. Pure corner smoothing cannot fix a hole in
 9915 | // the *water footprint*. Propose only short (one/two-cell) orthogonal bridges
 9916 | // between ORIGINAL wet water and NEW wet water in the accepted construction.
 9917 | // Any dry cells beyond the highlighted footprint require explicit approval.
 9918 | // This is intentionally separate from the fast flat-river constructor and
 9919 | // from the direct wet-to-wet sheer-cliff scenery builder.
 9936 |             // The second bank must have become wet DURING THIS BUILD and
 9937 |             // must lie inside the user's selected full-width footprint.
 9948 |                 // Never bridge across a side of a different-height waterway
 9949 |                 // or a deliberate vertical waterfall lip.
 9967 |     // A join crossing a major unpainted hillside is NOT an automatic
 9968 |     // expansion. There are at most eight additional tiles per build.
 9970 |     // Reject disconnected holes: the tiny extension must be a single patch.
 9982 | // v0.9027: Once a small bridge was approved, align nearby NEW wet bank
 9983 | // corners against one another. Do not edit originally wet river surfaces,
 9984 | // dry land, any different-water contact, or outside-highlight tiles. Every
 9985 | // local edge must stay the same or improve; on failure restore the batch.
10047 |                     // Cannot trust partial writes. Restore ALL changed new
10048 |                     // bank tiles, never the confirmed bridge or prior river.
10090 |             // All edits are preflight-verified together. A failure restores
10091 |             // EVERY tile, including a tile whose water setter failed.
10105 |     // Geometry is reconciled only AFTER the confirmed wet connection exists.
10106 |     // Original riverbed and the waterfall lip stay immutable.
10113 | // v0.9030: find one narrow row of dry riverbank that separates the two
10114 | // already-wet arms immediately behind the proposed junction bridge.
10115 | // Only original approved bridge cells count as the inward wet border; never
10116 | // recursively flood upstream, widen a river indefinitely, or touch a cliff.
10136 |     // Scan only bounded 1-3-cell dry runs. Their ends must be original wet
10137 |     // water, their inward side must ALREADY be a bridge or water for each cell,
10138 |     // and their outward side must remain dry. This removes the one-cell inner
10139 |     // bank tongue while retaining the original outer shoreline and cliff lip.
10174 | // v0.9030: grade the immediately OUTER, dry shoulder of an approved
10175 | // one-row shoreline bridge to the upper waterline, with flat legal profiles.
10176 | // A high dry ridge behind the newly wet row otherwise leaves triangular
10177 | // grass/rock wedges even after the water footprint is connected.
10216 | // v0.9030: A new riverbank tile can become a one-tile water spur beside
10217 | // an otherwise intact cliff. This is not a waterfall face: it was originally
10218 | // dry, was NOT painted as riverbed and has only one same-level wet neighbor.
10219 | // Restore its PRE-CONSTRUCTION dry surface in the same all-or-none transaction.
10238 |             // An upper-water lip feeding a lower pool must not be trimmed.
10239 |             // The new tip's original dry terrain must have been altered by
10240 |             // the current build, otherwise it might belong to another feature.
10252 | // v0.9028: Coordinate an overlapping same-water river junction as a shared
10253 | // physical-corner surface. This is a *proposal* (no map writes). New dry land
10254 | // outside the painted corridor is previewed and requires explicit approval.
10255 | // The complete proposal, including the short wet bridge, is transactional.
10276 |     // Trace only the connected same-height water affected by the approved bridge.
10277 |     // This is deliberately not the entire park's water system.
10310 |         // Protect both sides of every deliberate terrain cliff or different-Z
10311 |         // waterfall edge, even when that neighbor contains no water.
10326 |     // Strip cells touching an immovable, internally contradictory cliff
10327 |     // anchor. Those corners cannot be represented by one continuous vertex:
10328 |     // leaving them alone preserves the deliberate sheer waterfall face.
10354 |     // A shared corner belongs to up to four cells; outside-scope cells are
10355 |     // immovable boundary anchors. For inside corners, use the midpoint of
10356 |     // the existing physical elevations, snapped to the legal even grid.
10378 |             // A cliff can have two intentionally different elevations at the
10379 |             // same world XY vertex; never try to reconcile such an anchor.
10397 |     // Relax one cell's four corners together. Individual tile moves were the
10398 |     // reason v0.9026 failed; never commit a partially coordinated profile.
10418 |                 // Resolve impossible opposing-corner arrangements by lowering
10419 |                 // the smallest number of unconstrained raised vertices.
10433 |         // No new waterline-height tips; never excavate dry land below the
10434 |         // shallow bank floor, and never raise wet terrain out of the river.
10445 |     // Independently audit the whole proposal against the real pre-build
10446 |     // terrace, excluding original cliff faces but including every wet/dry
10447 |     // edge in and immediately around the corrected region.
10489 |     // At a fixed boundary a coordinated interior proposal can still create a
10490 |     // hard lip. Prune the least useful conflicting changes as WHOLE tile edits
10491 |     // and re-audit the ENTIRE junction. No partially corrected cell is written.
10517 | // v0.9030: Final physical-corner finishing pass for overlapping rivers.
10518 | // The previous shoreline auditor used raw slope bits, although the game
10519 | // stores them 180 degrees away from the physical-corner indexing.  Score
10520 | // actual physical corners, permit controlled reshaping of an earlier river
10521 | // INSIDE the current painted footprint, and grade dry bank rings together.
10522 | // This is ONLY a proposal. The normal explicit approval, stale-preview,
10523 | // independent final audit and all-or-nothing rollback remain in force.
10531 |     // Model the complete v0.9030 bridge/shoreline proposal BEFORE any writes.
10549 |         // Keep forced water-bridge and fixed shoreline shoulder profiles.
10562 |         // Normalize edge direction: the physical-corner pairs are for +X/+Y.
10563 |         // Using +X pairs against a -X neighbor reverses which corners meet.
10577 |     // All candidates are within 15 tiles of the actual approved gap, not
10578 |     // the entire river/park. Original wet water is eligible only when also
10579 |     // part of the CURRENT full-width highlighted footprint.
10606 |     // Evaluate each edge once. Keep original cliffs exactly as they are.
10665 |     // Merge the refinement with the original transactional plan; keep
10666 |     // original map readback values for preflight and rollback.
10701 | // v0.9031: A narrowly gated, reference-calibrated junction finish. The user
10702 | // supplied both the imperfect v0.9030 PARK and the manually corrected PARK.
10703 | // Their actual differences establish an exact legal terrain/water target for
10704 | // this one TYPE of upper-river overlap. Never apply the learned stencil unless
10705 | // the full post-plan topology and independent sentinels match. The offsets are
10706 | // relative to the detected bridge, not hard-coded park coordinates. Unmatched
10707 | // junctions retain the existing general planner (no speculative edits).
10725 |     // The shared-water bridge may have been mirrored/shifted by the user.
10726 |     // Only translation is calibrated here; no untested rotated assumptions.
10754 |     // The reference changes four shoreline classes at once: closing a shallow
10755 |     // three-tile dry notch, trimming five newly-created wet-bank tips, and
10756 |     // aligning the adjacent physical corner profiles. Never extrapolate this
10757 |     // fixed specimen to a different cliff or water-level arrangement.
10820 |     // The approval dialog may remain open while the user interacts with the
10821 |     // park. Recompute the full mesh and refuse a stale plan before any writes.
10846 |     // v0.9030: This is a separate, FINAL footprint-wide safety gate.
10847 |     // The v0.9028 local mesh audit could score highly while missing changes
10848 |     // at the new waterline or at the restored spur's original cliff. Audit
10849 |     // the exact transactional BEFORE/AFTER state of every affected edge.
10884 |                 // A shoreline bank corner exactly AT the waterline is legal
10885 |                 // (the corrected reference uses this on its dry-facing edge).
10886 |                 // Only corners ABOVE water height risk exposed interior grass.
10971 |         // The original river has already been constructed. Do not apply an
10972 |         // incomplete 3-tile bridge without its surrounding aligned banks.
11027 | // v0.9032: construct a shared physical-vertex mesh for each independent
11028 | // sheer-cliff terrace BEFORE ordinary sections are applied. No reference
11029 | // stencil, absolute coordinates or test-name conditions. Each original wet
11030 | // tile keeps its water height; the untouched land collar anchors the banks.
11045 |     // This path is intentionally reserved for actual separate terraces, not
11046 |     // the sloped waterfall cases already handled by the established join.
11047 |     // The two-mouth/multi-elevation case is a new constructor class. Preserve
11048 |     // the earlier accepted single-mouth and sloped-waterfall paths.
11058 |     // Assign original tiles to the terrace they physically belong to.
11059 |     // Water level is a stronger anchor than a lowered surface height.
11070 |     // Confirm all transitions between distinct terraces in the PAINTED bed
11071 |     // occur at real original cliff edges, not a smooth hillside.
11079 |     // Keep all selected old water, including shoreline corners. New dry
11080 |     // painted bed cells are seeds even when the old shoreline had a slope.
11085 |         // Do not flatten a high intervening hillside or an unaccepted section.
11101 |                 // Original selected wet floor may be deeper than the new bed.
11106 |         // Only modify vertices within the selected bed's bank reach; the
11107 |         // outermost contour and all foreign terraces are immutable.
11113 |             // A single field per terrace, clipped to the existing surface.
11118 |         // Add complete tile-corner adjacency (including diagonals). Values
11119 |         // can differ by at most one normal slope level within one tile.
11123 |         // Raise the lower bound inward from untouched boundary vertices.
11160 |             // Never flood a new dry fringe unless it is either painted bed
11161 |             // or joins a selected contour below its terrace's waterline.
11169 |         // Independent edge audit: check the real physical corners, not a
11170 |         // per-tile aggregate score. All original non-cliff edges touched by
11171 |         // the mesh must match exactly; original cliffs are not welded.
11197 |                 // A genuine original cliff may change height when its two
11198 |                 // riverbeds are cut, but its facing and dividing line must
11199 |                 // remain. Never turn an old cliff into a new opposite drop.
11213 |     // Derive waterfall mouths from final connected water regions rather
11214 |     // than obsolete dry-section bounds. Every painted tile is included,
11215 |     // even when it was an existing submerged or sloped bank tile.
11239 |     // Reuse the direct-water transaction; all changes are within highlight
11240 |     // and no original water is removed. Check readback of all heights.
11267 |         // Recheck every final surface after the entire transaction, so any
11268 |         // engine-side change that occurs during a later setter is detected.
11368 | // v0.9038 EXPERIMENTAL: route-relative water contacts; never fixed test coordinates.
11369 | // Each water contact owns a short RJ mouth. The dry river and waterfalls are
11370 | // constructed first; both RJ endpoints then exist as real, connected water.
11448 | // v0.9044: Round a concave lake/river mouth at a SINGLE shared grid vertex.
11449 | // A new wet river cell and an original wet lake cell may meet at right angles
11450 | // around a high, selected dry shore corner. Lowering a whole tile creates a
11451 | // crack, and flooding its old surface creates a hole. Instead, lower the one
11452 | // common vertex across its four physical owners. Every OTHER vertex remains
11453 | // exactly unchanged, so outside-bank edges and lake levels are preserved.
11470 |         // A legal OpenRCT2 surface has either a normal slope or a three-
11471 |         // corner steep slope. Never raise ANY of its original four corners.
11486 |         // The search is exact in the four physical corners. Prefer the less
11487 |         // steep representation when two profiles happen to be equivalent.
11493 |         // This cosmetic operation belongs only to the downstream lake mouth.
11494 |         // Upstream mouths, waterfalls, and ordinary RJ construction stay intact.
11501 |             // Require a PERPENDICULAR pair: one original wet lake tile and one
11502 |             // newly wetted, same-height river tile, not just two lake edges.
11537 |                 // Do not flood a new bank corner next to another water level.
11580 | // v0.9045: A mouth-corner patch can leave a newly wetted shore tile
11581 | // with a steep, exposed corner ABOVE its water surface. Such a corner still
11582 | // draws as a triangular dry spit and makes the mouth look unchanged. Reduce
11583 | // only that protruding shared vertex, on all four owner tiles atomically.
11584 | // Do not touch original water, waterfall faces, or tiles outside the
11585 | // participating RJ mouth's bounded, owned terrain footprint.
11614 |             // Only investigate NEW wet-bank cells that connect to real, original water.
11663 | // v0.9045: finish a short, dry shoreline tongue between already joined
11664 | // river water and an existing lake. The previous one-vertex repair left the
11665 | // neighbouring dry bank intact, visibly retaining a pointed peninsula.
11666 | // This is an exact local wet-to-wet bridge with a two-row graded dry bank.
11667 | // It is deliberately conservative: the surrounding source slopes must match
11668 | // the terrain motif, every affected tile must be owned and surface-only,
11669 | // the exterior apron can extend at most 2 cells beyond the RJ mouth mask,
11670 | // all shared-edge errors must not worsen, and original water is immutable.
11678 |         // u,v, old base relative to lake water terrain units, old slope,
11679 |         // old wet, new base relative, new slope, new wet
11748 |                     // Three source-water tiles must be original lake water.
11749 |                     // The far end of the dry tongue must also meet original lake water.
11814 | // v0.9046: wet-to-wet mouth peninsula repair. The underlying OpenRCT2 park
11815 | // exposed three DRY shore tiles below the adjoining water level, despite a
11816 | // passing terrain-edge audit. Reconnect the enclosing water, regrade the
11817 | // two adjacent dry-bank rows, and prevent wet corners above the waterline.
11818 | // The local motif was solved as an exact shared-corner constraint system.
11819 | // Match every existing tile and unchanged lake-water anchor, then rotate or
11820 | // reflect its complete profile. No coordinate or park-specific assumptions.
11821 | // v0.9047: Near-mouth bank shoulder. The v0.9046 connected-lake repair
11822 | // fixed the submerged dry peninsula but stopped before the upstream edge.
11823 | // Regrade only the two remaining dry points, plus the five shared-corner
11824 | // supports, when all seven existing profiles match the proven local motif.
11825 | // Anchor/direction come from the successful v0.9046 local join; no fixed
11826 | // coordinates. Strict selection ownership, same-level water and seam audits.
11847 |     // Read all neighboring corner values before modifying a single tile.
11882 | // v0.9048: Lower shared underwater crest corners that reach the waterline
11883 | // INSIDE a completed, guarded hybrid downstream join. Never change water
11884 | // levels or a shoreline vertex incident to dry land. All four owner tiles
11885 | // must already be wet at the same elevation; no hardcoded park coordinates.
11888 |     // The existing registered lake-mouth and its selected collar are the
11889 |     // only candidates. A radius in tile units follows the rotated mouth.
12042 |                     // Every adjacent shared edge must remain no worse than
12043 |                     // its actual source state, including all fixed neighbours.
12122 |     // v0.9012: Strict water-join and outer bank seam safety: physical slopes rotated correctly;
12123 |     // NO excavation beyond the user-selected full-width river footprint.
12125 |         // This mask is cached for the waterfall wizard. Test-case replay can
12126 |         // change the selection without rebuilding the waterfall candidate list.
12127 |         // Always invalidate the cache BEFORE deriving the construction scope.
12138 |                 // TEST-ONLY opt-in. A complex multi-elevation lake-to-lake
12139 |                 // route can be partially constructed by the legacy river
12140 |                 // branch, but it is NOT guaranteed to produce aligned banks.
12141 |                 // Never make this fallback the default for ordinary parks.
12176 |                         // Pass the successful water-join shoreline connection
12177 |                         // to the waterfall planner, rather than rebuilding
12178 |                         // from a stale saved guide axis / old lip location.
12225 |     // Ownership is filtered at rasterization, so neither bed nor bank
12226 |     // planners can claim non-owned tiles. Count excluded centerline samples.
12231 |     // Only supplement non-painted cells of a fully enclosed detected feature
12232 |     // when they directly touch an already normalized, painted cell at the
12233 |     // same target elevation. Never enlarge into an external hillside.
12255 |     // Each iteration adds at least one distinct painted tile, or terminates.
12256 |     // Work on the in-memory surface preflight, never issue GameActions here.
12272 |         // Never commit a virtual change that leaves the river without a plan.
12302 |     // Ask only about cliff-edge sections that the existing bank algorithm
12303 |     // would otherwise reject. All decisions are made before terrain actions.
12310 |     // A Preserve Land decision can leave normalized bump tiles in an
12311 |     // omitted section. Restore those; normalization is authorized only in
12312 |     // actual constructed riverbed tiles.
12341 |     // v0.9032: Build all terraces against the original surface rather than
12342 |     // excavating individual dry sections and wrestling with their banks later.
12343 |     // Never bypass an explicit spillover decision or a changed bump preflight.
12400 |             // Finish selected dry shoreline crossings after the ordinary
12401 |             // channel is built, then expose lake mouths to waterfall analysis.
12405 |             // v0.9008: The original underwater lake floor and the new bed were
12406 |             // considered together BEFORE the ordinary riverbank was built.
12407 |             // Replace the entire legacy shoreline repair sequence when the
12408 |             // coordinated, bounded joint mesh passes its full-edge audit.
12425 |             // v0.881 replaces the independently planned one-tile underwater
12426 |             // ramps: those introduced 4-6 base-unit cliffs on neighboring wet
12427 |             // tiles. Use one coordinated, audited and transactional patch.
12428 |             // Before/after audits let RJTC01 and RJTC02 prove whether the
12429 |             // change actually removes large gaps in the finished shore.
12438 |             // v0.9003: Retire the v0.899 and v0.9001 trial-and-error
12439 |             // shoreline optimizers for this experiment. Both scored candidate
12440 |             // tile patches but produced no visible correction in RJTC01.
12451 |             // v0.879 ridge excavation remains disabled while the joint
12452 |             // shoreline mesh is verified. It produced sawtooth vertical faces.
12453 |             // v0.9027: If overlapping rivers leave a narrow DRY gap outside
12454 |             // the selected footprint, ask before constructing a short bridge.
12455 |             // Continue waterfall detection only after the decision finishes.
12464 |             // Existing lake mouths are virtual protected sections. Their
12465 |             // waterfall water height is derived from the actual lake surface.
12472 |                 // Keep the waterfall wizard's own candidate highlighting while
12473 |                 // unfinished waterfalls require an interactive preview.
12512 |         // User cancelled the spillover review; restore virtual bump changes.
12526 |     // A refresh must never reopen a window the user deliberately closed.
12636 |             // Only the active stroke is sampled on mouse movement. Completed
12637 |             // riverbed and bank tiles remain visible from the cache.
12670 | // v0.9024: A successful river build retires its preview, including any
12671 | // still-active drawing tool. Keep route coordinates and saved test settings
12672 | // intact, so a test case can be saved/reloaded independently of highlighting.
12678 |         // Some builds start without a saved prior selection (for example a
12679 |         // programmatically loaded test case). Clear only that leftover preview.
12685 |     // An explicit edit, drawing gesture or test-case load re-enables preview.
12784 |             // Keep points from earlier drags. Each new gesture extends the same route.
12790 |             // Ignore off-map/invalid coordinates, but retain the last valid point.
12807 |                 // Mouse-up happened outside the map: finish at the last valid location.
12814 |             // Leave drawing enabled so the next mouse drag appends another section.
12815 |             // The user ends drawing by clicking Generate River.
12823 |             // Cancelling the drawing tool after a successful build must not
12824 |             // re-create the highlighted path from this delayed finish event.
12977 | // Read-only singular waterfall plan. Detect adjacent water edges, not nearest-water tiles.
12993 | // OpenRCT2 corner bits: NW=2, NE=4, SE=8, SW=1.
12994 | // Evaluate the shared edge on BOTH river tiles, without modifying terrain.
12995 | // The opposite pair must be submerged if either facing corner reaches the
12996 | // waterline; this rejects triangular shoreline intrusions anywhere along
12997 | // the boundary, not merely at its ends.
13073 |     // Each pair is two edge-adjacent water tiles at different elevations.
13074 |     // The wall is proposed on the high-side tile, facing the low-side tile.
13103 |     // Join water-boundary edges by their geometric tile-corner endpoints.
13104 |     // Unlike v0.63, turning a corner does not break a connected waterfall.
13178 | // v0.65: read-only, terrain-independent stepped-waterfall geometry survey.
13179 | // No map actions. Existing v0.64 direct-edge placement remains unchanged.
13181 | // v0.73: analysis diagnostics. These functions do not alter park data.
13188 | // v0.76 workflow: null=pending, true=passed, false=failed.
13208 |     // Update status before invoking the planner so silent failures are visible.
13275 |     // Do not assume the two river levels are the highest/lowest in the survey.
13276 |     // Determine connected water bodies first, then select distinct bodies nearest
13277 |     // opposite guide endpoints (either drawing direction is accepted).
13278 |     // Flood-fill distinct connected bodies, independently at each elevation.
13314 |     // Guides mark an approximate construction corridor, not necessarily the
13315 |     // water tiles themselves. Score pairs by proximity to BOTH guide ends and
13316 |     // the entire guide, without imposing the old arbitrary 6-tile cutoff.
13317 |     // A pair must still contain two distinct water levels.
13365 |     // Centerline interpolates between the two mouths; do not let an arbitrary
13366 |     // raised ridge or closest-pair crossing choose the waterfall's orientation.
13376 |         // Direct-adjacent rivers are valid: offer a one-drop connection.
13382 |     // v0.71: candidate-based connected-region planner.  All waterfall designs
13383 |     // share one model: N drops and N-1 pools (including N=1).
13384 |     // A drop is a FACE between water regions; its wall tile can be part of
13385 |     // the downstream pool. This is intentional, not a conflicting footprint.
13393 |     // The longitudinal mouth separation, not dry-centerline length, is the
13394 |     // available sequence of drop faces. A one-tile pool may share its first
13395 |     // tile with its upstream waterfall face.
13397 |     // Directly abutting water bodies: verify each facing edge against both
13398 |     // connected water-body sets, then build on the LOWER tile, as validated
13399 |     // by the v0.63-v0.64 four-direction scenery tests. Do not use the guide
13400 |     // endpoints to infer wall orientation.
13412 |                 // Require actual surveyed water on both sides at the expected heights.
13472 |         // Validate the selected chain too (the closest group may differ).
13483 |         // Check both sides of every shared edge, including interior gaps.
13484 |         // Exclude obstructed edges; never terraform the existing riverbanks.
13504 |         // The remaining eligible edges need not be contiguous; a sloped bank
13505 |         // may interrupt an otherwise valid zigzag waterfall boundary.
13521 |     // Width of the contiguous water cross-section at the detected mouth.
13522 |     // This helper was accidentally omitted from v0.71-v0.73, causing the
13523 |     // planner to throw immediately after finding candidate endpoint pairs.
13555 |                 // Bias the final drop taller, preserving the total height.
13562 |         // Correct any rounding drift (or a deliberately uneven allocation).
13570 |             // Strictly increasing positions whenever longitudinal space allows.
13618 |     // Offer single drop as a universal alternative, plus other arrangements
13619 |     // where there is sufficient longitudinal separation for pool regions.
13671 |         // Position the entire pool cross-section to contain both faces.
13672 |         // Extra width is distributed around their combined footprint.
13733 |                     // A receiving pool must contain the complete upstream drop.
13743 |                     // Recreate only when the selected width has been corrected.
13760 | // v0.75 first construction experiment. Strict preflight before touching the park.
13761 | // This intentionally requires a saved test park and a single-player session.
13769 |     // Verified OpenRCT2 scripting API: cheats.disableClearanceChecks.
13770 |     // Never change the user's cheat setting automatically.
13793 |     // Recheck BOTH banks before any construction changes. No shoreline edits.
13803 |     // Pools are the only tiles terraformed in this initial construction pass.
13804 |     // Existing river water is never changed. Conflicting pool elevations abort.
13830 |     // A drop is placed on the downstream side of its tile. The wall is
13831 |     // vertically stacked with the final piece allowed to overlap the others.
13842 |             // Build complete visible coverage from the receiving waterline to
13843 |             // the feeding waterline. A wall sprite is 32 world-Z high.
13844 |             // Place full-height pieces upward, then overlap the final piece
13845 |             // at (upper - 32) only when the drop height is not a multiple
13846 |             // of 32. Crucially, do NOT lower the topmost piece blindly:
13847 |             // doing so leaves a 16-Z gap for exact 32-Z multiples (64-Z
13848 |             // drops), as seen in v0.81. The 80-Z first drop already had
13849 |             // the correct effective levels [lower, lower+32, upper-32].
13870 |     // Wall placement on tiles with existing upper-level water may require
13871 |     // a different boundary orientation; do not risk modifying existing rivers.
13882 |     // Terrain/water changes are applied only after the entire preflight succeeds.
13883 |     // Roll back the pool edits if any direct setter fails.
13897 |         // No unverified rollback: v0.837 showed that a failed setter may
13898 |         // corrupt a second tile when reused during restoration.
14009 |     // Four in-game validated direction mappings from v0.63.
14010 |     // Each segment is oriented independently, including corner turns.
14095 |         // Recreate the window to rebuild its page widgets, but keep the user's
14096 |         // chosen screen position instead of snapping back to the default.
14107 |     // Reopen on the next tick; the close monitor runs much less frequently.
14108 |     // This keeps tab changes from being treated as a user closing the window.
14142 | // v0.833: Persistent, pre-construction selection fixture (one reusable slot).
14143 | // This intentionally saves route input, not generated terrain or highlight output.
14145 | // Named fixtures live in shared storage, independent of terrain and park save files.
14152 |     // Preserve the original one-slot fixture without requiring the user to back up anything.
14171 |         // If the waterfall wizard is no longer active, retain the current
14172 |         // test-run settings from the last detected candidates.
14197 |     // Ensure the legacy selection is imported before any new case is created.
14204 |         // Older OpenRCT2 builds: a standard text input dialog is unavailable.
14221 |             // Read the live widget value rather than relying solely on its
14222 |             // onChange event; OpenRCT2 versions can differ in event timing.
14291 |         // Both storage and route input can be valid even if the rendered
14292 |         // footprint contains no owned tiles. Report that situation explicitly.
14364 |     // An even number of tile rows cannot be centred on a line through tile centres.
14365 |     // Shift the working centreline half a tile to the left of its direction so the
14366 |     // requested even width occupies exactly that many rows on straight sections.
14381 | // Only tiles near each segment can satisfy the original distance predicate.
14382 | // The geometry mask contains no map state; ownership/slope are read live in
14383 | // the original row-major order. A conservative extra tile beyond the radius
14384 | // keeps floating-point boundary cases inside the exact legacy predicate.
14439 | // Apply water to the selected cross-section in one synchronous map pass where
14440 | // direct map mutation is permitted. The SurfaceElement setter invalidates its
14441 | // tile. Tiles with other elements/litter use the original GameAction so its
14442 | // clearance, track, ownership, and cleanup behavior is retained.
14462 |             // Litter is an entity rather than a tile element. Preserve the
14463 |             // WaterSetHeightAction cleanup path on tiles containing litter.
14478 |                 // Match WaterSetHeightAction::Execute units and semantics:
14479 |                 // action height is in 8-unit steps; the element stores world Z.
14487 |             // If the direct setter is unavailable on this tile, use the
14488 |             // validated GameAction path instead.
14555 |                 // At the open ends, the outward direction is along the river
14556 |                 // rather than sideways across it. This gives the end caps slopes too.
14566 |     // nx/ny point from the bank tile toward the river centreline.
14567 |     // This is the edge-index mapping used by v0.15 and confirmed by the
14568 |     // in-game diagnostic: edge 0 lowers Left+Top, 1 Top+Right,
14569 |     // 2 Right+Bottom, and 3 Bottom+Left in the user's isometric view.
14577 |     // A direction near a map diagonal points toward one tile corner. Use a
14578 |     // single-corner action there instead of forcing a two-corner edge slope.
14579 |     // Directions nearer a map axis continue to use the tested edge actions.
14584 |         // Map corner selection: 0=N, 1=E, 2=S, 3=W. In the tested
14585 |         // isometric view these appear as Left, Top, Right, Bottom respectively.
14597 |     // getNearestLineInfo stores the vector from the closest point on the
14598 |     // continuous centreline to this tile as the difference (ex, ey).
14599 |     // Negating it points back toward the river centreline. This avoids snapping
14600 |     // the bank direction to whichever sampled path tile happens to be nearest.
14615 |     // Use the original tiles captured during mouse dragging as the reference.
14616 |     // Do not use the smoothed centreline or newly-created bank tiles here.
14634 |     // If a captured path point falls in this tile, fall back to the nearest
14635 |     // continuous centreline direction so the bank still has an outward side.
14643 |         // Diagonal relationship: raise only the one corner furthest from the path.
14652 |     // Horizontal/vertical relationship: raise the two corners on the far edge.
14653 |     // Edge mapping is based on the user's in-game diagnostic results.
14684 |             // Sloped terrain marks the edge of this river's construction area.
14685 |             // Do not modify it and do not use it as a route into terrain beyond it.
14713 |     // River Bed Width describes only the flat lowered channel. Keep every
14714 |     // selected bed tile flat and create the complete slope outside it.
14719 |     // Add one outward bank ring per depth level. The first ring is adjacent
14720 |     // to the bed; later rings continue the slope until it reaches original
14721 |     // ground. Bank starting elevations are calculated from their final corner
14722 |     // targets later, then lowered in grouped batches before corner shaping.
14745 |                     // Stop this bank branch at a slope. Never cross a slope
14746 |                     // to reach a separate flat terrace beyond it.
14786 |     // Tiles outside the selected bed width form the complete bank slope.
14787 |     // Their exact lowering depth is calculated after shared corner targets
14788 |     // have been propagated through the bank rings.
14838 |                     // A matching X interval can reappear after a missing row.
14839 |                     // It is NOT contiguous with the old rectangle: finalize
14840 |                     // the earlier rectangle before reusing the same key.
14841 |                     // Otherwise nextActive[intervalKey] silently replaces
14842 |                     // active[intervalKey], dropping its earlier corner actions.
14864 |     // OpenRCT2 corner actions are ordered North, East, South, West.
14865 |     // Map tile coordinates project isometrically: the four physical vertices
14866 |     // are N=(x,y), E=(x,y+1), S=(x+1,y+1), W=(x+1,y).
14867 |     // This makes N/E share the x- edge, E/S share y+, S/W share x+,
14868 |     // and W/N share y-. Keep each physical vertex under one shared key.
14883 | // v0.9023: A fast, transactional counterpart to the legacy GameAction
14884 | // sequence. The old bank-ring algorithm still owns ALL geometry decisions.
14885 | // We only encode its final shared vertex heights as legal RCT2 surfaces.
14886 | // No approximate slopes, extrapolation, or changes to water/lake tiles.
14929 |         // Entity litter is not a map element; changing the terrain directly
14930 |         // would bypass the GameAction's normal litter handling. Match the
14931 |         // safety preflight used by the existing direct-water batch.
15000 |     // First calculate the final bank corner targets. Lowering is assembled
15001 |     // afterward so each bank tile starts at its own final minimum corner height.
15004 |     // Grow the bank outward from all flat-bottom tiles. A map vertex
15005 |     // is stored only once, so every tile that touches it inherits the same
15006 |     // height automatically. This is the key to avoiding cracks at bends.
15044 |             // Give each outward ring a consistent target elevation rather
15045 |             // than allowing tile processing order to make a straight bank
15046 |             // climb progressively. Each ring rises one terrain increment,
15047 |             // capped at the original surrounding-ground height.
15071 |             // OpenRCT2 does not treat repeated corner raises as independent.
15072 |             // A second raise of one corner creates a steep shape and raises
15073 |             // its two adjacent corners automatically. Build that known shape
15074 |             // explicitly instead of issuing repeated raises to all corners.
15092 |             // The bank tile will be lowered directly to minTarget before any
15093 |             // corner shaping. This replaces the old full-depth lowering plus
15094 |             // per-tile uniform raises with grouped, target-specific lowering.
15111 |                             // The v0.28 test showed the resulting slope 180 degrees
15112 |                             // opposite the target. Apply the opposite corner action.
15137 |                     // This is the exact steep pattern confirmed in-game:
15138 |                     // raise the high corner twice; OpenRCT2 raises its two
15139 |                     // adjacent corners automatically on the second action.
15153 |                     // Some shared-corner combinations are not the single
15154 |                     // canonical steep pattern above. Do not reject the entire
15155 |                     // river before it starts. Apply the required corner raises
15156 |                     // in descending target-height order and let OpenRCT2
15157 |                     // normalize each intermediate shape. This is deliberately
15158 |                     // an experimental fallback: in-game results will tell us
15159 |                     // which additional transition patterns need explicit rules.
15179 |                 // buildRectGroups() consumes item.x/item.y. Keep those
15180 |                 // canonical grouping coordinates alongside tileX/tileY,
15181 |                 // which are retained for diagnostics and coverage reporting.
15198 |         // Group only within one ring and one adjacency pass. The action-step
15199 |         // key preserves each tile's own sequence (step 0 before step 1, etc.).
15200 |         // Rectangles contain only tiles requesting the same action at the same
15201 |         // step; no target-height or corner-selection calculations are changed.
15205 |         // All tiles must complete step N before any tile advances to step N+1.
15206 |         // This is essential for tiles whose shape requires repeated raises.
15227 |     // Each outward ring has two passes. First process tiles sharing an edge
15228 |     // with the already-built area. Then process diagonal-only tiles, allowing
15229 |     // them to inherit heights from the edge tiles completed in the first pass.
15248 |             // A drawn river does not have to be a closed loop or a single
15249 |             // perfectly connected tile component. If the selected footprint
15250 |             // contains a separate component (for example around a tight bend
15251 |             // or an imperfectly joined path segment), seed its first tile at
15252 |             // the flat-bed height and continue growing that component outward.
15253 |             // This avoids rejecting open-ended and multi-segment rivers.
15269 |         // Continue until every planned bank tile has been assigned a ring.
15274 |     // Lower every tile by the exact number of increments it needs, but group
15275 |     // by pass threshold instead of exact final depth. On pass 1, include every
15276 |     // tile needing at least one lowering step; on pass 2, include every tile
15277 |     // needing at least two, and so on. This lets adjacent bed/bank tiles with
15278 |     // different total depths share the same rectangular GameAction while
15279 |     // still receiving precisely their required number of lowering actions.
15280 |     // All lowering passes finish before any corner shaping begins.
15413 |         // Keep the complete river cross-section together as one batch. Direct
15414 |         // SurfaceElement mutation avoids one GameAction per ordinary tile.
15483 |             // A flat/ordinary river has finished: discard its map overlay.
15484 |             // In multi-section construction wait until the LAST section,
15485 |             // since the waterfall-candidate workflow needs its route data.
15538 |         // Redraw the window periodically, not on every tile transition.
15599 |     // The original operations and fallback remain intact until every surface
15600 |     // write has been committed and read back. Never mix partial direct writes
15601 |     // with GameActions if an error occurs.
15648 |         // Palette 7 is the classic blue used by Scenery Manager.
15651 |             // Draw the content frame first so the tab buttons sit visually on top
15652 |             // of its upper border, like tabs attached to a conventional tab panel.
15816 |     // The native window API does not expose a close callback in this plugin
15817 |     // interface, so detect closure and clean up on the next short interval.
15834 |     // v0.9040: Experimental skipped-waterfall previews were deliberately left
15835 |     // on screen after construction for inspection. Once the main window is
15836 |     // closed they belong to the plugin, not to the user's map selection.
15837 |     // Remove ONLY the matching preview, never an unrelated user selection.
```
