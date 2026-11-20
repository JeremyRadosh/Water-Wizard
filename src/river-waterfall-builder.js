// v0.9068: Initialize terminal churn notch track elevation and direction before placement.
// v0.9066: Limit churn to original lip/corner pieces plus isolated terminal notches.
// v0.9065: Lower-water waterfall-wall adjacency churn and bounded dry shoulder slope candidates.
// v0.9062: Guard against long, unsupported upper-water reaches in tall singular waterfalls; churn untouched.
// v0.9061: Limit TC04 tall-drop excavation guard to tall single drops; churn untouched.
// v0.9059: Prevent disconnected single-drop approach land from being excavated as low runout. Churn unchanged.
// v0.9053: Two downstream churn rows for drops taller than three 32-Z waterfall scenery objects.
// v0.9051: Move global churn checkbox to River/Waterfall Properties on River tab.
// v0.9048: Lower only fully-wet shared shoreline crest vertices under existing water, no water-level changes.
// v0.9047: Guarded upstream bank shoulder continuation, preserving v0.9046 shoreline and waterfalls.
// v0.9046: Guarded, connected downstream shoreline reconstruction from saved TC06 terrain geometry.
// v0.9045: Guarded short wet-to-wet mouth shoulder smoothing, consistent four-owner vertex cap and preserved waterfall geometry.
// v0.9044: Exact shared-vertex shoreline rounding at hybrid lower-lake joins; preserves every other corner and existing water.
// v0.9043: Locally refine connected pool banks on steep, turning topologies; retain single-drop and hybrid fixes.
// v0.9042: Remove hybrid confirmation, restore continuous downstream water; topological waterfall waterline-risk planning for adjustable drop counts.
// v0.9041-HYBRID-EXPERIMENTAL: Downstream RJ mouth keeps newly excavated shallow outer-bank crests dry; preserve riverbed water and prior waterfalls. Simplify hybrid trial notice.
// v0.9040-HYBRID-EXPERIMENTAL: TC06 duplicate waterfall already-covered detection and plugin-close preview cleanup. No terrain, water or scenery layout changes.
// v0.9038-HYBRID-EXPERIMENTAL: Dynamic wet-contact route segmentation, near-shore RJ joins after middle river, preserved waterfall approach excavation, rollback. EXPERIMENTAL.
// v0.9038-TC05 EXPERIMENTAL ONLY: Excavate and water downstream dry approach islands instead of rejecting waterfall #4; isolated runout connectivity audit.
// v0.9036-TC05 EXPERIMENTAL ONLY: explicitly confirmed partial fallback on 207-point TC05 route; invalid waterfall highlight and skip. NOT RELEASE SAFE.
// v0.9035: Cache exact shared-edge option-pair scores in the guarded waterfall geometry solver; preserve deterministic search and independent final audit.
// v0.9034: Remove the duplicate build-time diagnostic plan; retain fresh live-water preflight. Instrument click, timer, plan, action, and wizard handoff latency. Geometry and safety checks unchanged.
// v0.9033: Exact spatially bounded footprint rasterization; preserve row-major tile order and live terrain checks.
// v0.9032: Preconstruction, independent terrace meshes for multi-water-level sheer-cliff river joins; physical-corner audit and direct waterfall detection.
// v0.9031: Reference-calibrated, topology-verified overlap shoreline, transactional and explicitly approved.
// v0.9030: Correct 180-degree physical-corner audit and directional edge scoring;
// coordinate the existing riverbed with new wet banks and approved dry bank rings.
// v0.9029: Previewed shoreline infill, spur removal, bounded exterior bank grading.
// v0.9028: Validated, approved connected overlap mesh; shared legal corners, protected cliff faces, atomic bridge/bank edits.
// v0.9027: Preview and explicitly authorize small same-level junction bridges outside the highlighted footprint; transactional water/terrain updates with cliff protection. Replaces rejected v0.9026 finishing approach.
// v0.9025: Repair zero-action performance diagnostic; detect cardinal wet-to-wet sheer cliffs with no painted slope guide; use verified scenery-only waterfall faces and preserve fast river terrain.
// v0.9023: Optional direct terrain application for ordinary surface-only rivers.
// Original bank-ring targets and legal slope profiles are preserved; complex or occupied sections fall back to GameActions.
// v0.9022: Final waterfall completion appears in the existing Working window and dismisses automatically; no completion dialog or Close button. Terrain/water/scenery unchanged.
// v0.9021: Cooperative enclosed-landform detection: time-sliced footprint
// rasterization and flood searches keep OpenRCT2 responsive, preserve full
// enclosed-feature classification, and do not change terrain or water logic.
// v0.9020: Open transient Working, spillover and waterfall dialogs BESIDE the
// main Builder window (right, left or another available side), not over it.
// Retain the main window as the anchor but account for the sizes of both windows
// and the available OpenRCT2 screen. Keep manually moved wizard positions.
// v0.9019: Keep Working and spillover decision dialogs anchored to the current
// main plugin window. Do not let a child dialog overwrite the shared anchor;
// retain the last main position when the main window is temporarily closed.
// v0.9018: Immediate waterfall-build acknowledgement, live stage/progress labels,
// and UI-tick yields during slope verification/terrain GameActions. The actual
// waterfall layout, elevations, water, placement and safety rules are unchanged.
// v0.9017: Preserve even tile base heights (16-Z land grid) in shore-anchored waterfalls.
// Restrict connected-bed, downstream-tip, and final-coordination options to even
// bases; permit a full one-step submerged wet/dry lip transition where needed
// to avoid exposing waterline peaks. Final guarded audit blocks odd outcomes.
// v0.9016: Bounded coordinated final terrain-corner reconciliation AFTER waterfall
// bed construction, tip lowering, and near-lip repairs. Whole-group proposals
// are applied only if no same-water, shoreline, dry-land, or falling-water
// shared edge becomes worse. Preserve the selected footprint and original lake
// water. Based on actual v0.9015 RJTC02 saved-park terrain diagnostics.
// v0.9015: Guarded repair of waterline-height wet bank tips at waterfall lips.
// v0.9014: Dynamic water-join shoreline lip, source-fed falls, no dry gaps.
// Preserves accelerated water-joining banks, all original lake water, and legacy rivers.
/* v0.9012 TEST: outer-bank seam anchors; strict exact-match perimeter audit; bounded water join. */
// v0.9008: Fix 180-degree slope-bit mismatch between original bank-gameaction planner and direct-write junction mesh.
// Strictly reject any worsened shared edge and protect fully submerged water floors.
// v0.9007: Joint river-and-original-lake floor blueprint, shared-bank field with exterior constraints and water-safe transaction.
// v0.9006: Junction-local shared-vertex terrain reconstruction across wet/dry banks; preserve water levels and waterfall divides.
// v0.9006: Retain workflow screen position across Working, Spillover, Waterfall and Completed dialogs.
// v0.9005: Fix bank-ring rectangle batching: preserve non-contiguous row intervals that repeat at the same X coordinates.
// RJTC03 proof: all three planned raised-corner actions now reach each of the four symmetric bank-tip tiles.
// v0.9004: Rebuild internal same-level waterway junction banks as one merged channel; preserve existing beds and water levels.
// v0.9003: Deterministic common-corner river-to-waterway bank construction, with exact shared-vertex guards.
// v0.9001: Junction-first dual-waterway preflight and guarded joint shoreline corner repair.
// v0.9000: Detailed waterway/waterfall working-status phases and per-phase timing diagnostics. No terrain algorithm changes.
// v0.892: Bounded, prefiltered lake-mouth dry-shoulder repair with time/candidate limits and checkpoints; v0.890 fallback.
// v0.891: Guarded dry-bank shoulder finishing at existing lake / newly flooded mouth transitions.
// v0.889: DIAGNOSTIC ONLY on v0.887 terrain behavior. Capture full junction topology and stage-by-stage bank continuity, without any v0.888 dry-seam edits.
// v0.887: Surgical lake-mouth policy: do not re-terraform constructed wet river cross-sections or submerged lake interiors; only reshape original lake rim immediately adjacent to dry banks and the constructed channel. Waterfalls and existing water levels untouched.
// v0.886: Correct lake-joining N/E/S/W slope-bit decoding (OpenRCT2: 1,2,4,8) and shore direction masks, including real shared-edge audit; preserve existing water heights and normal river/waterfall algorithms.
// v0.885 diagnostic build: trace actual tile heights/corners around RJTC02 shore (49,64), and why the lake solver includes/excludes the focal tile. Terrain behavior identical to v0.884.
// v0.884 experimental: include upper dry shoreline transition rings (up to two steps above water) in the coordinated lake mesh, preserving outer hillside and foreign waterfall-level water. Track dry bank changes separately.
// v0.883 experimental: prevent waterline-height peaks inside a wet lake mouth and uphill-facing shoreline bank corners; include visual shoreline defects in joint geometry validation.
// v0.882: Partition coordinated lake-bank smoothing by original lake mouth; admit shallow dry corner-lip tiles with guarded water heights.
// v0.881: Joint shoreline-edge solver replaces independent dry/wet ramp edits; guarded mesh-wide commit.
// v0.880: Guard ridge-opening against NEW dry-bank shared-edge discontinuities and vertical rock faces.
// v0.879: Excavate painted one-tile dry ridges separating same-level water, matching wet neighbor corner heights.
// v0.878: Reopen painted, still-dry shoreline-core tiles into existing same-level lakes without moving existing water surfaces.
// v0.877: Correct OpenRCT2 shoreline corner bits and locally reconcile lake/river dry-bank shared edges.
// v0.876: Painted lake-mouth reconciliation; fill sloped dry mouth barriers, grade exposed wet corners,
//          reorient one-step shoreline slopes using correct shared-edge corner masks, and audit AFTER joining.
// v0.875: Shape painted-path shoreline crossings using adjacent lake-water continuity, including sloped dry mouths; preserve all existing lake water heights.
// v0.874: Separate wet lake tiles from dry riverbed planning; protect water levels while permitting bounded underwater lake-mouth grading.
// v0.873: Remove selected one-edge diagonal shoreline spurs only when lake and river water surround the spur at a common level.
// v0.872: Match lake mouths to local river water levels independently; never globally block joins when lakes differ.
// v0.871: Finish lake-mouth dry bank tiles with constrained one-step corner slopes, rather than further shoreline excavation.
// v0.870: Extend tightly guarded lake-mouth bank-tip removal to cover overlooked inner shoreline corners.
// v0.869: Blend user-selected river bank corners at lake mouths; avoid pointed shoreline remnants.
// v0.868: Lake-aware river-mouth recognition and selected-shoreline connection; lake regions join waterfall discovery.
// v0.867: Globally optimize all eligible same-water pool edges with terrain-safe connected-surface planning.
// v0.864: Connected underwater corner-height planning across adjacent pool cells; v0.863 remains rollback base.
// v0.863: Include enclosed, unpainted bump cells in the accepted riverbed footprint; preserve external land.
// v0.856: Trace full directly adjacent wet cliff boundaries, including corners; allocate faces between independent waterfall candidates.
// v0.861: Correct edge/corner orientation in underwater slope planner; validate all four directions.
// v0.860: Solve entire connected transition rows together; prevent isolated slope tile conflicts.
// v0.859: Plan pool-bed corner transitions from FINAL neighboring elevations before any terrain action.
// v0.858: Mandatory river water; automatically smooth underwater pool-to-river joins.
// v0.857: Prefer existing-water spillover over unnecessary excavation; block disproportionate narrow excavations to preserve side land.
// v0.855: Wrap spillover dialog text into separate short lines; detect and place scenery on directly adjoining wet spillover edges without excavation.
// v0.854: Per-section spillover decisions for rivers blocked by cliff-edge bank rings.
// v0.853: Protect waterfall-source plateaus in bump resolution; smooth new underwater pool beds against existing rivers.
// v0.852: Fix scripting ownership flags (landOwned=0x02, not raw-map 0x20); restore river highlighting.
// v0.851: Read actual named test dropdown choice at load; audit selection and highlight restoration.
// v0.850: Ownership-aware river footprint and iterative post-plan enclosed-bump resolution.
// v0.849: Keep new water inside the river corridor, protect outer-bank tiles, and trim straight-row overshoot.
// v0.848: Respect the user-painted full river footprint as a hard boundary for every waterfall operation.
// v0.847: Discover missing mouth pairs and construct irregular waterfalls from connected tile edges.
// v0.846: Preserve full-width mouth connections and prefer proven straight geometry.
// v0.844: Routed waterfall faces: local directions, turning/corner/zig-zag channels; preserve river preflight.
// v0.843: Named saved test data with legacy migration, name prompt, and load dropdown.
// v0.840: Validate actual water feeding each waterfall face; trim unsupported face cells before preview and construction.
// v0.839: Audit height units; plan drops/pools on the representable 16-world-Z water grid; add persistent Save Settings.
// v0.836: Waterfall construction wizard, top-to-bottom per-candidate drop/pool choices.
/*
 * River & Waterfall Builder (development build v0.9058)
 * OpenRCT2 plugin - slope-aware river boundaries with automatic highlight removal
 *
 * V0.46 changes:
 * - Revert cross-ring/pass corner batching after v0.45 produced incorrect bank-edge slopes.
 * - Restore the original tile selection when generation completes, removing the preview highlight.
 * - Retain the v0.44 threshold-batched terrain lowering optimization.
 *
 * V0.44 changes:
 * - Batch riverbed and bank pre-lowering by lowering pass rather than by
 *   exact per-tile depth. Each tile is included in exactly the number of
 *   passes required to reach its calculated target height.
 * - Allow adjacent riverbed and bank tiles to share a lowering rectangle
 *   when both require that pass.
 * - Leave corner target calculations, corner action batching, ring/pass
 *   boundaries, and water placement unchanged.
 * - Report lowering batch count and tile coverage for comparison.
 *
 * V0.43 changes:
 * - Fix corner rectangle grouping inputs: buildRectGroups requires x/y,
 *   while the per-tile diagnostic records use tileX/tileY.
 *
 * V0.42 changes:
 * - Group identical corner-shaping steps across rectangular tile regions.
 * - Keep each tile's own corner-action sequence in the same step order.
 * - Preserve ring/pass boundaries and all calculated corner targets.
 * - Log logical corner operations versus grouped GameAction calls.
 * - Experimental: in-game validation is required because adjacent tile
 *   corner actions may interact through shared vertices.
 *
 * V0.40 changes:
 * - Set water height through the writable SurfaceElement.waterHeight API in
 *   one synchronous pass for unobstructed single-player river tiles.
 * - Retain watersetheight GameAction fallback for multiplayer, obstructed tiles,
 *   litter, and any tile where direct mutation is unavailable.
 * - Report water tiles, direct updates, and fallback GameActions separately.
 *
 * V0.39 changes:
 * - Lower bank tiles directly to their calculated minimum corner height.
 * - Group bank lowering actions by required depth into rectangular batches.
 * - Keep the riverbed full-depth lowering and existing corner-shaping order.
 * - Remove per-tile debug snapshots and the unused tile-highlight helper.
 * - Report terrain action counts by operation category.
 *
 * V0.38 changes:
 * - Extend optional water placement across the complete river cross-section,
 *   including the sloped bank tiles, at the selected absolute water height.
 * - Retain the v0.37 performance instrumentation and reduced-refresh behavior.
 * - Remove verbose per-tile planned-ring logging; keep concise plan and
 *   performance summaries.
 *
 * V0.37 changes:
 * - Measure planning and terrain execution separately with elapsed times.
 * - Report riverbed tiles, bank tiles, terrain actions, water actions, and
 *   average terrain-action time in the diagnostic log.
 * - Preserve the v0.36 reduced-refresh/no-moving-highlight performance test.
 *
 * V0.35 changes:
 * - Keep Total River Width inside River Dimensions with readable mixed-case
 *   yellow emphasis.
 * - Rename River Bed Width to Bed Width and add a 1-tile option.
 * - Add optional water generation across the flat riverbed after terrain work.
 * - Replace the free-form water-level box with a depth-limited dropdown.
 * - Keep water generation disabled unless the user checks Generate Water.
 *
 * V0.34 changes:
 * - Preview/highlight the full river footprint, including bank slope width,
 *   while keeping the lowered riverbed footprint unchanged for generation.
 * - Use the same width geometry for the total-width preview and the bed path.
 *
 * V0.33 changes:
 * - Make the selected width the flat riverbed width, not the overall channel.
 * - Display the calculated total cross-section width, including both banks.
 * - Apply the riverbed and every bank ring automatically in one generation run.
 * - Remove the Next Tile control and manual bank-stepping workflow.
 * - Preserve per-tile ring diagnostics and report progress during generation.
 *
 * V0.30 changes:
 * - Keep the v0.28 shared-corner coordinate mapping unchanged.
 * - Reverse bank corner-raise actions by 180 degrees: each requested corner
 *   action is applied to its opposite corner (0<->2, 1<->3).
 * - Leave riverbed lowering, target heights, and diagnostic stepping unchanged.
 *
 * V0.28 changes:
 * - Correctly map N/E/S/W terrain corners to shared map vertices.
 * - Keep every newly exposed first-ring corner at one step above the riverbed;
 *   processing order can no longer make a straight bank climb progressively.
 * - Preserve the existing riverbed-lowering and step-through diagnostic flow.
 *
 * V0.27 changes:
 * - Revised the map-vertex mapping (superseded by the corrected v0.28 mapping).
 *
 * V0.26 changes:
 * OpenRCT2 plugin - interactive first-bank-ring terrain diagnostic
 *
 * V0.26 changes:
 * - Calculate newly exposed corners from the two neighboring corner heights
 *   when both are already known, interpolating between them instead of
 *   blindly adding two units to the highest known corner. This fixes the
 *   straight-bank case where three corners are known and the fourth was
 *   incorrectly pushed above the surrounding ground.
 *
 * V0.25 changes:
 * - Add a persistent in-window diagnostic log with error/history review dialogs.
 * - Record first-ring tile calculations, successful applications, and action failures.
 * - Provide Clear Log, View/Copy Error, and View/Copy All controls.
 *
 * V0.24 changes:
 * - Calculate only the first bank ring; do not pre-calculate later rings.
 * - Include ring/pass, known corner heights, target heights, and offsets in any unsupported-shape diagnostic.
 * - Preserve the v0.23 interactive first-ring stepping behavior.
 *
 * V0.21 changes:
 * - Convert shared-corner targets into valid normal or steep OpenRCT2 tile shapes.
 * - Use full-tile raises for common elevation and corner actions only for shape.
 * - Account for automatic adjacent-corner changes when a corner is raised twice.
 * - Continue bank-ring discovery across disconnected footprint components.
 * - Add a sequential corner-action fallback for mixed steep/normal target patterns.
 * - Keep water placement disabled while the terrain algorithm is being tested.
 *
 * V0.20 changes:
 * - Lower the complete selected river footprint uniformly to create the flat bed.
 * - Build the banks outward from the bed, one connected ring at a time.
 * - Process horizontally/vertically adjacent tiles before diagonal-only tiles.
 * - Match shared corner heights to already-processed neighboring tiles.
 * - Raise each newly exposed corner by one terrain increment, capped at the
 *   original surrounding-ground height. This naturally handles straight runs,
 *   inner bends, and outer bends without nearest-path direction guesses.
 * - Water placement remains disabled during terrain debugging.
 *
 * V0.15 changes:
 * - Preserve original path selections before expanding river width.
 * - Allow drawing and terrain operations on the outermost playable map row/column.
 * - Raise the river footprint safety limit to 2,000 tiles.
 * - Remove redundant selected-value labels from River Dimensions.
 * - Keep water placement disabled during terrain debugging.
 *
 * V0.13 changes:
 * - Replace uniform tile lowering with a symmetrical cross-section profile.
 * - Keep a broad, flat bottom and use RCT2 edge-slope actions for the banks.
 * - River depth is measured in visible land-lowering increments.
 * - Allocate more of the selected width to slopes as depth increases, while
 *   keeping at least a central flat-bottom strip whenever the width permits.
 * - Batch contiguous terrain changes into rectangular land actions instead of
 *   issuing a separate action for every tile and every depth increment.
 * - Place a common water level over channel tiles low enough to hold it.
 * - Limit this first profile implementation to uniformly flat, level terrain.
 * - When the mouse is released outside the map, use its last valid map position.
 *
 * V0.11 changes:
 * - Use the full-tile selection (selectionType 4), not corner 0.
 * - Generate immediately on the first click; remove the double-click confirmation.
 * - Keep water level tied to the resulting riverbed height.
 *
 * V0.10 changes:
 * - Clear the river path highlight and stop the drawing tool when the window closes.
 *
 * V0.09 changes:
 * - Apply the classic Scenery Manager blue window colour scheme.
 * - Evenly align and space the Landscaping checkboxes.
 * - Remove Path Stats and prototype/placeholder explanatory text.
 * - Add Riverwalk, Cliffs, and Beach as mutually exclusive bank profiles.
 * - Reflow the window to use the space more efficiently.
 *
 * V0.08 changes:
 * - Redesign the window around the compact classic Scenery Manager layout.
 * - Place River Width and River Depth together in a River Dimensions group.
 * - Keep bank type and multi-select landscaping in separate group boxes.
 * - Add a depth selector; terrain generation does not apply it yet.
 *
 * V0.07 changes:
 * - Add River Bank Type and Landscaping group boxes.
 * - Default the bank profile to Gentle Slope.
 * - Add selectable landscaping placeholders (multi-select; no generation effect yet).
 *
 * V0.06 changes:
 * - Preview the full river-width footprint, not only the drawn centreline.
 * - Recalculate and refresh the footprint immediately when river width changes.
 * - Remove Stop Drawing; Generate River ends the drawing session.
 * - Use the same footprint calculation for preview and river generation.
 *
 * V0.05 changes:
 * - Allow multiple drag gestures to append to the existing river route.
 * - Clear the route only when Draw River Path is first activated, not on each drag.
 *
 * V0.04 changes:
 * - Keep the plugin window open and update its existing widgets in place.
 * - Reapply the route highlight after the drawing tool is cancelled.
 * - Keep the route preview until Undo Point or Clear Path is used.
 *
 * V0.03 changes:
 * - Correct map-selection coordinates to use world units (32 game units per tile).
 * - Use individual selected-tile markers instead of a rectangular selection range.
 *
 * V0.02 changes:
 * - Draw one continuous river path by click-and-drag.
 * - Sample map tiles automatically while the mouse is held.
 * - Smooth the sampled centreline automatically (no straight/curved setting).
 * - Attempt to display the route through OpenRCT2's tile-selection overlay.
 * - Keep the existing river-width and generation workflow.
 *
 * Proof-of-concept notes:
 * - The custom-tool mouse callbacks are defined in the API used by OpenRCT2
 *   v0.5.7 build 5df376f311: onDown, onMove, and onUp.
 * - ui.tileSelection is exposed by that API. This version attempts to set its
 *   tile list and range; the in-game visual result still needs user testing.
 * - Test first on clean, flat, unobstructed terrain. Waterfalls, branching,
 *   bank decoration, project undo, and terrain restore are not included.
 */

/* v0.54: Treat sloped terrain as a hard boundary for river footprints and bank expansion. */
/* v0.53: Align the tab frame, inset content group boxes, and preserve window position when switching tabs. */
/* v0.47: Added River Construction / Waterfall workspaces and angled waterfall guide selection. */
/* v0.28: Corrected tile-corner vertex coordinates and first-ring height propagation. */
var PLUGIN_NAME = "River & Waterfall Builder";
/* v0.9039: Eliminate disconnected intermediate-pool islands and reduce the outer flooded bank of a hybrid lake-entry mouth. */
var PLUGIN_VERSION = "0.9068";
var WATERFALL_UI = { select:"Select Area", validate:"Validate Selection", build:"Build Waterfall", title:"Build Waterfall" };
var WATERFALL_SCENERY_HEIGHT = 32;
var waterfallAnalysisReport = "No waterfall analysis yet.";
var waterfallConstructionReport = "No waterfall construction attempted yet.";
var waterfallLogPage = 0;
var WINDOW_CLASS = "river-waterfall-builder";
var TOOL_ID = "river-waterfall-builder-draw";
var WATERFALL_TOOL_ID = "river-waterfall-builder-waterfall-select";
var activeTab = "river";
var pendingWindowPosition = null;
var waterfallLinePoints = [];
var waterfallBrushSize = 3;
var steppedConfiguration = null;
var steppedPreviewMode = "guide";
var steppedPreviewTiles = {drops:[],pools:[]};
var isSelectingWaterfall = false;
var waterfallDragActive = false;
var lastWaterfallDragCoords = null;
var TILE_SIZE = 32;
// Height-unit contract (one authoritative conversion boundary):
// SurfaceElement.baseHeight and landsetheight.height: 8 world-Z per unit.
// SurfaceElement.waterHeight and wallplace.z: world-Z.
// Water is packed in 16-world-Z increments (not 8). River water actions
// take the corresponding 8-world-Z height-step count.
var TERRAIN_BASE_STEP_Z = 8;
var WATER_SURFACE_STEP_Z = 16;
function baseHeightToWorldZ(base){return base * TERRAIN_BASE_STEP_Z;}
function worldZToBaseHeight(z){return z / TERRAIN_BASE_STEP_Z;}
function isValidWaterWorldZ(z){return Number.isInteger(z) && z>=WATER_SURFACE_STEP_Z && z%WATER_SURFACE_STEP_Z===0;}
function riverWaterActionHeightToWorldZ(height){return height * TERRAIN_BASE_STEP_Z;}
function worldZToRiverWaterActionHeight(z){return z / TERRAIN_BASE_STEP_Z;}

var MAP_EDGE_MARGIN = 1;
var MAX_PATH_POINTS = 2000;
var SAMPLE_SPACING = 0.45;

var riverPoints = [];
var riverStrokeStarts = [];
var riverStrokeActiveStart = -1;
var terrainBuildQueue = null;
var terrainBuildOriginalPath = null;
var riverHighlightCache = null;
var riverHighlightDirty = true;
var riverHighlightKeySet = {};
var riverHighlightCachedStrokes = 0;
var riverHighlightWidthSignature = "";
// v0.9024: Do not redraw a completed river selection unless the user edits it.
var riverPreviewDismissedAfterBuild = false;
var riverAnalysisReport = "No river terrain analysis yet.";
var riverAnalysisReady = false;
var riverAnalysisFlat = false;
var riverAnalysisSignature = "";
var riverWidth = 4;
var riverDepth = 2;
var waterLevel = 1; // Number of water increments above the flat riverbed.
var generateWater = true;
var selectedBankType = "gentle_slope";
var BANK_TYPES = ["gentle_slope", "riverwalk", "cliffs", "beach"];
var landscapingOptions = {
    lushVegetation: false,
    rockyShore: false,
    pathwaysWalls: false,
    sandyShore: false,
    cliffs: false
};
// Explicit, persistent settings. Separate from the saved river test selection.
var USER_SETTINGS_KEY="OpenAI.RiverWaterfallBuilder.UserPreferences.v1";
function saveUserSettings(){
    if(generationInProgress||waterfallBuildBusy||waterfallWizardBusy){
        statusText="Finish current construction before saving settings.";refreshWindow();return;
    }
    try{
        var prefs={format:1,riverWidth:riverWidth,riverDepth:riverDepth,
            waterLevel:waterLevel,generateWater:true,
            selectedBankType:selectedBankType,waterfallBrushSize:waterfallBrushSize,
            landscapingOptions:JSON.parse(JSON.stringify(landscapingOptions))};
        context.sharedStorage.set(USER_SETTINGS_KEY,prefs);
        statusText="Settings saved. They will load when the plugin starts.";
        log("USER SETTINGS SAVED: width="+riverWidth+", depth="+riverDepth+", water level="+waterLevel);
    }catch(e){statusText="Could not save settings: "+String(e);addDiagnostic(statusText,true);}
    refreshWindow();
}
function loadUserSettings(){
    try{
        var p=context.sharedStorage.get(USER_SETTINGS_KEY);
        if(!p||p.format!==1)return;
        if([1,2,3,4,5,6,8,10].indexOf(p.riverWidth)>=0)riverWidth=p.riverWidth;
        if([1,2,3,4,5,6,8].indexOf(p.riverDepth)>=0)riverDepth=p.riverDepth;
        if(Number.isInteger(p.waterLevel)&&p.waterLevel>=1&&p.waterLevel<=riverDepth)waterLevel=p.waterLevel;
        else waterLevel=Math.min(waterLevel,riverDepth);
        generateWater=true; // River construction always includes water.
        if(BANK_TYPES.indexOf(p.selectedBankType)>=0)selectedBankType=p.selectedBankType;
        if(Number.isInteger(p.waterfallBrushSize)&&p.waterfallBrushSize>=1&&p.waterfallBrushSize<=3)waterfallBrushSize=p.waterfallBrushSize;
        if(p.landscapingOptions&&typeof p.landscapingOptions==="object"){
            for(var k in landscapingOptions)if(Object.prototype.hasOwnProperty.call(landscapingOptions,k)&&
                typeof p.landscapingOptions[k]==="boolean")landscapingOptions[k]=p.landscapingOptions[k];
        }
        log("USER SETTINGS LOADED: width="+riverWidth+", depth="+riverDepth+", water level="+waterLevel);
    }catch(e){addDiagnostic("Saved settings could not be loaded; defaults retained: "+String(e),true);}
}
var isDrawing = false;
var dragActive = false;
var statusText = "Ready. Set the river bed width and depth, then draw a river path.";
var generationInProgress = false;
var savedTileSelection = null;
var selectionOverlayWarningShown = false;
var windowWasOpen = false;
var lastValidDragMapCoords = null;
var diagnosticEntries = [];
var lastDiagnosticError = "";
var MAX_DIAGNOSTIC_ENTRIES = 4000;

function addDiagnostic(message, isError) {
    var stamp = "[" + new Date().toISOString() + "] ";
    var entry = stamp + (isError ? "ERROR: " : "INFO: ") + String(message);
    diagnosticEntries.push(entry);
    if (diagnosticEntries.length > MAX_DIAGNOSTIC_ENTRIES) diagnosticEntries.shift();
    if (isError) lastDiagnosticError = entry;
    console.log("[" + PLUGIN_NAME + "] " + entry);
    refreshDiagnosticLog();
}

function log(message) {
    addDiagnostic(message, false);
}

function getDiagnosticText() {
    return diagnosticEntries.length ? diagnosticEntries.join("\n") : "No diagnostic entries yet. Generate a river to begin.";
}

function refreshDiagnosticLog() {
    var win = ui.getWindow(WINDOW_CLASS);
    if (!win) return;
    var logLabel = win.findWidget("diagnosticLogLabel");
    if (logLabel) {
        var lines = diagnosticEntries.slice(-7);
        logLabel.text = lines.length ? lines.join("\n") : "No diagnostic entries yet.";
    }
}

// Export is intentionally on-demand. OpenRCT2 plugins cannot write arbitrary .txt
// paths; sharedStorage persists this snapshot in the external plugin.store.json.
var riverLogPage=0;
var RIVER_LOG_PAGE_SIZE=16000;
function riverShowLogPage(){
    var whole=getDiagnosticText();
    var pages=Math.max(1,Math.ceil(whole.length/RIVER_LOG_PAGE_SIZE));
    riverLogPage=Math.max(0,Math.min(riverLogPage,pages-1));
    showDiagnosticText("Diagnostic Log "+(riverLogPage+1)+"/"+pages,
        whole.slice(riverLogPage*RIVER_LOG_PAGE_SIZE,(riverLogPage+1)*RIVER_LOG_PAGE_SIZE));
}
function riverNextLogPage(){riverLogPage++;riverShowLogPage();}
function riverPreviousLogPage(){riverLogPage--;riverShowLogPage();}
function riverSaveLogSnapshot(){
    try {
        var snapshot="RIVER & WATERFALL BUILDER v"+PLUGIN_VERSION+"\nExported: "+new Date().toISOString()+"\n\n"+getDiagnosticText();
        context.sharedStorage.set("OpenAI.RiverWaterfallBuilder.DiagnosticLog",snapshot);
        statusText="Log saved in OpenRCT2/plugin.store.json. Use View Log to copy text into a .txt file.";
        refreshWindow();
        log("Diagnostic snapshot saved to plugin.store.json ("+snapshot.length+" characters).");
    } catch(err){
        addDiagnostic("Could not save diagnostic snapshot: "+err,true);
        statusText="Log save failed; use View Log to copy text instead.";
        refreshWindow();
    }
}
function waterfallShowLogPage(){
    var whole=getDiagnosticText(), pageSize=18000;
    var pages=Math.max(1,Math.ceil(whole.length/pageSize));
    waterfallLogPage=Math.max(0,Math.min(waterfallLogPage,pages-1));
    showDiagnosticText("Full Diagnostic Log (part "+(waterfallLogPage+1)+" of "+pages+")",
        whole.slice(waterfallLogPage*pageSize,(waterfallLogPage+1)*pageSize));
}
function waterfallNextLogPage(){waterfallLogPage++;waterfallShowLogPage();}
function waterfallPreviousLogPage(){waterfallLogPage--;waterfallShowLogPage();}
function waterfallShowConstructionReport(){showDiagnosticText("Waterfall Construction Report",waterfallConstructionReport);}
function showDiagnosticText(title, value) {
    if (!value) value = "No error has been recorded yet.";
    ui.showTextInput({
        title: title,
        description: "The text is prefilled. Press Ctrl+A, then Ctrl+C to copy it, and close this dialog when finished.",
        initialValue: value,
        maxLength: 30000,
        callback: function () {}
    });
}

function clearDiagnosticLog() {
    diagnosticEntries = [];
    lastDiagnosticError = "";
    refreshDiagnosticLog();
    log("Diagnostic log cleared.");
}

function clamp(value, min, max) {
    return Math.max(min, Math.min(max, value));
}

function roundTile(value) {
    return Math.floor(value / TILE_SIZE);
}

function getMapSize() {
    return map.size;
}

function isInsideMap(tileX, tileY) {
    var size = getMapSize();
    return tileX >= MAP_EDGE_MARGIN && tileY >= MAP_EDGE_MARGIN &&
        tileX < size.x - MAP_EDGE_MARGIN && tileY < size.y - MAP_EDGE_MARGIN;
}

function getSurface(tileX, tileY) {
    if (!isInsideMap(tileX, tileY)) return null;
    var tile = map.getTile(tileX, tileY);
    if (!tile) return null;
    var elements = tile.elements;
    for (var i = 0; i < elements.length; i++) {
        if (elements[i].type === "surface") return elements[i];
    }
    return null;
}

// Full land ownership is required for terrain excavation and water placement.
// OpenRCT2 scripting exposes surface.hasOwnership directly. Its scripting
// surface.ownership value uses OwnershipFlag::landOwned = 0x02, NOT the
// underlying surface map byte's shifted 0x20 flag (the v0.850 regression).
// Construction rights alone do not permit changing the ground surface.
function riverIsOwnedSurface(surface) {
    if (!surface) return false;
    if (typeof surface.hasOwnership === "boolean") return surface.hasOwnership;
    return typeof surface.ownership === "number" && !!(surface.ownership & 0x02);
}
function riverIsOwnedTile(x,y) {
    return riverIsOwnedSurface(getSurface(x,y));
}

function distance(a, b) {
    var dx = a.x - b.x;
    var dy = a.y - b.y;
    return Math.sqrt(dx * dx + dy * dy);
}

function getCalculatedTotalWidth() {
    // The selected width is now the flat riverbed itself. Every depth level
    // is formed by one outward bank ring on each side of that bed.
    return riverWidth + (riverDepth * 2);
}

function getWaterLevelItems() {
    var items = [];
    for (var level = 1; level <= riverDepth; level++) {
        items.push(level + (level === 1 ? " level" : " levels"));
    }
    return items;
}

function riverPathSignature() {
    return riverWidth + "/" + riverDepth + "/" + riverPoints.map(function(p){return p.x+","+p.y;}).join(";");
}
function invalidateRiverAnalysis() {
    riverHighlightDirty = true;
    riverAnalysisReady = false;
    riverAnalysisFlat = false;
    riverAnalysisSignature = "";
}
function riverSurfaceSample(x,y) {
    var s=getSurface(x,y);
    if(!s)return null;
    var b=s.baseHeight*8, sl=s.slope||0;
    var heights=[b+((sl&2)?16:0),b+((sl&4)?16:0),b+((sl&8)?16:0),b+((sl&1)?16:0)];
    // Double-height slopes have extra corner height; mark these as complex.
    return {x:x,y:y,base:b,slope:sl,water:s.waterHeight||0,
        low:Math.min.apply(null,heights),high:Math.max.apply(null,heights),
        complex:!!(sl&16)};
}
// v0.827: restore the simple v0.822 working window lifecycle. Keep the
// v0.823+ terrain planner and its asynchronous preparation sequence intact.
var riverWorkflowPositionV09006=null;
// v0.9019: The main Builder window is the stable screen-space anchor.
// The previous code remembered each transient child window as the new anchor.
// If a spillover modal was placed at the game's default upper-left position,
// it silently moved all subsequent Working / wizard windows there too.
function riverWorkflowMainAnchorV09019(){
    var win=ui.getWindow(WINDOW_CLASS);
    return (win && typeof win.x==='number' && isFinite(win.x) &&
        typeof win.y==='number' && isFinite(win.y)) ?
        {x:win.x,y:win.y,width:typeof win.width==='number'?win.width:390,
         height:typeof win.height==='number'?win.height:791} : null;
}
function riverWorkflowRememberV09006(win){
    var main=riverWorkflowMainAnchorV09019();
    if(main){riverWorkflowPositionV09006=main;return;}
    // Do not overwrite a known Builder anchor with child-popup coordinates.
    if(!riverWorkflowPositionV09006&&win&&typeof win.x==='number'&&isFinite(win.x)&&
        typeof win.y==='number'&&isFinite(win.y))
        riverWorkflowPositionV09006={x:win.x,y:win.y,width:390,height:791};
}
function riverWorkflowCurrentV09006(){
    var main=riverWorkflowMainAnchorV09019();
    if(main){riverWorkflowPositionV09006=main;return main;}
    if(!riverWorkflowPositionV09006){
        var w=ui.getWindow('rwb-waterfall-layout-preview')||
            ui.getWindow('rwb-river-spillover')||ui.getWindow('rwb-working');
        if(w)riverWorkflowRememberV09006(w);
    }
    return riverWorkflowPositionV09006;
}
// v0.9020: First try a completely separate position; only permit any
// overlap when the entire screen physically cannot accommodate two windows.
function riverWorkflowChildPositionV09020(childWidth,childHeight){
    var p=riverWorkflowCurrentV09006();if(!p)return null;
    var mw=p.width||390,mh=p.height||791,gap=12,margin=8;
    var w=childWidth||350,h=childHeight||104;
    var screenW=typeof ui.width==='number'&&isFinite(ui.width)&&ui.width>0?ui.width:null;
    var screenH=typeof ui.height==='number'&&isFinite(ui.height)&&ui.height>0?ui.height:null;
    function clamp(a,min,max){return Math.max(min,Math.min(max,a));}
    function onScreen(x,y){
        return {x:screenW===null?x:clamp(x,margin,Math.max(margin,screenW-margin-w)),
                y:screenH===null?y:clamp(y,margin,Math.max(margin,screenH-margin-h))};
    }
    var positions=[
        {x:p.x+mw+gap,y:p.y,side:'right'},
        {x:p.x-w-gap,y:p.y,side:'left'},
        {x:p.x,y:p.y+mh+gap,side:'below'},
        {x:p.x,y:p.y-h-gap,side:'above'}
    ];
    var fallback=null,score=Infinity;
    for(var i=0;i<positions.length;i++){
        var candidate=onScreen(positions[i].x,positions[i].y);
        // With a sufficiently large screen, prefer the first side that
        // completely avoids the Builder. The viewport clamp only moves
        // perpendicular to the side when there is enough room.
        var ox=Math.max(0,Math.min(candidate.x+w,p.x+mw)-Math.max(candidate.x,p.x));
        var oy=Math.max(0,Math.min(candidate.y+h,p.y+mh)-Math.max(candidate.y,p.y));
        var overlap=ox*oy;
        var clipped=0;
        if(screenW!==null)clipped+=Math.max(0,margin-candidate.x)+Math.max(0,candidate.x+w-(screenW-margin));
        if(screenH!==null)clipped+=Math.max(0,margin-candidate.y)+Math.max(0,candidate.y+h-(screenH-margin));
        if(overlap===0&&clipped===0)return candidate;
        var quality=overlap*1000+clipped*100+i;
        if(quality<score){score=quality;fallback=candidate;}
    }
    return fallback||onScreen(positions[0].x,positions[0].y);
}
function riverWorkflowPlaceV09006(args){
    var p=riverWorkflowChildPositionV09020(args.width,args.height);
    if(p){args.x=p.x;args.y=p.y;}
    return args;
}
var riverWorkWindowClass="rwb-working";
var riverWorkActive=false,riverWorkPhase="";
function riverWorkShow(phase){
    riverWorkActive=true;riverWorkPhase=phase;
    var existing=ui.getWindow(riverWorkWindowClass);
    if(existing)existing.close();
    ui.openWindow(riverWorkflowPlaceV09006({classification:riverWorkWindowClass,title:"River & Waterfall Builder — Working",
        width:350,height:104,colours:[7,7],
        onClose:function(){
            if(riverWorkActive) addDiagnostic("Working window closed before operation finished (phase: "+riverWorkPhase+")",true);
        },
        widgets:[
            {type:"label",name:"workTitle",x:14,y:28,width:320,height:17,text:phase},
            {type:"label",name:"workDetail",x:14,y:51,width:320,height:17,text:"Preparing"}
        ]}));
    riverWorkflowRememberV09006(ui.getWindow(riverWorkWindowClass));
}
function riverWorkUpdate(phase,detail){
    if(!riverWorkActive)return;
    var w=ui.getWindow(riverWorkWindowClass);if(!w)return;
    var a=w.findWidget("workTitle"),b=w.findWidget("workDetail");
    if(a&&phase)a.text=phase;
    if(b&&detail)b.text=detail;
}
function riverWorkClose(){
    riverWorkActive=false;
    var w=ui.getWindow(riverWorkWindowClass);
    if(w){riverWorkflowRememberV09006(w);w.close();}
}
// Existing construction code calls these milestone helpers. They update
// the two existing labels without timers, extra windows or recreation.
function riverWorkAddLine(line){riverWorkUpdate(null,line);}
function riverWorkBeginStages(total,description){riverWorkUpdate(null,description);}
function riverWorkAdvance(description){riverWorkUpdate(null,description);}
function riverAnalyzeWithFeedback(){
    if(riverWorkActive)return;
    riverWorkShow("Analyzing terrain");
    context.setTimeout(function(){
        try{riverWorkUpdate("Analyzing terrain","Reading terrain and path elevations");analyzeRiverTerrain();}
        catch(e){statusText="Terrain analysis failed: "+String(e);addDiagnostic(statusText,true);refreshWindow();}
        finally{riverWorkClose();}
    },30);
}
function riverBuildWithFeedback(){
    if(riverWorkActive||generationInProgress||terrainBuildQueue||riverSpillWizardBusy)return;
    if(riverPoints.length<2){statusText="Select a river path before building.";refreshWindow();return;}
    riverWorkShow("Analyzing terrain");
    context.setTimeout(function(){
        try{
            riverWorkUpdate("Analyzing terrain","Reading terrain and path elevations");
            analyzeRiverTerrain();
            if(!riverAnalysisReady||riverAnalysisSignature!==riverPathSignature()){
                var reason=statusText||"No valid terrain analysis was produced.";
                throw new Error(reason);
            }
            log("BUILD RIVER STEP 1: Terrain analysis passed; continuing with construction.");
        }catch(e){
            statusText="Terrain analysis failed: "+String(e);
            addDiagnostic(statusText,true);
            riverWorkClose();refreshWindow();
            ui.openWindow({classification:"rwb-analysis-error",title:"River analysis failed",width:380,height:112,
                colours:[7,7,7],widgets:[
                    {type:"label",x:12,y:26,width:355,height:36,text:"Analysis failed. See Diagnostic Log for details."},
                    {type:"button",x:145,y:72,width:90,height:22,text:"OK",onClick:function(){var w=ui.getWindow("rwb-analysis-error");if(w)w.close();}}
                ]});
            return;
        }
        riverWorkUpdate("Preparing river","Detecting enclosed terrain");
        riverWorkBeginStages(5,"Detecting enclosed terrain");
        context.setTimeout(function(){
            riverEnclosedPrepareAsyncV09021(function(bumps){
                riverWorkAdvance("Normalizing enclosed terrain");
                context.setTimeout(function(){try{riverBuildFromWorkflow(bumps);}catch(e){riverWorkFail(e);}},30);
            },riverWorkFail);
        },30);
    },30);
}
function riverWorkFail(e){
    statusText="River construction failed: "+String(e);
    addDiagnostic(statusText,true);refreshWindow();riverWorkClose();
}
// Selection feedback uses its own classification so it cannot close the
// construction status window. The expensive highlight algorithm is unchanged.
var riverSelectionWorkClass="rwb-selection-working";
function riverSelectionWorkShow(){
    var old=ui.getWindow(riverSelectionWorkClass);if(old)old.close();
    ui.openWindow({classification:riverSelectionWorkClass,title:"River & Waterfall Builder",
        width:300,height:84,colours:[7,7,7],widgets:[
            {type:"label",name:"selectionMessage",x:14,y:30,width:272,height:18,
                text:"Processing River Selection..."}
        ]});
}
function riverSelectionWorkClose(){
    var w=ui.getWindow(riverSelectionWorkClass);if(w)w.close();
}
function riverRefreshSelectionWithFeedback(){
    riverSelectionWorkShow();
    // Allow the window one UI tick to appear before running the unchanged
    // synchronous footprint calculation. No timers, percentages or batching.
    context.setTimeout(function(){
        try{refreshPathPreview();refreshWindow();}
        catch(e){addDiagnostic("River selection preview failed: "+String(e),true);}
        finally{riverSelectionWorkClose();}
    },30);
}
function analyzeRiverTerrain(){
    if(riverPoints.length<2){statusText="Draw a river path before analyzing.";refreshWindow();return;}
    cancelDrawingTool();
    var path=[],lastKey="";
    for(var i=0;i<riverPoints.length;i++){
        var p=riverPoints[i],key=p.x+","+p.y;
        if(key!==lastKey){path.push(p);lastKey=key;}
    }
    var out=["RIVER & WATERFALL BUILDER v"+PLUGIN_VERSION,
        "RIVER TERRAIN ANALYSIS - READ ONLY",
        "No terrain, water, or scenery changes are performed.",
        "Drawing direction is not a flow-direction instruction.","",
        "Path points: "+path.length+"; selected bed width: "+riverWidth+
        "; depth: "+riverDepth+"; nominal total width: "+getCalculatedTotalWidth(),""];
    var samples=[],unique={},cross={},missing=0,complex=0,wet=0,up=0,down=0,level=0;
    for(i=0;i<path.length;i++){
        var pt=path[i],v=riverSurfaceSample(pt.x,pt.y);
        if(!v){missing++;continue;}
        samples.push(v);unique[v.base]=true;if(v.complex)complex++;if(v.water>0)wet++;
        var prev=path[Math.max(0,i-1)],next=path[Math.min(path.length-1,i+1)];
        var dx=next.x-prev.x,dy=next.y-prev.y,len=Math.sqrt(dx*dx+dy*dy)||1;
        var nx=-dy/len,ny=dx/len;
        for(var w=-(riverWidth-1)/2;w<=(riverWidth-1)/2+0.001;w+=1){
            var xx=Math.round(pt.x+nx*w),yy=Math.round(pt.y+ny*w),k=xx+","+yy;
            if(!cross[k]){var cv=riverSurfaceSample(xx,yy);if(cv)cross[k]=cv;}
        }
    }
    if(!samples.length){statusText="No valid terrain samples found.";invalidateRiverAnalysis();refreshWindow();return;}
    var crossList=Object.keys(cross).map(function(k){return cross[k];});
    var bases=samples.map(function(p){return p.base;});
    var lo=Math.min.apply(null,bases),hi=Math.max.apply(null,bases);
    var crossLow=crossList.length?Math.min.apply(null,crossList.map(function(p){return p.low;})):lo;
    var crossHigh=crossList.length?Math.max.apply(null,crossList.map(function(p){return p.high;})):hi;
    out.push("Centerline base elevation range: Z="+lo+" to "+hi+" (span "+(hi-lo)+")");
    out.push("Cross-section sampled tiles: "+crossList.length+"; corner elevations Z="+crossLow+" to "+crossHigh);
    out.push("Sloped/complex centerline tiles: "+samples.filter(function(p){return p.slope!==0;}).length+" / "+complex+" steep; pre-existing water: "+wet);
    out.push("Missing centerline tiles: "+missing);
    out.push("Centerline elevations (base Z, count):");
    var counts={};for(i=0;i<samples.length;i++)counts[samples[i].base]=(counts[samples[i].base]||0)+1;
    Object.keys(counts).sort(function(a,b){return +b-+a;}).forEach(function(k){out.push("  Z="+k+": "+counts[k]+" tiles");});
    out.push("","Ordered path transitions (drawing order only):");
    var transitions=[];
    for(i=1;i<samples.length;i++){
        var delta=samples[i].base-samples[i-1].base;
        if(delta>0)up++;else if(delta<0)down++;else level++;
        if(delta!==0)transitions.push({index:i,from:samples[i-1],to:samples[i],delta:delta});
    }
    out.push("  Ascending: "+up+"; descending: "+down+"; level: "+level);
    var maxDetails=75;
    for(i=0;i<Math.min(transitions.length,maxDetails);i++){
        var t=transitions[i];out.push("  #"+t.index+" ("+t.from.x+","+t.from.y+") Z"+t.from.base+
            " -> ("+t.to.x+","+t.to.y+") Z"+t.to.base+
            " ["+(t.delta>0?"rise "+t.delta:"fall "+(-t.delta))+"]");
    }
    if(transitions.length>maxDetails)out.push("  ... "+(transitions.length-maxDetails)+" additional transitions omitted");
    // Only describe topology, not a construction-ready waterfall plan.
    var extrema=[];
    for(i=1;i<samples.length-1;i++){
        var a=samples[i-1].base,b=samples[i].base,c=samples[i+1].base;
        if((b<a&&b<=c)||(b<=a&&b<c))extrema.push("valley/low near ("+samples[i].x+","+samples[i].y+") Z="+b);
        if((b>a&&b>=c)||(b>=a&&b>c))extrema.push("ridge/high near ("+samples[i].x+","+samples[i].y+") Z="+b);
    }
    out.push("","Potential local extrema (raw tile elevations; may include duplicates):");
    if(!extrema.length)out.push("  None detected in centerline base samples.");
    else for(i=0;i<Math.min(30,extrema.length);i++)out.push("  "+extrema[i]);
    if(extrema.length>30)out.push("  ... "+(extrema.length-30)+" more");
    out.push("","Path profile (index: tile x,y; base Z; corner range Z; slope hex):");
    for(i=0;i<Math.min(samples.length,250);i++){
        var q=samples[i];out.push("  "+i+": ("+q.x+","+q.y+") base="+q.base+
            " corners="+q.low+".."+q.high+" slope=0x"+q.slope.toString(16));
    }
    if(samples.length>250)out.push("  ... "+(samples.length-250)+" samples omitted");
    out.push("","STATUS: Terrain analysis is read-only. Flat-section construction is available separately.");
    out.push("Waterfalls are not yet constructed automatically on uneven paths.");
    riverAnalysisReport=out.join("\n");
    riverAnalysisSignature=riverPathSignature();riverAnalysisReady=true;
    riverAnalysisFlat=(lo===hi&&crossLow===crossHigh&&complex===0&&
        crossList.every(function(p){return p.slope===0&&p.base===lo;}));
    statusText="Analyzed "+samples.length+" path tiles, "+transitions.length+
        " elevation changes. Read the Analysis Report.";
    log("RIVER ANALYSIS: "+samples.length+" centerline samples, "+crossList.length+
        " cross-section tiles; Z="+lo+".."+hi+"; changes="+transitions.length);
    refreshWindow();
}
// Conservative first construction experiment: only contiguous flat centerline runs.
// Every bed and bank tile must pass the existing flatland preflight. No slopes are edited.
function getPaintedRiverbedTiles() {
    // Each stroke is rasterized independently: never connect unrelated strokes.
    var original=riverPoints, seen={},result=[];
    for(var i=0;i<riverStrokeStarts.length;i++){
        var from=riverStrokeStarts[i],to=i+1<riverStrokeStarts.length?riverStrokeStarts[i+1]:original.length;
        if(to-from<2)continue;
        riverPoints=original.slice(from,to);
        var tiles=buildRiverTileList(riverWidth,true);
        for(var j=0;j<tiles.length;j++){
            var t=tiles[j],key=t.x+","+t.y;
            if(!seen[key]){seen[key]=true;result.push(t);}
        }
    }
    riverPoints=original;
    return result;
}
// A spillover decision is attached to an independently detected flat river
// section, not a global bank-type setting. Only cliff-related bank failures
// are offered to the user. Normal river sections keep the proven bank logic.
function riverSpillKey(group) {
    var first=group.tiles[0]||{x:-1,y:-1};
    return group.z+":"+first.x+","+first.y+":"+group.tiles.length;
}
function riverSpillBankFailure(error) {
    return /bank slope|bank through ring|extended bank reaches flat tile|surrounding bank area/i.test(error||"");
}
function riverSpillEdges(group) {
    var inside={},edges=[],sides=[[-1,0],[1,0],[0,-1],[0,1]];
    for(var i=0;i<group.tiles.length;i++)inside[group.tiles[i].x+","+group.tiles[i].y]=true;
    var seen={};
    for(i=0;i<group.tiles.length;i++){
        var t=group.tiles[i];
        for(var d=0;d<sides.length;d++){
            var dx=sides[d][0],dy=sides[d][1];
            var nx=t.x+dx,ny=t.y+dy;
            if(inside[nx+","+ny])continue;
            var adjacent=getSurface(nx,ny);
            if(!adjacent||!riverIsOwnedSurface(adjacent))continue;
            // The first exposed tile may be a sloped cliff lip, with lower
            // terrain further away. Confirm downhill terrain within three
            // tiles; don't confuse a park boundary with a waterfall outlet.
            var downhill=adjacent.baseHeight<group.z;
            if(!downhill && adjacent.slope!==0){
                for(var radius=2;radius<=3;radius++){
                    var far=getSurface(t.x+dx*radius,t.y+dy*radius);
                    if(far&&far.baseHeight<group.z){downhill=true;break;}
                }
            }
            if(!downhill)continue;
            var k=t.x+","+t.y;
            if(!seen[k]){seen[k]=true;edges.push({x:t.x,y:t.y});}
        }
    }
    return edges;
}
var riverEnclosedBumpBedSupplement=[];
var rwbThreeWayEndMask = null;
function planFlatRiverSections(spillChoices) {
    // v0.821: Treat painted riverbed as a 2D union, not linear runs.
    // Group by actual flat elevation AFTER enclosed landform normalization.
    var original=riverPoints, painted=getPaintedRiverbedTiles(), paintedSet={}, eligible={},seen={},groups=[],skipped=[],spillCandidates=[];
    // Enclosed raised components can extend one tile beyond the brush stroke.
    // These are explicitly detected enclosed tiles, NOT arbitrary unpainted land.
    // Include them in both the bed grouping and bank-exclusion mask.
    if(riverEnclosedBumpBedSupplement.length)painted=painted.concat(riverEnclosedBumpBedSupplement);
    for(var i=0;i<painted.length;i++){
        var t=painted[i],key=t.x+","+t.y,s=getSurface(t.x,t.y);
        paintedSet[key]=true;
        // Water is an elevation anchor, not a reason to reject the entire
        // adjacent dry section. Lake-mouth tiles remain in the painted mask.
        if(!(rwbThreeWayEndMask&&rwbThreeWayEndMask[key])&&riverIsOwnedSurface(s)&&s.slope===0&&s.waterHeight===0)
            eligible[key]={x:t.x,y:t.y,z:s.baseHeight};
    }
    var dirs=[[-1,-1],[-1,0],[-1,1],[0,-1],[0,1],[1,-1],[1,0],[1,1]];
    Object.keys(eligible).forEach(function(key){
        if(seen[key])return;
        var seed=eligible[key],queue=[seed],tiles=[],head=0;
        seen[key]=true;
        while(head<queue.length){
            var v=queue[head++];tiles.push({x:v.x,y:v.y});
            for(var d=0;d<dirs.length;d++){
                var nk=(v.x+dirs[d][0])+","+(v.y+dirs[d][1]),n=eligible[nk];
                if(n&&!seen[nk]&&n.z===seed.z){seen[nk]=true;queue.push(n);}
            }
        }
        groups.push({tiles:tiles,z:seed.z});
    });
    log('BRANCH PREFLIGHT v0.874: '+painted.length+' painted bed tiles (wet excluded from dry excavation); '+groups.length+
        ' connected flat-elevation bed regions. Painted bed takes priority over banks.');
    // Planning uses the complete painted-bed exclusion mask, so a bank can
    // never overwrite a tile selected as riverbed (even across elevations).
    var accepted=[];
    for(i=0;i<groups.length;i++){
        var g=groups[i];
        if(g.tiles.length<2){skipped.push('region '+(i+1)+': isolated single flat tile');continue;}
        // v0.874: Wet cells have already been removed from eligible dry
        // regions. They remain untouched water anchors for lake joining.
        var spillKey=riverSpillKey(g);
        var allowed=spillChoices&&spillChoices[spillKey]==='water';
        var terrain=buildRiverTerrainPlan(g.tiles,paintedSet,allowed?{allowSpillover:true}:null);
        if(terrain.error){
            var exposed=riverSpillBankFailure(terrain.error)?riverSpillEdges(g):[];
            if(exposed.length && (!spillChoices || !Object.prototype.hasOwnProperty.call(spillChoices,spillKey))){
                spillCandidates.push({key:spillKey,sectionNumber:i+1,z:g.z,tiles:g.tiles,edgeTiles:exposed,reason:terrain.error});
            }
            skipped.push('region '+(i+1)+' Z='+(g.z*8)+': '+terrain.error+
                (exposed.length?' (spillover decision possible)':''));
            continue;
        }
        // Retain the already validated bank footprint as geometry metadata.
        // Waterfall-mouth detection uses the complete constructed river
        // opening, NOT the narrow painted bed across the slope.
        // This does not alter the river terrain plan or actions.
        accepted.push({tiles:g.tiles,z:g.z,points:original,runCount:1,banks:terrain.banks||[],spill:allowed});
    }
    riverPoints=original;
    return {sections:accepted,skipped:skipped,spillCandidates:spillCandidates};
}

// v0.868: Lake sections are existing, protected wet surfaces. They must not
// be excavated as ordinary flat riverbeds (especially near minimum land Z).
// A virtual elevation makes the existing water level compatible with the
// waterfall planner's river-section surface offset. Only selected wet tiles
// are exposed as candidate mouths: never treat the entire lake as editable.
function riverLakeSections() {
    var painted=getPaintedRiverbedTiles(),wet={},seen={},groups=[],dirs=[[1,0],[-1,0],[0,1],[0,-1]];
    var offset=(waterLevel-riverDepth)*16;
    for(var i=0;i<painted.length;i++){
        var t=painted[i],s=getSurface(t.x,t.y);
        if(s&&riverIsOwnedSurface(s)&&s.waterHeight>0)
            wet[t.x+','+t.y]={x:t.x,y:t.y,h:s.waterHeight};
    }
    Object.keys(wet).forEach(function(start){
        if(seen[start])return;
        var seed=wet[start],queue=[seed],head=0,tiles=[];seen[start]=true;
        while(head<queue.length){
            var v=queue[head++];tiles.push({x:v.x,y:v.y});
            for(var d=0;d<4;d++){
                var id=(v.x+dirs[d][0])+','+(v.y+dirs[d][1]),n=wet[id];
                if(n&&!seen[id]&&n.h===seed.h){seen[id]=true;queue.push(n);}
            }
        }
        // Virtual river reference Z is chosen so its water Z remains exact.
        if(tiles.length>=2 && (seed.h-offset)%8===0)
            groups.push({tiles:tiles,z:(seed.h-offset)/8,banks:[],lake:true,waterZ:seed.h});
    });
    log('LAKE PREFLIGHT v0.868: '+groups.length+' selected existing-water mouth region(s); '+
        groups.map(function(g){return g.tiles.length+' tiles at water Z='+g.waterZ;}).join(' | ')+
        '; existing lake terrain/water protected.');
    return groups;
}


// v0.889: Diagnostic-only trace. No writes to any map element.
// Snapshot the ORIGINAL highlighted footprint (plus two tiles of context),
// then audit the terrain after the standard river, the lake-mouth preparation,
// and the conservative v0.887 blend. This separates bank design from local
// shared-edge error minimization and avoids assuming one "bad" coordinate.
var riverSeamTraceBaselineV0889=null;
function riverSeamTraceCaptureV0889(lakeSections,constructedSections){
    riverSeamTraceBaselineV0889=null;
    if(!lakeSections||!lakeSections.length||!constructedSections||!constructedSections.length)return;
    var selected=buildRiverTileList(getCalculatedTotalWidth(),true),full={},region={},originalLakes={},builtBeds={},builtBanks={},painted={},snapshots={};
    var i,j,dx,dy,p,k,s,parts=[],minX=999999,minY=999999,maxX=-1,maxY=-1;
    function key(x,y){return x+','+y;}
    for(i=0;i<selected.length;i++)full[key(selected[i].x,selected[i].y)]=true;
    var pt=getPaintedRiverbedTiles();
    for(i=0;i<pt.length;i++)painted[key(pt[i].x,pt[i].y)]=true;
    for(i=0;i<lakeSections.length;i++)for(j=0;j<lakeSections[i].tiles.length;j++){
        p=lakeSections[i].tiles[j];originalLakes[key(p.x,p.y)]=lakeSections[i].waterZ;
    }
    for(i=0;i<constructedSections.length;i++){
        var sec=constructedSections[i];
        for(j=0;j<sec.tiles.length;j++){p=sec.tiles[j];builtBeds[key(p.x,p.y)]=true;}
        for(j=0;j<(sec.banks||[]).length;j++){
            p=sec.banks[j];if(p&&typeof p.x==='number')builtBanks[key(p.x,p.y)]=true;
        }
    }
    // Do not assume bad slopes must occur within four tiles of a lake seed.
    // Capture the whole full-width selection and a two-tile outside collar.
    for(i=0;i<selected.length;i++){
        p=selected[i];
        for(dx=-2;dx<=2;dx++)for(dy=-2;dy<=2;dy++){
            k=key(p.x+dx,p.y+dy);region[k]={x:p.x+dx,y:p.y+dy};
        }
    }
    var keys=Object.keys(region);
    if(keys.length>2400){log('LAKE DESIGN TRACE v0.889: region '+keys.length+' exceeds diagnostic limit 2400; no snapshot captured');return;}
    for(i=0;i<keys.length;i++){
        p=region[keys[i]];s=getSurface(p.x,p.y);
        if(!s)continue;
        snapshots[keys[i]]={x:p.x,y:p.y,b:s.baseHeight,m:s.slope,w:s.waterHeight};
        if(p.x<minX)minX=p.x;if(p.x>maxX)maxX=p.x;
        if(p.y<minY)minY=p.y;if(p.y>maxY)maxY=p.y;
    }
    riverSeamTraceBaselineV0889={start:snapshots,full:full,originalLakes:originalLakes,builtBeds:builtBeds,builtBanks:builtBanks,painted:painted,
        minX:minX,maxX:maxX,minY:minY,maxY:maxY,lastStage:snapshots,lastLabel:'PRE-RIVER'};
    log('LAKE DESIGN TRACE v0.889 PRE-RIVER: '+Object.keys(snapshots).length+' tiles (full footprint '+selected.length+
        ', plus 2-cell collar); original selected wet='+Object.keys(originalLakes).length+
        ', planned dry bed='+Object.keys(builtBeds).length+', bbox='+minX+','+minY+'..'+maxX+','+maxY+
        '; diagnostics only, terrain identical to v0.887.');
}
function riverSeamTraceStageV0889(stage,dumpRows){
    var tr=riverSeamTraceBaselineV0889;if(!tr)return;
    var starts=tr.start,previous=tr.lastStage,now={},ids=Object.keys(starts),changes=[],allChanges=0,waterChanges=0,wetEdits=0,dryEdits=0,wetNew=0;
    var i,k,o,s,t,b,prev;
    function key(x,y){return x+','+y;}
    function hex(v){return '0x'+Number(v).toString(16);}
    function h(c,corner){return c.b+((c.m&(1<<corner))?2:0);}
    var dirs=[[1,0],[0,1]];
    var pairs=[[[3,0],[2,1]],[[1,0],[2,3]]];
    var seam=[],stats={WW:[0,0,0],WD:[0,0,0],DD:[0,0,0]},shoreFaces=[],dryWetEdges=0,highFacing=0;
    for(i=0;i<ids.length;i++){
        k=ids[i];o=starts[k];s=getSurface(o.x,o.y);
        if(!s)continue;
        t={x:o.x,y:o.y,b:s.baseHeight,m:s.slope,w:s.waterHeight};now[k]=t;
        if(o.w>0&&t.w!==o.w)waterChanges++;
        if(!o.w&&t.w>0)wetNew++;
        prev=previous[k];
        if(prev&&(prev.b!==t.b||prev.m!==t.m||prev.w!==t.w)){
            allChanges++;if(t.w)wetEdits++;else dryEdits++;
            changes.push({x:t.x,y:t.y,o:prev,n:t});
        }
    }
    // Separate wet/wet elevation changes from bank/water and dry/dry seams.
    for(i=0;i<ids.length;i++){
        k=ids[i];t=now[k];if(!t)continue;
        for(var d=0;d<2;d++){
            var nx=t.x+dirs[d][0],ny=t.y+dirs[d][1],n=now[key(nx,ny)];if(!n)continue;
            if(!tr.full[k]&&!tr.full[key(nx,ny)])continue;
            var kind=t.w>0&&n.w>0?'WW':(!t.w&&!n.w?'DD':'WD'),gap=0;
            for(var q=0;q<2;q++)gap=Math.max(gap,Math.abs(h(t,pairs[d][q][0])-h(n,pairs[d][q][1])));
            stats[kind][0]++;if(gap>0)stats[kind][1]++;if(gap>2)stats[kind][2]++;
            if(gap>2&&kind!=='WW')seam.push({x:t.x,y:t.y,nx:nx,ny:ny,gap:gap,kind:kind,one:t,two:n});
        }
        if(!t.w&&tr.full[k]){
            for(var e=0;e<4;e++){
                var nd=[[1,0],[-1,0],[0,1],[0,-1]][e],v=now[key(t.x+nd[0],t.y+nd[1])];
                if(!v||v.w===0)continue;
                dryWetEdges++;
                var face=[[[3,0],[2,1]],[[0,3],[1,2]],[[1,0],[2,3]],[[0,1],[3,2]]][e];
                var level=Math.round(v.w/8),rise=Math.max(h(t,face[0][0]),h(t,face[1][0]))-level;
                if(rise>0){highFacing++;shoreFaces.push({x:t.x,y:t.y,neighbor:v,raise:rise,base:t.b,slope:t.m});}
            }
        }
    }
    seam.sort(function(a,b){return b.gap-a.gap||a.x-b.x||a.y-b.y;});
    shoreFaces.sort(function(a,b){return b.raise-a.raise||a.x-b.x||a.y-b.y;});
    log('LAKE DESIGN TRACE v0.889 '+stage+': since '+tr.lastLabel+' '+allChanges+' surface edits ('+dryEdits+' dry, '+wetEdits+
        ' wet), new wet from original dry='+wetNew+', ORIGINAL water-level changes='+waterChanges+
        '; WW edges='+stats.WW.join('/')+', WD edges='+stats.WD.join('/')+', DD edges='+stats.DD.join('/')+
        ' [total/mismatch/>2]; dry/wet interfaces='+dryWetEdges+', dry faces elevated above adjacent waterline='+highFacing+'.');
    // Log all edits at each phase (capped to keep logs manageable).
    for(i=0;i<changes.length&&i<160;i+=8){
        var z=changes.slice(i,i+8).map(function(c){return c.x+','+c.y+':'+c.o.b+'/'+hex(c.o.m)+'/w'+c.o.w+'>'+c.n.b+'/'+hex(c.n.m)+'/w'+c.n.w;});
        log('LAKE DESIGN EDITS v0.889 '+stage+' #'+(i+1)+'-'+Math.min(changes.length,i+8)+': '+z.join(' | '));
    }
    if(changes.length>160)log('LAKE DESIGN TRACE v0.889 '+stage+': +'+(changes.length-160)+' further edits omitted (counts exact).');
    for(i=0;i<Math.min(24,seam.length);i+=6){
        log('LAKE DESIGN HARD SEAMS v0.889 '+stage+': '+seam.slice(i,i+6).map(function(a){return a.x+','+a.y+'>'+a.nx+','+a.ny+' '+a.kind+' gap='+a.gap+' ('+a.one.b+'/'+hex(a.one.m)+'/w'+a.one.w+' vs '+a.two.b+'/'+hex(a.two.m)+'/w'+a.two.w+')';}).join(' | '));
    }
    for(i=0;i<Math.min(28,shoreFaces.length);i+=7){
        log('LAKE DESIGN WATERWARD FACES v0.889 '+stage+': '+shoreFaces.slice(i,i+7).map(function(a){return a.x+','+a.y+' b='+a.base+'/'+hex(a.slope)+' towards '+a.neighbor.x+','+a.neighbor.y+'/w'+a.neighbor.w+' rise='+a.raise;}).join(' | '));
    }
    if(dumpRows){
        // A full spatial grid allows later reconstruction of every shoreline
        // cross section; it does not depend on a previously guessed tile.
        var aroundOriginal={};
        var originalLakeIds=Object.keys(tr.originalLakes);
        for(i=0;i<originalLakeIds.length;i++){
            o=starts[originalLakeIds[i]];if(!o)continue;
            for(var ax=-9;ax<=9;ax++)for(var ay=-9;ay<=9;ay++)aroundOriginal[key(o.x+ax,o.y+ay)]=true;
        }
        var grouped={};
        for(i=0;i<ids.length;i++){
            k=ids[i];t=now[k];if(!t||(!aroundOriginal[k]&&!tr.full[k]))continue;
            var y=t.y;
            if(!grouped[y])grouped[y]=[];
            var original=starts[k],role=tr.originalLakes[k]?'L':(tr.builtBeds[k]?'B':(tr.builtBanks[k]?'K':(tr.painted[k]?'P':(tr.full[k]?'F':'H'))));
            grouped[y].push({x:t.x,text:t.x+':'+t.b+'/'+hex(t.m)+'/w'+t.w+role+(original.b!==t.b||original.m!==t.m||original.w!==t.w?'*':'')});
        }
        var rows=Object.keys(grouped).map(Number).sort(function(a,b){return a-b;});
        var count=0;
        for(var ry=0;ry<rows.length;ry++){
            var entries=grouped[rows[ry]].sort(function(a,b){return a.x-b.x;});
            for(var ci=0;ci<entries.length;ci+=14){
                log('LAKE DESIGN GRID v0.889 Y='+rows[ry]+' '+entries.slice(ci,ci+14).map(function(a){return a.text;}).join(' '));
                count+=Math.min(14,entries.length-ci);
            }
        }
        log('LAKE DESIGN GRID v0.889: '+count+' coordinate samples. Format x:base/slope/water ROLE [*=changed from pre-river]; roles L=selected original lake, B=normal constructed bed, K=normal planned bank, P=painted bed, F=full footprint, H=2-tile outside collar. No terrain modified by this audit.');
    }
    if(stage==='AFTER-MOUTH-PASSES'){tr.beforeMouth=previous;tr.afterMouth=now;}
    tr.lastStage=now;tr.lastLabel=stage;
}

// v0.890: Adjust only shoreline cells that were DRY after normal river
// generation and became wet during the lake-mouth opening passes. No normal
// riverbed, original lake, dry bank or waterfall boundary is edited.
function riverShallowMouthRampsV0890(){
    var tr=riverSeamTraceBaselineV0889;
    if(!tr||!tr.beforeMouth||!tr.afterMouth){log('LAKE SHALLOW RAMPS v0.890: no diagnostic baseline; skipped.');return;}
    var ids=Object.keys(tr.afterMouth),grid={},eligible=[],changes=[],protectedCount=0;
    function key(x,y){return x+','+y;}
    function corner(a,i){return a.b+((a.m&(1<<i))?2:0);}
    var steps=[[1,0],[0,1]],pairs=[[[3,0],[2,1]],[[1,0],[2,3]]];
    function edge(a,b,d){
        var ds=[Math.abs(corner(a,pairs[d][0][0])-corner(b,pairs[d][0][1])),Math.abs(corner(a,pairs[d][1][0])-corner(b,pairs[d][1][1]))];
        var weight=(!a.w||!b.w)?10:(a.w!==b.w?20:1);
        return {score:weight*(ds[0]*ds[0]+ds[1]*ds[1]+(ds[0]>2?32:0)+(ds[1]>2?32:0)),gap:Math.max(ds[0],ds[1]),wetDry:(!a.w||!b.w)};
    }
    function local(k){
        var a=grid[k],total=0;
        for(var d=0;d<2;d++){
            var dx=steps[d][0],dy=steps[d][1],b=grid[key(a.x+dx,a.y+dy)],c=grid[key(a.x-dx,a.y-dy)];
            if(b)total+=edge(a,b,d).score;
            if(c)total+=edge(c,a,d).score;
        }
        return total;
    }
    function wetDryEdges(){
        var edges={};
        for(var i=0;i<eligible.length;i++){
            var a=grid[eligible[i]],k=eligible[i];
            for(var d=0;d<2;d++)for(var sign=-1;sign<=1;sign+=2){
                var dx=steps[d][0]*sign,dy=steps[d][1]*sign;
                var b=grid[key(a.x+dx,a.y+dy)];if(!b)continue;
                var left=sign>0?a:b,right=sign>0?b:a;
                var id=sign>0?k+'>'+key(b.x,b.y):key(b.x,b.y)+'>'+k;
                var v=edge(left,right,d);if(v.wetDry)edges[id]=v.gap;
            }
        }
        return edges;
    }
    for(var i=0;i<ids.length;i++){
        var id=ids[i],a=tr.afterMouth[id],surface=getSurface(a.x,a.y);
        if(surface)grid[id]={x:a.x,y:a.y,b:surface.baseHeight,m:surface.slope,w:surface.waterHeight};
    }
    for(i=0;i<ids.length;i++){
        id=ids[i];a=grid[id];var old=tr.beforeMouth[id];
        if(!a||!old||old.w!==0||a.w<=0||tr.originalLakes[id]||tr.builtBeds[id])continue;
        if(!tr.full[id])continue;
        var safe=true;
        for(var dx=-2;dx<=2&&safe;dx++)for(var dy=-2;dy<=2;dy++){
            var other=grid[key(a.x+dx,a.y+dy)];
            if(other&&other.w>0&&other.w!==a.w){safe=false;break;}
        }
        if(!safe){protectedCount++;continue;}
        var floor=a.w/8-4;
        if(floor!==Math.floor(floor)||a.b!==floor||a.m!==0){protectedCount++;continue;}
        eligible.push(id);
    }
    var baseline=wetDryEdges(),masks=[0,1,2,4,8,3,6,12,9,7,11,13,14],iterations=0;
    for(var round=0;round<12;round++){
        var edits=0;
        for(i=0;i<eligible.length;i++){
            id=eligible[i];a=grid[id];var originalB=a.b,originalM=a.m,best=local(id),chosenB=originalB,chosenM=originalM;
            for(var rise=0;rise<=2;rise+=2)for(var m=0;m<masks.length;m++){
                var base=a.w/8-4+rise,mask=masks[m];
                a.b=base;a.m=mask;
                var score=local(id);
                if(score<best-0.00001){best=score;chosenB=base;chosenM=mask;}
            }
            a.b=chosenB;a.m=chosenM;
            if(originalB!==chosenB||originalM!==chosenM)edits++;
        }
        iterations=round+1;if(!edits)break;
    }
    var finalEdges=wetDryEdges(),worse=[];
    for(id in baseline)if(Object.prototype.hasOwnProperty.call(baseline,id)&&finalEdges[id]>baseline[id])worse.push(id+':'+baseline[id]+'>'+finalEdges[id]);
    if(worse.length){log('LAKE SHALLOW RAMPS v0.890: rejected entire patch: '+worse.length+' worsened wet/dry edges ('+worse.slice(0,8).join(' | ')+').');return;}
    for(i=0;i<eligible.length;i++){
        id=eligible[i];a=grid[id];var live=getSurface(a.x,a.y);
        if(live&&(live.baseHeight!==a.b||live.slope!==a.m))changes.push({x:a.x,y:a.y,b:a.b,m:a.m,oldB:live.baseHeight,oldM:live.slope,w:live.waterHeight});
    }
    var applied=[];
    try{
        for(i=0;i<changes.length;i++){
            var c=changes[i],s=getSurface(c.x,c.y);
            if(!s||s.waterHeight!==c.w)throw new Error('water changed at '+c.x+','+c.y);
            s.baseHeight=c.b;s.slope=c.m;
            if(s.baseHeight!==c.b||s.slope!==c.m||s.waterHeight!==c.w)throw new Error('surface rejected at '+c.x+','+c.y);
            applied.push(c);
        }
    }catch(err){
        for(i=applied.length-1;i>=0;i--){c=applied[i];s=getSurface(c.x,c.y);if(s)try{s.baseHeight=c.oldB;s.slope=c.oldM;}catch(ignore){}}
        log('LAKE SHALLOW RAMPS v0.890: transactional rollback: '+err);return;
    }
    var improved=0;
    for(id in baseline)if(Object.prototype.hasOwnProperty.call(baseline,id)&&finalEdges[id]<baseline[id])improved++;
    log('LAKE SHALLOW RAMPS v0.890: '+changes.length+' newly flooded mouth tiles graded / '+eligible.length+' eligible, '+protectedCount+' protected; '+improved+' improved wet/dry edges, 0 worsened; '+iterations+' solve passes. Original lake water heights and normal riverbed unchanged. Tiles='+changes.slice(0,30).map(function(c){return c.x+','+c.y+':'+c.oldB+'/0x'+c.oldM.toString(16)+'>'+c.b+'/0x'+c.m.toString(16);}).join(' | '));
}


// v0.891: A separate, guarded DRY shoulder finish. The v0.890 wet-ramp
// solver cannot repair dry bank edges; this pass changes only dry tiles
// immediately at an original-lake/new-mouth junction. Never change water.
function riverDryMouthShouldersV0897(){
    var started=Date.now(), maxMs=1500, maxCandidates=48, maxEdits=12;
    function expired(){return Date.now()-started>maxMs;}
    log("LAKE DRY SHOULDERS v0.897: starting bounded pass (48 candidates / 1500 ms budget).");
    var tr=riverSeamTraceBaselineV0889;
    if(!tr||!tr.beforeMouth){log('LAKE DRY SHOULDERS v0.897: no baseline; skipped');return;}
    function key(x,y){return x+','+y;}
    // This helper was previously scoped inside the diagnostic inspector,
    // so the shoreline repair could not access it (v0.893 ReferenceError).
    function tilePlain(x,y){
        var t=map.getTile(x,y);
        return !!(t&&t.numElements===1&&t.elements&&t.elements[0].type==='surface');
    }
    function corners(t){return [t.b+((t.m&1)?2:0),t.b+((t.m&2)?2:0),t.b+((t.m&4)?2:0),t.b+((t.m&8)?2:0)];}
    var directions=[[1,0],[-1,0],[0,1],[0,-1]];
    var pairs=[[[3,0],[2,1]],[[0,3],[1,2]],[[1,0],[2,3]],[[0,1],[3,2]]];
    var grid={},ids=Object.keys(tr.afterMouth||{}),eligible=[],held=0;
    // v0.897: scan actual post-construction wet/dry shared edges, not
    // a radius around newly flooded cells (which was 81/86 wet in RJTC01).
    var seeds=[],candidateKeys={},candidateIds=[],boundaryEdges=0;
    for(var si=0;si<ids.length;si++){
        var wet=tr.afterMouth[ids[si]];
        if(!wet||!wet.w)continue;
        var nearOriginal=false;
        for(var lx=-5;lx<=5&&!nearOriginal;lx++)for(var ly=-5;ly<=5;ly++){
            if(Math.abs(lx)+Math.abs(ly)>6)continue;
            var lakeKey=key(wet.x+lx,wet.y+ly);
            if(tr.originalLakes[lakeKey]===wet.w) {nearOriginal=true;break;}
        }
        if(!nearOriginal)continue;
        seeds.push(wet);
        for(var di=0;di<4;di++){
            var nx=wet.x+directions[di][0],ny=wet.y+directions[di][1],ck=key(nx,ny);
            var dry=tr.afterMouth[ck];
            if(!dry||dry.w||!tr.full[ck]||tr.builtBeds[ck]||tr.originalLakes[ck])continue;
            boundaryEdges++;
            if(!candidateKeys[ck]){candidateKeys[ck]=true;candidateIds.push(ck);}
        }
    }
    log('LAKE DRY SHOULDERS v0.897 BOUNDARY: '+seeds.length+' lake-connected wet tiles; '+boundaryEdges+' wet/dry edges; '+candidateIds.length+' unique dry shoreline candidates.');
    candidateIds.sort();
    log('LAKE DRY SHOULDERS v0.897: evaluating '+candidateIds.length+' boundary-derived dry candidates.');
    if(expired()){log('LAKE DRY SHOULDERS v0.897: budget exhausted before analysis; skipped.');return;}
    for(var i=0;i<ids.length;i++){
        var id=ids[i],t=tr.afterMouth[id],sf=getSurface(t.x,t.y);
        if(sf)grid[id]={x:t.x,y:t.y,b:sf.baseHeight,m:sf.slope,w:sf.waterHeight};
    }
    function edge(a,b,d){
        var ac=corners(a),bc=corners(b),pair=pairs[d],v=0;
        for(var q=0;q<2;q++){var diff=ac[pair[q][0]]-bc[pair[q][1]];v+=diff*diff;}
        return v;
    }
    function local(t){
        var sum=0;
        for(var d=0;d<4;d++){
            var n=grid[key(t.x+directions[d][0],t.y+directions[d][1])];
            if(n)sum+=edge(t,n,d);
        }
        return sum;
    }
    // v0.897: diagnostics only; no relaxation of any existing guard.
    var rejectCounts={},rejectSamples={},diagnosticLimit=5;
    function reject(t,reason,extra){
        rejectCounts[reason]=(rejectCounts[reason]||0)+1;
        if(!rejectSamples[reason])rejectSamples[reason]=[];
        if(rejectSamples[reason].length<diagnosticLimit)
            rejectSamples[reason].push(t.x+','+t.y+' b='+t.b+' slope='+t.m+' water='+t.w+(extra?' '+extra:''));
        return false;
    }
    function eligibleTile(t){
        var k=key(t.x,t.y);
        if(t.w)return reject(t,'already-wet');
        if(tr.builtBeds[k])return reject(t,'built-riverbed');
        if(tr.originalLakes[k])return reject(t,'original-lake');
        if(!tr.full[k])return reject(t,'outside-river-footprint');
        var sf=getSurface(t.x,t.y);
        if(!sf)return reject(t,'missing-surface');
        if(sf.slope&16)return reject(t,'cliff-slope');
        if(!riverIsOwnedSurface(sf))return reject(t,'surface-not-owned');
        if(!tilePlain(t.x,t.y))return reject(t,'tile-not-plain');
        // Identify lake water height from a directly adjacent wet tile,
        // and require that this water connects spatially to an original lake.
        var lake=false,waterZ=0,wetNeighbors=0;
        for(var nd=0;nd<4;nd++){
            var adj=grid[key(t.x+directions[nd][0],t.y+directions[nd][1])];
            if(!adj||!adj.w)continue;
            wetNeighbors++;
            if(waterZ&&waterZ!==adj.w)return reject(t,'different-adjacent-water-heights','z='+waterZ+'/'+adj.w);
            waterZ=adj.w;
        }
        if(!wetNeighbors)return reject(t,'no-wet-shared-edge');
        for(var dx=-6;dx<=6&&!lake;dx++)for(var dy=-6;dy<=6;dy++){
            if(Math.abs(dx)+Math.abs(dy)>7)continue;
            var nk=key(t.x+dx,t.y+dy);
            if(tr.originalLakes[nk]===waterZ){lake=true;break;}
        }
        if(!lake)return reject(t,'no-same-height-original-lake-within-7','waterZ='+waterZ);
        // Do not touch boundaries with a different lake elevation or cliffs.
        for(dx=-2;dx<=2;dx++)for(dy=-2;dy<=2;dy++){
            var nearby=grid[key(t.x+dx,t.y+dy)];
            if(nearby&&nearby.w&&nearby.w!==waterZ)return reject(t,'mixed-water-heights','lakeZ='+waterZ+' otherZ='+nearby.w);
            var ns=getSurface(t.x+dx,t.y+dy);
            if(ns&&(ns.slope&16))return reject(t,'nearby-cliff');
        }
        // This is a one-step shoreline lip, not a hillside reshaper.
        var shore=waterZ/8;
        if(t.b<shore)return reject(t,'below-shore-range','shore='+shore);
        if(t.b>shore+2)return reject(t,'above-shore-range','shore='+shore);
        return true;
    }
    // Filter first; the raw seed radius is not a meaningful safety count.
    // Rank only eligible dry shoreline tiles by existing edge discontinuity,
    // with a preference for those directly touching a newly opened mouth.
    var ranked=[], scanned=0;
    for(i=0;i<candidateIds.length;i++){
        if(expired()){log('LAKE DRY SHOULDERS v0.897: budget exhausted during prefilter; no edits.');return;}
        var a=grid[candidateIds[i]];
        scanned++;
        if(!a){reject({x:-1,y:-1,b:0,m:0,w:0},'missing-grid-tile',candidateIds[i]);continue;}
        if(!eligibleTile(a))continue;
        var severe=0,wetEdge=false,changedEdge=false,score=local(a);
        for(var dd=0;dd<4;dd++){
            var xx=a.x+directions[dd][0],yy=a.y+directions[dd][1],nk=key(xx,yy),nn=grid[nk];
            if(!nn)continue;
            var e=edge(a,nn,dd);
            if(e>=16)severe++;
            if(nn.w)wetEdge=true;
            var old=tr.beforeMouth[nk];
            if(old&&old.w===0&&nn.w>0)changedEdge=true;
        }
        // An actual lake-mouth shoulder must touch water and have a
        // measurable discontinuity; untouched inland banks are excluded.
        if(!wetEdge){reject(a,'no-immediate-wet-neighbor','edgeScore='+score);continue;}
        if(score<4){reject(a,'edge-mismatch-below-threshold','edgeScore='+score);continue;}
        ranked.push({tile:a,score:score,priority:score+severe*12+(changedEdge?20:0)});
    }
    var reasonKeys=Object.keys(rejectCounts).sort();
    log('LAKE DRY SHOULDERS v0.897 DIAGNOSTIC: rejected by reason: '+(reasonKeys.length?reasonKeys.map(function(k){return k+'='+rejectCounts[k];}).join(' | '):'none'));
    for(var ri=0;ri<reasonKeys.length;ri++){
        var reason=reasonKeys[ri];
        log('LAKE DRY SHOULDERS v0.897 DIAGNOSTIC: '+reason+' samples: '+rejectSamples[reason].join(' | '));
    }
    log('LAKE DRY SHOULDERS v0.897 DIAGNOSTIC: accepted examples: '+ranked.slice(0,10).map(function(r){return r.tile.x+','+r.tile.y+' score='+r.score;}).join(' | '));
    ranked.sort(function(a,b){return b.priority-a.priority||a.tile.y-b.tile.y||a.tile.x-b.tile.x;});
    for(i=0;i<ranked.length&&i<maxCandidates;i++)eligible.push(ranked[i].tile);
    log('LAKE DRY SHOULDERS v0.897: prefilter '+scanned+' raw, '+ranked.length+' discontinuous wet-adjacent eligible; '+eligible.length+' prioritized (limit '+maxCandidates+'), '+(ranked.length-eligible.length)+' deferred.');
    log('LAKE DRY SHOULDERS v0.897: '+eligible.length+' eligible dry-bank tiles; evaluating guarded slope candidates.');
    // v0.897: read-only pre-solver geometry snapshot for every eligible shoreline tile.
    function edgeDescription(t){
        var out=[],heights=corners(t);
        for(var d=0;d<4;d++){
            var n=grid[key(t.x+directions[d][0],t.y+directions[d][1])];
            if(!n){out.push('d'+d+':missing');continue;}
            var p=pairs[d],nh=corners(n);
            out.push('d'+d+'('+n.x+','+n.y+' '+(n.w?'wet='+n.w:'dry')+') '+
                heights[p[0][0]]+'/'+heights[p[1][0]]+' vs '+nh[p[0][1]]+'/'+nh[p[1][1]]+
                ' mismatch='+edge(t,n,d));
        }
        return out.join(' | ');
    }
    // Fix only discontinuities, never manufacture a new one on another side.
    var masks=[0,1,2,4,8,3,6,12,9,7,11,13,14],proposed=[];
    for(i=0;i<eligible.length;i++){
        if(expired()){log('LAKE DRY SHOULDERS v0.897: budget exhausted during evaluation; no edits made.');return;}
        a=eligible[i];var base=a.b,mask=a.m,before=local(a),best=before,chosen=null;
        log('LAKE DRY SHOULDERS v0.897 SOLVER INPUT '+a.x+','+a.y+': base='+base+' slope=0x'+mask.toString(16)+
            ' corners=['+corners(a).join(',')+'] score='+before+' edges: '+edgeDescription(a));
        var solverReasons={},solverExamples={},tested=0,guardPassed=0,bestUnrestricted=null;
        function solverReject(reason,details){
            solverReasons[reason]=(solverReasons[reason]||0)+1;
            if(!solverExamples[reason])solverExamples[reason]=[];
            if(solverExamples[reason].length<2)solverExamples[reason].push(details);
        }
        var neighborBefore=[];
        for(var d=0;d<4;d++){
            var nb=grid[key(a.x+directions[d][0],a.y+directions[d][1])];
            neighborBefore[d]=nb?edge(a,nb,d):null;
        }
        for(var bi=0;bi<2;bi++)for(var mi=0;mi<masks.length;mi++){
            var b=bi===0?base:base-2,m=masks[mi];
            if(b<2||b>base||b+2<base-2){solverReject('base-range','b='+b+' mask=0x'+m.toString(16));continue;}
            tested++;
            a.b=b;a.m=m;
            var cc=corners(a),valid=true,shoreHeight=0;
            var reasons=[];
            for(d=0;d<4;d++){
                nb=grid[key(a.x+directions[d][0],a.y+directions[d][1])];
                if(!nb)continue;
                if(nb.w){
                    shoreHeight=nb.w/8;
                    // A dry tile cannot drop below the waterline or have a
                    // raised corner along the shared water-facing edge.
                    if(cc.some(function(v){return v<shoreHeight;})){valid=false;reasons.push("corner-below-waterline");}
                    var pair=pairs[d];
                    if(cc[pair[0][0]]>shoreHeight||cc[pair[1][0]]>shoreHeight){valid=false;reasons.push("wet-facing-edge-above-waterline");}
                }
                if(neighborBefore[d]!==null&&edge(a,nb,d)>neighborBefore[d]){valid=false;reasons.push("neighbor-edge-worsens-d"+d);}
            }
            var rawScore=local(a)+0.1*((b-base)*(b-base)+(m!==mask?1:0));
            if(!bestUnrestricted||rawScore<bestUnrestricted.score)
                bestUnrestricted={b:b,m:m,score:rawScore,reasons:reasons.slice(),corners:cc.slice()};
            if(!valid){
                var unique={};for(var rr=0;rr<reasons.length;rr++)unique[reasons[rr]]=true;
                var rkeys=Object.keys(unique);
                for(var rj=0;rj<rkeys.length;rj++)solverReject(rkeys[rj],'b='+b+' m=0x'+m.toString(16)+' score='+rawScore.toFixed(2));
            }else guardPassed++;
            if(valid){var score=rawScore;
                if(score<best-0.01){best=score;chosen={b:b,m:m};}}
        }
        a.b=base;a.m=mask;
        var reasonNames=Object.keys(solverReasons).sort();
        log('LAKE DRY SHOULDERS v0.897 SOLVER RESULT '+a.x+','+a.y+': tested='+tested+' guardPassed='+guardPassed+
            ' reasons='+reasonNames.map(function(k){return k+'='+solverReasons[k]+' ['+solverExamples[k].join('; ')+']';}).join(' | ')+
            ' bestUnrestricted='+(bestUnrestricted?('b='+bestUnrestricted.b+' mask=0x'+bestUnrestricted.m.toString(16)+
            ' corners=['+bestUnrestricted.corners.join(',')+'] score='+bestUnrestricted.score.toFixed(2)+
            ' blockedBy=['+bestUnrestricted.reasons.join(',')+']'):'none')+
            ' chosen='+(chosen?('b='+chosen.b+' mask=0x'+chosen.m.toString(16)+' score='+best.toFixed(2)):'none'));
        if(chosen)proposed.push({x:a.x,y:a.y,b:chosen.b,m:chosen.m,oldB:base,oldM:mask,w:a.w,benefit:before-best});
    }
    // Recheck against the live map after each edit. A prior edit can change
    // the score of its neighbors, so no optimistic simultaneous application.
    proposed.sort(function(a,b){return b.benefit-a.benefit;});
    var changed=[],skipped=0;
    for(i=0;i<proposed.length;i++){
        if(changed.length>=maxEdits){log('LAKE DRY SHOULDERS v0.897: edit cap reached ('+maxEdits+'); remaining proposals deferred.');break;}
        if(expired()){log('LAKE DRY SHOULDERS v0.897: budget exhausted during apply after '+changed.length+' edits; exiting safely.');break;}
        var c=proposed[i],tile=grid[key(c.x,c.y)],sf=getSurface(c.x,c.y);
        if(!sf||sf.waterHeight!==0){skipped++;continue;}
        var oldScore=local(tile),oldB=tile.b,oldM=tile.m;
        tile.b=c.b;tile.m=c.m;
        var valid=local(tile)<oldScore-0.01;
        for(d=0;d<4;d++){
            nb=grid[key(tile.x+directions[d][0],tile.y+directions[d][1])];
            if(!nb)continue;
            var oldTile={b:oldB,m:oldM},oldEdge=edge(oldTile,nb,d),newEdge=edge(tile,nb,d);
            if(newEdge>oldEdge){valid=false;break;}
        }
        if(!valid){tile.b=oldB;tile.m=oldM;skipped++;continue;}
        try{
            sf.baseHeight=c.b;sf.slope=c.m;
            if(sf.baseHeight!==c.b||sf.slope!==c.m||sf.waterHeight!==0)throw Error('surface mismatch');
            changed.push(c);log('LAKE DRY SHOULDERS v0.897 EDIT '+c.x+','+c.y+': base '+oldB+' -> '+c.b+', slope 0x'+oldM.toString(16)+' -> 0x'+c.m.toString(16)+', edge mismatch '+oldScore+' -> '+local(tile));
        }catch(e){tile.b=oldB;tile.m=oldM;try{sf.baseHeight=oldB;sf.slope=oldM;}catch(ignore){}skipped++;}
    }
    log('LAKE DRY SHOULDERS v0.897: proposed '+proposed.length+' slope corrections; '+changed.length+' dry mouth bank tiles reshaped / '+eligible.length+' eligible, '+skipped+' held; existing water unchanged; examples='+changed.slice(0,24).map(function(c){return c.x+','+c.y+':'+c.oldB+'/0x'+c.oldM.toString(16)+'>'+c.b+'/0x'+c.m.toString(16);}).join(' | '));
}

// v0.898 experimental coordinated dry shoreline patch. Unlike the single-tile
// solver, evaluate simultaneous changes on a small connected patch; unchanged
// exterior edges may never worsen. No wet tile or water level is modified.
function riverDryMouthPatchV0899(){
    var started=Date.now(), budget=1500, maxNodes=48, maxEdits=12;
    function timed(){return Date.now()-started>budget;}
    function key(x,y){return x+','+y;}
    var tr=riverSeamTraceBaselineV0889;
    if(!tr||!tr.afterMouth||!tr.originalLakes){log('LAKE PATCH v0.898: no baseline; skipped');return;}
    var dirs=[[1,0],[-1,0],[0,1],[0,-1]], pairs=[[[3,0],[2,1]],[[0,3],[1,2]],[[1,0],[2,3]],[[0,1],[3,2]]];
    function cs(t){return [t.b+((t.m&1)?2:0),t.b+((t.m&2)?2:0),t.b+((t.m&4)?2:0),t.b+((t.m&8)?2:0)];}
    function edge(a,b,d){var x=cs(a),y=cs(b),p=pairs[d],v=0;for(var z=0;z<2;z++){var q=x[p[z][0]]-y[p[z][1]];v+=q*q;}return v;}
    var grid={},ids=Object.keys(tr.afterMouth),i,d;
    for(i=0;i<ids.length;i++){var t=tr.afterMouth[ids[i]],sf=getSurface(t.x,t.y);if(sf)grid[ids[i]]={x:t.x,y:t.y,b:sf.baseHeight,m:sf.slope,w:sf.waterHeight};}
    var seeds={},wetEdges=0,protectedMixed=0;
    for(i=0;i<ids.length;i++){
        var wet=grid[ids[i]];if(!wet||!wet.w)continue;
        var lake=false;
        for(var dx=-5;dx<=5&&!lake;dx++)for(var dy=-5;dy<=5;dy++)if(Math.abs(dx)+Math.abs(dy)<=6&&tr.originalLakes[key(wet.x+dx,wet.y+dy)]===wet.w){lake=true;break;}
        if(!lake)continue;
        for(d=0;d<4;d++){
            var nk=key(wet.x+dirs[d][0],wet.y+dirs[d][1]),dry=grid[nk];
            if(!dry||dry.w||!tr.full[nk]||tr.builtBeds[nk]||tr.originalLakes[nk])continue;
            wetEdges++;seeds[nk]=true;
        }
    }
    function plain(t){var sf=getSurface(t.x,t.y),mt=map.getTile(t.x,t.y);return !!(sf&&!(sf.slope&16)&&riverIsOwnedSurface(sf)&&mt&&mt.numElements===1&&mt.elements&&mt.elements[0].type==='surface');}
    function safe(t){
        var k=key(t.x,t.y);if(t.w||!tr.full[k]||tr.builtBeds[k]||tr.originalLakes[k]||!plain(t))return false;
        var water=0,near=false;
        for(var dx=-2;dx<=2;dx++)for(var dy=-2;dy<=2;dy++){
            var n=grid[key(t.x+dx,t.y+dy)];if(n&&n.w){if(water&&water!==n.w){protectedMixed++;return false;}water=n.w;}
            var sf=getSurface(t.x+dx,t.y+dy);if(sf&&(sf.slope&16))return false;
        }
        if(!water)return false;
        for(dx=-6;dx<=6&&!near;dx++)for(dy=-6;dy<=6;dy++)if(Math.abs(dx)+Math.abs(dy)<=7&&tr.originalLakes[key(t.x+dx,t.y+dy)]===water){near=true;break;}
        return near&&t.b>=water/8&&t.b<=water/8+2;
    }
    var core=Object.keys(seeds).map(function(k){return grid[k];}).filter(function(t){return t&&safe(t);});
    core.sort(function(a,b){return a.y-b.y||a.x-b.x;});
    log('LAKE PATCH v0.898: '+wetEdges+' wet/dry edges, '+Object.keys(seeds).length+' boundary candidates, '+core.length+' eligible; mixed-height rejections='+protectedMixed+'.');
    if(!core.length||timed())return;
    // Extend each connected core by one dry ring, only if it meets the same
    // ownership, waterline, lake-height and cliff protections.
    var chosen={},queue=[];
    for(i=0;i<core.length;i++){var k=key(core[i].x,core[i].y);if(!chosen[k]){chosen[k]=true;queue.push(core[i]);}}
    var initial=queue.length;
    for(i=0;i<initial&&queue.length<maxNodes;i++)for(d=0;d<4&&queue.length<maxNodes;d++){
        var a=queue[i],k=key(a.x+dirs[d][0],a.y+dirs[d][1]),n=grid[k];
        if(n&&!chosen[k]&&safe(n)){chosen[k]=true;queue.push(n);}
    }
    if(queue.length>maxNodes)queue.length=maxNodes;
    // Work in independent connected components so patches cannot accidentally
    // couple distant lakes. Enumerate local slope alternatives using bounded
    // coordinate descent, permitting temporary internal-edge deterioration.
    var seen={},components=[];
    for(i=0;i<queue.length;i++){
        var root=queue[i],rk=key(root.x,root.y);if(seen[rk])continue;
        var comp=[],pending=[root];seen[rk]=true;
        while(pending.length){var a=pending.shift();comp.push(a);for(d=0;d<4;d++){
            var k=key(a.x+dirs[d][0],a.y+dirs[d][1]);if(chosen[k]&&!seen[k]){seen[k]=true;pending.push(grid[k]);}
        }}components.push(comp);
    }
    var masks=[0,1,2,4,8,3,6,12,9,7,11,13,14],applied=0;
    for(var ci=0;ci<components.length;ci++){
        if(timed()||applied>=maxEdits){log('LAKE PATCH v0.898: budget/edit cap; remaining components deferred.');break;}
        var comp=components[ci],member={},original={},options={},oldScore=0;
        for(i=0;i<comp.length;i++){a=comp[i];k=key(a.x,a.y);member[k]=true;original[k]={b:a.b,m:a.m};}
        function score(){var total=0;for(var j=0;j<comp.length;j++){
            var p=comp[j];for(var q=0;q<4;q++){
                var nb=grid[key(p.x+dirs[q][0],p.y+dirs[q][1])];if(!nb)continue;
                if(member[key(nb.x,nb.y)]&&q%2===1)continue;
                if(member[key(nb.x,nb.y)]&&q===3)continue;
                total+=edge(p,nb,q);
            }
        }return total;}
        function validExterior(){for(var j=0;j<comp.length;j++){
            var p=comp[j],old=original[key(p.x,p.y)],oldT={b:old.b,m:old.m};
            for(var q=0;q<4;q++){
                var nb=grid[key(p.x+dirs[q][0],p.y+dirs[q][1])];if(!nb)continue;
                if(!member[key(nb.x,nb.y)]&&edge(p,nb,q)>edge(oldT,nb,q))return false;
                if(nb.w){var h=nb.w/8,c=cs(p),pair=pairs[q];
                    if(c.some(function(v){return v<h;})||c[pair[0][0]]>h||c[pair[1][0]]>h)return false;
                }
            }
        }return true;}
        oldScore=score();var bestScore=oldScore,bestState=null,attempts=0;
        // Two complete coordinate sweeps; preserve best feasible *whole patch*
        // state, rather than rejecting temporary internal-edge worsening.
        for(var sweep=0;sweep<2&&!timed();sweep++){
            var moved=false;
            for(i=0;i<comp.length&&!timed();i++){
                a=comp[i];var ob=a.b,om=a.m,localBest=score(),pick=null;
                for(var bi=0;bi<2;bi++)for(var mi=0;mi<masks.length;mi++){
                    var b=original[key(a.x,a.y)].b-(bi*2),m=masks[mi];
                    if(b<2)continue;a.b=b;a.m=m;attempts++;
                    if(!validExterior())continue;
                    var val=score();if(val<localBest-0.01){localBest=val;pick={b:b,m:m};}
                }
                a.b=ob;a.m=om;
                if(pick){a.b=pick.b;a.m=pick.m;moved=true;}
            }
            if(validExterior()&&score()<bestScore-0.01){bestScore=score();bestState=comp.map(function(t){return {x:t.x,y:t.y,b:t.b,m:t.m};});}
            if(!moved)break;
        }
        // v0.899: simultaneous two-tile search. Both trial tiles are changed
        // BEFORE scoring or checking the exterior; neither intermediate state
        // needs to be an improvement. This differs from coordinate descent.
        // Evaluate only true edge-adjacent pairs; cap attempts and wall time.
        var pairAttempts=0,pairBest=bestScore,pairBestState=null;
        if(comp.length>=2&&!timed()){
            // Start from original map state for every independent pair.
            for(i=0;i<comp.length;i++){a=comp[i];o=original[key(a.x,a.y)];a.b=o.b;a.m=o.m;}
            var maxPairAttempts=12000;
            for(var pi=0;pi<comp.length&&!timed()&&pairAttempts<maxPairAttempts;pi++){
                var pa=comp[pi],paKey=key(pa.x,pa.y),paOrig=original[paKey];
                for(var pj=pi+1;pj<comp.length&&!timed()&&pairAttempts<maxPairAttempts;pj++){
                    var pb=comp[pj],pbKey=key(pb.x,pb.y),pbOrig=original[pbKey];
                    if(Math.abs(pa.x-pb.x)+Math.abs(pa.y-pb.y)!==1)continue;
                    for(var ab=0;ab<2&&!timed()&&pairAttempts<maxPairAttempts;ab++)for(var am=0;am<masks.length&&!timed()&&pairAttempts<maxPairAttempts;am++){
                        pa.b=paOrig.b-ab*2;pa.m=masks[am];
                        if(pa.b<2)continue;
                        for(var bb=0;bb<2&&!timed()&&pairAttempts<maxPairAttempts;bb++)for(var bm=0;bm<masks.length&&!timed()&&pairAttempts<maxPairAttempts;bm++){
                            pb.b=pbOrig.b-bb*2;pb.m=masks[bm];
                            if(pb.b<2)continue;
                            pairAttempts++;
                            if(!validExterior())continue;
                            var pairScore=score();
                            if(pairScore<pairBest-0.01){
                                pairBest=pairScore;
                                pairBestState=comp.map(function(t){return {x:t.x,y:t.y,b:t.b,m:t.m};});
                            }
                        }
                        pb.b=pbOrig.b;pb.m=pbOrig.m;
                    }
                    pa.b=paOrig.b;pa.m=paOrig.m;
                }
            }
            for(i=0;i<comp.length;i++){a=comp[i];o=original[key(a.x,a.y)];a.b=o.b;a.m=o.m;}
            if(pairBestState&&pairBest<bestScore-0.01){bestScore=pairBest;bestState=pairBestState;}
        }
        log('WATERWAY PATCH v0.899 PAIRS component '+(ci+1)+': jointAlternatives='+pairAttempts+', bestJointScore='+pairBest+', improved='+(!!pairBestState));
        // Restore grid before deciding whether to apply a patch.
        for(i=0;i<comp.length;i++){a=comp[i];var o=original[key(a.x,a.y)];a.b=o.b;a.m=o.m;}
        var changed=bestState?bestState.filter(function(p){var o=original[key(p.x,p.y)];return p.b!==o.b||p.m!==o.m;}):[];
        log('LAKE PATCH v0.898 COMPONENT '+(ci+1)+': tiles='+comp.length+' baseline='+oldScore+' best='+bestScore+' alternatives='+attempts+' changes='+changed.length+' coords='+changed.map(function(p){return p.x+','+p.y;}).join(' | '));
        if(!changed.length||changed.length>maxEdits-applied||timed())continue;
        // Preflight all surfaces, then commit atomically with rollback on error.
        var ready=true;for(i=0;i<changed.length;i++){
            var p=changed[i],sf=getSurface(p.x,p.y),o=original[key(p.x,p.y)];
            if(!sf||sf.waterHeight!==0||sf.baseHeight!==o.b||sf.slope!==o.m||!plain(p)){ready=false;break;}
        }
        if(!ready){log('LAKE PATCH v0.898: live preflight failed; skipped component '+(ci+1));continue;}
        var written=[];
        try{
            for(i=0;i<changed.length;i++){
                p=changed[i];sf=getSurface(p.x,p.y);o=original[key(p.x,p.y)];
                written.push({sf:sf,b:o.b,m:o.m});sf.baseHeight=p.b;sf.slope=p.m;
                if(sf.baseHeight!==p.b||sf.slope!==p.m||sf.waterHeight!==0)throw Error('readback mismatch');
            }
            for(i=0;i<changed.length;i++){p=changed[i];a=grid[key(p.x,p.y)];a.b=p.b;a.m=p.m;}
            applied+=changed.length;
            log('LAKE PATCH v0.898 APPLIED component '+(ci+1)+': mismatch '+oldScore+' -> '+score()+'; '+changed.map(function(p){o=original[key(p.x,p.y)];return p.x+','+p.y+' '+o.b+'/0x'+o.m.toString(16)+' -> '+p.b+'/0x'+p.m.toString(16);}).join(' | '));
        }catch(e){for(i=written.length-1;i>=0;i--){try{written[i].sf.baseHeight=written[i].b;written[i].sf.slope=written[i].m;}catch(ignore){}}log('LAKE PATCH v0.898: component rolled back: '+e);}
    }
    log('LAKE PATCH v0.898 COMPLETE: '+components.length+' connected patches; '+applied+' dry tiles reshaped; water unchanged; elapsed='+ (Date.now()-started)+'ms.');
}

// v0.9001: identify original waterway mouths BEFORE modifying terrain.
// Only water bodies actually touched by the painted selection count.
var riverJunctionPlanV09001=null;
function riverPlanJunctionsV09001(){
    var painted=getPaintedRiverbedTiles(),seen={},mouths=[],dirs=[[1,0],[-1,0],[0,1],[0,-1]];
    for(var i=0;i<painted.length;i++){
        var p=painted[i],sf=getSurface(p.x,p.y);
        if(sf&&sf.waterHeight>0)seen[p.x+','+p.y]={x:p.x,y:p.y,w:sf.waterHeight};
    }
    var visited={};
    Object.keys(seen).forEach(function(k){
        if(visited[k])return;
        var root=seen[k],q=[root],head=0,pts=[];visited[k]=true;
        while(head<q.length){
            var a=q[head++];pts.push(a);
            for(var d=0;d<4;d++){
                var nk=(a.x+dirs[d][0])+','+(a.y+dirs[d][1]),n=seen[nk];
                if(n&&!visited[nk]&&n.w===root.w){visited[nk]=true;q.push(n);}
            }
        }
        if(pts.length>=2)mouths.push({water:root.w,tiles:pts});
    });
    riverJunctionPlanV09001={mouths:mouths,dual:mouths.length>=2};
    log('WATERWAY JUNCTION PLAN v0.9001: '+mouths.length+' selected existing-water mouths; '+
        mouths.map(function(m){return m.tiles.length+' wet tiles at water Z='+m.water;}).join(' | ')+
        '; dual-ended='+riverJunctionPlanV09001.dual+'; protected original water levels.');
}
// Junction-first repair: score the whole two-tile neighborhood against its
// unchanged exterior. Unlike the old patch optimizer, allow the two tiles to
// exchange edge mismatch so long as the total boundary score decreases.
// Only dry, empty, selected bank tiles at the original wet mouth are editable.
function riverRepairDualJunctionsV09001(){
    var plan=riverJunctionPlanV09001,tr=riverSeamTraceBaselineV0889;
    if(!plan||!plan.dual||!tr||!tr.afterMouth){log('WATERWAY JUNCTION REPAIR v0.9001: dual-ended baseline unavailable; skipped');return;}
    var started=Date.now(),limit=1800,dirs=[[1,0],[-1,0],[0,1],[0,-1]],
        edges=[[[3,0],[2,1]],[[0,3],[1,2]],[[1,0],[3,2]],[[0,1],[3,2]]];
    // Correct actual shared corner correspondence for E,W,S,N.
    edges=[[[3,0],[2,1]],[[0,3],[1,2]],[[1,0],[2,3]],[[0,1],[3,2]]];
    function key(x,y){return x+','+y;}
    function corners(t){return [t.b+((t.m&1)?2:0),t.b+((t.m&2)?2:0),t.b+((t.m&4)?2:0),t.b+((t.m&8)?2:0)];}
    function mismatch(a,b,d){var ca=corners(a),cb=corners(b),e=edges[d],v=0;for(var j=0;j<2;j++){var z=ca[e[j][0]]-cb[e[j][1]];v+=z*z;}return v;}
    var grid={},keys=Object.keys(tr.afterMouth);
    for(var i=0;i<keys.length;i++){
        var p=tr.afterMouth[keys[i]],sf=getSurface(p.x,p.y);
        if(sf)grid[keys[i]]={x:p.x,y:p.y,b:sf.baseHeight,m:sf.slope,w:sf.waterHeight};
    }
    var eligible={},rejected=0;
    for(i=0;i<keys.length;i++){
        var t=grid[keys[i]],k=keys[i];
        if(!t||t.w||!tr.full[k]||tr.builtBeds[k]||tr.originalLakes[k])continue;
        var tile=map.getTile(t.x,t.y),sf=getSurface(t.x,t.y);
        if(!sf||sf.slope&16||!riverIsOwnedSurface(sf)||!tile||tile.numElements!==1||!tile.elements||tile.elements[0].type!=='surface')continue;
        var wet={},touch=false;
        for(var dx=-2;dx<=2;dx++)for(var dy=-2;dy<=2;dy++){
            var n=grid[key(t.x+dx,t.y+dy)];if(n&&n.w)wet[n.w]=true;
        }
        if(Object.keys(wet).length!==1){rejected++;continue;}
        var water=Number(Object.keys(wet)[0]);
        for(var mi=0;mi<plan.mouths.length&&!touch;mi++)if(plan.mouths[mi].water===water){
            var pts=plan.mouths[mi].tiles;
            for(var jj=0;jj<pts.length;jj++)if(Math.abs(pts[jj].x-t.x)+Math.abs(pts[jj].y-t.y)<=4){touch=true;break;}
        }
        if(!touch||t.b<water/8||t.b>water/8+4)continue;
        eligible[k]=t;
    }
    var candidates=Object.keys(eligible).sort(),pairs=0,trials=0,edits=0,improved=0,used={};
    var masks=[0,1,2,4,8,3,6,12,9,7,11,13,14];
    function localScore(a,b){var total=0,seen={};[a,b].forEach(function(p){for(var d=0;d<4;d++){
        var n=grid[key(p.x+dirs[d][0],p.y+dirs[d][1])];if(!n)continue;
        var ek=[key(p.x,p.y),key(n.x,n.y)].sort().join('|');if(seen[ek])continue;seen[ek]=true;
        total+=mismatch(p,n,d);
    }});return total;}
    function safeWater(a,b){var list=[a,b];for(var j=0;j<list.length;j++){
        var p=list[j],c=corners(p);
        for(var d=0;d<4;d++){
            var n=grid[key(p.x+dirs[d][0],p.y+dirs[d][1])];if(!n||!n.w)continue;
            var h=n.w/8,e=edges[d];
            if(c[e[0][0]]>h||c[e[1][0]]>h)return false;
            // Keep the dry surface above the neighboring water's floor.
            if(p.b<h-2)return false;
        }
    }return true;}
    for(i=0;i<candidates.length&&Date.now()-started<limit&&edits<8;i++){
        var a=eligible[candidates[i]];if(used[candidates[i]])continue;
        for(var d=0;d<4&&Date.now()-started<limit;d++){
            var b=eligible[key(a.x+dirs[d][0],a.y+dirs[d][1])];if(!b||used[key(b.x,b.y)])continue;
            pairs++;
            var ao={b:a.b,m:a.m},bo={b:b.b,m:b.m},base=localScore(a,b),best=base,bestA=null,bestB=null;
            for(var ai=0;ai<2&&Date.now()-started<limit;ai++)for(var am=0;am<masks.length;am++){
                a.b=ao.b-ai*2;a.m=masks[am];if(a.b<2)continue;
                for(var bi=0;bi<2&&Date.now()-started<limit;bi++)for(var bm=0;bm<masks.length;bm++){
                    b.b=bo.b-bi*2;b.m=masks[bm];if(b.b<2)continue;
                    trials++;if(!safeWater(a,b))continue;
                    var score=localScore(a,b);
                    if(score<best){best=score;bestA={b:a.b,m:a.m};bestB={b:b.b,m:b.m};}
                }
            }
            a.b=ao.b;a.m=ao.m;b.b=bo.b;b.m=bo.m;
            if(bestA&&best<base){
                var sa=getSurface(a.x,a.y),sb=getSurface(b.x,b.y);
                if(!sa||!sb||sa.waterHeight||sb.waterHeight||sa.baseHeight!==ao.b||sb.baseHeight!==bo.b||sa.slope!==ao.m||sb.slope!==bo.m)continue;
                try{
                    sa.baseHeight=bestA.b;sa.slope=bestA.m;sb.baseHeight=bestB.b;sb.slope=bestB.m;
                    if(sa.baseHeight!==bestA.b||sa.slope!==bestA.m||sb.baseHeight!==bestB.b||sb.slope!==bestB.m)throw Error('readback');
                    a.b=bestA.b;a.m=bestA.m;b.b=bestB.b;b.m=bestB.m;
                    edits+=(bestA.b!==ao.b||bestA.m!==ao.m?1:0)+(bestB.b!==bo.b||bestB.m!==bo.m?1:0);
                    improved++;used[key(a.x,a.y)]=true;used[key(b.x,b.y)]=true;
                    log('WATERWAY JUNCTION REPAIR v0.9001 EDIT: '+key(a.x,a.y)+' + '+key(b.x,b.y)+' score '+base+' -> '+best);
                }catch(e){try{sa.baseHeight=ao.b;sa.slope=ao.m;sb.baseHeight=bo.b;sb.slope=bo.m;}catch(ignore){}a.b=ao.b;a.m=ao.m;b.b=bo.b;b.m=bo.m;}
            }
        }
    }
    log('WATERWAY JUNCTION REPAIR v0.9001: eligible='+candidates.length+', mixed-height held='+rejected+', adjacent pairs='+pairs+', joint trials='+trials+', improved pairs='+improved+', edited dry tiles='+edits+', elapsed='+(Date.now()-started)+'ms; water unchanged.');
}

// The normal flat-bank planner intentionally stops at slopes and existing
// water. Complete only the user-painted dry shoreline tiles that connect
// ordinary constructed water to an existing lake at the SAME actual height.
// A different-height lake is left untouched and routed to waterfall discovery.
// v0.9003: Construct a shared corner-height field outward from BOTH existing
// same-level waterway beds and the new riverbed.  The field, not a per-tile
// mismatch score, determines every candidate tile's four corner heights.
// Existing waterways, riverbeds, water elevations and exterior land are fixed.
// A transaction is committed only when no affected shared vertex gets worse.
function riverConstructJunctionCornerFieldV09003(lakeSections,constructedSections){
    var tr=riverSeamTraceBaselineV0889,started=Date.now();
    function say(message){log('WATERWAY CORNER FIELD v0.9003: '+message);}
    if(!generateWater||!tr||!tr.start||!lakeSections||!lakeSections.length||!constructedSections||!constructedSections.length){
        say('No captured existing-waterway/new-river junction; skipped.');return;
    }
    if(typeof network!=='undefined'&&network.mode!=='none'){
        say('Experimental direct corner construction is single-player only; skipped.');return;
    }
    function key(x,y){return x+','+y;}
    function corners(t){return [t.b+((t.m&1)?2:0),t.b+((t.m&2)?2:0),
                                t.b+((t.m&4)?2:0),t.b+((t.m&8)?2:0)];}
    function vertex(x,y,c){return c===0?[x,y]:(c===1?[x,y+1]:(c===2?[x+1,y+1]:[x+1,y]));}
    function distance(a,b){return Math.max(Math.abs(a.x-b.x),Math.abs(a.y-b.y));}
    function vector(mask){return [((mask&4)?1:0)+((mask&8)?1:0)-((mask&1)?1:0)-((mask&2)?1:0),
                                  ((mask&2)?1:0)+((mask&4)?1:0)-((mask&1)?1:0)-((mask&8)?1:0)];}
    function plain(x,y){
        var t=map.getTile(x,y);
        return !!(t&&t.numElements===1&&t.elements&&t.elements[0].type==='surface');
    }
    var originalLevels={},sectionLevels={},levels={},i,j,k,p,s,ids=Object.keys(tr.start);
    for(i=0;i<lakeSections.length;i++)originalLevels[lakeSections[i].waterZ]=true;
    for(i=0;i<constructedSections.length;i++){
        s=constructedSections[i];
        sectionLevels[s.z*8+(waterLevel-riverDepth)*16]=true;
    }
    for(k in originalLevels)if(sectionLevels[k])levels[k]=true;
    var zList=Object.keys(levels).map(Number);
    // A mixed-height build may contain an upper mouth requiring a waterfall.
    // Until the junction pass is proven, avoid changing ANY of that build.
    if(Object.keys(originalLevels).length!==1||zList.length!==1){
        say('Different water levels or unmatched river mouths: waterfall geometry protected, no edits.');return;
    }
    var z=zList[0],h=z/8,grid={},sources=[],oldLake=[],newBed=[],maskValid={0:true,1:true,2:true,4:true,8:true,3:true,6:true,12:true,9:true,7:true,11:true,13:true,14:true};
    if(!Number.isInteger(h)||h<2){say('Invalid water height '+z+'; skipped.');return;}
    for(i=0;i<ids.length;i++){
        k=ids[i];p=tr.start[k];s=getSurface(p.x,p.y);
        if(s)grid[k]={x:p.x,y:p.y,b:s.baseHeight,m:s.slope,w:s.waterHeight};
    }
    function seed(t){
        var cc=corners(t);
        for(var n=0;n<4;n++){
            var v=vertex(t.x,t.y,n);
            sources.push({x:v[0],y:v[1],h:cc[n]});
        }
    }
    for(k in tr.originalLakes){
        p=grid[k];if(p&&p.w===z){oldLake.push(p);seed(p);}
    }
    for(k in tr.builtBeds){
        p=grid[k];if(p&&p.w===z&&!tr.originalLakes[k]){newBed.push(p);seed(p);}
    }
    if(!oldLake.length||!newBed.length||sources.length>2400||ids.length>2400){
        say('No bounded dual-bed corner source: existing='+oldLake.length+', new='+newBed.length+', anchors='+sources.length+'; skipped.');return;
    }
    // One shared height per map vertex.  Each waterbed vertex contributes a
    // cone rising by at most one normal terrain step (2 base-height units)
    // per grid vertex.  Take the lowest cone and cap it at the established
    // land/waterline height.  This is a deterministic distance construction,
    // not a search over possible corner rotations.
    var heightMemo={};
    function targetHeight(v){
        var vk=key(v[0],v[1]);
        if(Object.prototype.hasOwnProperty.call(heightMemo,vk))return heightMemo[vk];
        var best=h;
        for(var n=0;n<sources.length;n++){
            var a=sources[n],candidate=a.h+2*Math.max(Math.abs(v[0]-a.x),Math.abs(v[1]-a.y));
            if(candidate<best)best=candidate;
        }
        heightMemo[vk]=best;
        return best;
    }
    function near(x,y,arr,range){
        for(var n=0;n<arr.length;n++)if(Math.max(Math.abs(x-arr[n].x),Math.abs(y-arr[n].y))<=range)return true;
        return false;
    }
    function nearForeign(x,y){
        for(var dx=-2;dx<=2;dx++)for(var dy=-2;dy<=2;dy++){
            var t=grid[key(x+dx,y+dy)];
            if(t&&((t.w>0&&t.w!==z)||(t.m&16)))return true;
        }
        return false;
    }
    var proposals={},considered=0,rejected={protected:0,distance:0,shape:0,height:0,water:0,direction:0,unchanged:0,foreign:0},maxCandidates=180;
    ids.sort(function(a,b){var aa=grid[a],bb=grid[b];return aa&&bb?aa.y-bb.y||aa.x-bb.x:0;});
    for(i=0;i<ids.length;i++){
        k=ids[i];p=grid[k];
        if(!p||!tr.builtBanks[k]||!tr.full[k]||tr.originalLakes[k]||tr.builtBeds[k]||
           !tr.start[k]||tr.start[k].w>0||!riverIsOwnedSurface(getSurface(p.x,p.y))||!plain(p.x,p.y)||p.m&16){
            rejected.protected++;continue;
        }
        if(p.w!==0&&p.w!==z){rejected.foreign++;continue;}
        if(!near(p.x,p.y,oldLake,7)||!near(p.x,p.y,newBed,9)){
            rejected.distance++;continue;
        }
        if(nearForeign(p.x,p.y)){rejected.foreign++;continue;}
        considered++;
        if(considered>maxCandidates){say('Candidate cap '+maxCandidates+' exceeded; original terrain retained.');return;}
        var goal=[];
        for(j=0;j<4;j++)goal[j]=targetHeight(vertex(p.x,p.y,j));
        var base=Math.min.apply(Math,goal),mask=0,valid=true;
        for(j=0;j<4;j++){
            if(goal[j]===base+2)mask|=(1<<j);
            else if(goal[j]!==base)valid=false;
        }
        if(!valid||!maskValid[mask]){rejected.shape++;continue;}
        if(base===p.b&&mask===p.m){rejected.unchanged++;continue;}
        if(base<2||Math.abs(base-p.b)>2){rejected.height++;continue;}
        // Never drain a currently wet bank or silently flood a dry one.
        // The original water surface is a fixed input, not a variable.
        if((p.w===z&&(base>=h||Math.max.apply(Math,goal)>h))||
           (p.w===0&&base<h)){rejected.water++;continue;}
        var oldV=vector(p.m),newV=vector(mask);
        // A bank already rising in one direction cannot be inverted by the
        // new construction (the exact v0.9002 failure mechanism).
        if(oldV[0]*newV[0]+oldV[1]*newV[1]<0){rejected.direction++;continue;}
        proposals[k]={x:p.x,y:p.y,oldBase:p.b,oldSlope:p.m,water:p.w,base:base,slope:mask};
    }
    var initial=Object.keys(proposals).length;
    // Audit the actual shared physical corner, including all four diagonal
    // incident tiles, rather than scoring a pair of tile edges.  A patch is
    // permitted only where it DOES NOT INCREASE the height spread of any
    // affected map vertex, even on its unmodified outer boundary.
    function vertexSpan(v,plan){
        var x=v[0],y=v[1],cells=[[x,y,0],[x,y-1,1],[x-1,y-1,2],[x-1,y,3]],lo=Infinity,hi=-Infinity;
        for(var c=0;c<4;c++){
            var a=cells[c],id=key(a[0],a[1]),g=grid[id];if(!g)continue;
            var edit=plan[id],b=edit?edit.base:g.b,m=edit?edit.slope:g.m,
                elevation=b+((m&(1<<a[2]))?2:0);
            lo=Math.min(lo,elevation);hi=Math.max(hi,elevation);
        }
        return lo===Infinity?0:hi-lo;
    }
    var spansBefore={},pruned=0;
    function originalSpan(v){
        var vk=key(v[0],v[1]);
        if(!Object.prototype.hasOwnProperty.call(spansBefore,vk))spansBefore[vk]=vertexSpan(v,{});
        return spansBefore[vk];
    }
    for(var pass=0;pass<18;pass++){
        var remove=[];
        for(k in proposals){
            p=proposals[k];var helps=false,bad=false;
            for(j=0;j<4;j++){
                var v=vertex(p.x,p.y,j),was=originalSpan(v),now=vertexSpan(v,proposals);
                if(now>was)bad=true;
                if(now<was)helps=true;
            }
            if(bad||!helps)remove.push(k);
        }
        if(!remove.length)break;
        for(i=0;i<remove.length;i++){delete proposals[remove[i]];pruned++;}
    }
    var changes=Object.keys(proposals).map(function(id){return proposals[id];});
    var checked={},beforeTotal=0,afterTotal=0,worsened=0,improved=0;
    for(i=0;i<changes.length;i++){
        p=changes[i];
        for(j=0;j<4;j++){
            var vv=vertex(p.x,p.y,j),vid=key(vv[0],vv[1]);
            if(checked[vid])continue;
            checked[vid]=true;
            var prev=originalSpan(vv),after=vertexSpan(vv,proposals);
            beforeTotal+=prev;afterTotal+=after;
            if(after>prev)worsened++;
            if(after<prev)improved++;
        }
    }
    say('PLAN: existing-bed tiles='+oldLake.length+', new-bed tiles='+newBed.length+
        ', built-bank candidates='+considered+', corner proposals='+initial+', safety-pruned='+pruned+
        ', accepted='+changes.length+', affected vertices='+Object.keys(checked).length+
        ', mismatch spread='+beforeTotal+' -> '+afterTotal+', improved vertices='+improved+
        ', worsened vertices='+worsened+', elapsed='+(Date.now()-started)+'ms.');
    say('HOLDS: '+JSON.stringify(rejected)+'; originals, water elevations, ordinary riverbed and mixed-height waterfall edges protected.');
    if(!changes.length||changes.length>96||worsened||afterTotal>=beforeTotal){
        say('No globally safe connected corner-field correction; original terrain retained.');return;
    }
    for(i=0;i<changes.length;i++){
        p=changes[i];s=getSurface(p.x,p.y);
        if(!s||s.baseHeight!==p.oldBase||s.slope!==p.oldSlope||s.waterHeight!==p.water||
           !riverIsOwnedSurface(s)||!plain(p.x,p.y)){
            say('Preflight mismatch at '+p.x+','+p.y+'; nothing written.');return;
        }
    }
    var written=[];
    try{
        for(i=0;i<changes.length;i++){
            p=changes[i];s=getSurface(p.x,p.y);
            written.push({x:p.x,y:p.y,oldBase:p.oldBase,oldSlope:p.oldSlope,water:p.water});
            s.baseHeight=p.base;
            s.slope=p.slope;
            if(s.baseHeight!==p.base||s.slope!==p.slope||s.waterHeight!==p.water)
                throw Error('Terrain surface rejected planned corner heights at '+p.x+','+p.y);
        }
    }catch(e){
        for(i=written.length-1;i>=0;i--){
            var r=written[i];
            try{s=getSurface(r.x,r.y);if(s){s.baseHeight=r.oldBase;s.slope=r.oldSlope;}}
            catch(restoreError){say('WARNING: restore failed for '+r.x+','+r.y+': '+restoreError);}
        }
        say('ROLLBACK: '+e+'; attempted '+written.length+' tile(s).');return;
    }
    for(i=0;i<changes.length;i+=8){
        say('EDITS '+(i+1)+'-'+Math.min(changes.length,i+8)+': '+changes.slice(i,i+8).map(function(t){
            return t.x+','+t.y+':'+t.oldBase+'/0x'+t.oldSlope.toString(16)+' > '+t.base+'/0x'+t.slope.toString(16);
        }).join(' | '));
    }
    say('COMPLETE: '+changes.length+' rebuilt bank tiles; '+improved+' shared vertices improved, zero worsened; water elevations unchanged.');
}


// v0.9004: Construct the river/lake junction from their UNION, not from
// independently surviving bank shapes.  The blueprint is captured BEFORE
// terrain construction so the original wet mouth and the new bed are distinct.
// The post-build execution removes only submerged, formerly-dry INNER banks
// trapped between those two beds.  The banks outside the junction retain the
// original validated bank-ring construction; a strictly guarded one-ring
// transition may be added when its shared corners are demonstrably improved.
var riverJunctionUnionBlueprintV09004=null;
function riverPlanJoinedBedsV09004(lakeSections,constructedSections){
    riverJunctionUnionBlueprintV09004=null;
    if(!generateWater||!lakeSections||!lakeSections.length||!constructedSections||!constructedSections.length)return;
    var allLevels={},mouths=[],sections=[],i,j,p,k;
    for(i=0;i<lakeSections.length;i++){
        var l=lakeSections[i],lk={};
        allLevels[l.waterZ]=true;
        for(j=0;j<l.tiles.length;j++){p=l.tiles[j];lk[p.x+','+p.y]=true;}
        mouths.push({z:l.waterZ,tiles:l.tiles.slice(),lookup:lk});
    }
    for(i=0;i<constructedSections.length;i++){
        var sec=constructedSections[i],waterZ=sec.z*8+(waterLevel-riverDepth)*16;
        sections.push({z:waterZ,tiles:sec.tiles.slice()});
    }
    var distinct=Object.keys(allLevels);
    // v0.9004 is deliberately a same-level construction experiment.
    // RJTC02 (different elevations) continues through the proven waterfall.
    if(distinct.length!==1){
        log('WATERWAY UNION v0.9004 PREFLIGHT: '+mouths.length+' original mouths at '+distinct.join('/')+
            '; different elevations, protected waterfall region, no union excavation.');
        return;
    }
    var z=Number(distinct[0]),matching=sections.filter(function(t){return t.z===z;});
    if(!matching.length){
        log('WATERWAY UNION v0.9004 PREFLIGHT: no matching constructed riverbed; skipped.');return;
    }
    riverJunctionUnionBlueprintV09004={z:z,mouths:mouths,sections:matching};
    log('WATERWAY UNION v0.9004 PREFLIGHT: '+mouths.length+' original same-height mouths, '+
        matching.length+' new river section(s), water Z='+z+
        '; original mouths and constructed beds fixed; internal banks to be rebuilt after the water join.');
}
function riverBuildJoinedBedsV09004(){
    var blueprint=riverJunctionUnionBlueprintV09004,tr=riverSeamTraceBaselineV0889;
    riverJunctionUnionBlueprintV09004=null;
    function say(msg){log('WATERWAY UNION v0.9004: '+msg);}
    if(!blueprint||!tr||!tr.start||!tr.full){say('No same-level original-to-new bed blueprint; skipped.');return;}
    var begun=Date.now(),z=blueprint.z,h=z/8,dirs=[[1,0],[-1,0],[0,1],[-1,0],[0,-1]],
        xdirs=[[1,0],[0,1]],edgePairs=[[[3,0],[2,1]],[[1,0],[2,3]]],
        valid={0:1,1:1,2:1,4:1,8:1,3:1,6:1,12:1,9:1,7:1,11:1,13:1,14:1};
    function key(x,y){return x+','+y;}
    function vtx(p,c){return c===0?[p.x,p.y]:c===1?[p.x,p.y+1]:c===2?[p.x+1,p.y+1]:[p.x+1,p.y];}
    function heights(t){return [t.b+((t.m&1)?2:0),t.b+((t.m&2)?2:0),t.b+((t.m&4)?2:0),t.b+((t.m&8)?2:0)];}
    function plain(x,y){var t=map.getTile(x,y);return !!(t&&t.numElements===1&&t.elements&&t.elements[0].type==='surface');}
    function near(x,y,arr,r){for(var i=0;i<arr.length;i++)if(Math.max(Math.abs(x-arr[i].x),Math.abs(y-arr[i].y))<=r)return true;return false;}
    function get(x,y){var s=getSurface(x,y);return s?{x:x,y:y,b:s.baseHeight,m:s.slope,w:s.waterHeight}:null;}
    var lakes=[],beds=[],i,j,p,l,sec,s,waterMouth={},bedSet={};
    for(i=0;i<blueprint.mouths.length;i++){
        l=blueprint.mouths[i];if(l.z!==z)continue;
        for(j=0;j<l.tiles.length;j++){
            p=l.tiles[j];waterMouth[key(p.x,p.y)]=true;lakes.push(p);
        }
    }
    for(i=0;i<blueprint.sections.length;i++){
        sec=blueprint.sections[i];
        for(j=0;j<sec.tiles.length;j++){
            p=sec.tiles[j];if(bedSet[key(p.x,p.y)])continue;
            s=get(p.x,p.y);
            if(s&&s.w===z&&s.m===0){beds.push(s);bedSet[key(p.x,p.y)]=true;}
        }
    }
    if(!lakes.length||!beds.length||lakes.length>400||beds.length>400){
        say('Bounded joint bed unavailable; original='+lakes.length+', new='+beds.length+'; skipped.');return;
    }
    // Exact two-mouth overlap.  A tile must be near an original selected wet
    // mouth AND the newly built flat bed, be inside the selected cross-section,
    // and have been DRY before construction.  Original underwater lake beds,
    // unselected land, scenery and non-matching water are not candidates.
    var candidates=[],held={distance:0,role:0,wet:0,height:0,occupied:0,unchanged:0};
    var ids=Object.keys(tr.start);
    for(i=0;i<ids.length;i++){
        var k=ids[i],original=tr.start[k],x=original.x,y=original.y;
        if(!tr.full[k]||waterMouth[k]||bedSet[k]||original.w>0){held.role++;continue;}
        if(!near(x,y,lakes,3)||!near(x,y,beds,2)){held.distance++;continue;}
        s=get(x,y);
        if(!s||s.w!==z||!riverIsOwnedSurface(getSurface(x,y))){held.wet++;continue;}
        if(!plain(x,y)){held.occupied++;continue;}
        var nearest=null,nearD=999;
        for(j=0;j<beds.length;j++){
            var b=beds[j],d=Math.max(Math.abs(x-b.x),Math.abs(y-b.y));
            if(d<nearD){nearD=d;nearest=b;}
        }
        var floor=nearest?nearest.b:0;
        // Do not fill in deeper water, raise lake floors, or cut large hills.
        if(floor<2||floor>=h||s.b<floor||s.b>floor+4||s.m&16){held.height++;continue;}
        if(s.b===floor&&s.m===0){held.unchanged++;continue;}
        candidates.push({x:x,y:y,b:floor,m:0,oldBase:s.b,oldSlope:s.m,w:z,kind:'core'});
    }
    say('CORE PLAN: original wet mouth='+lakes.length+', constructed flat bed='+beds.length+
        ', trapped submerged banks='+candidates.length+', holds='+JSON.stringify(held)+'.');
    if(!candidates.length)return;
    if(candidates.length>64){say('More than 64 internal bank tiles: safety cap; no edits.');return;}
    var proposed={},core={},coreList=[];
    for(i=0;i<candidates.length;i++){
        p=candidates[i];proposed[key(p.x,p.y)]=p;core[key(p.x,p.y)]=true;coreList.push(p);
    }
    // Grow a single outward bank ring from the unified flat channel, sharing
    // vertex heights with its inner bed.  This ring is OPTIONAL: it can only
    // replace a newly constructed bank that passes strict direction and edge
    // checks; the normally generated outer riverbank stays untouched.
    var vertices={},seedCount=0;
    function addSeed(tile){for(var c=0;c<4;c++){var v=vtx(tile,c),id=key(v[0],v[1]);if(!vertices[id]){vertices[id]=v;seedCount++;}}}
    for(i=0;i<coreList.length;i++)addSeed(coreList[i]);
    for(i=0;i<beds.length;i++){
        var bp=beds[i];if(near(bp.x,bp.y,lakes,4))addSeed(bp);
    }
    var seedArray=Object.keys(vertices).map(function(id){return vertices[id];});
    function vector(mask){return [((mask&4)?1:0)+((mask&8)?1:0)-((mask&1)?1:0)-((mask&2)?1:0),
        ((mask&2)?1:0)+((mask&4)?1:0)-((mask&1)?1:0)-((mask&8)?1:0)];}
    var ringCandidates=[];
    for(i=0;i<ids.length;i++){
        k=ids[i];original=tr.start[k];if(!tr.builtBanks[k]||original.w!==0||proposed[k])continue;
        var rx=original.x,ry=original.y;
        if(!tr.full[k]||!near(rx,ry,lakes,4)||!near(rx,ry,beds,3)||!near(rx,ry,coreList,1))continue;
        s=get(rx,ry);
        if(!s||s.w!==z||!plain(rx,ry)||!riverIsOwnedSurface(getSurface(rx,ry))||s.m&16)continue;
        var goals=[];
        for(var c=0;c<4;c++){
            var v=vtx(s,c),dist=999;
            for(j=0;j<seedArray.length;j++){
                var vv=seedArray[j],dd=Math.max(Math.abs(v[0]-vv[0]),Math.abs(v[1]-vv[1]));
                if(dd<dist)dist=dd;
            }
            goals.push(Math.min(h,Math.min.apply(Math,coreList.map(function(q){return q.b;}))+2*dist));
        }
        var lowest=Math.min.apply(Math,goals),mask=0,ok=true;
        for(c=0;c<4;c++){
            if(goals[c]===lowest+2)mask|=1<<c;
            else if(goals[c]!==lowest)ok=false;
        }
        if(!ok||!valid[mask]||lowest<2||lowest>=h||lowest>s.b||s.b-lowest>2)continue;
        var av=vector(s.m),bv=vector(mask);
        if(av[0]*bv[0]+av[1]*bv[1]<0)continue; // no inverted slopes, unlike v0.9002
        if(s.b===lowest&&s.m===mask)continue;
        ringCandidates.push({x:rx,y:ry,b:lowest,m:mask,oldBase:s.b,oldSlope:s.m,w:z,kind:'ring'});
    }
    // Check shared corners across ALL four affected sides against the plan
    // with the core already removed. A new outer bank is accepted only when
    // it doesn't create any new >2-unit discontinuity and reduces the sum.
    function state(x,y,extra){
        var id=key(x,y),a=extra||proposed[id];
        if(a)return {b:a.b,m:a.m,w:a.w};
        return get(x,y);
    }
    function gap(a,b,dx,dy){
        if(!a||!b)return 0;
        var c1=heights(a),c2=heights(b),pairs=dx!==0?edgePairs[0]:edgePairs[1];
        return Math.max(Math.abs(c1[pairs[0][0]]-c2[pairs[0][1]]),
            Math.abs(c1[pairs[1][0]]-c2[pairs[1][1]]));
    }
    function localScore(tile,extra){
        var oldSum=0,newSum=0,validFlag=true;
        for(var d=0;d<4;d++){
            var dd=dirs[d+1],nx=tile.x+dd[0],ny=tile.y+dd[1],n=state(nx,ny);
            if(!n)continue;
            var dx=dd[0],dy=dd[1];
            var was=dx+dy>0?gap(state(tile.x,tile.y),n,dx,dy):gap(n,state(tile.x,tile.y),dx,dy);
            var now=dx+dy>0?gap(extra,n,dx,dy):gap(n,extra,dx,dy);
            oldSum+=was;newSum+=now;
            if(now>Math.max(2,was))validFlag=false;
        }
        return {ok:validFlag&&newSum<oldSum,before:oldSum,after:newSum};
    }
    ringCandidates.sort(function(a,b){return a.y-b.y||a.x-b.x;});
    var ringAccepted=0;
    for(i=0;i<ringCandidates.length&&ringAccepted<16;i++){
        p=ringCandidates[i];
        if(localScore(p,{b:p.b,m:p.m,w:p.w}).ok){proposed[key(p.x,p.y)]=p;ringAccepted++;}
    }
    var changes=Object.keys(proposed).map(function(id){return proposed[id];});
    var seenEdges={},beforeSum=0,afterSum=0,badNew=0,improved=0,worsened=0;
    for(i=0;i<changes.length;i++){
        p=changes[i];
        for(var d=0;d<4;d++){
            var dd=dirs[d+1],nx=p.x+dd[0],ny=p.y+dd[1],n=get(nx,ny);
            if(!n)continue;
            var a=key(p.x,p.y),b=key(nx,ny),eid=a<b?a+'|'+b:b+'|'+a;
            if(seenEdges[eid])continue;seenEdges[eid]=true;
            var old=get(p.x,p.y),newA=state(p.x,p.y),newB=state(nx,ny),
                forward=dd[0]+dd[1]>0,
                firstOld=forward?old:n,secondOld=forward?n:old,
                firstNew=forward?newA:newB,secondNew=forward?newB:newA,
                ov=gap(firstOld,secondOld,dd[0],dd[1]),nv=gap(firstNew,secondNew,dd[0],dd[1]);
            beforeSum+=ov;afterSum+=nv;
            if(nv<ov)improved++;
            if(nv>ov){worsened++;if(nv>=6&&ov<6)badNew++;}
        }
    }
    say('COMBINED BED PLAN: '+coreList.length+' internal banks removed, '+ringAccepted+
        ' adjoining bank tiles reshaped; compared edges '+Object.keys(seenEdges).length+
        ', edge-corner gap sum '+beforeSum+' -> '+afterSum+', improved='+improved+
        ', worsened='+worsened+', new severe gaps='+badNew+'.');
    if(badNew||afterSum>=beforeSum||changes.length>80){
        say('Joint surface failed perimeter check; original terrain retained.');return;
    }
    // Preflight entire plan, then apply as one transaction.  All water
    // heights (including already-wet lake and waterfall levels) remain exact.
    for(i=0;i<changes.length;i++){
        p=changes[i];s=getSurface(p.x,p.y);
        if(!s||s.baseHeight!==p.oldBase||s.slope!==p.oldSlope||s.waterHeight!==p.w||!plain(p.x,p.y)){
            say('Preflight changed at '+p.x+','+p.y+'; no terrain written.');return;
        }
    }
    var written=[];
    try{
        for(i=0;i<changes.length;i++){
            p=changes[i];s=getSurface(p.x,p.y);
            written.push(p);
            s.baseHeight=p.b;s.slope=p.m;
            if(s.baseHeight!==p.b||s.slope!==p.m||s.waterHeight!==p.w)
                throw Error('terrain/water readback failed at '+p.x+','+p.y);
        }
    }catch(e){
        for(i=written.length-1;i>=0;i--){
            p=written[i];
            try{s=getSurface(p.x,p.y);if(s){s.baseHeight=p.oldBase;s.slope=p.oldSlope;}}
            catch(restoreError){say('RESTORE WARNING: '+p.x+','+p.y+': '+restoreError);}
        }
        say('Transaction rolled back: '+e);return;
    }
    for(i=0;i<changes.length;i+=12){
        say('BUILT '+(i+1)+'-'+Math.min(i+12,changes.length)+': '+changes.slice(i,i+12).map(function(t){
            return t.x+','+t.y+':'+t.oldBase+'/0x'+t.oldSlope.toString(16)+
                '>'+t.b+'/0x'+t.m.toString(16)+' ('+t.kind+')';
        }).join(' | '));
    }
    say('COMPLETE: '+coreList.length+' internal bank tiles removed, '+ringAccepted+
        ' bank transitions built; water heights and both original beds unchanged; elapsed='+(Date.now()-begun)+'ms.');
}

// v0.9006 EXPERIMENT: Rebuild each selected river-to-waterway mouth from a
// single shared-corner height field.  Water is an attribute, not a veto on
// shaping the terrain below it.  A waterway at another elevation is handled
// separately; waterfall cliff transitions are never flattened across levels.
// The existing river builder and v0.9006 corner-batch fix are not changed.
function riverRebuildJunctionFieldV09006(lakeSections,constructedSections){
    var trace=riverSeamTraceBaselineV0889,started=Date.now();
    function say(msg){log('WATERWAY VERTEX UNION v0.9006: '+msg);}
    if(!generateWater||!trace||!trace.start||!lakeSections||!lakeSections.length){say('No selected original waterway; skipped');return;}
    if(typeof network!=='undefined'&&network.mode!=='none'){say('Single-player terrain transaction only; skipped');return;}
    function key(x,y){return x+','+y;}
    function vtx(x,y,c){return c===0?[x,y]:(c===1?[x,y+1]:(c===2?[x+1,y+1]:[x+1,y]));}
    function heights(t){return [t.b+((t.m&1)?2:0),t.b+((t.m&2)?2:0),t.b+((t.m&4)?2:0),t.b+((t.m&8)?2:0)];}
    function vector(m){return [((m&4)?1:0)+((m&8)?1:0)-((m&1)?1:0)-((m&2)?1:0),
        ((m&2)?1:0)+((m&4)?1:0)-((m&1)?1:0)-((m&8)?1:0)];}
    function distance(a,b){return Math.max(Math.abs(a.x-b.x),Math.abs(a.y-b.y));}
    function validMask(mask){return mask===0||mask===1||mask===2||mask===4||mask===8||mask===3||mask===6||mask===12||mask===9||mask===7||mask===11||mask===13||mask===14;}
    function read(x,y){var s=getSurface(x,y);return s?{x:x,y:y,b:s.baseHeight,m:s.slope,w:s.waterHeight}:null;}
    function plain(x,y){var t=map.getTile(x,y);return !!(t&&t.numElements===1&&t.elements&&t.elements[0].type==='surface');}
    var grid={},allIds=Object.keys(trace.start),i,j,k,t;
    // Read one CURRENT terrain snapshot.  The PRE-river trace supplies roles
    // only.  Never mistake today's wet tile for an originally wet lake tile.
    for(i=0;i<allIds.length;i++){k=allIds[i];t=trace.start[k];var live=read(t.x,t.y);if(live)grid[k]=live;}
    function at(x,y){var id=key(x,y);return grid[id]||read(x,y);}
    function dmin(x,y,arr){var r=999999;for(var n=0;n<arr.length;n++){
        var p=arr[n],d=Math.max(Math.abs(x-p.x),Math.abs(y-p.y));if(d<r)r=d;
    }return r;}
    function span(v,plan){var x=v[0],y=v[1],cells=[[x,y,0],[x,y-1,1],[x-1,y-1,2],[x-1,y,3]],lo=99999,hi=-99999;
        for(var c=0;c<4;c++){
            var q=cells[c],id=key(q[0],q[1]),live=at(q[0],q[1]);if(!live)continue;
            var replacement=plan[id],b=replacement?replacement.b:live.b,m=replacement?replacement.m:live.m;
            var h=b+((m&(1<<q[2]))?2:0);
            if(m&16){ // A steep fixed exterior tile is an immutable anchor.
                var missing=-1;for(var qn=0;qn<4;qn++)if(!(m&(1<<qn))){missing=qn;break;}
                if(q[2]===(missing+2)%4)h+=2;
            }
            if(h<lo)lo=h;if(h>hi)hi=h;
        }
        return hi===-99999?0:hi-lo;
    }
    var totalChanged=0,totalImproved=0,totalRejected=0,groups=0;
    for(var li=0;li<lakeSections.length;li++){
        var lake=lakeSections[li],z=lake.waterZ,waterBase=z/8;
        if(!Number.isInteger(waterBase)){say('Mouth '+(li+1)+' has non-tile water Z '+z+'; skipped');continue;}
        var mouth=[],beds=[],section,point;
        for(i=0;i<lake.tiles.length;i++){point=lake.tiles[i];t=at(point.x,point.y);
            if(t&&t.w===z)mouth.push(t);
        }
        for(i=0;i<constructedSections.length;i++){
            section=constructedSections[i];var sectionZ=section.z*8+(waterLevel-riverDepth)*16;
            if(sectionZ!==z)continue;
            for(j=0;j<section.tiles.length;j++){
                point=section.tiles[j];t=at(point.x,point.y);
                if(t&&t.w===z&&t.m===0&&dmin(t.x,t.y,mouth)<=10)beds.push(t);
            }
        }
        if(!mouth.length||!beds.length){say('Mouth '+(li+1)+' Z='+z+': no matching nearby built riverbed (waterfall mouth left for waterfall builder)');continue;}
        groups++;
        var region={},eligible={},seeds=[],reasons={},boundary=[],proposals={},rL=4,rB=6;
        function reject(reason){reasons[reason]=(reasons[reason]||0)+1;}
        for(i=0;i<allIds.length;i++){
            k=allIds[i];t=grid[k];if(!t)continue;
            if(dmin(t.x,t.y,mouth)>rL||dmin(t.x,t.y,beds)>rB)continue;
            region[k]=true;
            var surface=getSurface(t.x,t.y);
            if(!trace.full[k]||!surface||!riverIsOwnedSurface(surface)||!plain(t.x,t.y)||t.m&16){reject('outside-or-uneditable');continue;}
            if(t.w>0&&t.w!==z){reject('other-water-elevation');continue;}
            // A fixed flat lake/river floor serves as an anchor.  Sloping
            // ORIGINAL wet shoreline tiles may be reshaped, just like dry ones.
            if((trace.builtBeds[k]||trace.originalLakes[k]===z)&&t.m===0){reject('fixed-bed-anchor');continue;}
            // Protect the actual waterfall break, but not the entire case.
            var foreign=false;
            for(var dx=-1;dx<=1&&!foreign;dx++)for(var dy=-1;dy<=1;dy++){
                var near=at(t.x+dx,t.y+dy);
                if(near&&(near.m&16||(near.w>0&&near.w!==z))){foreign=true;break;}
            }
            if(foreign){reject('different-level-or-cliff-neighbor');continue;}
            eligible[k]=t;
        }
        var editIds=Object.keys(eligible);
        if(!editIds.length||editIds.length>180){say('Mouth '+(li+1)+' Z='+z+': editable='+editIds.length+' exceeds 1..180 safety limit; '+JSON.stringify(reasons));continue;}
        // All noneditable vertices touching this patch are fixed boundary
        // anchors.  Flat original-waterway and constructed riverbed floors
        // supply the low elevation anchors for the combined channel.
        var seenSource={},seenBoundary={};
        function addSource(x,y,h){var id=key(x,y)+':'+h;if(!seenSource[id]){seenSource[id]=true;seeds.push({x:x,y:y,h:h});}}
        for(k in region){if(!region.hasOwnProperty(k)||eligible[k])continue;
            t=grid[k];if(!t||t.m&16)continue;
            if((trace.builtBeds[k]||trace.originalLakes[k]===z)&&t.m===0){
                var tc=heights(t);for(j=0;j<4;j++){var v=vtx(t.x,t.y,j);addSource(v[0],v[1],tc[j]);}
            }
        }
        // Extend the riverbed anchors through all nearby original selected
        // waterway floor tiles, even where they lie outside the editable patch.
        var anchorTiles=mouth.concat(beds);
        for(i=0;i<anchorTiles.length;i++){
            t=anchorTiles[i];if(t.m!==0)continue;
            for(j=0;j<4;j++){var v=vtx(t.x,t.y,j);addSource(v[0],v[1],t.b);}
        }
        if(!seeds.length||seeds.length>1600){say('Mouth '+(li+1)+' Z='+z+': unusable '+seeds.length+' bed anchors; skipped');continue;}
        var vertices={};for(k in eligible){t=eligible[k];for(j=0;j<4;j++){
            var v=vtx(t.x,t.y,j);vertices[key(v[0],v[1])]=v;
        }}
        var vertexIds=Object.keys(vertices),targets={};
        for(i=0;i<vertexIds.length;i++){
            var vid=vertexIds[i],vv=vertices[vid],cx=vv[0],cy=vv[1];
            var touching=[[cx,cy,0],[cx,cy-1,1],[cx-1,cy-1,2],[cx-1,cy,3]];
            for(j=0;j<touching.length;j++){
                var q=touching[j],tk=key(q[0],q[1]),other=at(q[0],q[1]);
                if(!other||eligible[tk])continue;
                var oh=heights(other)[q[2]],fk=vid+':'+oh;
                if(!seenBoundary[fk]){seenBoundary[fk]=true;boundary.push({x:cx,y:cy,h:oh});}
            }
        }
        // Compute one and only one target elevation for every physical
        // map vertex: lowest bed-to-land slope cone, constrained by the
        // immutable perimeter of this junction patch.
        for(i=0;i<vertexIds.length;i++){
            vid=vertexIds[i];vv=vertices[vid];var ub=waterBase+4,lb=2;
            for(j=0;j<seeds.length;j++){
                var a=seeds[j],dt=Math.max(Math.abs(vv[0]-a.x),Math.abs(vv[1]-a.y));
                ub=Math.min(ub,a.h+2*dt);
            }
            for(j=0;j<boundary.length;j++){
                a=boundary[j];dt=Math.max(Math.abs(vv[0]-a.x),Math.abs(vv[1]-a.y));
                ub=Math.min(ub,a.h+2*dt);lb=Math.max(lb,a.h-2*dt);
            }
            targets[vid]=Math.max(lb,ub);
        }
        for(i=0;i<editIds.length;i++){
            k=editIds[i];t=eligible[k];var hs=[];
            for(j=0;j<4;j++){v=vtx(t.x,t.y,j);hs[j]=targets[key(v[0],v[1])];}
            var b=Math.min.apply(Math,hs),max=Math.max.apply(Math,hs),m=0,good=true;
            for(j=0;j<4;j++){if(hs[j]===b+2)m|=(1<<j);else if(hs[j]!==b)good=false;}
            if(!good||!validMask(m)){reject('nonrepresentable-corners');continue;}
            if(b===t.b&&m===t.m){reject('already-correct');continue;}
            if(t.m===0&&t.w>0&&(b>t.b||m!==0)){reject('do-not-create-submerged-ridge');continue;}
            if(t.m===0&&t.w>0&&(b>t.b||m!==0)){reject('do-not-create-submerged-ridge');continue;}
            if(b<2||Math.abs(b-t.b)>6){reject('excavation-beyond-3-steps');continue;}
            // Water is never a disqualification, but its actual height is
            // immutable and must still be above the new underwater floor.
            if(t.w>0&&(b>=t.w/8||max>t.w/8)){reject('would-displace-existing-water');continue;}
            var ov=vector(t.m),nv=vector(m);
            if(t.m!==0&&m!==0&&ov[0]*nv[0]+ov[1]*nv[1]<=0){reject('rotate-or-reverse-bank-direction');continue;}
            proposals[k]={x:t.x,y:t.y,b:b,m:m,w:t.w,oldBase:t.b,oldSlope:t.m};
        }
        var initially=Object.keys(proposals).length,spanBase={},pruned=0;
        function baseSpan(v){var vk=key(v[0],v[1]);if(!(vk in spanBase))spanBase[vk]=span(v,{});return spanBase[vk];}
        // A single tile should not be blamed for an incompatibility caused
        // by its neighbor. Remove the proposal that decreases excess shared-
        // corner disagreement most, then re-evaluate the whole joint patch.
        for(var pass=0;pass<200;pass++){
            var bad=[],pids=Object.keys(proposals);
            for(i=0;i<pids.length;i++){
                t=proposals[pids[i]];
                for(j=0;j<4;j++){
                    v=vtx(t.x,t.y,j);if(span(v,proposals)>baseSpan(v)){bad.push(v);}
                }
            }
            if(!bad.length)break;
            if(!pids.length)break;
            var rank=null,bestGain=-9999;
            for(i=0;i<pids.length;i++){
                k=pids[i];t=proposals[k];var gain=0;
                for(j=0;j<4;j++){
                    v=vtx(t.x,t.y,j);
                    var before=Math.max(0,span(v,proposals)-baseSpan(v));
                    delete proposals[k];var after=Math.max(0,span(v,proposals)-baseSpan(v));
                    proposals[k]=t;gain+=before-after;
                }
                if(gain>bestGain){bestGain=gain;rank=k;}
            }
            if(rank===null)break;
            delete proposals[rank];pruned++;
        }
        var changes=[],affected={},beforeMismatch=0,afterMismatch=0,improved=0,worsened=0;
        for(k in proposals){t=proposals[k];changes.push(t);for(j=0;j<4;j++){
            v=vtx(t.x,t.y,j);affected[key(v[0],v[1])]=v;
        }}
        var affectedIds=Object.keys(affected);
        for(i=0;i<affectedIds.length;i++){
            v=affected[affectedIds[i]];var oldGap=baseSpan(v),newGap=span(v,proposals);
            beforeMismatch+=oldGap;afterMismatch+=newGap;
            if(newGap<oldGap)improved++;
            if(newGap>oldGap)worsened++;
        }
        say('Mouth '+(li+1)+' Z='+z+' PLAN: original wet='+mouth.length+', new flat bed='+beds.length+
            ', editable wet/dry='+editIds.filter(function(id){return eligible[id].w>0;}).length+'/'+
            editIds.filter(function(id){return eligible[id].w===0;}).length+
            ', initial candidates='+initially+', pruned='+pruned+', final='+changes.length+
            ', corner mismatch='+beforeMismatch+' -> '+afterMismatch+', improved vertices='+improved+
            ', worsened vertices='+worsened+', held='+JSON.stringify(reasons)+'.');
        if(!changes.length||changes.length>90||worsened||afterMismatch>=beforeMismatch){
            say('Mouth '+(li+1)+': failed full-perimeter shared-corner validation; no terrain changed');continue;
        }
        // Preflight is separate from commit: no partial construction when
        // any candidate was altered by another routine or a scenery object.
        var safe=true;
        for(i=0;i<changes.length;i++){
            t=changes[i];var sf=getSurface(t.x,t.y);
            if(!sf||!plain(t.x,t.y)||sf.baseHeight!==t.oldBase||sf.slope!==t.oldSlope||sf.waterHeight!==t.w){safe=false;break;}
        }
        if(!safe){say('Mouth '+(li+1)+': terrain changed since preflight at '+t.x+','+t.y+'; no edits');continue;}
        var written=[];
        try{
            for(i=0;i<changes.length;i++){
                t=changes[i];sf=getSurface(t.x,t.y);written.push(t);
                sf.baseHeight=t.b;sf.slope=t.m;
                if(sf.baseHeight!==t.b||sf.slope!==t.m||sf.waterHeight!==t.w)throw Error('readback '+t.x+','+t.y);
            }
        }catch(err){
            for(i=written.length-1;i>=0;i--){
                t=written[i];try{sf=getSurface(t.x,t.y);if(sf){sf.baseHeight=t.oldBase;sf.slope=t.oldSlope;if(sf.waterHeight!==t.w)sf.waterHeight=t.w;}}
                catch(e){say('ROLLBACK ERROR at '+t.x+','+t.y+': '+e);}
            }
            say('Mouth '+(li+1)+': transaction rolled back after '+written.length+' edits: '+err);continue;
        }
        for(i=0;i<changes.length;i++){
            t=changes[i];grid[key(t.x,t.y)]={x:t.x,y:t.y,b:t.b,m:t.m,w:t.w};
        }
        totalChanged+=changes.length;totalImproved+=improved;
        for(i=0;i<changes.length;i+=10){
            say('Mouth '+(li+1)+' EDITS '+(i+1)+'-'+Math.min(i+10,changes.length)+': '+
                changes.slice(i,i+10).map(function(q){return q.x+','+q.y+' '+q.oldBase+'/0x'+q.oldSlope.toString(16)+
                    ' -> '+q.b+'/0x'+q.m.toString(16)+(q.w?' wet':' dry');}).join(' | '));
        }
        say('Mouth '+(li+1)+' COMPLETE: '+changes.length+' bank/shore tiles rebuilt, '+improved+
            ' physical vertices improved; no shared vertex worsened, no water level changed');
    }
    say('COMPLETE: '+groups+' compatible mouth(s), '+totalChanged+' terrain tiles rebuilt, '+
        totalImproved+' physical vertices improved; elapsed='+(Date.now()-started)+'ms');
}

// v0.9007/v0.9008: Blueprint the ORIGINAL wet lake floor and planned new dry bed
// BEFORE river construction. Reconstruct their shared bank height field as
// one junction mesh once the ordinary riverbed has been constructed, replacing
// the independent post-build mouth tips/ramp/vertex repairs for eligible joins.
// The outside shoreline is a hard boundary. Existing water levels are never
// altered. Water is not grounds to exclude a surface from terrain reshaping.
var riverJointBlueprintV09008=null;
function riverPlanCombinedJunctionV09008(lakeSections,constructedSections){
    riverJointBlueprintV09008=[];
    var tr=riverSeamTraceBaselineV0889;
    if(!generateWater||!tr||!tr.start||!lakeSections||!constructedSections)return;
    function key(x,y){return x+','+y;}
    function distance(a,b){return Math.max(Math.abs(a.x-b.x),Math.abs(a.y-b.y));}
    function near(p,arr,r){for(var i=0;i<arr.length;i++)if(distance(p,arr[i])<=r)return true;return false;}
    function corners(x,y){return [[x,y],[x,y+1],[x+1,y+1],[x+1,y]];}
    for(var li=0;li<lakeSections.length;li++){
        var lake=lakeSections[li],z=lake.waterZ,waterBase=z/8,matching=[],i,j,p,sec;
        for(i=0;i<constructedSections.length;i++){
            sec=constructedSections[i];
            if(sec.z*8+(waterLevel-riverDepth)*16!==z)continue;
            for(j=0;j<sec.tiles.length;j++)matching.push({x:sec.tiles[j].x,y:sec.tiles[j].y,b:sec.z-riverDepth*2});
        }
        if(!matching.length||!lake.tiles.length){
            log('JOINT TERRAIN v0.9008 BLUEPRINT: mouth '+(li+1)+' Z='+z+' no same-level planned bed; leaving waterfall transition intact.');continue;
        }
        var seeds={},wetSource=0;
        function addTile(x,y,b){var vertices=corners(x,y);for(var c=0;c<4;c++){
            var v=vertices[c],k=key(v[0],v[1]);seeds[k]=Math.min(seeds[k]===undefined?9999:seeds[k],b);
        }}
        // Flat originally-wet lake floors, including immediately adjacent
        // original wet floor outside the painted mouth, are bed anchors.
        var ids=Object.keys(tr.start);
        for(i=0;i<ids.length;i++){
            p=tr.start[ids[i]];
            if(p.w!==z||p.m!==0||p.b>=waterBase||!near(p,lake.tiles,2))continue;
            addTile(p.x,p.y,p.b);wetSource++;
        }
        for(i=0;i<matching.length;i++)addTile(matching[i].x,matching[i].y,matching[i].b);
        var seedPts=Object.keys(seeds).map(function(k){var q=k.split(',');return {x:+q[0],y:+q[1],h:seeds[k]};});
        if(seedPts.length<4||seedPts.length>1800)continue;
        riverJointBlueprintV09008.push({z:z,mouth:lake.tiles.slice(),bed:matching,seeds:seedPts,number:li+1});
        log('JOINT TERRAIN v0.9008 BLUEPRINT: mouth '+(li+1)+' Z='+z+', original wet floor anchors='+wetSource+
            ', predicted new riverbed tiles='+matching.length+', shared source vertices='+seedPts.length+
            '; calculated before bank construction, original lake water preserved.');
    }
}
function riverBuildCombinedJunctionV09008(){
    var tr=riverSeamTraceBaselineV0889,plans=riverJointBlueprintV09008||[],modified=0,connected=0;
    function say(s){log('JOINT TERRAIN v0.9008: '+s);}
    if(!tr||!tr.start||!plans.length){say('No compatible original-water-to-new-bed plan');return false;}
    if(typeof network!=='undefined'&&network.mode!=='none'){say('Only enabled in single-player');return false;}
    function key(x,y){return x+','+y;}
    function dist(a,b){return Math.max(Math.abs(a.x-b.x),Math.abs(a.y-b.y));}
    function near(p,arr,r){for(var i=0;i<arr.length;i++)if(dist(p,arr[i])<=r)return true;return false;}
    function vertices(x,y){return [[x,y],[x,y+1],[x+1,y+1],[x+1,y]];}
    // v0.9008: OpenRCT2's actual surface slope bits are 180 degrees
    // opposite to the action-space corner coordinates in v0.28's bank
    // planner. Original bank construction deliberately uses (corner+2)%4
    // for this reason (v0.30). The v0.9007 mesh omitted that rotation when
    // decoding *and* writing direct surface.slope, producing reversed banks.
    function rotateCornerBits(m){return (m&16)|((m&3)<<2)|((m&12)>>2);}
    function rawHeights(t){var m=rotateCornerBits(t.m);
        return [t.b+((m&1)?2:0),t.b+((m&2)?2:0),t.b+((m&4)?2:0),t.b+((m&8)?2:0)];}
    function read(x,y){var s=getSurface(x,y);return s?{x:x,y:y,b:s.baseHeight,m:s.slope,w:s.waterHeight}:null;}
    function plain(x,y){var t=map.getTile(x,y);return !!(t&&t.numElements===1&&t.elements&&t.elements[0].type==='surface');}
    function representable(m){return m===0||m===1||m===2||m===3||m===4||m===6||m===7||m===8||m===9||m===11||m===12||m===13||m===14;}
    var dirs=[[1,0],[0,1]],pairs=[[[3,0],[2,1]],[[1,0],[2,3]]],allIds=Object.keys(tr.start);
    for(var pi=0;pi<plans.length;pi++){
        var bp=plans[pi],z=bp.z,zBase=z/8,patch={},eligible={},held={},surface;
        function hold(r){held[r]=(held[r]||0)+1;}
        var i,j,k,t;
        for(i=0;i<allIds.length;i++){
            k=allIds[i];t=tr.start[k];
            if(!tr.full[k]||!near(t,bp.mouth,7)||!near(t,bp.bed,10))continue;
            surface=getSurface(t.x,t.y);
            if(!surface||!riverIsOwnedSurface(surface)||!plain(t.x,t.y)){hold('occupied-or-foreign');continue;}
            var current=read(t.x,t.y);
            if(current.m&16||current.w>0&&current.w!==z||t.w>0&&t.w!==z){hold('different-level-or-cliff');continue;}
            // These riverbed tiles are immutable anchors, not bank tiles.
            if(tr.builtBeds[k]){hold('new-bed-fixed');continue;}
            patch[k]=current;
        }
        var ids=Object.keys(patch);
        if(ids.length<4||ids.length>650){say('Mouth '+bp.number+': editable region '+ids.length+' outside 4..650 cap; skipped');continue;}
        // An immutable exterior height anchors every border vertex. A corner
        // shared by several outside tiles uses their nearest even-unit mean;
        // any pre-existing discrepancy stays visible in the audit below.
        var bValues={},boundary={},vSet={},fullPts={};
        for(i=0;i<ids.length;i++){
            t=patch[ids[i]];var vs=vertices(t.x,t.y);
            for(j=0;j<4;j++){
                var vv=vs[j],vk=key(vv[0],vv[1]);vSet[vk]=vv;
                var tc=[[vv[0],vv[1],0],[vv[0],vv[1]-1,1],[vv[0]-1,vv[1]-1,2],[vv[0]-1,vv[1],3]];
                for(var q=0;q<4;q++){
                    var cell=tc[q],nid=key(cell[0],cell[1]);if(patch[nid])continue;
                    var outside=read(cell[0],cell[1]);if(!outside)continue;
                    var bh=rawHeights(outside)[cell[2]];
                    if(!bValues[vk])bValues[vk]=[];bValues[vk].push(bh);
                }
            }
        }
        var boundaryIds=Object.keys(bValues);
        for(i=0;i<boundaryIds.length;i++){
            k=boundaryIds[i];var values=bValues[k],avg=0;
            for(j=0;j<values.length;j++)avg+=values[j];
            var xy=k.split(',');boundary[k]={x:+xy[0],y:+xy[1],h:2*Math.round(avg/(2*values.length))};
        }
        var boundPts=Object.keys(boundary).map(function(id){return boundary[id];});
        var vertexCache={},vIds=Object.keys(vSet);
        for(i=0;i<vIds.length;i++){
            k=vIds[i];vv=vSet[k];var ub=9999,lb=2;
            for(j=0;j<bp.seeds.length;j++){
                var a=bp.seeds[j],d=Math.max(Math.abs(vv[0]-a.x),Math.abs(vv[1]-a.y));
                ub=Math.min(ub,a.h+2*d);
            }
            // Impose an exterior-constrained smooth slope field, rather than
            // allowing the riverbed cone to cut an abrupt vertical step at
            // the edge of the editable footprint.
            for(j=0;j<boundPts.length;j++){
                a=boundPts[j];d=Math.max(Math.abs(vv[0]-a.x),Math.abs(vv[1]-a.y));
                lb=Math.max(lb,a.h-2*d);
            }
            var high=9999;
            for(j=0;j<boundPts.length;j++){
                a=boundPts[j];d=Math.max(Math.abs(vv[0]-a.x),Math.abs(vv[1]-a.y));
                high=Math.min(high,a.h+2*d);
            }
            vertexCache[k]=Math.min(high,Math.max(lb,ub));
        }
        var proposals={},reject={};
        function nope(reason){reject[reason]=(reject[reason]||0)+1;}
        for(i=0;i<ids.length;i++){
            k=ids[i];t=patch[k];vs=vertices(t.x,t.y);
            var hs=[],lo=99999,hi=-99999;
            for(j=0;j<4;j++){
                var elev=vertexCache[key(vs[j][0],vs[j][1])];hs[j]=elev;
                if(elev<lo)lo=elev;if(elev>hi)hi=elev;
            }
            var mask=0,valid=true;
            for(j=0;j<4;j++){
                if(hs[j]===lo+2)mask|=(1<<j);
                else if(hs[j]!==lo)valid=false;
            }
            if(!valid||!representable(mask)){nope('nonrepresentable-slope');continue;}
            // Corner targets are in map-vertex (planner) orientation; direct
            // surface.slope writes must use the inverse game bit orientation.
            var encodedMask=rotateCornerBits(mask);
            if(lo===t.b&&encodedMask===t.m){nope('already-correct');continue;}
            // Wet and dry surfaces use the SAME corner planner. The only
            // difference is that the resulting floor must still hold its
            // water, never drying out an existing wet surface.
            if(t.w>0&&hi>=t.w/8){nope('would-dry-flooded-tile');continue;}
            if(lo<2||Math.abs(lo-t.b)>10){nope('height-beyond-five-steps');continue;}
            proposals[k]={x:t.x,y:t.y,b:lo,m:encodedMask,w:t.w,oldBase:t.b,oldSlope:t.m};
        }
        var initial=Object.keys(proposals).length;
        function edgeGap(x,y,dx,dy,after){
            var a=read(x,y),b=read(x+dx,y+dy);
            if(!a||!b)return 0;
            var aId=key(x,y),bId=key(x+dx,y+dy);
            if(after){if(proposals[aId])a=proposals[aId];if(proposals[bId])b=proposals[bId];}
            var h1=rawHeights(a),h2=rawHeights(b),pp=dx?pairs[0]:pairs[1];
            return Math.max(Math.abs(h1[pp[0][0]]-h2[pp[0][1]]),Math.abs(h1[pp[1][0]]-h2[pp[1][1]]));
        }
        function defects(){
            var faulty=[],seen={};
            var propIds=Object.keys(proposals);
            for(var ii=0;ii<propIds.length;ii++){
                var r=proposals[propIds[ii]];
                for(var dd=0;dd<4;dd++){
                    var sx=dd===0?r.x:(dd===1?r.x-1:r.x),sy=dd===2?r.y:(dd===3?r.y-1:r.y),isX=dd<2,deltaX=isX?1:0,deltaY=isX?0:1;
                    var edgeId=key(sx,sy)+'|'+(isX?'X':'Y');
                    if(seen[edgeId])continue;seen[edgeId]=true;
                    var before=edgeGap(sx,sy,deltaX,deltaY,false),after=edgeGap(sx,sy,deltaX,deltaY,true);
                    if(after>before)faulty.push({x:sx,y:sy,dx:deltaX,dy:deltaY,before:before,after:after});
                }
            }
            return faulty;
        }
        var pruned=0,failed=false;
        for(var pass=0;pass<Math.min(400,initial+1);pass++){
            var bad=defects();if(!bad.length)break;
            var credit={},props=Object.keys(proposals);
            for(i=0;i<bad.length;i++){
                var e=bad[i],ends=[key(e.x,e.y),key(e.x+e.dx,e.y+e.dy)];
                for(j=0;j<ends.length;j++){
                    k=ends[j];if(!proposals[k])continue;
                    var saved=proposals[k];delete proposals[k];
                    var alternative=edgeGap(e.x,e.y,e.dx,e.dy,true);
                    proposals[k]=saved;
                    credit[k]=(credit[k]||0)+(e.after-alternative);
                }
            }
            var best=null,highest=0,cr=Object.keys(credit);
            for(i=0;i<cr.length;i++){
                k=cr[i];if(credit[k]>highest){highest=credit[k];best=k;}
            }
            if(best===null){failed=true;break;}
            delete proposals[best];pruned++;
        }
        if(defects().length)failed=true;
        var changes=Object.keys(proposals).map(function(id){return proposals[id];});
        var visited={},beforeSum=0,afterSum=0,badBefore=0,badAfter=0,improved=0,worsened=0;
        for(i=0;i<changes.length;i++){
            t=changes[i];
            for(var side=0;side<4;side++){
                var sx=side===0?t.x:(side===1?t.x-1:t.x),sy=side===2?t.y:(side===3?t.y-1:t.y),isX=side<2,dx=isX?1:0,dy=isX?0:1;
                var id=key(sx,sy)+'|'+(isX?'X':'Y');if(visited[id])continue;visited[id]=true;
                var bv=edgeGap(sx,sy,dx,dy,false),av=edgeGap(sx,sy,dx,dy,true);
                beforeSum+=bv;afterSum+=av;
                if(bv>2)badBefore++;if(av>2)badAfter++;
                if(av<bv)improved++;if(av>bv)worsened++;
            }
        }
        say('Mouth '+bp.number+' Z='+z+' PLAN: region='+ids.length+', original-water floor and new-bed anchors='+bp.seeds.length+
            ', exterior vertices='+boundPts.length+', proposals='+initial+', pruned='+pruned+', accepted='+changes.length+
            ', edge mismatch='+beforeSum+'>'+afterSum+', severe='+badBefore+'>'+badAfter+
            ', improved='+improved+', worsened='+worsened+', held='+JSON.stringify(reject)+'.');
        if(failed||!changes.length||changes.length>450||afterSum>=beforeSum||badAfter>badBefore||worsened>0){
            say('Mouth '+bp.number+': mesh rejected; leaving original construction unchanged.');continue;
        }
        // All-or-nothing terrain transaction, water left EXACTLY as read.
        var writable=true;
        for(i=0;i<changes.length;i++){
            t=changes[i];surface=getSurface(t.x,t.y);
            if(!surface||!plain(t.x,t.y)||surface.baseHeight!==t.oldBase||surface.slope!==t.oldSlope||surface.waterHeight!==t.w){writable=false;break;}
        }
        if(!writable){say('Mouth '+bp.number+': preflight changed at '+t.x+','+t.y+'; no edits');continue;}
        var written=[];
        try{
            for(i=0;i<changes.length;i++){
                t=changes[i];surface=getSurface(t.x,t.y);written.push(t);
                surface.baseHeight=t.b;surface.slope=t.m;
                if(surface.baseHeight!==t.b||surface.slope!==t.m||surface.waterHeight!==t.w)throw Error('readback '+t.x+','+t.y);
            }
        }catch(e){
            for(i=written.length-1;i>=0;i--){t=written[i];try{surface=getSurface(t.x,t.y);if(surface){surface.baseHeight=t.oldBase;surface.slope=t.oldSlope;}}
                catch(re){say('ROLLBACK WARNING '+t.x+','+t.y+': '+re);}}
            say('Mouth '+bp.number+' ROLLBACK '+e);continue;
        }
        modified+=changes.length;connected++;
        for(i=0;i<changes.length;i+=16){
            say('Mouth '+bp.number+' EDITS '+(i+1)+'-'+Math.min(i+16,changes.length)+': '+changes.slice(i,i+16).map(function(s){
                return s.x+','+s.y+':'+s.oldBase+'/0x'+s.oldSlope.toString(16)+'>'+s.b+'/0x'+s.m.toString(16);
            }).join(' | '));
        }
    }
    if(!connected){say('COMPLETE: no accepted joint meshes, legacy shoreline steps remain available.');return false;}
    // Water-ONLY final join. Do not alter any original wet level and never
    // use this as a way to flatten terrain: the mesh above shapes the bed.
    var newWater=0,dirs4=[[1,0],[-1,0],[0,1],[0,-1]];
    for(var iter=0;iter<3;iter++){
        var fills=[];
        for(var xi=0;xi<allIds.length;xi++){
            var id=allIds[xi];if(!tr.painted[id])continue;
            var xy=id.split(','),x=+xy[0],y=+xy[1],sf=getSurface(x,y);
            if(!sf||sf.waterHeight||!riverIsOwnedSurface(sf)||!plain(x,y))continue;
            var nearZ={},levels=[];
            for(var d4=0;d4<4;d4++){
                var ns=getSurface(x+dirs4[d4][0],y+dirs4[d4][1]);
                if(ns&&ns.waterHeight>0)nearZ[ns.waterHeight]=true;
            }
            levels=Object.keys(nearZ).map(Number);
            if(levels.length!==1)continue;
            var dest=levels[0],approved=false;
            for(var ap=0;ap<plans.length;ap++)if(plans[ap].z===dest&&near({x:x,y:y},plans[ap].bed,4)&&near({x:x,y:y},plans[ap].mouth,5))approved=true;
            if(!approved||sf.baseHeight>=dest/8||sf.slope&16)continue;
            var hs=rawHeights({b:sf.baseHeight,m:sf.slope}),max=Math.max.apply(Math,hs);
            if(max>dest/8)continue;
            fills.push({x:x,y:y,z:dest});
        }
        if(!fills.length)break;
        for(xi=0;xi<fills.length;xi++){
            var fill=fills[xi],waterSf=getSurface(fill.x,fill.y);
            if(waterSf&&waterSf.waterHeight===0&&waterSf.baseHeight<fill.z/8){
                waterSf.waterHeight=fill.z;
                if(waterSf.waterHeight===fill.z)newWater++;
            }
        }
    }
    say('COMPLETE: '+connected+' combined mouth(s), '+modified+' terrain tiles rebuilt, '+newWater+
        ' originally dry selected river-mouth tiles connected with water; original water levels unchanged.');
    return true;
}

function riverJoinSameLevelLakeMouths(lakeSections,constructedSections) {
    if(!generateWater||!lakeSections.length)return;
    var painted=getPaintedRiverbedTiles(),mask={},targets={},levels={},dirs=[[1,0],[-1,0],[0,1],[0,-1]];
    for(var j=0;j<painted.length;j++)mask[painted[j].x+','+painted[j].y]=true;
    for(j=0;j<lakeSections.length;j++)levels[lakeSections[j].waterZ]=true;
    var possible=Object.keys(levels).map(Number);
    // v0.872: Water levels are local to each shoreline. A mixed-height lake
    // selection must NOT globally turn off a safe same-level mouth. Only
    // match a lake's height to a built river segment at that same height.
    var mixed=possible.length>1, matching={},channelLevelTiles={};
    for(var cs=0;cs<constructedSections.length;cs++){
        var sec=constructedSections[cs],channelZ=sec.z*8+(waterLevel-riverDepth)*16;
        if(!levels[channelZ])continue;
        matching[channelZ]=true;
        if(!channelLevelTiles[channelZ])channelLevelTiles[channelZ]={};
        for(var st=0;st<sec.tiles.length;st++){
            var pt=sec.tiles[st];channelLevelTiles[channelZ][pt.x+','+pt.y]=true;
        }
    }
    function nearMatchingChannel(x,y,z,radius){
        var tiles=channelLevelTiles[z];if(!tiles)return false;
        for(var xx=x-radius;xx<=x+radius;xx++)for(var yy=y-radius;yy<=y+radius;yy++){
            if(tiles[xx+','+yy])return true;
        }
        return false;
    }
    if(mixed)log('LAKE SHORE CONNECTION v0.872: different lake water levels '+possible.join(',')+
        '; handling ONLY locally matching river-mouth levels; other transitions remain waterfall candidates.');
    if(!Object.keys(matching).length){
        log('LAKE SHORE CONNECTION v0.872: no constructed river section matches any lake water level; leaving all mouths for waterfall discovery.');
        return;
    }
    // v0.874: Existing lake water HEIGHTS are immutable, but their bottom
    // terrain is not. Only already-wet, painted lake-mouth tiles near an
    // actually constructed, same-level river may be graded. Limit excavation
    // to a shallow, two-tile transition and never raise the existing bed or
    // alter an unrelated lake, cliff, or occupied tile.
    var wetGraded=0,wetHeld=0,wetSamples=[];
    for(j=0;j<painted.length;j++){
        var wp=painted[j],w=getSurface(wp.x,wp.y);
        if(!w||w.waterHeight<=0||!matching[w.waterHeight]||
           !riverIsOwnedSurface(w)||!nearMatchingChannel(wp.x,wp.y,w.waterHeight,2))continue;
        var floor=worldZToBaseHeight(w.waterHeight-waterLevel*16);
        // Preserve already-deep lake bottoms and sloped shore shapes.
        // Only a flat raised underwater lip is a candidate for lowering.
        if(floor<2||w.slope!==0||w.baseHeight<=floor)continue;
        if(w.baseHeight>floor+4){wetHeld++;continue;}
        var wt=map.getTile(wp.x,wp.y);
        if(!wt||wt.numElements!==1||wt.elements[0].type!=='surface'){
            wetHeld++;continue;
        }
        var oldWet=w.waterHeight,oldBase=w.baseHeight;
        try{
            w.baseHeight=floor;
            if(w.waterHeight!==oldWet){w.baseHeight=oldBase;w.waterHeight=oldWet;wetHeld++;continue;}
            if(w.baseHeight===floor){
                wetGraded++;
                if(wetSamples.length<16)wetSamples.push(wp.x+','+wp.y+':'+oldBase+'>'+floor);
            }else wetHeld++;
        }catch(gradeErr){wetHeld++;}
    }
    log('LAKE UNDERWATER GRADE v0.874: '+wetGraded+' selected wet mouth tiles lowered; '+
        wetHeld+' protected/unsupported; sample='+wetSamples.join(' | ')+
        '; original water surface heights preserved.');
    var fixed=0,blocked=0,remaining=0,seen={};
    // At most two passes: the immediately adjacent dry lip and any next
    // painted lip exposed after that edit. No global hillside flood-fill.
    for(var pass=0;pass<3;pass++){
        var candidates=[];
        for(j=0;j<painted.length;j++){
            var t=painted[j],id=t.x+','+t.y,s=getSurface(t.x,t.y);
            if(!s||s.waterHeight>0||!riverIsOwnedSurface(s)||seen[id])continue;
            var nearby={};
            for(var d=0;d<4;d++){
                var n=getSurface(t.x+dirs[d][0],t.y+dirs[d][1]);
                if(n&&n.waterHeight>0&&levels[n.waterHeight])nearby[n.waterHeight]=true;
            }
            var heights=Object.keys(nearby).map(Number);
            // Never join two distinct lake elevations by assigning one
            // arbitrary water level to a shared crossing tile.
            if(heights.length!==1)continue;
            var z=heights[0];
            if(!matching[z]||(mixed&&!nearMatchingChannel(t.x,t.y,z,3)))continue;
            var targetBase=worldZToBaseHeight(z-waterLevel*16);
            if(targetBase<2||s.baseHeight>targetBase+riverDepth*2+2){blocked++;continue;}
            var tile=map.getTile(t.x,t.y);
            if(!tile||tile.numElements!==1||tile.elements[0].type!=='surface'){
                blocked++;continue;
            }
            candidates.push({x:t.x,y:t.y,z:z,base:targetBase});
        }
        if(!candidates.length)break;
        for(j=0;j<candidates.length;j++){
            var c=candidates[j],sf=getSurface(c.x,c.y),id=c.x+','+c.y;
            if(!sf||sf.waterHeight>0)continue;
            // Explicitly selected shoreline only; lake water is unchanged.
            try{
                sf.baseHeight=c.base;sf.slope=0;sf.waterHeight=c.z;
                if(sf.baseHeight===c.base&&sf.waterHeight===c.z){fixed++;seen[id]=true;}
                else blocked++;
            }catch(e){blocked++;log('LAKE SHORE CONNECTION: '+id+' failed: '+String(e));}
        }
    }
    for(j=0;j<painted.length;j++){
        var pt=painted[j],ss=getSurface(pt.x,pt.y);
        if(!ss||ss.waterHeight>0)continue;
        for(var dd=0;dd<4;dd++){
            var ns=getSurface(pt.x+dirs[dd][0],pt.y+dirs[dd][1]);
            if(ns&&levels[ns.waterHeight]){remaining++;break;}
        }
    }
    // v0.869: A painted bed is narrower than the selected river footprint.
    // The first pass can connect the water but leave thin bank projections at
    // the mouth. Trim ONLY small bank tips close to BOTH an existing lake
    // mouth and the newly built channel, within the selected footprint.
    var complete=buildRiverTileList(getCalculatedTotalWidth(),true),inside={},lakeWet={},channelWet={},lakeNearby={},channelNearby={};
    for(j=0;j<complete.length;j++)inside[complete[j].x+','+complete[j].y]=true;
    for(j=0;j<lakeSections.length;j++){
        var lt=lakeSections[j].tiles;
        for(var ll=0;ll<lt.length;ll++)lakeWet[lt[ll].x+','+lt[ll].y]=true;
    }
    for(j=0;j<constructedSections.length;j++){
        var ct=constructedSections[j].tiles;
        for(var cc=0;cc<ct.length;cc++)channelWet[ct[cc].x+','+ct[cc].y]=true;
    }
    // Chebyshev radius of two tiles around the mouth, not the whole lake.
    function nearAny(x,y,seeds,radius){
        for(var xx=x-radius;xx<=x+radius;xx++)for(var yy=y-radius;yy<=y+radius;yy++){
            if(seeds[xx+','+yy])return true;
        }
        return false;
    }
    // v0.870: The lake's selected wet mouth may lie several tiles from the
    // last bank corners. Count actual wet edges and limit edits to selected
    // tiles that still form thin exposed spikes, not the outer lake perimeter.
    // The old 2-tile lake radius missed the two middle pairs in Test 01.
    var trimmed=0,diagonalTrimmed=0,held=0,detail=[],reject={far:0,wetEdges:0,height:0,occupied:0,level:0};
    for(var junctionPass=0;junctionPass<3;junctionPass++){
        var tips=[];
        for(j=0;j<complete.length;j++){
            var q=complete[j],qid=q.x+','+q.y,sq=getSurface(q.x,q.y);
            if(!sq||sq.waterHeight>0||!riverIsOwnedSurface(sq))continue;
            if(!nearAny(q.x,q.y,lakeWet,5)||!nearAny(q.x,q.y,channelWet,4)){
                reject.far++;continue;
            }
            var wetNeighbors=0,wetLevel=0,conflicting=false,lowNeighbors=0;
            for(var nd=0;nd<4;nd++){
                var n=getSurface(q.x+dirs[nd][0],q.y+dirs[nd][1]);
                if(n&&n.baseHeight<sq.baseHeight)lowNeighbors++;
                if(n&&n.waterHeight>0){
                    wetNeighbors++;
                    if(wetLevel&&wetLevel!==n.waterHeight)conflicting=true;
                    wetLevel=n.waterHeight;
                }
            }
            // v0.873: A diagonal spur may only meet water along ONE cardinal
            // edge, with two additional wet neighbours across diagonals.
            // The previous >=2 cardinal-edge rule missed these saw-tooth
            // protrusions. Admit them only where wet contacts on three sides
            // agree on one level and the dry tile is part of a thin lip.
            var diagonalWet=0,diagonalOther=0;
            var diagOffsets=[[1,1],[1,-1],[-1,1],[-1,-1]];
            for(var di=0;di<4;di++){
                var dx=q.x+diagOffsets[di][0],dy=q.y+diagOffsets[di][1];
                var dn=getSurface(dx,dy);
                if(!dn||dn.waterHeight<=0)continue;
                if(wetLevel&&dn.waterHeight!==wetLevel)diagonalOther++;
                else if(!wetLevel)wetLevel=dn.waterHeight;
                diagonalWet++;
            }
            var ordinaryTip=wetNeighbors>=2&&lowNeighbors>=2;
            var diagonalTip=wetNeighbors===1&&diagonalWet>=2&&
                diagonalOther===0&&lowNeighbors>=1;
            if(!ordinaryTip&&!diagonalTip){reject.wetEdges++;continue;}
            if(conflicting||diagonalOther||!matching[wetLevel]||
               (mixed&&!nearMatchingChannel(q.x,q.y,wetLevel,4))||
               (diagonalTip&&!nearAny(q.x,q.y,channelWet,2))){reject.level++;continue;}
            var dest=worldZToBaseHeight(wetLevel-waterLevel*16);
            if(dest<2||sq.baseHeight>dest+riverDepth*2+2){reject.height++;continue;}
            var mt=map.getTile(q.x,q.y);
            if(!mt||mt.numElements!==1||mt.elements[0].type!=='surface'){
                reject.occupied++;continue;
            }
            tips.push({x:q.x,y:q.y,z:wetLevel,base:dest,diagonal:diagonalTip});
        }
        if(!tips.length)break;
        for(j=0;j<tips.length;j++){
            var tip=tips[j],ts=getSurface(tip.x,tip.y);
            if(!ts||ts.waterHeight>0)continue;
            try{
                ts.baseHeight=tip.base;ts.slope=0;ts.waterHeight=tip.z;
                if(ts.baseHeight===tip.base&&ts.waterHeight===tip.z){
                    trimmed++;if(tip.diagonal)diagonalTrimmed++;if(detail.length<24)detail.push(tip.x+','+tip.y);
                }else held++;
            }catch(err){held++;}
        }
    }
    // v0.875: Shoreline crossing continuation. Rather than looking for
    // isolated protrusions, trace the user's selected river corridor where it
    // intersects a SAME-HEIGHT lake. Existing lake water is only a reference
    // surface: excavate dry, even sloped, terrain inside the painted channel
    // and its immediate one-tile shoulder, provided it actually borders water
    // of the same height and the matching constructed river is nearby.
    // Never bridge different water elevations or cut a high outside cliff.
    var shorelineOpened=0,shorelineHeld=0,shorelineExamples=[];
    var shoulder={};
    for(j=0;j<painted.length;j++){
        var pp=painted[j];
        for(var ax=-1;ax<=1;ax++)for(var ay=-1;ay<=1;ay++){
            var xx=pp.x+ax,yy=pp.y+ay,sk=xx+','+yy;
            if(inside[sk])shoulder[sk]=true;
        }
    }
    for(var shorePass=0;shorePass<3;shorePass++){
        var shorePlan=[];
        for(j=0;j<complete.length;j++){
            var sp=complete[j],sid=sp.x+','+sp.y,sc=getSurface(sp.x,sp.y);
            if(!shoulder[sid]||!sc||sc.waterHeight!==0||!riverIsOwnedSurface(sc))continue;
            if(!nearAny(sp.x,sp.y,lakeWet,5)||!nearAny(sp.x,sp.y,channelWet,5))continue;
            var adjacentLevels={},edgeContacts=0;
            for(var sn=0;sn<4;sn++){
                var an=getSurface(sp.x+dirs[sn][0],sp.y+dirs[sn][1]);
                if(an&&an.waterHeight>0){adjacentLevels[an.waterHeight]=true;edgeContacts++;}
            }
            var shoreHeights=Object.keys(adjacentLevels).map(Number);
            if(shoreHeights.length!==1||edgeContacts<1)continue;
            var shoreZ=shoreHeights[0];
            if(!matching[shoreZ]||!nearMatchingChannel(sp.x,sp.y,shoreZ,5))continue;
            var shoreFloor=worldZToBaseHeight(shoreZ-waterLevel*16);
            if(shoreFloor<2||sc.baseHeight>shoreFloor+riverDepth*2+2){shorelineHeld++;continue;}
            var shTile=map.getTile(sp.x,sp.y);
            if(!shTile||shTile.numElements!==1||shTile.elements[0].type!=='surface'){
                shorelineHeld++;continue;
            }
            shorePlan.push({x:sp.x,y:sp.y,z:shoreZ,base:shoreFloor});
        }
        if(!shorePlan.length)break;
        for(j=0;j<shorePlan.length;j++){
            var sh=shorePlan[j],surf=getSurface(sh.x,sh.y);
            if(!surf||surf.waterHeight!==0)continue;
            try{
                surf.baseHeight=sh.base;surf.slope=0;surf.waterHeight=sh.z;
                if(surf.baseHeight===sh.base&&surf.waterHeight===sh.z){
                    shorelineOpened++;
                    if(shorelineExamples.length<20)shorelineExamples.push(sh.x+','+sh.y);
                }else shorelineHeld++;
            }catch(shErr){shorelineHeld++;}
        }
    }
    log('LAKE SHORE CORRIDOR v0.875: '+shorelineOpened+
        ' selected dry path/shoulder shoreline tiles excavated (slopes allowed); '+
        shorelineHeld+' held; samples='+shorelineExamples.join(' | ')+
        '; existing lake water levels untouched.');
    // v0.871: Separate dry-bank finish from the water-opening pass. The
    // previous releases made a continuous waterway by flattening selected
    // protrusions, but left full-height square lips at the water boundary.
    // A one-height-step bank can instead be represented by a single RCT2
    // slope: the water-facing edge stays at the lake surface while the
    // landward edge retains its original height. No lake water, high cliffs,
    // or tiles outside the painted cross-section are edited here.
    var rounded=0,roundHeld=0,roundExamples=[],roundReasons={height:0,edge:0,land:0,occupied:0};
    var edgeSlopeBits=[3,12,9,6]; // +X,-X,+Y,-Y, high land-facing corners: NE, SW, NW, ES (OpenRCT2 N=1,E=2,S=4,W=8)
    var oppositeNeighbor=[[ -1,0 ],[1,0],[0,-1],[0,1]];
    var waterDirections=[[1,0],[-1,0],[0,1],[0,-1]];
    // Snapshot eligible changes before applying any of them; prevents
    // artificial pass-order effects along the two connected shorelines.
    var roundPlan=[];
    for(j=0;j<complete.length;j++){
        var bank=complete[j],bx=bank.x,by=bank.y,bid=bx+','+by;
        var bs=getSurface(bx,by);
        if(!bs||!riverIsOwnedSurface(bs)||bs.waterHeight>0||bs.slope!==0)continue;
        if(!nearAny(bx,by,lakeWet,5)||!nearAny(bx,by,channelWet,4))continue;
        var wetMask=0,oneWater=0,conflict=false,waterLevelZ=0;
        for(var wd=0;wd<4;wd++){
            var adj=getSurface(bx+waterDirections[wd][0],by+waterDirections[wd][1]);
            if(!adj||adj.waterHeight<=0)continue;
            if(waterLevelZ&&waterLevelZ!==adj.waterHeight)conflict=true;
            waterLevelZ=adj.waterHeight;wetMask|=edgeSlopeBits[wd];oneWater++;
        }
        if(!oneWater||oneWater>2||conflict||!matching[waterLevelZ]||
           (mixed&&!nearMatchingChannel(bx,by,waterLevelZ,4))){roundReasons.edge++;continue;}
        // Only the normal two-base-height-unit bank step can form an
        // accurate non-steep slope. Do not lower taller natural cliffs.
        var shoreBase=worldZToBaseHeight(waterLevelZ);
        if(bs.baseHeight!==shoreBase+2){roundReasons.height++;continue;}
        // Keep the corners touching water at the waterline. Intersecting
        // the land-facing corner masks handles two adjacent wet sides.
        var raised=15;
        for(wd=0;wd<4;wd++){
            var wa=getSurface(bx+waterDirections[wd][0],by+waterDirections[wd][1]);
            if(wa&&wa.waterHeight===waterLevelZ)raised&=edgeSlopeBits[wd];
        }
        if(!raised){roundReasons.edge++;continue;}
        // Support the raised landward corners with nearby high ground;
        // a detached tip surrounded by water is not a bank to slope.
        var supports=0;
        for(wd=0;wd<4;wd++){
            var land=getSurface(bx+oppositeNeighbor[wd][0],by+oppositeNeighbor[wd][1]);
            if(land&&land.waterHeight===0&&land.baseHeight>=bs.baseHeight)supports++;
        }
        if(!supports){roundReasons.land++;continue;}
        var bTile=map.getTile(bx,by);
        if(!bTile||bTile.numElements!==1||bTile.elements[0].type!=='surface'){
            roundReasons.occupied++;continue;
        }
        roundPlan.push({x:bx,y:by,base:shoreBase,slope:raised,oldBase:bs.baseHeight});
    }
    for(j=0;j<roundPlan.length;j++){
        var rp=roundPlan[j],res=getSurface(rp.x,rp.y);
        if(!res||res.waterHeight>0||res.baseHeight!==rp.oldBase||res.slope!==0){roundHeld++;continue;}
        try{
            res.baseHeight=rp.base;res.slope=rp.slope;
            if(res.baseHeight===rp.base&&res.slope===rp.slope){
                rounded++;if(roundExamples.length<20)roundExamples.push(rp.x+','+rp.y+':'+rp.slope);
            }else roundHeld++;
        }catch(roundError){roundHeld++;}
    }
    log('LAKE BANK FINISH v0.871: '+rounded+' adjacent dry shoreline tiles sloped toward same-level water; '+
        roundHeld+' held; sample='+roundExamples.join(' | ')+
        '; skipped height='+roundReasons.height+', edge='+roundReasons.edge+
        ', unsupported='+roundReasons.land+', occupied='+roundReasons.occupied+
        '. No further lake-mouth excavation.');
    log('LAKE MOUTH BLEND v0.873: '+trimmed+' selected narrow bank-tip tiles removed ('+diagonalTrimmed+' diagonal one-edge spurs) near lake/channel junctions; '+
        held+' blocked; sample tiles='+detail.join(' | ')+'; rejected far='+reject.far+
        ', wet-edge='+reject.wetEdges+', level='+reject.level+', height='+reject.height+
        ', occupied='+reject.occupied+'. Unselected lake and bank terrain protected.');
    log('LAKE SHORE CONNECTION v0.868: '+fixed+' selected dry shoreline tiles joined to existing water; '+
        blocked+' unsafe/occupied tiles held; '+remaining+' dry selected water-adjacent tiles remain. '+
        'Existing lake surfaces and nonselected terrain untouched.');
}


// v0.876: Reconcile the actual river/lake seam after the normal flat
// river and the original mouth-opening stages have finished. The previous
// stages used distance-to-both-seeds tests: at an oblique lake mouth those
// can exclude exactly the bank tiles that need reshaping. This stage instead
// starts from the user's *painted corridor*, detects real same-level water
// contacts, and finishes the shared bank edge with the correct corner mask.
// It never changes existing water heights or joins different-height lakes.
function riverReconcileLakeMouthGeometry(lakeSections,constructedSections) {
    if(!generateWater||!lakeSections.length||!constructedSections.length)return;
    var painted=getPaintedRiverbedTiles(),core={},full={},originalWet={},i,j;
    var complete=buildRiverTileList(getCalculatedTotalWidth(),true);
    for(i=0;i<painted.length;i++)core[painted[i].x+','+painted[i].y]=true;
    for(i=0;i<complete.length;i++)full[complete[i].x+','+complete[i].y]=true;
    var lakeByLevel={},channelByLevel={};
    for(i=0;i<lakeSections.length;i++){
        var lake=lakeSections[i],lz=lake.waterZ;
        if(!lakeByLevel[lz])lakeByLevel[lz]={};
        for(j=0;j<lake.tiles.length;j++){
            var la=lake.tiles[j],lk=la.x+','+la.y;
            lakeByLevel[lz][lk]=true;
            var ls=getSurface(la.x,la.y);
            if(ls)originalWet[lk]=ls.waterHeight;
        }
    }
    for(i=0;i<constructedSections.length;i++){
        var channel=constructedSections[i],cz=channel.z*8+(waterLevel-riverDepth)*16;
        if(!lakeByLevel[cz])continue;
        if(!channelByLevel[cz])channelByLevel[cz]={};
        for(j=0;j<channel.tiles.length;j++){
            var ca=channel.tiles[j];channelByLevel[cz][ca.x+','+ca.y]=true;
        }
    }
    var levels=Object.keys(channelByLevel).map(Number);
    if(!levels.length){log('LAKE MOUTH RECONCILE v0.876: no constructed channel matches an existing lake elevation; waterfall-only connections preserved.');return;}
    var dirs=[[1,0],[-1,0],[0,1],[0,-1]],diags=[[1,1],[1,-1],[-1,1],[-1,-1]];
    // For a water neighbour, the corners on that shared edge stay LOW.
    // getTileCornerVertexKey: N=(x,y), E=(x,y+1), S=(x+1,y+1), W=(x+1,y).
    // +X water -> raise N,E (1|2=3); -X -> raise S,W (4|8=12);
    // +Y water -> raise N,W (1|8=9); -Y -> raise E,S (2|4=6).
    // Corner indices N/E/S/W match OpenRCT2's bit order 1/2/4/8.
    var landMasks=[3,12,9,6];
    function nearSeed(x,y,set,r){
        if(!set)return false;
        for(var dx=-r;dx<=r;dx++)for(var dy=-r;dy<=r;dy++)
            if(set[(x+dx)+','+(y+dy)])return true;
        return false;
    }
    function plainTile(x,y){
        var t=map.getTile(x,y);
        return !!(t&&t.numElements===1&&t.elements&&t.elements[0].type==='surface');
    }
    // The painted bed plus its immediate shoulder is the only region where
    // new water can be introduced. Farther bank rings stay land.
    var shoulder={};
    for(i=0;i<painted.length;i++){
        var pt=painted[i];
        for(var dx=-1;dx<=1;dx++)for(var dy=-1;dy<=1;dy++){
            var k=(pt.x+dx)+','+(pt.y+dy);
            if(full[k])shoulder[k]=true;
        }
    }
    var opened=0,graded=0,oriented=0,held=0,openExamples=[],gradeExamples=[],slopeExamples=[];
    // Multi-pass opening treats already-wet shoreline as the source and may
    // advance across several contiguous selected sloped mouth cells. Each
    // tile must border matching water and must stay below the existing
    // surface; it is never allowed to flood across a foreign water level.
    for(var pass=0;pass<6;pass++){
        var plan=[];
        for(i=0;i<complete.length;i++){
            var p=complete[i],key=p.x+','+p.y,s=getSurface(p.x,p.y);
            if(!shoulder[key]||!s||!riverIsOwnedSurface(s)||s.waterHeight>0)continue;
            if(!plainTile(p.x,p.y))continue;
            var wetLevels={},cardinal={},diagonal={},sameEdges={};
            for(var d=0;d<4;d++){
                var n=getSurface(p.x+dirs[d][0],p.y+dirs[d][1]);
                if(n&&n.waterHeight>0){
                    wetLevels[n.waterHeight]=true;
                    cardinal[n.waterHeight]=(cardinal[n.waterHeight]||0)+1;
                    sameEdges[d]=n.waterHeight;
                }
                var dn=getSurface(p.x+diags[d][0],p.y+diags[d][1]);
                if(dn&&dn.waterHeight>0){
                    wetLevels[dn.waterHeight]=true;
                    diagonal[dn.waterHeight]=(diagonal[dn.waterHeight]||0)+1;
                }
            }
            var zKeys=Object.keys(wetLevels);
            // At a waterfall lip, preserve the water-level divide.
            if(zKeys.length!==1)continue;
            var z=Number(zKeys[0]);
            if(!channelByLevel[z])continue;
            var edge=cardinal[z]||0,diag=diagonal[z]||0;
            if(edge<1)continue;
            // No need for the OLD requirement of proximity to both the lake
            // and its flat riverbed at every candidate. The painted centre
            // line itself is an authorization to join at a matching level.
            var inBed=!!core[key];
            if(!inBed && (pass>0 || !(edge>=2 || (edge===1&&diag>=2))))continue;
            // Limit this to the actual mouth neighbourhood, not the entire
            // external bank of a lake encountered along the selected path.
            if(!nearSeed(p.x,p.y,lakeByLevel[z],9) ||
               !nearSeed(p.x,p.y,channelByLevel[z],12))continue;
            var floor=worldZToBaseHeight(z-waterLevel*16);
            if(floor<2||s.baseHeight>floor+riverDepth*2+2){held++;continue;}
            plan.push({x:p.x,y:p.y,z:z,floor:floor,base:s.baseHeight,wetEdges:edge});
        }
        if(!plan.length)break;
        var progress=0;
        for(i=0;i<plan.length;i++){
            var q=plan[i],surf=getSurface(q.x,q.y),oldWater=surf&&surf.waterHeight;
            if(!surf||oldWater>0)continue;
            try{
                surf.baseHeight=q.floor;surf.slope=0;surf.waterHeight=q.z;
                if(surf.baseHeight===q.floor&&surf.waterHeight===q.z){
                    opened++;progress++;
                    if(openExamples.length<30)openExamples.push(q.x+','+q.y);
                }else held++;
            }catch(openError){held++;}
        }
        if(!progress)break;
    }
    // A selected *existing wet* lake tile can still carry a dry projecting
    // corner at the connection. Only grade such exposed wet mouths, not the
    // whole lake. Its original water height is kept unchanged throughout.
    for(i=0;i<painted.length;i++){
        var w=painted[i],wid=w.x+','+w.y,ws=getSurface(w.x,w.y),oldZ=originalWet[wid];
        if(!oldZ||!channelByLevel[oldZ]||!ws||ws.waterHeight!==oldZ||!ws.slope)continue;
        if(!nearSeed(w.x,w.y,channelByLevel[oldZ],9)||!plainTile(w.x,w.y))continue;
        var wetFloor=worldZToBaseHeight(oldZ-waterLevel*16);
        if(wetFloor<2||ws.baseHeight>wetFloor+4)continue;
        // An exposed raised corner at/above the water surface is unsafe as a
        // river mouth; the user painted this tile as riverbed, not dry bank.
        if(ws.baseHeight*8+((ws.slope&16)?32:16)<oldZ)continue;
        var prevBase=ws.baseHeight,prevSlope=ws.slope;
        try{
            ws.baseHeight=wetFloor;ws.slope=0;
            if(ws.waterHeight===oldZ&&ws.baseHeight===wetFloor&&ws.slope===0){
                graded++;if(gradeExamples.length<24)gradeExamples.push(wid+':'+prevBase+'/0x'+prevSlope.toString(16));
            }else{
                ws.baseHeight=prevBase;ws.slope=prevSlope;ws.waterHeight=oldZ;held++;
            }
        }catch(wetErr){held++;}
    }
    // Finish the *dry* boundary, too. Previously v0.871 handled only a
    // completely flat high tile. Most actual lake and river banks are ALREADY
    // sloped, with one or more corners facing the wrong way. Reorient these
    // one-step bank tiles to the observed matching-water edge, keeping the
    // landward corners high and the waterward corners at the waterline.
    var bankPlan=[];
    for(i=0;i<complete.length;i++){
        var b=complete[i],bk=b.x+','+b.y,bs=getSurface(b.x,b.y);
        if(!shoulder[bk]||core[bk]||!bs||!riverIsOwnedSurface(bs)||bs.waterHeight>0||
           !plainTile(b.x,b.y)||(bs.slope&16))continue;
        var edgeCount=0,wz=0,conflict=false,mask=15,wetSides=0;
        for(var dir=0;dir<4;dir++){
            var nb=getSurface(b.x+dirs[dir][0],b.y+dirs[dir][1]);
            if(!nb||nb.waterHeight<=0)continue;
            if(wz&&nb.waterHeight!==wz)conflict=true;
            wz=nb.waterHeight;edgeCount++;mask&=landMasks[dir];wetSides|=(1<<dir);
        }
        if(conflict||!wz||!channelByLevel[wz]||edgeCount>2||mask===0)continue;
        if(!nearSeed(b.x,b.y,lakeByLevel[wz],9)||!nearSeed(b.x,b.y,channelByLevel[wz],12))continue;
        var shoreBase=worldZToBaseHeight(wz);
        // A single non-steep bank step: either level at waterline with a
        // raised corner, or one level higher and flat (the old uncut lip).
        if(!((bs.baseHeight===shoreBase&&bs.slope!==0)||
             (bs.baseHeight===shoreBase+2&&bs.slope===0)))continue;
        if(bs.baseHeight===shoreBase&&bs.slope===mask)continue;
        var support=false;
        for(var dir2=0;dir2<4;dir2++){
            if(wetSides&(1<<dir2))continue;
            var ln=getSurface(b.x+dirs[dir2][0],b.y+dirs[dir2][1]);
            if(ln&&ln.waterHeight===0&&ln.baseHeight>=shoreBase+2){support=true;break;}
        }
        if(!support)continue;
        bankPlan.push({x:b.x,y:b.y,base:shoreBase,slope:mask,oldBase:bs.baseHeight,oldSlope:bs.slope});
    }
    for(i=0;i<bankPlan.length;i++){
        var bp=bankPlan[i],bo=getSurface(bp.x,bp.y);
        if(!bo||bo.waterHeight>0||bo.baseHeight!==bp.oldBase||bo.slope!==bp.oldSlope)continue;
        try{
            bo.baseHeight=bp.base;bo.slope=bp.slope;
            if(bo.baseHeight===bp.base&&bo.slope===bp.slope){
                oriented++;if(slopeExamples.length<25)slopeExamples.push(bp.x+','+bp.y+':0x'+bp.oldSlope.toString(16)+'->0x'+bp.slope.toString(16));
            }else held++;
        }catch(bankError){held++;}
    }
    // Audit AFTER every mouth modification: older BUMP POSTBUILD AUDIT ran
    // before the opening and therefore described defects already repaired.
    var residualCore=0,residualBank=0,residualWetCorners=0,samples=[];
    for(i=0;i<complete.length;i++){
        var a=complete[i],id=a.x+','+a.y,as=getSurface(a.x,a.y);
        if(!as||!shoulder[id])continue;
        var contacts={};var count={};
        for(j=0;j<4;j++){
            var n=getSurface(a.x+dirs[j][0],a.y+dirs[j][1]);
            if(n&&n.waterHeight>0){contacts[n.waterHeight]=true;count[n.waterHeight]=(count[n.waterHeight]||0)+1;}
        }
        var same=Object.keys(contacts).filter(function(k){return !!channelByLevel[k];});
        if(same.length!==1||Object.keys(contacts).length!==1)continue;
        var zv=Number(same[0]);
        if(!nearSeed(a.x,a.y,lakeByLevel[zv],9)||!nearSeed(a.x,a.y,channelByLevel[zv],12))continue;
        if(as.waterHeight===0){
            if(core[id]){residualCore++;if(samples.length<16)samples.push('bed '+id);}
            else if((count[zv]||0)>=2){residualBank++;if(samples.length<16)samples.push('bank '+id);}
        }else if(core[id]&&as.waterHeight===zv&&as.slope&&
                 as.baseHeight*8+((as.slope&16)?32:16)>=zv){
            residualWetCorners++;if(samples.length<16)samples.push('wet corner '+id);
        }
    }
    var preserved=0;
    Object.keys(originalWet).forEach(function(id){
        var xy=id.split(','),s=getSurface(Number(xy[0]),Number(xy[1]));
        if(!s||s.waterHeight!==originalWet[id])preserved++;
    });
    log('LAKE MOUTH RECONCILE v0.876: '+opened+' dry riverbed/shoulder tiles excavated; '+
        graded+' submerged lake-mouth corners graded; '+oriented+' dry bank slopes reoriented; '+held+
        ' blocked/unsupported. Remaining same-level mouth issues: '+residualCore+' dry painted-bed, '+
        residualBank+' stranded bank, '+residualWetCorners+' exposed wet corners. Existing water-height changes='+
        preserved+' (must be zero). Levels='+levels.join(',')+'; samples='+samples.join(' | '));
    if(openExamples.length)log('LAKE MOUTH RECONCILE OPENED: '+openExamples.join(' | '));
    if(gradeExamples.length)log('LAKE MOUTH RECONCILE WET GRADE: '+gradeExamples.join(' | '));
    if(slopeExamples.length)log('LAKE MOUTH RECONCILE BANK SLOPES: '+slopeExamples.join(' | '));
}

// v0.877: Blend a *band* of existing lake shoreline into newly built river banks.
// v0.886 correction: the original v0.877 claim about slope bits was WRONG.
// OpenRCT2 Slope.h and MapGetCornerHeight use N=1, E=2, S=4, W=8.
// Shared-edge comparisons must decode these real bits, not [2,4,8,1].
// Dry bank tiles may move by up to two terrain steps; existing wet tiles,
// foreign water levels, steep cliff tiles and terrain outside the complete
// painted cross-section are immovable boundary conditions.
function riverBlendLakeBankSeamsV0877(lakeSections,constructedSections){
    if(!generateWater||!lakeSections||!constructedSections||!lakeSections.length||!constructedSections.length)return;
    var start=Date.now(), i,j,d;
    var fullTiles=buildRiverTileList(getCalculatedTotalWidth(),true),full={};
    for(i=0;i<fullTiles.length;i++)full[fullTiles[i].x+','+fullTiles[i].y]=true;
    var lakes={},channels={};
    function key(x,y){return x+','+y;}
    function near(x,y,dict,r){
        if(!dict)return false;
        for(var dx=-r;dx<=r;dx++)for(var dy=-r;dy<=r;dy++)
            if(dict[key(x+dx,y+dy)])return true;
        return false;
    }
    function plain(x,y){
        var t=map.getTile(x,y);
        return !!(t&&t.numElements===1&&t.elements&&t.elements[0].type==='surface');
    }
    for(i=0;i<lakeSections.length;i++){
        var lake=lakeSections[i],z=lake.waterZ;
        if(!lakes[z])lakes[z]={};
        for(j=0;j<lake.tiles.length;j++)lakes[z][key(lake.tiles[j].x,lake.tiles[j].y)]=true;
    }
    for(i=0;i<constructedSections.length;i++){
        var section=constructedSections[i],level=section.z*8+(waterLevel-riverDepth)*16;
        if(!lakes[level])continue;
        if(!channels[level])channels[level]={};
        for(j=0;j<section.tiles.length;j++)channels[level][key(section.tiles[j].x,section.tiles[j].y)]=true;
    }
    // Indices 0=N, 1=E, 2=S, 3=W; OpenRCT2 slope BITS 1,2,4,8.
    var bits=[1,2,4,8],dirs=[[1,0],[-1,0],[0,1],[0,-1]];
    // Shared physical vertices on each cardinal boundary.
    var edges=[[[3,0],[2,1]],[[0,3],[1,2]],[[1,0],[2,3]],[[0,1],[3,2]]];
    var masks=[0,1,2,3,4,6,7,8,9,11,12,13,14];
    function corners(t){
        var out=[];
        for(var n=0;n<4;n++)out[n]=t.base+((t.slope&bits[n])?2:0);
        if(t.slope&16){
            // Steep slope: missing one corner, opposite high corner +2.
            var missing=-1;
            for(n=0;n<4;n++)if(!(t.slope&bits[n]))missing=n;
            if(missing>=0)out[(missing+2)%4]+=2;
        }
        return out;
    }
    var total=0,changed=0,blocked=0,changedSample=[],result=[];
    var allMismatchBefore=0,allMismatchAfter=0,levels=Object.keys(channels).map(Number);
    for(var zi=0;zi<levels.length;zi++){
        var waterZ=levels[zi],waterBase=worldZToBaseHeight(waterZ),lakeSet=lakes[waterZ],riverSet=channels[waterZ];
        var originals={},states={},candidates=[],id;
        for(i=0;i<fullTiles.length;i++){
            var t=fullTiles[i],x=t.x,y=t.y,s=getSurface(x,y);
            if(!s||!riverIsOwnedSurface(s)||s.waterHeight!==0||!plain(x,y)||(s.slope&16))continue;
            // The lake side of a mouth is within 2 cells of a painted wet
            // lake anchor, and the constructed river within 7 cells.
            if(!near(x,y,lakeSet,2)||!near(x,y,riverSet,7))continue;
            if(s.baseHeight<waterBase-6||s.baseHeight>waterBase+6)continue;
            // Never blend in a waterfall transition or beside foreign water.
            var foreign=false;
            for(var ox=-2;ox<=2&&!foreign;ox++)for(var oy=-2;oy<=2;oy++){
                var n=getSurface(x+ox,y+oy);
                if(n&&n.waterHeight>0&&n.waterHeight!==waterZ){foreign=true;break;}
            }
            if(foreign)continue;
            id=key(x,y);
            var orig={x:x,y:y,base:s.baseHeight,slope:s.slope,water:0};
            originals[id]=orig;states[id]=orig;candidates.push(orig);
        }
        if(!candidates.length)continue;
        candidates.sort(function(a,b){return a.x-b.x||a.y-b.y;});
        total+=candidates.length;
        function stateAt(x,y){
            var id=key(x,y);
            if(states[id])return states[id];
            var s=getSurface(x,y);
            return s?{base:s.baseHeight,slope:s.slope,water:s.waterHeight}:null;
        }
        function edgeMismatch(a,b,dir){
            var pairs=edges[dir],ac=corners(a),bc=corners(b),sum=0;
            for(var e=0;e<2;e++){
                var va=ac[pairs[e][0]],vb=bc[pairs[e][1]];
                // A dry bank properly meets lake WATERLINE, not its deeper
                // submerged lake floor. Otherwise an optimizer would carve
                // all surrounding dry land down to the lake's bottom.
                if(a.water===0&&b.water===waterZ)vb=Math.max(vb,waterBase);
                if(b.water===0&&a.water===waterZ)va=Math.max(va,waterBase);
                var delta=va-vb;sum+=delta*delta;
            }
            return sum;
        }
        function cost(tile,opt){
            var orig=originals[key(tile.x,tile.y)],oc=corners(orig),pc=corners(opt),penalty=0;
            for(var c=0;c<4;c++){
                var delta=pc[c]-oc[c];penalty+=0.7*delta*delta;
            }
            if(opt.base!==orig.base||opt.slope!==orig.slope)penalty+=1.1;
            if(opt.slope!==0)penalty+=0.15;
            for(var dd=0;dd<4;dd++){
                var other=stateAt(tile.x+dirs[dd][0],tile.y+dirs[dd][1]);
                if(!other)continue;
                // Never optimize to a water surface from a different lake.
                if(other.water>0&&other.water!==waterZ)continue;
                penalty+=10*edgeMismatch(opt,other,dd);
            }
            return penalty;
        }
        function options(tile){
            var id=key(tile.x,tile.y),orig=originals[id],baseMin=Math.min.apply(null,corners(orig));
            var result=[orig],seen={};seen[orig.base+':'+orig.slope]=true;
            for(var h=-4;h<=2;h+=2){
                var base=orig.base+h;
                if(base<2||base>254)continue;
                for(var mi=0;mi<masks.length;mi++){
                    var slope=masks[mi],signature=base+':'+slope;
                    if(seen[signature])continue;
                    var o={x:tile.x,y:tile.y,base:base,slope:slope,water:0},cs=corners(o);
                    var low=Math.min.apply(null,cs),hi=Math.max.apply(null,cs);
                    if(low<baseMin-4||hi>Math.max.apply(null,corners(orig))+2)continue;
                    // Dry bank should not be pushed farther UNDER a nearby
                    // lake's water surface; allow its original condition.
                    if(low<Math.min(baseMin,waterBase))continue;
                    seen[signature]=true;result.push(o);
                }
            }
            return result;
        }
        var choices={};
        for(i=0;i<candidates.length;i++)choices[key(candidates[i].x,candidates[i].y)]=options(candidates[i]);
        // Whole-band coordinate descent avoids one tile's corner fix
        // introducing the same mismatch on the next tile along the shore.
        for(var pass=0;pass<8;pass++){
            var progress=0,reverse=(pass%2)===1;
            for(var iter=0;iter<candidates.length;iter++){
                var cell=candidates[reverse?candidates.length-1-iter:iter];id=key(cell.x,cell.y);
                var current=states[id],best=current,bestCost=cost(cell,current),opts=choices[id];
                for(var oi=0;oi<opts.length;oi++){
                    var op=opts[oi],value=cost(cell,op);
                    if(value+0.001<bestCost){best=op;bestCost=value;}
                }
                if(best!==current){states[id]=best;progress++;}
            }
            if(!progress)break;
        }
        function mismatchSum(source){
            var sum=0,count=0;
            for(var ix=0;ix<candidates.length;ix++){
                var v=candidates[ix],vId=key(v.x,v.y),a=source[vId];
                for(var kdir=0;kdir<4;kdir+=2){
                    var nx=v.x+dirs[kdir][0],ny=v.y+dirs[kdir][1],nId=key(nx,ny);
                    var b=source[nId]||stateAt(nx,ny);
                    if(!b||b.water>0&&b.water!==waterZ)continue;
                    var mismatch=edgeMismatch(a,b,kdir);sum+=mismatch;
                    if(mismatch>0)count++;
                }
            }
            return {error:sum,edges:count};
        }
        // Account for immutable neighbors using originals for the before
        // score, and proposed states for the after score.
        var before=mismatchSum(originals),after=mismatchSum(states);
        allMismatchBefore+=before.error;allMismatchAfter+=after.error;
        var edits=[];
        for(i=0;i<candidates.length;i++){
            var item=candidates[i],k=key(item.x,item.y),target=states[k];
            if(item.base!==target.base||item.slope!==target.slope)edits.push({x:item.x,y:item.y,old:item,target:target});
        }
        // Never commit a non-improvement or a suspiciously broad operation.
        if(after.error>=before.error||edits.length>70){
            blocked+=edits.length;
            log('LAKE BANK EDGE SOLVE v0.877: level '+waterZ+' held '+edits.length+
                ' proposed tiles; mismatch '+before.error+' -> '+after.error+
                (edits.length>70?' (safety limit 70)':' (no edge improvement)'));
            continue;
        }
        for(i=0;i<edits.length;i++){
            var change=edits[i],surface=getSurface(change.x,change.y),beforeBase=change.old.base,
                beforeSlope=change.old.slope;
            if(!surface||surface.waterHeight!==0||surface.baseHeight!==beforeBase||
               surface.slope!==beforeSlope){blocked++;continue;}
            try{
                surface.baseHeight=change.target.base;surface.slope=change.target.slope;
                if(surface.baseHeight===change.target.base&&surface.slope===change.target.slope&&
                   surface.waterHeight===0){
                    changed++;if(changedSample.length<24)changedSample.push(change.x+','+change.y+
                        ':'+beforeBase+'/0x'+beforeSlope.toString(16)+'>'+change.target.base+
                        '/0x'+change.target.slope.toString(16));
                }else{
                    surface.baseHeight=beforeBase;surface.slope=beforeSlope;blocked++;
                }
            }catch(e){
                try{surface.baseHeight=beforeBase;surface.slope=beforeSlope;}catch(ignore){}
                blocked++;
            }
        }
        result.push(waterZ+': '+candidates.length+' bank tiles, '+edits.length+' planned changes, '+
            'edge-error '+before.error+'->'+after.error);
    }
    log('LAKE BANK EDGE SOLVE v0.877: '+changed+' dry bank tiles reshaped / '+total+
        ' eligible; '+blocked+' held. Planned shared-edge square-error '+allMismatchBefore+' -> '+
        allMismatchAfter+'; existing lake water not modified; '+(Date.now()-start)+'ms. '+result.join(' | '));
    if(changedSample.length)log('LAKE BANK EDGE SOLVE TILES: '+changedSample.join(' | '));
}

// v0.878: Rehabilitate paint-selected dry shoreline tiles which remained
// outside the flat-only bed plan and were never reached by the old lake mouth
// cleanup. These are not arbitrary banks: the user explicitly painted them
// as riverBED. Make the first seam tile a shallow, same-level wetted slope,
// bridging the deeper original lake floor to the dry bank. All original
// lake water levels remain exactly unchanged. Waterfall divides are avoided.
function riverCompletePaintedLakeMouthsV0878(lakeSections,constructedSections){
    if(!generateWater||!lakeSections||!constructedSections||!lakeSections.length||!constructedSections.length)return;
    var painted=getPaintedRiverbedTiles(),originalLakes={},channels={},originalWet={},
        dirs=[[1,0],[-1,0],[0,1],[0,-1]], diagonals=[[1,1],[1,-1],[-1,1],[-1,-1]],
        // Four physical corner bits: N=1 E=2 S=4 W=8.
        landMask=[3,12,9,6],limits={occupied:0,level:0,far:0,height:0,steep:0,foreign:0},
        changed=0,blocked=0,samples=[],i,j;
    function k(x,y){return x+','+y;}
    function nearby(x,y,set,r){
        if(!set)return false;
        for(var dx=-r;dx<=r;dx++)for(var dy=-r;dy<=r;dy++)
            if(set[k(x+dx,y+dy)])return true;
        return false;
    }
    function emptySurfaceOnly(x,y){
        var t=map.getTile(x,y);
        return !!(t&&t.numElements===1&&t.elements&&t.elements[0].type==='surface');
    }
    for(i=0;i<lakeSections.length;i++){
        var l=lakeSections[i],z=l.waterZ;
        if(!originalLakes[z])originalLakes[z]={};
        for(j=0;j<l.tiles.length;j++){
            var v=l.tiles[j],id=k(v.x,v.y),s=getSurface(v.x,v.y);
            originalLakes[z][id]=true;
            if(s&&s.waterHeight>0)originalWet[id]=s.waterHeight;
        }
    }
    for(i=0;i<constructedSections.length;i++){
        var c=constructedSections[i],level=c.z*8+(waterLevel-riverDepth)*16;
        if(!originalLakes[level])continue;
        if(!channels[level])channels[level]={};
        for(j=0;j<c.tiles.length;j++)channels[level][k(c.tiles[j].x,c.tiles[j].y)]=true;
    }
    var levels=Object.keys(channels).map(Number),allLevels=Object.keys(originalLakes).map(Number);
    if(!levels.length)return;
    // Repeat once to let an internal diagonal mouth open after its first
    // immediately-water-adjacent selected tile has been completed.
    for(var pass=0;pass<2;pass++){
        var proposed=[],seen={};
        for(i=0;i<painted.length;i++){
            var a=painted[i],id=k(a.x,a.y),s=getSurface(a.x,a.y);
            if(seen[id])continue;seen[id]=true;
            if(!s||!riverIsOwnedSurface(s)||s.waterHeight>0)continue;
            if(!emptySurfaceOnly(a.x,a.y)){limits.occupied++;continue;}
            if(s.slope&16){limits.steep++;continue;}
            var contact={},mask=15,wetSides=0;
            for(var d=0;d<4;d++){
                var n=getSurface(a.x+dirs[d][0],a.y+dirs[d][1]);
                if(n&&n.waterHeight>0){contact[n.waterHeight]=true;wetSides|=(1<<d);mask&=landMask[d];}
            }
            var choices=Object.keys(contact);
            if(choices.length!==1){limits.level++;continue;}
            var z=Number(choices[0]);
            if(!channels[z]){limits.level++;continue;}
            // Never turn a waterfall divide or a neighboring unrelated lake
            // into a flat river mouth. Includes diagonal foreign-water lip.
            var foreign=false;
            for(d=0;d<4;d++){
                var dn=getSurface(a.x+diagonals[d][0],a.y+diagonals[d][1]);
                if(dn&&dn.waterHeight>0&&dn.waterHeight!==z){foreign=true;break;}
            }
            if(foreign){limits.foreign++;continue;}
            // A bounded connection zone, not a flood-fill over arbitrary
            // painted slopes or an entire lake perimeter.
            if(!nearby(a.x,a.y,originalLakes[z],12)||
               !nearby(a.x,a.y,channels[z],16)){limits.far++;continue;}
            var waterBase=worldZToBaseHeight(z);
            // Only cut the existing shoreline rim. High exterior hills and
            // cliffs are not suitable for the flat mouth pass.
            if(s.baseHeight<waterBase-4||s.baseHeight>waterBase+2){limits.height++;continue;}
            // The new wet bank descends one terrain step below the lake
            // surface, with its landward corners rising to the waterline.
            // For lower existing ground, never raise it just to connect.
            var base=Math.min(s.baseHeight,waterBase-2),slope=base<waterBase-2?0:mask;
            // Masks 0,3,6,9,12 etc are supported non-steep slope patterns.
            if(slope===5||slope===10){limits.steep++;continue;}
            proposed.push({x:a.x,y:a.y,z:z,base:base,slope:slope,oldBase:s.baseHeight,oldSlope:s.slope});
        }
        if(!proposed.length)break;
        if(proposed.length>45){
            blocked+=proposed.length;
            log('LAKE PAINTED MOUTH v0.878: safety cap: '+proposed.length+' proposed core tiles; no pass-'+(pass+1)+' changes');
            break;
        }
        var progress=0;
        for(i=0;i<proposed.length;i++){
            var p=proposed[i],surface=getSurface(p.x,p.y);
            if(!surface||surface.waterHeight!==0||surface.baseHeight!==p.oldBase||surface.slope!==p.oldSlope){blocked++;continue;}
            try{
                surface.baseHeight=p.base;surface.slope=p.slope;surface.waterHeight=p.z;
                if(surface.baseHeight===p.base&&surface.slope===p.slope&&surface.waterHeight===p.z){
                    changed++;progress++;
                    if(samples.length<25)samples.push(k(p.x,p.y)+':'+p.oldBase+'/0x'+p.oldSlope.toString(16)+' -> '+p.base+'/0x'+p.slope.toString(16)+' w'+p.z);
                }else{
                    surface.waterHeight=0;surface.baseHeight=p.oldBase;surface.slope=p.oldSlope;blocked++;
                }
            }catch(e){
                try{surface.waterHeight=0;surface.baseHeight=p.oldBase;surface.slope=p.oldSlope;}catch(ignore){}
                blocked++;
            }
        }
        if(!progress)break;
    }
    var originalWaterChanges=0;
    Object.keys(originalWet).forEach(function(id){
        var xy=id.split(','),s=getSurface(+xy[0],+xy[1]);
        if(!s||s.waterHeight!==originalWet[id])originalWaterChanges++;
    });
    // Audit residual painted bed cells based on FINAL neighbors, not a
    // pre-join temporary state. Samples identify a specific remaining gap.
    var residual=0,residualExamples=[],waterTouch=0;
    for(i=0;i<painted.length;i++){
        var b=painted[i],ss=getSurface(b.x,b.y);
        if(!ss||ss.waterHeight>0)continue;
        var touching={};
        for(j=0;j<4;j++){
            var nn=getSurface(b.x+dirs[j][0],b.y+dirs[j][1]);
            if(nn&&nn.waterHeight>0&&channels[nn.waterHeight])touching[nn.waterHeight]=true;
        }
        if(Object.keys(touching).length){
            waterTouch++;
            var known=Object.keys(touching).map(Number);
            if(known.some(function(level){return nearby(b.x,b.y,originalLakes[level],12);})){residual++;
                if(residualExamples.length<14)residualExamples.push(k(b.x,b.y)+':'+ss.baseHeight+'/0x'+ss.slope.toString(16));}
        }
    }
    log('LAKE PAINTED MOUTH v0.878: '+changed+' selected shoreline-core tiles wetted and graded at existing lake level; '+
        blocked+' held; original lake water-height changes='+originalWaterChanges+ ' (must be zero); '+
        'remaining dry water-adjacent painted core='+residual+'/'+waterTouch+'; levels='+allLevels.join(',')+
        '; excluded occupied='+limits.occupied+', mismatch='+limits.level+', foreign='+limits.foreign+
        ', far='+limits.far+', height='+limits.height+', steep='+limits.steep+'.');
    if(samples.length)log('LAKE PAINTED MOUTH TILES: '+samples.join(' | '));
    if(residualExamples.length)log('LAKE PAINTED MOUTH REMAINING: '+residualExamples.join(' | '));
}

// v0.878: Join the DRY bank shoulder (outside the painted narrow bed)
// to the adjacent SUBMERGED shoreline (inside it) with two complementary
// one-step slopes. Older versions cut the painted bed but left the bank on
// its old corner pattern, producing the long repeated triangular rock faces.
// A matching Z water surface is a fixed boundary; only its terrain may move.
function riverBlendLakeShouldersV0878(lakeSections,constructedSections){
    if(!generateWater||!lakeSections||!constructedSections||!lakeSections.length||!constructedSections.length)return;
    var full=buildRiverTileList(getCalculatedTotalWidth(),true),fullSet={},painted=getPaintedRiverbedTiles(),
        channel={},lakes={},originalWet={},i,j,changedDry=0,changedWet=0,blocked=0,
        examplesDry=[],examplesWet=[],skipped={foreign:0,far:0,occupied:0,height:0};
    function id(x,y){return x+','+y;}
    var dirs=[[1,0],[-1,0],[0,1],[0,-1]],dryOppositeMasks=[3,12,9,6];
    function close(x,y,set,r){
        if(!set)return false;
        for(var dx=-r;dx<=r;dx++)for(var dy=-r;dy<=r;dy++)if(set[id(x+dx,y+dy)])return true;
        return false;
    }
    function plain(x,y){var tile=map.getTile(x,y);return !!(tile&&tile.numElements===1&&tile.elements&&tile.elements[0].type==='surface');}
    function otherWater(x,y,z,r){
        for(var dx=-r;dx<=r;dx++)for(var dy=-r;dy<=r;dy++){
            var n=getSurface(x+dx,y+dy);if(n&&n.waterHeight>0&&n.waterHeight!==z)return true;
        }
        return false;
    }
    for(i=0;i<full.length;i++)fullSet[id(full[i].x,full[i].y)]=true;
    for(i=0;i<lakeSections.length;i++){
        var l=lakeSections[i],z=l.waterZ;
        if(!lakes[z])lakes[z]={};
        for(j=0;j<l.tiles.length;j++){
            var a=l.tiles[j],k=id(a.x,a.y),ls=getSurface(a.x,a.y);
            lakes[z][k]=true;
            if(ls&&ls.waterHeight>0)originalWet[k]=ls.waterHeight;
        }
    }
    for(i=0;i<constructedSections.length;i++){
        var c=constructedSections[i],level=c.z*8+(waterLevel-riverDepth)*16;
        if(!lakes[level])continue;
        if(!channel[level])channel[level]={};
        for(j=0;j<c.tiles.length;j++)channel[level][id(c.tiles[j].x,c.tiles[j].y)]=true;
    }
    var dryPlan=[],drySet={},maxPlan=75;
    for(i=0;i<full.length;i++){
        var p=full[i],k=id(p.x,p.y),sf=getSurface(p.x,p.y);
        if(!sf||sf.waterHeight!==0||!riverIsOwnedSurface(sf))continue;
        if(!plain(p.x,p.y)){skipped.occupied++;continue;}
        if(sf.slope&16)continue;
        var touches={},mask=15,wetEdges=0;
        for(var dir=0;dir<4;dir++){
            var neighbor=getSurface(p.x+dirs[dir][0],p.y+dirs[dir][1]);
            if(neighbor&&neighbor.waterHeight>0){
                touches[neighbor.waterHeight]=true;mask&=dryOppositeMasks[dir];wetEdges++;
            }
        }
        var keys=Object.keys(touches);
        if(keys.length!==1)continue;
        z=Number(keys[0]);
        if(!channel[z])continue;
        if(otherWater(p.x,p.y,z,2)){skipped.foreign++;continue;}
        if(!close(p.x,p.y,lakes[z],12)||!close(p.x,p.y,channel[z],16)){
            skipped.far++;continue;
        }
        var base=worldZToBaseHeight(z);
        // A one-step shoreline, not a quarry through hills or cliffs.
        if(sf.baseHeight<base||sf.baseHeight>base+2||mask===0||mask===5||mask===10){skipped.height++;continue;}
        var item={x:p.x,y:p.y,z:z,base:base,slope:mask,oldBase:sf.baseHeight,oldSlope:sf.slope};
        dryPlan.push(item);drySet[k]=item;
    }
    // Only reshape a submerged tile if it meets one of the eligible dry
    // bank cells above. Its dry-facing corners become waterline-height, and
    // its remaining corners become one step deeper. This creates a terrace
    // between the original deep lakebed and the dry bank.
    var wetPlan=[],wetSeen={};
    for(i=0;i<dryPlan.length;i++){
        var bank=dryPlan[i];
        for(var dd=0;dd<4;dd++){
            var wx=bank.x+dirs[dd][0],wy=bank.y+dirs[dd][1],wk=id(wx,wy);
            if(wetSeen[wk]||!fullSet[wk])continue;
            var wet=getSurface(wx,wy),waterBase=worldZToBaseHeight(bank.z);
            if(!wet||wet.waterHeight!==bank.z||!riverIsOwnedSurface(wet)||!plain(wx,wy)||(wet.slope&16))continue;
            if(otherWater(wx,wy,bank.z,2))continue;
            if(wet.baseHeight<waterBase-4||wet.baseHeight>waterBase-2)continue;
            var wetMask=0,dryContacts=0;
            for(var dir=0;dir<4;dir++){
                var outside=drySet[id(wx+dirs[dir][0],wy+dirs[dir][1])];
                if(outside&&outside.z===bank.z){
                    wetMask|=(15^dryOppositeMasks[dir]);dryContacts++;
                }
            }
            if(!dryContacts||wetMask===15||wetMask===5||wetMask===10)continue;
            wetSeen[wk]=true;
            wetPlan.push({x:wx,y:wy,z:bank.z,base:waterBase-2,slope:wetMask,
                oldBase:wet.baseHeight,oldSlope:wet.slope});
        }
    }
    if(dryPlan.length+wetPlan.length>maxPlan){
        log('LAKE SHOULDER BLEND v0.878: safety cap; '+dryPlan.length+' dry and '+wetPlan.length+' wet candidate tiles; no edits.');
        return;
    }
    function commit(item,dry){
        var s=getSurface(item.x,item.y);
        if(!s||s.waterHeight!==(dry?0:item.z)||s.baseHeight!==item.oldBase||s.slope!==item.oldSlope){blocked++;return false;}
        if(s.baseHeight===item.base&&s.slope===item.slope)return false;
        try{
            s.baseHeight=item.base;s.slope=item.slope;
            if(s.baseHeight!==item.base||s.slope!==item.slope||s.waterHeight!==(dry?0:item.z)){
                s.baseHeight=item.oldBase;s.slope=item.oldSlope;s.waterHeight=(dry?0:item.z);blocked++;return false;
            }
            return true;
        }catch(e){try{s.baseHeight=item.oldBase;s.slope=item.oldSlope;s.waterHeight=(dry?0:item.z);}catch(ignore){}blocked++;return false;}
    }
    // Sculpt the wet floor first, then the adjoining dry bank. Even if the
    // second tile is already ideal, the first can still need its ramp.
    for(i=0;i<wetPlan.length;i++){
        var a=wetPlan[i];if(commit(a,false)){changedWet++;
            if(examplesWet.length<18)examplesWet.push(id(a.x,a.y)+':'+a.oldBase+'/0x'+a.oldSlope.toString(16)+'>'+a.base+'/0x'+a.slope.toString(16));}
    }
    for(i=0;i<dryPlan.length;i++){
        var b=dryPlan[i];if(commit(b,true)){changedDry++;
            if(examplesDry.length<18)examplesDry.push(id(b.x,b.y)+':'+b.oldBase+'/0x'+b.oldSlope.toString(16)+'>'+b.base+'/0x'+b.slope.toString(16));}
    }
    var waterChanges=0;
    Object.keys(originalWet).forEach(function(k){var xy=k.split(','),s=getSurface(+xy[0],+xy[1]);if(!s||s.waterHeight!==originalWet[k])waterChanges++;});
    log('LAKE SHOULDER BLEND v0.878: '+changedDry+'/'+dryPlan.length+' dry-bank slopes corrected; '+
        changedWet+'/'+wetPlan.length+' submerged shoreline ramps shaped; '+blocked+' held; '+
        'existing lake water-height changes='+waterChanges+' (must be zero); exclusions foreign='+skipped.foreign+
        ', far='+skipped.far+', occupied='+skipped.occupied+', height='+skipped.height+'.');
    if(examplesDry.length)log('LAKE SHOULDER BLEND DRY: '+examplesDry.join(' | '));
    if(examplesWet.length)log('LAKE SHOULDER BLEND WET: '+examplesWet.join(' | '));
}

// v0.879: A dry, already-painted one-tile ridge between two bodies of
// SAME-LEVEL water is not a bank. v0.871-v0.878 shore finishing explicitly
// skipped its zero slope mask, leaving sawtooth rock projections. Open only
// these bounded, water-surrounded painted cells. Solve their submerged corners
// against the actual wet neighbours instead of assuming a flat tile floor.
// Never transfer water levels across a waterfall lip or into nonpainted land.
function riverOpenPaintedDryRidgesV0880(lakeSections,constructedSections){
    if(!generateWater||!lakeSections||!constructedSections||!lakeSections.length||!constructedSections.length)return;
    var painted=getPaintedRiverbedTiles(),lakes={},channels={},originalWater={},
        dirs=[[1,0],[-1,0],[0,1],[0,-1]],
        // For each water-side neighbor: [current corner, neighbor corner].
        edgePairs=[[[3,0],[2,1]],[[0,3],[1,2]],[[1,0],[2,3]],[[0,1],[3,2]]],
        // The OpenRCT2 slope bits are N=1, E=2, S=4, W=8.
        cornerBits=[1,2,4,8],shapes=[0,1,2,3,4,6,7,8,9,11,12,13,14],
        total=0,blocked=0,foreign=0,occupied=0,far=0,height=0,limit=0,edgeHeld=0,heldSamples=[],samples=[],i,j;
    function key(x,y){return x+','+y;}
    function near(x,y,set,r){
        if(!set)return false;
        for(var dx=-r;dx<=r;dx++)for(var dy=-r;dy<=r;dy++)
            if(set[key(x+dx,y+dy)])return true;
        return false;
    }
    function plain(x,y){
        var t=map.getTile(x,y);
        return !!(t&&t.numElements===1&&t.elements&&t.elements[0].type==='surface');
    }
    function corners(base,slope){
        return [base+((slope&1)?2:0),base+((slope&2)?2:0),
                base+((slope&4)?2:0),base+((slope&8)?2:0)];
    }
    // v0.881: A new wet tile must fit ALL four adjacent edges, not just
    // the existing wet neighbors used to choose its underwater geometry.
    // The v0.879-only wet-side optimizer could create a two-level vertical
    // face against a dry shoulder. Reject every candidate that introduces
    // or increases a mismatch on an unchanged dry neighbor; even an
    // improved edge must finish within one normal (2 base-height) step.
    function safeSharedEdges(x,y,original,target,waterZ){
        var before=corners(original.baseHeight,original.slope),
            after=corners(target.base,target.slope);
        for(var dir=0;dir<4;dir++){
            var neighbor=getSurface(x+dirs[dir][0],y+dirs[dir][1]);
            if(!neighbor)continue;
            if(neighbor.waterHeight>0&&neighbor.waterHeight!==waterZ)return false;
            var other=corners(neighbor.baseHeight,neighbor.slope),pair=edgePairs[dir];
            for(var k=0;k<2;k++){
                var ai=pair[k][0],bi=pair[k][1],
                    oldGap=Math.abs(before[ai]-other[bi]),
                    newGap=Math.abs(after[ai]-other[bi]);
                if(newGap>2)return false;
                if(neighbor.waterHeight===0&&newGap>oldGap)return false;
            }
        }
        return true;
    }
    for(i=0;i<lakeSections.length;i++){
        var lake=lakeSections[i],z=lake.waterZ;
        if(!lakes[z])lakes[z]={};
        for(j=0;j<lake.tiles.length;j++){
            var a=lake.tiles[j],id=key(a.x,a.y),s=getSurface(a.x,a.y);
            lakes[z][id]=true;
            if(s&&s.waterHeight>0)originalWater[id]=s.waterHeight;
        }
    }
    for(i=0;i<constructedSections.length;i++){
        var c=constructedSections[i],waterZ=c.z*8+(waterLevel-riverDepth)*16;
        if(!lakes[waterZ])continue;
        if(!channels[waterZ])channels[waterZ]={};
        for(j=0;j<c.tiles.length;j++)channels[waterZ][key(c.tiles[j].x,c.tiles[j].y)]=true;
    }
    // Re-evaluate after each committed pass: opening a central ridge tile
    // may reveal a neighboring triangular cap with water on three sides.
    for(var pass=0;pass<3;pass++){
        var plan=[],seen={};
        for(i=0;i<painted.length;i++){
            var p=painted[i],id=key(p.x,p.y),sf=getSurface(p.x,p.y);
            if(seen[id])continue;seen[id]=true;
            if(!sf||sf.waterHeight!==0||!riverIsOwnedSurface(sf))continue;
            var wet=[],levels={},hasForeign=false;
            for(var d=0;d<4;d++){
                var n=getSurface(p.x+dirs[d][0],p.y+dirs[d][1]);
                if(n&&n.waterHeight>0){wet.push({dir:d,s:n});levels[n.waterHeight]=true;}
            }
            if(wet.length<2||Object.keys(levels).length!==1)continue;
            var level=Number(Object.keys(levels)[0]);
            if(!channels[level])continue;
            var sides=0;
            for(j=0;j<wet.length;j++)sides|=1<<wet[j].dir;
            var opposite=((sides&3)===3)||((sides&12)===12);
            if(!opposite&&wet.length<3)continue;
            if(!plain(p.x,p.y)||sf.slope&16){occupied++;continue;}
            // No foreign water in the immediate two-tile shoreline neighborhood.
            // Otherwise this could be a deliberate waterfall divide.
            for(var dx=-2;dx<=2&&!hasForeign;dx++)for(var dy=-2;dy<=2;dy++){
                var f=getSurface(p.x+dx,p.y+dy);
                if(f&&f.waterHeight>0&&f.waterHeight!==level){hasForeign=true;break;}
            }
            if(hasForeign){foreign++;continue;}
            if(!near(p.x,p.y,lakes[level],12)||!near(p.x,p.y,channels[level],16)){
                far++;continue;
            }
            var waterBase=worldZToBaseHeight(level),desiredBase=Math.max(2,waterBase-2*waterLevel);
            if(sf.baseHeight<waterBase-2||sf.baseHeight>waterBase+2){height++;continue;}
            // Search supported, nonsteep underwater configurations. A valid
            // outcome must not protrude above the existing lake waterline.
            // Matching each wet neighbor's *actual* two shared vertices avoids
            // introducing another sharp face on the opposite side of the ridge.
            var best=null,bestCost=Infinity;
            for(var base=desiredBase;base<=waterBase-2;base+=2){
                for(var sh=0;sh<shapes.length;sh++){
                    var mask=shapes[sh],cc=corners(base,mask),max=Math.max.apply(null,cc);
                    if(max>waterBase)continue;
                    if(!safeSharedEdges(p.x,p.y,sf,{base:base,slope:mask},level))continue;
                    var cost=(base-desiredBase)*(base-desiredBase)*0.12+(mask?0.03:0);
                    for(j=0;j<wet.length;j++){
                        var contact=wet[j],nc=corners(contact.s.baseHeight,contact.s.slope),pairs=edgePairs[contact.dir];
                        for(var k=0;k<2;k++){
                            var mismatch=cc[pairs[k][0]]-nc[pairs[k][1]];
                            cost+=10*mismatch*mismatch;
                        }
                    }
                    if(cost<bestCost){bestCost=cost;best={base:base,slope:mask};}
                }
            }
            if(best)plan.push({x:p.x,y:p.y,z:level,oldBase:sf.baseHeight,
                oldSlope:sf.slope,target:best,wetSides:wet.length});
            else {edgeHeld++;if(heldSamples.length<12)heldSamples.push(key(p.x,p.y));}
        }
        if(!plan.length)break;
        // Limit this pass to localized one-tile rims. Do not excavate an
        // entire drawn river just because it happens to cross other lakes.
        if(plan.length>30){limit+=plan.length;break;}
        var changedThisPass=0;
        for(i=0;i<plan.length;i++){
            var item=plan[i],surface=getSurface(item.x,item.y);
            if(!surface||surface.waterHeight!==0||surface.baseHeight!==item.oldBase||
               surface.slope!==item.oldSlope){blocked++;continue;}
            // Another ridge cell may have changed since planning. Recheck
            // against the live neighboring surfaces before every write.
            if(!safeSharedEdges(item.x,item.y,surface,item.target,item.z)){
                edgeHeld++;if(heldSamples.length<12)heldSamples.push(key(item.x,item.y));continue;
            }
            try{
                surface.baseHeight=item.target.base;
                surface.slope=item.target.slope;
                surface.waterHeight=item.z;
                if(surface.baseHeight===item.target.base&&surface.slope===item.target.slope&&
                   surface.waterHeight===item.z){
                    total++;changedThisPass++;
                    if(samples.length<25)samples.push(key(item.x,item.y)+':'+item.oldBase+'/0x'+item.oldSlope.toString(16)+
                        ' -> '+item.target.base+'/0x'+item.target.slope.toString(16)+' w'+item.z);
                }else{
                    surface.waterHeight=0;surface.baseHeight=item.oldBase;surface.slope=item.oldSlope;blocked++;
                }
            }catch(e){
                try{surface.waterHeight=0;surface.baseHeight=item.oldBase;surface.slope=item.oldSlope;}catch(ignore){}
                blocked++;
            }
        }
        if(!changedThisPass)break;
    }
    var waterChanges=0;
    Object.keys(originalWater).forEach(function(id){
        var xy=id.split(','),sf=getSurface(+xy[0],+xy[1]);
        if(!sf||sf.waterHeight!==originalWater[id])waterChanges++;
    });
    log('LAKE PAINTED RIDGE OPEN v0.881: '+total+' enclosed dry riverbed ridge tiles excavated; '+
        blocked+' blocked; exclusions foreign='+foreign+', occupied='+occupied+', far='+far+
        ', height='+height+', dry-edge-safety-held='+edgeHeld+', safety-limit='+limit+'; existing lake water-level changes='+waterChanges+' (must be zero).');
    if(samples.length)log('LAKE PAINTED RIDGE OPEN TILES: '+samples.join(' | '));
    if(heldSamples.length)log('LAKE PAINTED RIDGE SAFETY HELD: '+heldSamples.join(' | '));
}

// v0.881: Diagnostic ONLY. Unlike the early BUMP POSTBUILD counts,
// this samples the ACTUAL completed shoreline after all mouth passes.
// Logs shared-corner differences that produce visible exposed rock faces.
// v0.881: Coordinated lake-mouth terrain solve.  The former v0.878 pass
// independently changed each wet ramp after planning its dry partner, which
// can leave a four-unit cliff on its OTHER wet edge.  Instead, solve the
// complete local band as one discrete mesh, then commit it transactionally.
function riverBlendLakeSharedEdgesV0884(lakeSections,constructedSections){
    if(!generateWater||!lakeSections||!constructedSections||!lakeSections.length||!constructedSections.length)return;
    var started=Date.now(),foot=buildRiverTileList(getCalculatedTotalWidth(),true),full={},lakes={},channels={};
    var i,j,dirs=[[1,0],[-1,0],[0,1],[0,-1]],diags=[[1,1],[1,-1],[-1,1],[-1,-1]];
    var edgePairs=[[[3,0],[2,1]],[[0,3],[1,2]],[[1,0],[2,3]],[[0,1],[3,2]]];
    var diagPairs=[[2,0],[3,1],[1,3],[0,2]];
    var cornerBits=[1,2,4,8],masks=[0,1,2,3,4,6,7,8,9,11,12,13,14];
    var altered=0,held=0,totalEligible=0,changedWater=0,results=[],samples=[],maxTiles=260;
    var dryCandidates=0,dryChanged=0,wetChanged=0,dryElevated=0;
    var protectedDryLips=0,admittedDryLips=0;
    var protectedConstructedWet=0,protectedLakeInterior=0,protectedOutsideMouth=0;
    function key(x,y){return x+','+y;}
    function tilePlain(x,y){var t=map.getTile(x,y);return !!(t&&t.numElements===1&&t.elements&&t.elements[0].type==='surface');}
    function near(x,y,set,r){
        if(!set)return false;
        for(var a=-r;a<=r;a++)for(var b=-r;b<=r;b++)if(set[key(x+a,y+b)])return true;
        return false;
    }
    function corners(t){
        var ret=[];
        for(var n=0;n<4;n++)ret[n]=t.base+((t.slope&cornerBits[n])?2:0);
        return ret;
    }
    function originalAt(x,y){
        var s=getSurface(x,y);
        return s?{x:x,y:y,base:s.baseHeight,slope:s.slope,water:s.waterHeight}:null;
    }
    function gap(a,b,pairs){
        var ac=corners(a),bc=corners(b),v=0;
        for(var n=0;n<pairs.length;n++){
            var diff=ac[pairs[n][0]]-bc[pairs[n][1]];
            v+=diff*diff;
        }
        return v;
    }
    for(i=0;i<foot.length;i++)full[key(foot[i].x,foot[i].y)]=true;
    for(i=0;i<lakeSections.length;i++){
        var lake=lakeSections[i],level=lake.waterZ;
        if(!lakes[level])lakes[level]={};
        for(j=0;j<lake.tiles.length;j++)lakes[level][key(lake.tiles[j].x,lake.tiles[j].y)]=true;
    }
    for(i=0;i<constructedSections.length;i++){
        var segment=constructedSections[i],lev=segment.z*8+(waterLevel-riverDepth)*16;
        if(!lakes[lev])continue;
        if(!channels[lev])channels[lev]={};
        for(j=0;j<segment.tiles.length;j++)channels[lev][key(segment.tiles[j].x,segment.tiles[j].y)]=true;
    }
    var levels=Object.keys(channels).map(Number);
    for(var zi=0;zi<levels.length;zi++){
        var z=levels[zi],shoreBase=worldZToBaseHeight(z),allowed={},seeds={},candidateSet={},candidates=[],fixed={},waterOriginal={};
        // The edit zone is the existing full river footprint near BOTH the
        // selected lake mouth and the constructed channel. This excludes
        // remote shoreline and the independent waterfall mouth.
        for(i=0;i<foot.length;i++){
            var p=foot[i],k=key(p.x,p.y),surf=getSurface(p.x,p.y);
            if(!surf||!riverIsOwnedSurface(surf)||!tilePlain(p.x,p.y)||(surf.slope&16))continue;
            if(surf.waterHeight!==z&&surf.waterHeight!==0)continue;
            // v0.887: this is a MOUTH repair, not a second riverbank generator.
            // The prior 7/12 tile proximity envelope admitted over a hundred
            // already-correct riverbank tiles and created alternating rock bands.
            if(!near(p.x,p.y,lakes[z],4)||!near(p.x,p.y,channels[z],4)){
                protectedOutsideMouth++;continue;
            }
            var foreign=false;
            for(var fx=-2;fx<=2&&!foreign;fx++)for(var fy=-2;fy<=2;fy++){
                var fs=getSurface(p.x+fx,p.y+fy);
                if(fs&&(fs.waterHeight>0&&fs.waterHeight!==z||(fs.slope&16))){foreign=true;break;}
            }
            if(foreign)continue;
            // Wet tiles may form the underwater ramp; dry tiles must stay
            // at the surface, rather than being indiscriminately drowned.
            if(surf.waterHeight===z){
                // Protect EVERY tile the regular river generator wetted (unless
                // it was an original lake tile). The ordinary riverbank geometry
                // has already been verified in unrelated test cases.
                if(!lakes[z][k]){protectedConstructedWet++;continue;}
                // A broad underwater lake floor must not be reshaped just to
                // reduce an arbitrary mathematical edge gap. Only wet tiles
                // physically touching the dry shoreline may enter this solver.
                var onRim=false;
                for(var wd=0;wd<4;wd++){
                    var wn=getSurface(p.x+dirs[wd][0],p.y+dirs[wd][1]);
                    if(wn&&wn.waterHeight===0){onRim=true;break;}
                }
                if(!onRim){protectedLakeInterior++;continue;}
                if(surf.baseHeight<shoreBase-6||surf.baseHeight>shoreBase-2)continue;
            }else if(surf.baseHeight===shoreBase-2){
                // A dry shoreline slope can begin one base-height step BELOW
                // water level yet have one or more raised, dry corners at it.
                // The old solver silently omitted every such partial bank.
                // Include only actual one-step shore lips, touching same-level
                // water, near the original painted lake mouth.
                var lipWater=false;
                for(var ld=0;ld<4;ld++){
                    var ln=getSurface(p.x+dirs[ld][0],p.y+dirs[ld][1]);
                    if(ln&&ln.waterHeight===z)lipWater=true;
                }
                if(!(surf.slope&15)||!lipWater||!near(p.x,p.y,lakes[z],2)){
                    protectedDryLips++;continue;
                }
                admittedDryLips++;
            }else if(surf.baseHeight<shoreBase||surf.baseHeight>shoreBase+4)continue;
            // The previous solver stopped at one dry step above the water
            // surface. This left the surrounding upper-bank ring out of the
            // mesh, even where the ring shared an edge with the water mouth.
            // A two-step bank may be reshaped by at most ONE height step and
            // only if it is close to an actual same-level wet tile.
            if(!surf.waterHeight&&surf.baseHeight>shoreBase+2){
                var nearWet=false;
                for(var bx=-2;bx<=2&&!nearWet;bx++)for(var by=-2;by<=2;by++){
                    if(Math.abs(bx)+Math.abs(by)>2)continue;
                    var ws=getSurface(p.x+bx,p.y+by);
                    if(ws&&ws.waterHeight===z){nearWet=true;break;}
                }
                if(!nearWet)continue;
                dryElevated++;
            }
            allowed[k]={x:p.x,y:p.y,base:surf.baseHeight,slope:surf.slope,water:surf.waterHeight};
            if(surf.waterHeight)waterOriginal[k]=surf.waterHeight;
        }
        // Seed around real water/dry borders AND unusually mismatched wet
        // edges. This is substantially narrower than the entire lake.
        Object.keys(allowed).forEach(function(k){
            var t=allowed[k],isSeam=false;
            for(var d=0;d<4;d++){
                var nx=t.x+dirs[d][0],ny=t.y+dirs[d][1],n=originalAt(nx,ny);
                if(!n||n.water>0&&n.water!==z)continue;
                if((t.water===z)!==(n.water===z))isSeam=true;
                if(gap(t,n,edgePairs[d])>8)isSeam=true; // gap of 4 or more
            }
            if(isSeam)seeds[k]=true;
        });
        Object.keys(seeds).forEach(function(k){
            var t=allowed[k];
            if(!t)return;
            for(var dx=-2;dx<=2;dx++)for(var dy=-2;dy<=2;dy++){
                // Two-cell band, but do not expand diagonally five tiles.
                if(Math.abs(dx)+Math.abs(dy)>3)continue;
                var nk=key(t.x+dx,t.y+dy);
                if(allowed[nk])candidateSet[nk]=true;
            }
        });
        Object.keys(candidateSet).forEach(function(k){candidates.push(allowed[k]);});
        candidates.sort(function(a,b){return a.x-b.x||a.y-b.y;});
        // v0.885 diagnostic ONLY: record the exact filter result at the
        // user's bad tile, not just the summary of the whole lake mouth.
        if(near(49,64,channels[z],12)){
            var fc=originalAt(49,64),fk=key(49,64),ff=false;
            for(var ex=-2;ex<=2&&!ff;ex++)for(var ey=-2;ey<=2;ey++){
                var fs=getSurface(49+ex,64+ey);
                if(fs&&((fs.waterHeight>0&&fs.waterHeight!==z)||(fs.slope&16)))ff=true;
            }
            log('LAKE FOCUS ELIGIBILITY v0.887: waterZ='+z+', center='+(fc?
                fc.base+'/0x'+fc.slope.toString(16)+'/w'+fc.water:'missing')+
                ', fullFoot='+!!full[fk]+', nearOriginalLake7='+near(49,64,lakes[z],7)+
                ', nearConstructedRiver12='+near(49,64,channels[z],12)+
                ', surfaceOnly='+tilePlain(49,64)+', foreignWaterOrSteepNearby='+ff+
                ', allowed='+!!allowed[fk]+', seamSeed='+!!seeds[fk]+
                ', solverCandidate='+!!candidateSet[fk]);
        }

        for(i=0;i<candidates.length;i++)if(!candidates[i].water)dryCandidates++;
        totalEligible+=candidates.length;
        if(!candidates.length){results.push(z+': no eligible shoreline edges');continue;}
        if(candidates.length>maxTiles){
            held+=candidates.length;
            results.push(z+': safety cap '+candidates.length+' > '+maxTiles+'; no changes');
            continue;
        }
        // Split the planned work by ORIGINAL, independently painted lake
        // mouths. Combining both mouths into one large repair made RJTC01
        // reject 135 improvements en masse. Each mouth is now planned and
        // audited separately, without crossing the other mouth's boundary.
        var mouthSources=[];
        for(var ml=0;ml<lakeSections.length;ml++)
            if(lakeSections[ml].waterZ===z)mouthSources.push(lakeSections[ml]);
        var mouthGroups=[];
        if(mouthSources.length<=1){
            mouthGroups=[candidates];
        }else{
            for(var ms=0;ms<mouthSources.length;ms++)mouthGroups.push([]);
            for(var ci=0;ci<candidates.length;ci++){
                var ct=candidates[ci],nearest=0,minD=Infinity;
                for(var sg=0;sg<mouthSources.length;sg++){
                    var mt=mouthSources[sg].tiles;
                    for(var mc=0;mc<mt.length;mc++){
                        var ddx=ct.x-mt[mc].x,ddy=ct.y-mt[mc].y;
                        var dd=ddx*ddx+ddy*ddy;
                        if(dd<minD){minD=dd;nearest=sg;}
                    }
                }
                mouthGroups[nearest].push(ct);
            }
        }
        results.push(z+': mouth patches '+mouthGroups.map(function(g){return g.length;}).join('/'));
        for(var mg=0;mg<mouthGroups.length;mg++){
            candidates=mouthGroups[mg];
            if(!candidates.length)continue;
        var states={},opts={},beforeMap={},protectedWater={};
        for(i=0;i<candidates.length;i++){
            var c=candidates[i],id=key(c.x,c.y);
            beforeMap[id]=c;states[id]=c;
            if(c.water>0)protectedWater[id]=c.water;
        }
        function stateAt(x,y){return states[key(x,y)]||originalAt(x,y);}
        function allOptions(t){
            var out=[t],seen={};seen[t.base+':'+t.slope]=true;
            var old=corners(t),baseLo=t.water?Math.max(2,t.base-2,shoreBase-6):Math.max(2,shoreBase,t.base-2);
            var baseHi=t.water?Math.min(t.base+2,shoreBase-2):
                (t.base===shoreBase-2?shoreBase:t.base);
            for(var b=baseLo;b<=baseHi;b+=2){
                for(var m=0;m<masks.length;m++){
                    var mask=masks[m],signature=b+':'+mask;
                    if(seen[signature])continue;
                    var shape={x:t.x,y:t.y,base:b,slope:mask,water:t.water},h=corners(shape),valid=true;
                    for(var v=0;v<4;v++){
                        // A wet rim may reach but never exceed water level;
                        // a dry bank may touch but never dip below it.
                        if(t.water&&h[v]>shoreBase||!t.water&&h[v]<shoreBase||
                           Math.abs(h[v]-old[v])>4){valid=false;break;}
                    }
                    if(!valid)continue;
                    seen[signature]=true;out.push(shape);
                }
            }
            return out;
        }
        for(i=0;i<candidates.length;i++)opts[key(candidates[i].x,candidates[i].y)]=allOptions(candidates[i]);
        // The old objective only minimized shared-edge height gaps. It could
        // create a continuous series of above-water triangular terrain peaks
        // even when every neighboring edge matched exactly. A submerged
        // vertex surrounded only by wet tiles MUST NOT reach the waterline.
        // A dry bank should not rise on the edge facing the water.
        var cornerIncidents=[[[0,0],[-1,0],[0,-1],[-1,-1]],
                             [[0,0],[-1,0],[0,1],[-1,1]],
                             [[0,0],[1,0],[0,1],[1,1]],
                             [[0,0],[1,0],[0,-1],[1,-1]]];
        function shoreShapeFaults(t,choice){
            var cc=corners(choice),errors=0,weights=0;
            if(t.water===z){
                for(var v=0;v<4;v++){
                    if(cc[v]<shoreBase)continue;
                    var incident=cornerIncidents[v],wet=0,dry=0,foreign=0;
                    for(var ix=0;ix<4;ix++){
                        var xx=t.x+incident[ix][0],yy=t.y+incident[ix][1];
                        var other=stateAt(xx,yy);
                        if(!other)continue;
                        if(other.water===z)wet++;
                        else if(other.water===0)dry++;
                        else foreign++;
                    }
                    // The interior of a lake must stay below the water
                    // surface. Otherwise a matching vertex-height solution
                    // still renders as a floating grass/rock triangle.
                    if(!dry&&!foreign&&wet===4){errors++;weights+=120;}
                    else if(!dry&&!foreign&&wet>=3){errors++;weights+=45;}
                }
            }else if(t.water===0){
                for(var d=0;d<4;d++){
                    var nb=stateAt(t.x+dirs[d][0],t.y+dirs[d][1]);
                    if(!nb||nb.water!==z)continue;
                    var pair=edgePairs[d];
                    for(var q=0;q<2;q++){
                        var over=cc[pair[q][0]]-shoreBase;
                        if(over>0){errors++;weights+=36*(over/2);}
                    }
                }
            }
            return {count:errors,cost:weights};
        }
        function localCost(t,choice){
            var original=beforeMap[key(t.x,t.y)],oc=corners(original),cc=corners(choice),sum=0;
            sum+=shoreShapeFaults(t,choice).cost;
            for(var n=0;n<4;n++){
                var dv=oc[n]-cc[n];sum+=1.4*dv*dv;
            }
            if(original.base!==choice.base||original.slope!==choice.slope)sum+=1.5;
            for(var d=0;d<4;d++){
                var nx=t.x+dirs[d][0],ny=t.y+dirs[d][1],neighbor=stateAt(nx,ny);
                if(!neighbor||neighbor.water>0&&neighbor.water!==z)continue;
                sum+=14*gap(choice,neighbor,edgePairs[d]);
                var diagonal=stateAt(t.x+diags[d][0],t.y+diags[d][1]);
                if(diagonal&&(!diagonal.water||diagonal.water===z)){
                    var x=corners(choice)[diagPairs[d][0]]-corners(diagonal)[diagPairs[d][1]];
                    sum+=2*x*x;
                }
            }
            return sum;
        }
        // Coordinate descent over a shared, immutable snapshot. Evaluating
        // all four neighbors for every option prevents the old one-sided
        // wet-ramp / dry-bank oscillation.
        for(var pass=0;pass<10;pass++){
            var progress=0,reverse=pass%2;
            for(i=0;i<candidates.length;i++){
                var t=candidates[reverse?candidates.length-1-i:i],id=key(t.x,t.y),choice=states[id],best=choice,bestCost=localCost(t,choice),options=opts[id];
                for(var oi=0;oi<options.length;oi++){
                    var opt=options[oi],newCost=localCost(t,opt);
                    if(newCost+0.001<bestCost){best=opt;bestCost=newCost;}
                }
                if(best!==choice){states[id]=best;progress++;}
            }
            if(!progress)break;
        }
        // Audit every affected pair in both directions, including edges to
        // unchanged neighbors. Accept ONLY if the completed patch reduces
        // total error, creates no new >1-step edge and lowers large gaps.
        function audit(proposed){
            var visited={},sq=0,large=0,veryLarge=0,max=0,shape=0,severeEdges={};
            for(var sc=0;sc<candidates.length;sc++){
                var source=candidates[sc],sid=key(source.x,source.y),t=proposed[sid]||beforeMap[sid];
                shape+=shoreShapeFaults(source,t).count;
            }
            for(var cidx=0;cidx<candidates.length;cidx++){
                var cell=candidates[cidx],cellId=key(cell.x,cell.y),a=proposed[cellId]||beforeMap[cellId];
                for(var d=0;d<4;d++){
                    var nx=cell.x+dirs[d][0],ny=cell.y+dirs[d][1],bId=key(nx,ny),pair=cellId<bId?cellId+'|'+bId:bId+'|'+cellId;
                    if(visited[pair])continue;visited[pair]=true;
                    var b=proposed[bId]||beforeMap[bId]||originalAt(nx,ny);
                    if(!b||b.water>0&&b.water!==z)continue;
                    var ac=corners(a),bc=corners(b),ep=edgePairs[d],big=0;
                    for(var e=0;e<2;e++){
                        var dif=Math.abs(ac[ep[e][0]]-bc[ep[e][1]]);
                        sq+=dif*dif;big=Math.max(big,dif);
                    }
                    if(big>0)large++;
                    if(big>2){veryLarge++;severeEdges[pair]=true;}
                    if(big>max)max=big;
                }
            }
            return {sq:sq,large:large,veryLarge:veryLarge,max:max,shape:shape,severeEdges:severeEdges};
        }
        var baseline=audit(beforeMap),planned=audit(states),edits=[];
        if(near(49,64,channels[z],12)){
            var fstate=states[key(49,64)],fsource=beforeMap[key(49,64)];
            log('LAKE FOCUS PLANNED v0.887: waterZ='+z+', patch='+(mg+1)+
                ', 49,64 '+(fstate&&fsource?
                fsource.base+'/0x'+fsource.slope.toString(16)+' -> '+
                fstate.base+'/0x'+fstate.slope.toString(16):'not in this patch'));
        }

        for(i=0;i<candidates.length;i++){
            var t=candidates[i],k=key(t.x,t.y),v=states[k];
            if(v.base!==t.base||v.slope!==t.slope)edits.push({x:t.x,y:t.y,old:t,target:v});
        }
        // Zero net improvement, a new severe face, or unexpectedly broad
        // earthworks are not acceptable for an automatic shoreline tool.
        var shapeGain=baseline.shape-planned.shape,newSevere=false;
        Object.keys(planned.severeEdges).forEach(function(p){
            if(!baseline.severeEdges[p])newSevere=true;
        });
        // Allow a modest increase in harmless, one-step underwater mismatch
        // only if it removes actual shoreline surface protrusions. Never
        // introduce a new >1-step vertical seam or enlarge the worst face.
        var geometryImproves=planned.sq<baseline.sq&&planned.veryLarge<baseline.veryLarge;
        var aestheticOnly=shapeGain>0&&!newSevere&&
            planned.veryLarge<=baseline.veryLarge&&
            planned.sq<=baseline.sq+Math.min(24,8*shapeGain);
        if(!edits.length||!(geometryImproves||aestheticOnly)||planned.veryLarge>baseline.veryLarge||
           planned.max>baseline.max||edits.length>105){
            held+=edits.length;
            results.push(z+'/mouth'+(mg+1)+': held '+edits.length+'/'+candidates.length+' proposed; edgeSq '+
                baseline.sq+'->'+planned.sq+', large '+baseline.veryLarge+'->'+planned.veryLarge+
                ', max '+baseline.max+'->'+planned.max+', visual peaks '+baseline.shape+'->'+planned.shape);
            continue;
        }
        var good=true;
        // Verify every current state before any write. The new lake/river
        // water level is never assigned here; only the underlying surface.
        for(i=0;i<edits.length;i++){
            var item=edits[i],s=getSurface(item.x,item.y);
            if(!s||s.baseHeight!==item.old.base||s.slope!==item.old.slope||
               s.waterHeight!==item.old.water){good=false;break;}
        }
        var applied=[];
        if(good){
            for(i=0;i<edits.length;i++){
                item=edits[i];s=getSurface(item.x,item.y);
                try{
                    s.baseHeight=item.target.base;s.slope=item.target.slope;
                    if(s.baseHeight!==item.target.base||s.slope!==item.target.slope||s.waterHeight!==item.old.water){good=false;break;}
                    applied.push(item);
                }catch(error){good=false;break;}
            }
        }
        if(!good){
            // Restore the currently failing tile as well as prior edits.
            for(i=0;i<edits.length;i++){
                item=edits[i];s=getSurface(item.x,item.y);
                if(s)try{s.baseHeight=item.old.base;s.slope=item.old.slope;s.waterHeight=item.old.water;}catch(ignore){}
            }
            held+=edits.length;
            results.push(z+'/mouth'+(mg+1)+': commit rejected and rolled back '+edits.length+' edits');
            continue;
        }
        altered+=applied.length;
        for(i=0;i<applied.length;i++){
            if(applied[i].old.water)wetChanged++;else dryChanged++;
        }
        for(i=0;i<applied.length&&samples.length<24;i++){
            item=applied[i];samples.push(key(item.x,item.y)+':'+item.old.base+'/0x'+item.old.slope.toString(16)+
                '>'+item.target.base+'/0x'+item.target.slope.toString(16)+(item.old.water?'/wet':'/dry'));
        }
        results.push(z+'/mouth'+(mg+1)+': '+applied.length+'/'+candidates.length+' tiles; shared edgeSq '+baseline.sq+'->'+planned.sq+
            ', large gaps '+baseline.veryLarge+'->'+planned.veryLarge+', max '+baseline.max+'->'+planned.max+', visual peaks '+baseline.shape+'->'+planned.shape);
        Object.keys(protectedWater).forEach(function(k){
            var xy=k.split(','),w=getSurface(+xy[0],+xy[1]);
            if(!w||w.waterHeight!==protectedWater[k])changedWater++;
        });
        } // end original lake mouth patch
    }
    log('LAKE COORDINATED BLEND v0.887: '+altered+'/'+totalEligible+' eligible shoreline tiles reshaped; '+held+
        ' rejected/held; dry bank candidates='+dryCandidates+', dry bank reshaped='+dryChanged+
        ', wet tiles reshaped='+wetChanged+', outer dry band admitted='+dryElevated+
        ', dry lips admitted='+admittedDryLips+', protected='+protectedDryLips+
        '; original lake-water changes='+changedWater+' (must be zero); '+
        'protected constructed-wet='+protectedConstructedWet+', protected lake interior='+protectedLakeInterior+
        ', outside mouth zone='+protectedOutsideMouth+'; planning/commit '+(Date.now()-started)+'ms. '+results.join(' | '));
    if(samples.length)log('LAKE COORDINATED BLEND TILES: '+samples.join(' | '));
}

// v0.885: Focused, read-only instrumentation for the user's RJTC02 shoreline.
// Every coordinate and height below is obtained from actual game surfaces.
function riverTraceLakeBankFocusV0885(stage){
    if(!riverPoints||!riverPoints.length)return;
    var cx=49,cy=64,nearPaint=false;
    for(var p=0;p<riverPoints.length;p++){
        if(Math.abs(riverPoints[p].x-cx)+Math.abs(riverPoints[p].y-cy)<=9){nearPaint=true;break;}
    }
    if(!nearPaint)return;  // RJTC01 and other unrelated builds remain quiet.
    var footprint={},ft=buildRiverTileList(getCalculatedTotalWidth(),true);
    for(var i=0;i<ft.length;i++)footprint[ft[i].x+','+ft[i].y]=true;
    var cb=[1,2,4,8],ds=[[1,0],[-1,0],[0,1],[0,-1]];
    var ps=[[[3,0],[2,1]],[[0,3],[1,2]],[[1,0],[2,3]],[[0,1],[3,2]]];
    function shape(x,y){
        var s=getSurface(x,y);
        if(!s)return null;
        var h=[];
        for(var k=0;k<4;k++)h.push(s.baseHeight+((s.slope&cb[k])?2:0));
        var tile=map.getTile(x,y);
        return {x:x,y:y,b:s.baseHeight,m:s.slope,w:s.waterHeight,h:h,
            inside:!!footprint[x+','+y],single:!!(tile&&tile.numElements===1)};
    }
    var t=shape(cx,cy);
    if(!t){log('LAKE FOCUS v0.886 '+stage+': missing tile (49,64)');return;}
    log('LAKE FOCUS v0.886 '+stage+': TILE '+cx+','+cy+' base='+t.b+' slope=0x'+t.m.toString(16)+
        ' water='+t.w+' corners[N,E,S,W]='+t.h.join('/')+' in-fulll-width-footprint='+t.inside+
        ' surface-only='+t.single);
    for(var d=0;d<4;d++){
        var n=shape(cx+ds[d][0],cy+ds[d][1]);
        if(!n)continue;
        var a=ps[d][0],b=ps[d][1];
        log('LAKE FOCUS v0.886 '+stage+': '+['+X','-X','+Y','-Y'][d]+' '+n.x+','+n.y+
            ' base='+n.b+' slope=0x'+n.m.toString(16)+' water='+n.w+
            ' corners='+n.h.join('/')+' footprint='+n.inside+
            ' shared-edge diffs='+Math.abs(t.h[a[0]]-n.h[a[1]])+'/'+Math.abs(t.h[b[0]]-n.h[b[1]]));
    }
    for(var y=cy-3;y<=cy+3;y++){
        var cells=[];
        for(var x=cx-3;x<=cx+3;x++){
            var v=shape(x,y);
            cells.push(v? x+':'+v.b+'/0x'+v.m.toString(16)+'/w'+v.w+(v.inside?'*':'!') : x+':missing');
        }
        log('LAKE FOCUS GRID v0.886 '+stage+' y='+y+' '+cells.join(' '));
    }
    log('LAKE FOCUS v0.886 '+stage+': grid notation x:base/slope/water; *=painted full-width footprint, !=outside footprint; heights use OpenRCT2 baseHeight units. No terrain changed by diagnostic.');
}

function riverAuditLakeEdgesV0880(lakeSections){
    if(!lakeSections||!lakeSections.length)return;
    var footprint=buildRiverTileList(getCalculatedTotalWidth(),true),
        around={},seen={},total=0,wetDry=0,wetWet=0,dryDry=0,
        mismatch=0,large=0,maxGap=0,examples=[],i,j;
    function key(x,y){return x+','+y;}
    // v0.9030: diagnostic corner heights must use the same 180-degree
    // physical-corner conversion as the actual terrain generators.
    function corners(s){return [rwbWJCorner(s.baseHeight,s.slope,0),
        rwbWJCorner(s.baseHeight,s.slope,1),
        rwbWJCorner(s.baseHeight,s.slope,2),
        rwbWJCorner(s.baseHeight,s.slope,3)];}
    // Limit to the local neighborhood of original selected lake mouths;
    // not every ordinary bank along a long standalone river.
    for(i=0;i<lakeSections.length;i++){
        var ls=lakeSections[i];
        for(j=0;j<ls.tiles.length;j++){
            var p=ls.tiles[j];
            for(var dx=-5;dx<=5;dx++)for(var dy=-5;dy<=5;dy++)
                around[key(p.x+dx,p.y+dy)]=true;
        }
    }
    var dirs=[[1,0],[0,1]],edgePairs=[[[3,0],[2,1]],[[1,0],[2,3]]];
    for(i=0;i<footprint.length;i++){
        var t=footprint[i],one=getSurface(t.x,t.y);
        if(!one||!around[key(t.x,t.y)])continue;
        for(var d=0;d<2;d++){
            var nx=t.x+dirs[d][0],ny=t.y+dirs[d][1],
                next=getSurface(nx,ny),id=key(t.x,t.y)+'>'+key(nx,ny);
            if(!next||seen[id])continue;seen[id]=true;
            var kind=one.waterHeight>0?(next.waterHeight>0?'WW':'WD'):
                (next.waterHeight>0?'WD':'DD'),
                c1=corners(one),c2=corners(next),pair=edgePairs[d],gap=0;
            for(var n=0;n<2;n++)gap=Math.max(gap,
                Math.abs(c1[pair[n][0]]-c2[pair[n][1]]));
            total++;if(kind==='WD')wetDry++;else if(kind==='WW')wetWet++;else dryDry++;
            if(gap>0){mismatch++;maxGap=Math.max(maxGap,gap);}
            if(gap>2){large++;if(examples.length<20)
                examples.push(id+' '+kind+' gap='+gap+' ('+one.baseHeight+'/0x'+one.slope.toString(16)+
                    '/w'+one.waterHeight+' vs '+next.baseHeight+'/0x'+next.slope.toString(16)+
                    '/w'+next.waterHeight+')');}
        }
    }
    log('LAKE EDGE AUDIT v0.886: '+total+' local shared edges; '+wetDry+' wet/dry, '+wetWet+
        ' wet/wet, '+dryDry+' dry/dry; '+mismatch+' with nonzero corner mismatch; '+
        large+' with gap > 2 base-height units; max gap='+maxGap+'. Audit only; no terrain changed.');
    if(examples.length)log('LAKE EDGE AUDIT EXAMPLES: '+examples.join(' | '));
}

// v0.817: Evaluate connected raised features against the *full* highlighted
// bed-and-bank footprint, never the narrow riverbed alone. Only a component
// completely contained by the footprint and surrounded by a level reference
// plateau can be normalized. Hillsides extending beyond it remain untouched.
function findEnclosedRiverBumps() {
    var full=buildRiverTileList(getCalculatedTotalWidth(),true),inside={},i;
    for(i=0;i<full.length;i++)inside[full[i].x+","+full[i].y]=true;
    var visited={},results=[],groups=0;
    for(i=0;i<riverPoints.length;i++){
        var seed=riverPoints[i],ss=getSurface(seed.x,seed.y);
        if(!riverIsOwnedSurface(ss))continue;
        // Seek a reference elevation on either side of the elevated feature.
        var before=null,after=null,j;
        for(j=i-1;j>=0;j--){var a=getSurface(riverPoints[j].x,riverPoints[j].y);if(a&&a.slope===0){before=a.baseHeight;break;}}
        for(j=i+1;j<riverPoints.length;j++){var b=getSurface(riverPoints[j].x,riverPoints[j].y);if(b&&b.slope===0){after=b.baseHeight;break;}}
        if(before===null||after===null||before!==after)continue;
        var target=before;
        if(ss.baseHeight<=target&&ss.baseHeight+(ss.slope?2:0)<=target)continue;
        var seedKey=seed.x+","+seed.y,visitKey=target+":"+seedKey;
        if(visited[visitKey])continue;
        var queue=[{x:seed.x,y:seed.y}],head=0,component=[],contained=true,localSeen={};
        while(head<queue.length&&component.length<=500){
            var t=queue[head++],key=t.x+","+t.y,ts=getSurface(t.x,t.y);
            if(localSeen[key]||!ts)continue;
            localSeen[key]=true;
            if(ts.baseHeight<=target&&ts.slope===0)continue;
            if(!inside[key]||!riverIsOwnedSurface(ts)){contained=false;continue;}
            component.push({x:t.x,y:t.y,base:ts.baseHeight,slope:ts.slope,target:target});
            for(var dx=-1;dx<=1;dx++)for(var dy=-1;dy<=1;dy++){
                if(dx===0&&dy===0)continue;
                var nx=t.x+dx,ny=t.y+dy,nk=nx+","+ny,ns=getSurface(nx,ny);
                if(ns&&!localSeen[nk]&&(ns.baseHeight>target||ns.slope!==0))queue.push({x:nx,y:ny});
            }
        }
        if(component.length>500||head<queue.length)contained=false;
        for(j=0;j<component.length;j++)visited[target+":"+component[j].x+","+component[j].y]=true;
        if(contained&&component.length){groups++;for(j=0;j<component.length;j++)results.push(component[j]);}
    }
    log("ENCLOSED LANDFORM DETECTION: "+groups+" enclosed elevated groups; "+results.length+" tiles within full river footprint.");
    return results;
}

// v0.823: Supplement centerline-seeded detection with the full painted bed.
// A raised island need not lie on a recorded mouse path point. Only normalize
// enclosed components with a consistent, lower, flat surrounding plateau.
function findPaintedEnclosedRiverBumps(existing) {
    var painted=getPaintedRiverbedTiles(), full=buildRiverTileList(getCalculatedTotalWidth(),true);
    var inside={},done={},result=[],dirs=[],i,j;
    for(i=0;i<full.length;i++)inside[full[i].x+","+full[i].y]=true;
    for(i=0;i<existing.length;i++)done[existing[i].x+","+existing[i].y]=true;
    for(var dx=-1;dx<=1;dx++)for(var dy=-1;dy<=1;dy++)if(dx||dy)dirs.push([dx,dy]);
    for(i=0;i<painted.length;i++){
        var seed=painted[i],sk=seed.x+","+seed.y,ss=getSurface(seed.x,seed.y);
        if(done[sk]||!riverIsOwnedSurface(ss)||ss.slope!==0)continue;
        // Candidate plateau must have at least one lower, level neighbor.
        var targets={};
        for(j=0;j<dirs.length;j++){
            var n=getSurface(seed.x+dirs[j][0],seed.y+dirs[j][1]);
            if(n&&n.slope===0&&n.baseHeight<ss.baseHeight)targets[n.baseHeight]=true;
        }
        var choices=Object.keys(targets).map(Number).sort(function(a,b){return b-a;});
        var accepted=null;
        for(var c=0;c<choices.length&&!accepted;c++){
            var target=choices[c],queue=[seed],seen={},component=[],contained=true,head=0,boundaryFlat=0,otherBoundary=false;
            while(head<queue.length&&component.length<=500){
                var t=queue[head++],key=t.x+","+t.y;
                if(seen[key])continue;seen[key]=true;
                var surf=getSurface(t.x,t.y);
                if(!surf){contained=false;continue;}
                if(surf.baseHeight<=target&&surf.slope===0){
                    if(surf.baseHeight===target)boundaryFlat++;
                    else otherBoundary=true;
                    continue;
                }
                if(!inside[key]||done[key]||!riverIsOwnedSurface(surf)){contained=false;continue;}
                component.push({x:t.x,y:t.y,base:surf.baseHeight,slope:surf.slope,target:target});
                for(var d=0;d<dirs.length;d++){
                    var nx=t.x+dirs[d][0],ny=t.y+dirs[d][1],nk=nx+","+ny;
                    if(!seen[nk])queue.push({x:nx,y:ny});
                }
            }
            if(component.length>500||head<queue.length)contained=false;
            // Require multiple level neighbors to avoid reclassifying waterfall edges.
            if(contained&&!otherBoundary&&boundaryFlat>=3&&component.length)accepted=component;
        }
        if(accepted)for(j=0;j<accepted.length;j++){
            var b=accepted[j],k=b.x+","+b.y;done[k]=true;result.push(b);
        }
    }
    log("PAINTED LANDFORM SUPPLEMENT: "+result.length+" additional enclosed elevated tiles found from painted-bed seeds.");
    return result;
}

// v0.9021: Read-only, cooperative counterpart of the original two enclosed-
// landform detectors. No code below mutates a surface. The original sync
// detectors remain available as an independent regression oracle.
// Keep *exactly* the original raster row order, stroke order, BFS topology,
// component cap (500), and acceptance checks.
function riverEnclosedScheduleV09021(fn){context.setTimeout(fn,1);}
function riverEnclosedRasterAsyncV09021(points,width,includeSlopes,done,fail){
    var original=riverPoints,line;
    try{riverPoints=points;line=buildWorkingCentreline(width);}
    catch(e){fail(e);return;}finally{riverPoints=original;}
    if(line.length<2){riverEnclosedScheduleV09021(function(){done([]);});return;}
    var g=rwbRasterGeometryV09033(line,width),x=g.minX,y=g.minY,result=[],scanned=0;
    function step(){
        try{
            var started=Date.now(),budget=64;
            // The geometry phase is read-only and cooperatively scheduled.
            while(g.next<line.length&&budget-->0){
                rwbRasterSegmentV09033(g);
                if(Date.now()-started>=9)break;
            }
            if(g.next<line.length){riverEnclosedScheduleV09021(step);return;}
            // Skip empty geometry without accessing any map tiles. The live
            // surface reads are ordered identically to the original raster.
            budget=128;
            while(y<=g.maxY&&budget>0){
                var row=g.rows[y];
                if(row&&row[x]){
                    var surface=getSurface(x,y);budget--;
                    if(riverIsOwnedSurface(surface)&&(includeSlopes||surface.slope===0))result.push({x:x,y:y});
                    scanned++;
                }
                x++;if(x>g.maxX){x=g.minX;y++;}
                if(Date.now()-started>=9)break;
            }
            if(y<=g.maxY){
                riverWorkAdvance('Mapping selected river footprint ('+scanned+' candidate tiles checked)');
                riverEnclosedScheduleV09021(step);
            }else done(result);
        }catch(e){fail(e);}
    }
    riverEnclosedScheduleV09021(step);
}

function riverEnclosedPaintedAsyncV09021(done,fail){
    var original=riverPoints,seen={},result=[],stroke=0;
    function next(){
        try{
            if(stroke>=riverStrokeStarts.length){done(result);return;}
            var from=riverStrokeStarts[stroke],to=stroke+1<riverStrokeStarts.length?
                riverStrokeStarts[stroke+1]:original.length;
            stroke++;
            if(to-from<2){riverEnclosedScheduleV09021(next);return;}
            riverEnclosedRasterAsyncV09021(original.slice(from,to),riverWidth,true,function(tiles){
                for(var j=0;j<tiles.length;j++){
                    var t=tiles[j],key=t.x+','+t.y;
                    if(!seen[key]){seen[key]=true;result.push(t);}
                }
                riverEnclosedScheduleV09021(next);
            },fail);
        }catch(e){fail(e);}
    }
    riverEnclosedScheduleV09021(next);
}
function riverEnclosedFirstAsyncV09021(full,done,fail){
    var inside={},visited={},results=[],groups=0,i=0,group=null;
    for(var k=0;k<full.length;k++)inside[full[k].x+','+full[k].y]=true;
    function step(){
        try{
            var budget=72,started=Date.now();
            while(budget>0){
                if(!group){
                    if(i>=riverPoints.length){
                        log('ENCLOSED LANDFORM DETECTION: '+groups+' enclosed elevated groups; '+results.length+
                            ' tiles within full river footprint.');done(results);return;
                    }
                    var seed=riverPoints[i],ss=getSurface(seed.x,seed.y),before=null,after=null,j;
                    if(!riverIsOwnedSurface(ss)){i++;budget--;continue;}
                    for(j=i-1;j>=0;j--){var a=getSurface(riverPoints[j].x,riverPoints[j].y);
                        if(a&&a.slope===0){before=a.baseHeight;break;}}
                    for(j=i+1;j<riverPoints.length;j++){var b=getSurface(riverPoints[j].x,riverPoints[j].y);
                        if(b&&b.slope===0){after=b.baseHeight;break;}}
                    if(before===null||after===null||before!==after||
                       (ss.baseHeight<=before&&ss.baseHeight+(ss.slope?2:0)<=before)||
                       visited[before+':'+seed.x+','+seed.y]){i++;budget--;continue;}
                    group={target:before,queue:[{x:seed.x,y:seed.y}],head:0,component:[],
                           contained:true,localSeen:{}};
                }
                if(group.head>=group.queue.length||group.component.length>500){
                    if(group.component.length>500||group.head<group.queue.length)group.contained=false;
                    for(var aIdx=0;aIdx<group.component.length;aIdx++){
                        var cell=group.component[aIdx];
                        visited[group.target+':'+cell.x+','+cell.y]=true;
                    }
                    if(group.contained&&group.component.length){
                        groups++;
                        for(aIdx=0;aIdx<group.component.length;aIdx++)results.push(group.component[aIdx]);
                    }
                    group=null;i++;budget--;continue;
                }
                var t=group.queue[group.head++],key=t.x+','+t.y,ts=getSurface(t.x,t.y);
                budget--;
                if(group.localSeen[key]||!ts)continue;
                group.localSeen[key]=true;
                if(ts.baseHeight<=group.target&&ts.slope===0)continue;
                if(!inside[key]||!riverIsOwnedSurface(ts)){group.contained=false;continue;}
                group.component.push({x:t.x,y:t.y,base:ts.baseHeight,slope:ts.slope,target:group.target});
                for(var dx=-1;dx<=1;dx++)for(var dy=-1;dy<=1;dy++){
                    if(dx===0&&dy===0)continue;
                    var nx=t.x+dx,ny=t.y+dy,nk=nx+','+ny,ns=getSurface(nx,ny);
                    if(ns&&!group.localSeen[nk]&&(ns.baseHeight>group.target||ns.slope!==0))
                        group.queue.push({x:nx,y:ny});
                }
                if(Date.now()-started>=9)break;
            }
            riverEnclosedScheduleV09021(step);
        }catch(e){fail(e);}
    }
    riverEnclosedScheduleV09021(step);
}
function riverEnclosedSecondAsyncV09021(painted,full,existing,done,fail){
    var inside={},processed={},result=[],dirs=[],i=0,seedState=null,component=null;
    for(var k=0;k<full.length;k++)inside[full[k].x+','+full[k].y]=true;
    for(k=0;k<existing.length;k++)processed[existing[k].x+','+existing[k].y]=true;
    for(var dx=-1;dx<=1;dx++)for(var dy=-1;dy<=1;dy++)if(dx||dy)dirs.push([dx,dy]);
    function step(){
        try{
            var budget=72,started=Date.now();
            while(budget>0){
                if(!seedState){
                    if(i>=painted.length){
                        log('PAINTED LANDFORM SUPPLEMENT: '+result.length+
                            ' additional enclosed elevated tiles found from painted-bed seeds.');
                        done(result);return;
                    }
                    var seed=painted[i],sk=seed.x+','+seed.y,ss=getSurface(seed.x,seed.y);
                    if(processed[sk]||!riverIsOwnedSurface(ss)||ss.slope!==0){i++;budget--;continue;}
                    var targets={};
                    for(var j=0;j<dirs.length;j++){
                        var n=getSurface(seed.x+dirs[j][0],seed.y+dirs[j][1]);
                        if(n&&n.slope===0&&n.baseHeight<ss.baseHeight)targets[n.baseHeight]=true;
                    }
                    var choices=Object.keys(targets).map(Number).sort(function(a,b){return b-a;});
                    seedState={seed:seed,choices:choices,c:0};
                }
                if(!component){
                    if(seedState.c>=seedState.choices.length){
                        seedState=null;i++;budget--;continue;
                    }
                    var target=seedState.choices[seedState.c];
                    component={target:target,queue:[seedState.seed],head:0,seen:{},tiles:[],
                        contained:true,boundaryFlat:0,otherBoundary:false};
                }
                if(component.head>=component.queue.length||component.tiles.length>500){
                    if(component.tiles.length>500||component.head<component.queue.length)component.contained=false;
                    if(component.contained&&!component.otherBoundary&&component.boundaryFlat>=3&&component.tiles.length){
                        for(var a=0;a<component.tiles.length;a++){
                            var b=component.tiles[a],kk=b.x+','+b.y;
                            processed[kk]=true;result.push(b);
                        }
                        seedState=null;i++;
                    }else seedState.c++;
                    component=null;budget--;continue;
                }
                var t=component.queue[component.head++],key=t.x+','+t.y;
                budget--;
                if(component.seen[key])continue;
                component.seen[key]=true;
                var surf=getSurface(t.x,t.y);
                if(!surf){component.contained=false;continue;}
                if(surf.baseHeight<=component.target&&surf.slope===0){
                    if(surf.baseHeight===component.target)component.boundaryFlat++;
                    else component.otherBoundary=true;
                    continue;
                }
                if(!inside[key]||processed[key]||!riverIsOwnedSurface(surf)){
                    component.contained=false;continue;
                }
                component.tiles.push({x:t.x,y:t.y,base:surf.baseHeight,slope:surf.slope,target:component.target});
                for(var d=0;d<dirs.length;d++){
                    var nx=t.x+dirs[d][0],ny=t.y+dirs[d][1],nk=nx+','+ny;
                    if(!component.seen[nk])component.queue.push({x:nx,y:ny});
                }
                if(Date.now()-started>=9)break;
            }
            riverEnclosedScheduleV09021(step);
        }catch(e){fail(e);}
    }
    riverEnclosedScheduleV09021(step);
}
function riverEnclosedPrepareAsyncV09021(done,fail){
    riverWorkUpdate('Preparing river','Mapping riverbed and banks');
    riverEnclosedRasterAsyncV09021(riverPoints,getCalculatedTotalWidth(),true,function(full){
        riverWorkUpdate('Preparing river','Detecting enclosed landforms');
        riverEnclosedFirstAsyncV09021(full,function(bumps){
            riverWorkUpdate('Preparing river','Checking painted riverbed for raised terrain');
            riverEnclosedPaintedAsyncV09021(function(painted){
                riverEnclosedSecondAsyncV09021(painted,full,bumps,function(extra){
                    done(bumps.concat(extra));
                },fail);
            },fail);
        },fail);
    },fail);
}

// v0.820: Diagnostic-only footprint audit. No construction geometry changes.
var riverPaintedBedExclusions = null;
var riverConstructionAudit = "No v0.820 construction audit has run yet.";
function riverAuditKey(t){return t.x+","+t.y;}
function riverAuditSet(tiles){var out={};for(var i=0;i<tiles.length;i++)out[riverAuditKey(tiles[i])]=true;return out;}
function riverAuditCoords(tiles,limit){var a=[];for(var i=0;i<tiles.length&&i<limit;i++)a.push("("+tiles[i].x+","+tiles[i].y+")");return a.join(" ")+(tiles.length>limit?" ... "+(tiles.length-limit)+" more":"");}
function riverAuditStart(plan,bumps){
    var expected=[],seen={},i,j,t;
    // The actual painted bed, including overlapping strokes, is the reference.
    for(i=0;i<riverStrokeStarts.length;i++){
        var from=riverStrokeStarts[i],to=i+1<riverStrokeStarts.length?riverStrokeStarts[i+1]:riverPoints.length;
        if(to-from<2)continue;
        var old=riverPoints;riverPoints=old.slice(from,to);
        var stroke=buildRiverTileList(riverWidth,true);
        riverPoints=old;
        for(j=0;j<stroke.length;j++){t=stroke[j];if(!seen[riverAuditKey(t)]){seen[riverAuditKey(t)]=true;expected.push(t);}}
    }
    var planned=[],plannedSet={},bankSet={},groups=[];
    for(i=0;i<plan.sections.length;i++){
        var section=plan.sections[i],sectionKeys={};
        for(j=0;j<section.tiles.length;j++){
            t=section.tiles[j];var k=riverAuditKey(t);plannedSet[k]=true;sectionKeys[k]=true;planned.push(t);
        }
        groups.push({z:section.z*8,bed:section.tiles.length,keys:sectionKeys});
        var oldPoints=riverPoints;riverPoints=section.points;
        var terrain=buildRiverTerrainPlan(section.tiles,riverPaintedBedExclusions,section.spill?{allowSpillover:true}:null);riverPoints=oldPoints;
        if(!terrain.error)for(j=0;j<(terrain.banks||[]).length;j++)bankSet[riverAuditKey(terrain.banks[j])]=true;
    }
    var missing=[],missingFlat=[],missingSloped=[],missingRaised=[],coveredByBank=[];
    for(i=0;i<expected.length;i++){
        t=expected[i];var key=riverAuditKey(t);if(plannedSet[key])continue;
        var surface=riverSurfaceSample(t.x,t.y);
        missing.push(t);
        if(bankSet[key])coveredByBank.push(t);
        if(!surface)continue;
        if(surface.slope!==0)missingSloped.push(t);
        else {
            var neighbor=false;
            for(var dx=-1;dx<=1&&!neighbor;dx++)for(var dy=-1;dy<=1;dy++){
                if(dx===0&&dy===0)continue;
                var ns=riverSurfaceSample(t.x+dx,t.y+dy);
                if(ns&&ns.slope===0&&ns.base<surface.base)neighbor=true;
            }
            if(neighbor)missingRaised.push(t);else missingFlat.push(t);
        }
    }
    var out=["RIVER & WATERFALL BUILDER v"+PLUGIN_VERSION,"CONSTRUCTION FOOTPRINT AUDIT", "v0.823: 2D painted-bed union, enclosed landform supplement and bank clipping.","", "Painted bed tiles (all strokes, including slopes): "+expected.length,
        "Planned riverbed tiles: "+Object.keys(plannedSet).length,
        "Painted bed tiles absent from plan: "+missing.length,
        "  Sloped: "+missingSloped.length+" (expected at waterfall gaps)",
        "  Flat/other: "+missingFlat.length,"  Elevated relative to a flat neighbor: "+missingRaised.length,
        "  Assigned to a bank instead of riverbed: "+coveredByBank.length,
        "Detected enclosed elevated tiles: "+bumps.length,
        "Planned flat regions: "+groups.length,"Skipped regions/runs: "+plan.skipped.length,"", "PLANNED REGIONS:"];
    for(i=0;i<groups.length;i++)out.push("  Region "+(i+1)+": Z="+groups[i].z+", bed="+groups[i].bed);
    out.push("", "MISSING FLAT/OTHER COORDINATES:",riverAuditCoords(missingFlat,140),
        "", "MISSING ELEVATED COORDINATES:",riverAuditCoords(missingRaised,140),
        "", "MISSING SLOPED COORDINATES (WATERFALL CANDIDATES):",riverAuditCoords(missingSloped,100),
        "", "PAINTED BED TILES PLANNED AS BANKS:",riverAuditCoords(coveredByBank,140),
        "", "SKIPPED:",plan.skipped.join(" | ")||"None",
        "", "NOTE: These are pre-construction plan omissions. They do not prove which terrain actions succeeded.");
    riverConstructionAudit=out.join("\n");
    log("FOOTPRINT AUDIT: "+expected.length+" painted bed tiles, "+Object.keys(plannedSet).length+" planned bed tiles, "+missing.length+" absent ("+missingSloped.length+" sloped, "+missingFlat.length+" flat/other, "+missingRaised.length+" elevated-neighbor candidates, "+coveredByBank.length+" treated as banks). See Construction Report.");
}
// v0.832: Use painted slopes ONLY to identify an upper/lower connection.
// Once connected, calculate the prospective waterfall footprint from the
// complete river openings (bed + validated bank rings), including offsets.
// No terrain or water is modified by this preview.
var riverWaterfallCandidates=[];
var riverWaterfallCandidateTiles=[];
function waterfallMouthOpening(footprint,contact,axis,awaySign){
    // Sample successive cross-sections INWARD from the river mouth. At a
    // cliff boundary, the last row of bank tiles can be truncated by the
    // natural slope; the next few rows reveal the full channel opening.
    var longName=axis==='x'?'x':'y',crossName=axis==='x'?'y':'x';
    var baseLong=0,baseCross=0;
    for(var i=0;i<contact.length;i++){
        baseLong+=contact[i][longName];baseCross+=contact[i][crossName];
    }
    baseLong=Math.round(baseLong/contact.length);
    baseCross=baseCross/contact.length;
    var best=null,lookback=Math.max(1,Math.min(4,riverDepth+1));
    for(var offset=0;offset<=lookback;offset++){
        var long=baseLong+awaySign*offset,occupied={},closest=null,closestDistance=Infinity;
        for(var j=0;j<footprint.length;j++){
            var tile=footprint[j];
            if(tile[longName]!==long)continue;
            var across=tile[crossName];occupied[across]=true;
            var dist=Math.abs(across-baseCross);
            if(dist<closestDistance){closestDistance=dist;closest=across;}
        }
        // A non-adjacent river branch on the same scan line must not be
        // mistaken for the mouth of the connection being inspected.
        if(closest===null||closestDistance>riverDepth+riverWidth+1)continue;
        var left=closest,right=closest;
        while(occupied[left-1])left--;
        while(occupied[right+1])right++;
        var width=right-left+1;
        if(!best||width>best.width){
            best={long:long,left:left,right:right,width:width,offset:offset};
        }
    }
    if(!best){
        var c=Math.round(baseCross);
        best={long:baseLong,left:c,right:c,width:1,offset:0};
    }
    // Mouth position is the riverbed face at the natural slope. The opening
    // interval is measured from the full channel slightly inside that face.
    best.long=baseLong;
    best.center=(best.left+best.right)/2;
    return best;
}
function waterfallProposedFootprint(upperSection,lowerSection,upperContact,lowerContact,allConstructed,flowHint){
    function center(tiles){
        var x=0,y=0;
        for(var i=0;i<tiles.length;i++){x+=tiles[i].x;y+=tiles[i].y;}
        return {x:x/tiles.length,y:y/tiles.length};
    }
    var ua=center(upperContact),la=center(lowerContact);
    var dx=la.x-ua.x,dy=la.y-ua.y;
    // Use the shared slope/river opening edges to determine orientation.
    // A large LATERAL mouth offset must not rotate a cross-channel waterfall
    // into the wrong axis. Stroke direction is never used.
    var hintStrong=!!flowHint&&Math.max(Math.abs(flowHint.x),Math.abs(flowHint.y))>0.15;
    var axis=hintStrong
        ?(Math.abs(flowHint.x)>=Math.abs(flowHint.y)?'x':'y')
        :(Math.abs(dx)>=Math.abs(dy)?'x':'y');
    var upperAlong=axis==='x'?ua.x:ua.y;
    var lowerAlong=axis==='x'?la.x:la.y;
    if(Math.abs(lowerAlong-upperAlong)<0.5&&!hintStrong){
        // Very short/diagonal connections can yield coincident averages.
        // Use the farthest opposite pair of actual contact cells instead.
        var largest=0;
        for(var a=0;a<upperContact.length;a++)for(var b=0;b<lowerContact.length;b++){
            var ddx=lowerContact[b].x-upperContact[a].x;
            var ddy=lowerContact[b].y-upperContact[a].y;
            var m=Math.max(Math.abs(ddx),Math.abs(ddy));
            if(m>largest){largest=m;axis=Math.abs(ddx)>=Math.abs(ddy)?'x':'y';}
        }
        upperAlong=axis==='x'?ua.x:ua.y;
        lowerAlong=axis==='x'?la.x:la.y;
    }
    var flowComponent=flowHint?(axis==='x'?flowHint.x:flowHint.y):0;
    var sign=Math.abs(lowerAlong-upperAlong)>=0.5
        ?(lowerAlong>=upperAlong?1:-1)
        :(flowComponent>=0?1:-1);
    var upperFootprint=upperSection.tiles.concat(upperSection.banks||[]);
    var lowerFootprint=lowerSection.tiles.concat(lowerSection.banks||[]);
    var top=waterfallMouthOpening(upperFootprint,upperContact,axis,-sign);
    var bottom=waterfallMouthOpening(lowerFootprint,lowerContact,axis,sign);
    var leftEnd=Math.min(top.long,bottom.long),rightEnd=Math.max(top.long,bottom.long);
    var output=[],seen={},maxSpan=Math.max(1,rightEnd-leftEnd);
    var minCross=Math.floor(Math.min(top.left,bottom.left))-1;
    var maxCross=Math.ceil(Math.max(top.right,bottom.right))+1;
    var longStart=Math.floor(leftEnd),longEnd=Math.ceil(rightEnd);
    for(var along=longStart;along<=longEnd;along++){
        var fraction=Math.max(0,Math.min(1,(along-top.long)/(bottom.long-top.long||sign)));
        var lo=top.left+(bottom.left-top.left)*fraction;
        var hi=top.right+(bottom.right-top.right)*fraction;
        for(var across=Math.max(minCross,Math.floor(lo));across<=Math.min(maxCross,Math.ceil(hi));across++){
            var x=axis==='x'?along:across,y=axis==='x'?across:along,key=x+','+y;
            if(!isInsideMap(x,y)||seen[key]||allConstructed[key])continue;
            var surface=getSurface(x,y);
            // The preview is the potential *gap*, not existing river water.
            // Preserve already constructed channel and other water bodies.
            if(!surface||surface.waterHeight>0)continue;
            seen[key]=true;output.push({x:x,y:y});
        }
    }
    return {tiles:output,axis:axis,upperMouth:top,lowerMouth:bottom,
        offset:bottom.center-top.center,span:maxSpan};
}
// v0.848: The user's full-width highlighted selection is an AUTHORIZATION
// mask, not a suggestion. Waterfall terrain and scenery may never be created
// outside it. Existing wet river mouth tiles are contacted, never modified.
var waterfallAuthorizedFootprint = null;
function waterfallGetAuthorizedFootprint(){
    if(waterfallAuthorizedFootprint)return waterfallAuthorizedFootprint;
    var original=riverPoints,allowed={},count=0;
    try{
        for(var stroke=0;stroke<riverStrokeStarts.length;stroke++){
            var from=riverStrokeStarts[stroke],to=stroke+1<riverStrokeStarts.length?
                riverStrokeStarts[stroke+1]:original.length;
            if(to-from<2)continue;
            riverPoints=original.slice(from,to);
            var selected=buildRiverTileList(getCalculatedTotalWidth(),true);
            for(var n=0;n<selected.length;n++){
                var t=selected[n],id=t.x+','+t.y;
                if(!allowed[id]){allowed[id]=true;count++;}
            }
        }
    }finally{riverPoints=original;}
    waterfallAuthorizedFootprint=allowed;
    log('WATERFALL AUTHORIZED FOOTPRINT: '+count+
        ' highlighted riverbed/bank tiles; all new waterfall geometry MUST stay inside this mask.');
    return allowed;
}
// v0.849: The bank highlight authorizes bank shaping, not automatically
// flooding its outermost row. A new water tile must either have been painted
// as riverbed, or lie inside the highlighted footprint on all four sides.
// Existing wet mouth tiles are used as sources and are never modified.
var waterfallWaterCorridor = null;
function waterfallGetWaterCorridor(){
    if(waterfallWaterCorridor)return waterfallWaterCorridor;
    var full=waterfallGetAuthorizedFootprint(),bed={},result={},painted=getPaintedRiverbedTiles();
    painted.forEach(function(pt){bed[pt.x+','+pt.y]=true;});
    Object.keys(full).forEach(function(id){
        var a=id.split(','),x=Number(a[0]),y=Number(a[1]);
        var interior=full[(x-1)+','+y]&&full[(x+1)+','+y]&&
            full[x+','+(y-1)]&&full[x+','+(y+1)];
        if(bed[id]||interior)result[id]=true;
    });
    waterfallWaterCorridor=result;
    log('WATERFALL WATER CORRIDOR: '+Object.keys(result).length+
        ' permitted water tiles (painted bed or interior); outer bank edge remains dry.');
    return result;
}
// Trim edge overshoot from a STRAIGHT row plan, preserving the user's drop
// count. Source-water validation subsequently verifies every remaining row;
// if trimming breaks the connection, the wizard reports that exact reason.
function waterfallClipStraightPlan(candidate,plan){
    if(!plan||!plan.valid||plan.routed)return;
    var allowed=waterfallGetWaterCorridor(),changed=0,empty=[];
    plan.rows.forEach(function(row){
        var before=row.tiles.length;
        row.tiles=row.tiles.filter(function(pt){return !!allowed[pt.x+','+pt.y];});
        changed+=before-row.tiles.length;
        if(!row.tiles.length)empty.push(row.type+' row '+row.index);
        if(row.tiles.length){
            var across=row.tiles.map(function(pt){return candidate.geometry.axis==='x'?pt.y:pt.x;});
            row.left=Math.min.apply(null,across);row.right=Math.max.apply(null,across);
        }
    });
    if(empty.length){plan.valid=false;plan.warnings.push('Clipping to the river water corridor emptied '+empty.join(', ')+'.');return;}
    // v0.9039: Corridor clipping is a tile mask, not a connectivity test.
    // An isolated bank-ring tile may survive the mask (e.g. the raised pool
    // island in TC05) and acquire the high intermediate-pool water level.
    // Require every intermediate pool to be ONE 4-connected component,
    // anchored to its neighbouring waterfall faces, before any excavation.
    var detached=[],poolIndices={};
    plan.rows.forEach(function(row){if(row.type==='pool')poolIndices[row.stageIndex]=true;});
    Object.keys(poolIndices).forEach(function(k){
        var index=Number(k),poolRows=plan.rows.filter(function(r){return r.type==='pool'&&r.stageIndex===index;});
        var tiles={},rowsByKey={};
        poolRows.forEach(function(row){row.tiles.forEach(function(t){var id=t.x+','+t.y;tiles[id]=t;rowsByKey[id]=row;});});
        var ids=Object.keys(tiles),visited={},components=[];
        ids.forEach(function(id){
            if(visited[id])return;
            var component=[],queue=[id];visited[id]=true;
            for(var qi=0;qi<queue.length;qi++){
                var v=queue[qi],pt=tiles[v];component.push(v);
                var neighbors=[[pt.x-1,pt.y],[pt.x+1,pt.y],[pt.x,pt.y-1],[pt.x,pt.y+1]];
                neighbors.forEach(function(n){var near=n[0]+','+n[1];if(tiles[near]&&!visited[near]){visited[near]=true;queue.push(near);}});
            }
            components.push(component);
        });
        if(components.length<=1)return;
        var before={},after={};
        plan.rows.forEach(function(r){
            if(r.type!=='drop')return;
            if(r.stageIndex===index)r.tiles.forEach(function(t){before[t.x+','+t.y]=true;});
            if(r.stageIndex===index+1)r.tiles.forEach(function(t){after[t.x+','+t.y]=true;});
        });
        function touches(component,other){
            for(var ci=0;ci<component.length;ci++){
                var t=tiles[component[ci]],n=[(t.x-1)+','+t.y,(t.x+1)+','+t.y,t.x+','+(t.y-1),t.x+','+(t.y+1)];
                for(var j=0;j<n.length;j++)if(other[n[j]])return true;
            }
            return false;
        }
        var best=-1,bestScore=-1;
        for(var ci=0;ci<components.length;ci++){
            var comp=components[ci],a=touches(comp,before),b=touches(comp,after);
            var score=(a&&b?1000000:0)+(a?10000:0)+(b?10000:0)+comp.length;
            if(score>bestScore){bestScore=score;best=ci;}
        }
        if(best<0)return;
        var keep={};components[best].forEach(function(id){keep[id]=true;});
        poolRows.forEach(function(row){
            row.tiles=row.tiles.filter(function(t){
                var id=t.x+','+t.y;
                if(keep[id])return true;
                detached.push(id);return false;
            });
            if(row.tiles.length){
                var cross=row.tiles.map(function(t){return candidate.geometry.axis==='x'?t.y:t.x;});
                row.left=Math.min.apply(null,cross);row.right=Math.max.apply(null,cross);
            }
        });
    });
    if(detached.length){
        for(var dr=0;dr<plan.rows.length;dr++)if(!plan.rows[dr].tiles.length){
            plan.valid=false;plan.warnings.push('Pool connectivity would leave an empty row; no construction.');return;
        }
        plan.warnings.push('POOL CONNECTIVITY: removed '+detached.length+
            ' disconnected intermediate-pool tile(s): '+detached.slice(0,10).join(' ')+'.');
        log('WATERFALL POOL CONNECTIVITY v0.9039: pruned '+detached.length+' detached pool cells ['+detached.slice(0,12).join(' ')+'].');
    }
    plan.dropTiles=[];plan.poolTiles=[];plan.approachTiles=[];plan.allTiles=[];
    var seen={};
    plan.stages.forEach(function(st){st.tiles=[];});
    plan.rows.forEach(function(row){
        var dest=row.type==='drop'?plan.dropTiles:row.type==='pool'?plan.poolTiles:plan.approachTiles;
        row.tiles.forEach(function(pt){
            dest.push(pt);var id=pt.x+','+pt.y;
            if(!seen[id]){seen[id]=true;plan.allTiles.push(pt);}
        });
        var stage=plan.stages.filter(function(st){return st.type===row.type&&st.index===row.stageIndex+1;})[0];
        if(stage){stage.tiles=stage.tiles.concat(row.tiles);if(stage.type==='drop')stage.width=stage.tiles.length;}
    });
    if(changed)plan.warnings.push('Clipped '+changed+
        ' outer-bank/extra row tiles to preserve the selected water corridor.');
}
function waterfallCheckAuthorizedPlan(candidate,plan){
    if(!plan||!plan.valid)return plan;
    var allowed=waterfallGetWaterCorridor(),outside=[],inside=0;
    for(var i=0;i<plan.allTiles.length;i++){
        var t=plan.allTiles[i],id=t.x+','+t.y;
        if(!allowed[id] || !riverIsOwnedTile(t.x,t.y)){if(outside.length<12)outside.push(id);}
        else inside++;
    }
    if(outside.length){
        plan.valid=false;
        plan.warnings.push('Footprint boundary violation: '+outside.length+
            '+ proposed tiles outside the selected river corridor ('+outside.join('; ')+
            '). Construction blocked; selection is NEVER widened automatically.');
    }
    if(plan.topology)log('WATERFALL FOOTPRINT AUDIT: '+inside+'/'+plan.allTiles.length+
        ' planned water tiles inside authorized water corridor; '+outside.length+
        ' outside; '+(plan.valid?'PASS':'BLOCKED')+'.');
    return plan;
}
// The painted slope is a CONNECTIVITY GUIDE, not a waterfall's width or shape.
// v0.847: Discover ALL neighbouring river-region pairs, including a pair
// separated by a short, irregular or split slope component. Never choose
// only the highest and lowest region of a multi-region component.
function detectRiverWaterfallCandidates(sections,directOnly){
    riverWaterfallCandidates=[];riverWaterfallCandidateTiles=[];
    waterfallAuthorizedFootprint=null;
    waterfallWaterCorridor=null;
    waterfallGetAuthorizedFootprint();
    var painted=getPaintedRiverbedTiles(),slopes={},riverByKey={},constructed={},seen={};
    var i,j,t,s,key,allCandidates={},componentInfo=[];
    function k(x,y){return x+','+y;}
    var dirs8=[[-1,-1],[-1,0],[-1,1],[0,-1],[0,1],[1,-1],[1,0],[1,1]];
    var dirs4=[[-1,0],[1,0],[0,-1],[0,1]];
    for(i=0;i<sections.length;i++){
        var sec=sections[i];
        for(j=0;j<sec.tiles.length;j++){
            t=sec.tiles[j];riverByKey[k(t.x,t.y)]={region:i+1,z:sec.z*8};
            constructed[k(t.x,t.y)]=true;
        }
        var banks=sec.banks||[];
        for(j=0;j<banks.length;j++){t=banks[j];constructed[k(t.x,t.y)]=true;}
    }
    for(i=0;i<painted.length;i++){
        t=painted[i];s=getSurface(t.x,t.y);key=k(t.x,t.y);
        if(s&&s.slope!==0&&!riverByKey[key])slopes[key]={x:t.x,y:t.y};
    }
    function addCandidate(upper,lower,upperContact,lowerContact,guide,origin){
        if(!upper||!lower||upper.z<=lower.z||!upperContact.length||!lowerContact.length)return false;
        var ux=0,uy=0,lx=0,ly=0;
        upperContact.forEach(function(t){ux+=t.x;uy+=t.y;});
        lowerContact.forEach(function(t){lx+=t.x;ly+=t.y;});
        ux/=upperContact.length;uy/=upperContact.length;lx/=lowerContact.length;ly/=lowerContact.length;
        for(var d=0;d<riverWaterfallCandidates.length;d++){
            var old=riverWaterfallCandidates[d];
            if(old.upper.region!==upper.region||old.lower.region!==lower.region)continue;
            var ou=old.upperContact[0],ol=old.lowerContact[0];
            // Independent contacts on the same rivers may represent distinct waterfalls.
            if(Math.max(Math.abs(ou.x-ux),Math.abs(ou.y-uy),Math.abs(ol.x-lx),Math.abs(ol.y-ly))<=7)return false;
        }
        var hv={x:0,y:0,weight:0},lv={x:0,y:0,weight:0};
        function vector(contacts,out){
            for(var z=0;z<contacts.length;z++)for(var dd=0;dd<dirs4.length;dd++){
                var xx=contacts[z].x+dirs4[dd][0],yy=contacts[z].y+dirs4[dd][1];
                if(!slopes[k(xx,yy)])continue;
                out.x-=dirs4[dd][0];out.y-=dirs4[dd][1];out.weight++;
            }
        }
        vector(upperContact,hv);vector(lowerContact,lv);
        var flowHint=hv.weight&&lv.weight?{x:hv.x/hv.weight-lv.x/lv.weight,
            y:hv.y/hv.weight-lv.y/lv.weight}:null;
        var geometry=waterfallProposedFootprint(sections[upper.region-1],sections[lower.region-1],
            upperContact,lowerContact,constructed,flowHint);
        // Cross-section collapse is a bad proxy for a V-shaped or turning mouth.
        // The complete guide (not just its first water contact) is preserved.
        var upperSpread=0,lowerSpread=0;
        function longSpread(contacts){
            var mn=Infinity,mx=-Infinity;
            for(var q=0;q<contacts.length;q++){
                var n=geometry.axis==='x'?contacts[q].x:contacts[q].y;
                mn=Math.min(mn,n);mx=Math.max(mx,n);
            }
            return mx-mn;
        }
        upperSpread=longSpread(upperContact);lowerSpread=longSpread(lowerContact);
        var guideOutside=0,listed={},seenGuide={};
        geometry.tiles.forEach(function(pt){listed[k(pt.x,pt.y)]=true;});
        guide.forEach(function(pt){
            var id=k(pt.x,pt.y);if(seenGuide[id])return;seenGuide[id]=true;
            if(!listed[id]&&!constructed[id])guideOutside++;
        });
        // A V-shaped painted slope can have a bent lip even though the two
        // sampled wet contacts look like straight parallel rows. Examine the
        // advance of its painted slope edge at EACH transverse position.
        var guideAtCross={},frontMin=Infinity,frontMax=-Infinity,backMin=Infinity,backMax=-Infinity;
        guide.forEach(function(pt){
            var cross=geometry.axis==='x'?pt.y:pt.x;
            var along=geometry.axis==='x'?pt.x:pt.y;
            if(!guideAtCross[cross])guideAtCross[cross]={lo:along,hi:along};
            guideAtCross[cross].lo=Math.min(guideAtCross[cross].lo,along);
            guideAtCross[cross].hi=Math.max(guideAtCross[cross].hi,along);
        });
        Object.keys(guideAtCross).forEach(function(k){
            frontMin=Math.min(frontMin,guideAtCross[k].lo);
            frontMax=Math.max(frontMax,guideAtCross[k].lo);
            backMin=Math.min(backMin,guideAtCross[k].hi);
            backMax=Math.max(backMax,guideAtCross[k].hi);
        });
        var guideLipVariation=isFinite(frontMin)?Math.max(frontMax-frontMin,backMax-backMin):0;
        // Short, compact guides with a pronounced V should not be collapsed
        // to a straight row; keep the accepted long straight-river behavior.
        var compactBentLip=guide.length<=18&&geometry.span<=9&&guideLipVariation>=2&&
            Math.abs(geometry.offset)<=4;
        geometry.irregular=(upperSpread>=2||lowerSpread>=2||guideOutside>=2||
            Math.abs(geometry.offset)>=6||compactBentLip);
        geometry.guideLipVariation=guideLipVariation;
        geometry.compactBentLip=compactBentLip;
        geometry.mouthSpread={upper:upperSpread,lower:lowerSpread,uncoveredGuide:guideOutside};
        // Do not let the preview hide painted slope tiles outside a straight
        // rectangle. The topology builder will fill the connected gap.
        var preview=geometry.tiles.slice();
        if(geometry.irregular){
            guide.forEach(function(pt){var id=k(pt.x,pt.y),sf=getSurface(pt.x,pt.y);
                if(!listed[id]&&!constructed[id]&&sf&&sf.waterHeight===0){
                    listed[id]=true;preview.push({x:pt.x,y:pt.y});
                }
            });
        }
        if(!preview.length&&origin==='direct wet cliff'){
            // These are EXISTING wet tiles, not proposed excavation. Highlight
            // the verified lower lip so the user can inspect a zero-gap fall.
            lowerContact.forEach(function(pt){var id=k(pt.x,pt.y);
                if(!listed[id]){listed[id]=true;preview.push({x:pt.x,y:pt.y});}
            });
        }
        if(!preview.length)guide.forEach(function(pt){if(!constructed[k(pt.x,pt.y)])preview.push(pt);});
        var c={tiles:preview,guideTiles:guide,upper:upper,lower:lower,
            upperContact:upperContact,lowerContact:lowerContact,geometry:geometry,
            source:origin,directWetBoundary:origin==='direct wet cliff'};
        riverWaterfallCandidates.push(c);
        preview.forEach(function(pt){var id=k(pt.x,pt.y);if(!allCandidates[id]){
            allCandidates[id]=true;riverWaterfallCandidateTiles.push(pt);
        }});
        return true;
    }
    function nearRegionContact(guide,region,radius){
        var found={},best=Infinity,points=[];
        for(var q=0;q<guide.length;q++)for(var dx=-radius;dx<=radius;dx++)for(var dy=-radius;dy<=radius;dy++){
            var x=guide[q].x+dx,y=guide[q].y+dy,pt=riverByKey[k(x,y)];
            if(!pt||pt.region!==region)continue;
            var dist=Math.max(Math.abs(dx),Math.abs(dy)),id=k(x,y);
            if(dist<best){best=dist;found={};points=[];}
            if(dist<=best+1&&!found[id]){found[id]=true;points.push({x:x,y:y});}
        }
        return {distance:best,tiles:points};
    }
    var rejected=0,rejectedTiles=0,components=0,supplementary=0;
    if(!directOnly){
    Object.keys(slopes).forEach(function(start){
        if(seen[start])return;
        components++;
        var queue=[slopes[start]],head=0,component=[],touch={},touchTiles={},touchSeen={};seen[start]=true;
        while(head<queue.length){
            var v=queue[head++];component.push(v);
            for(var d=0;d<dirs8.length;d++){
                var nx=v.x+dirs8[d][0],ny=v.y+dirs8[d][1],nk=k(nx,ny);
                if(slopes[nk]&&!seen[nk]){seen[nk]=true;queue.push(slopes[nk]);}
                var r=riverByKey[nk];
                if(r){
                    touch[r.region]=r;
                    if(!touchTiles[r.region]){touchTiles[r.region]=[];touchSeen[r.region]={};}
                    if(!touchSeen[r.region][nk]){
                        touchSeen[r.region][nk]=true;touchTiles[r.region].push({x:nx,y:ny});
                    }
                }
            }
        }
        componentInfo.push(component);
        var ids=Object.keys(touch);
        if(ids.length<2){
            rejected++;rejectedTiles+=component.length;
            log('WATERFALL GUIDE '+components+' rejected: '+component.length+' slope tile(s), touches river region(s) '+(ids.join(',')||'none')+'. Seeking nearby mouths.');
        }
        // A single connected painted slope can touch three terraces. The
        // two extrema are not necessarily direct neighbours. Find each
        // neighbouring elevation pair instead, preserving existing cases.
        var candidates=[];
        for(var a=0;a<ids.length;a++)for(var b=a+1;b<ids.length;b++){
            var aa=touch[ids[a]],bb=touch[ids[b]];
            if(aa.z===bb.z)continue;
            var upper=aa.z>bb.z?aa:bb,lower=aa.z>bb.z?bb:aa;
            // Never leap over an intermediate river terrace touched by this
            // same slope guide. That creates a false giant waterfall.
            var intermediate=ids.some(function(mid){return touch[mid].z<upper.z&&touch[mid].z>lower.z;});
            if(intermediate)continue;
            candidates.push({upper:upper,lower:lower,first:touchTiles[upper.region],last:touchTiles[lower.region]});
        }
        // Prioritize adjacent levels so a middle terrace isn't jumped over.
        candidates.sort(function(a,b){return (a.upper.z-a.lower.z)-(b.upper.z-b.lower.z);});
        for(var c=0;c<candidates.length;c++)addCandidate(candidates[c].upper,candidates[c].lower,
            candidates[c].first,candidates[c].last,component,'painted slope');
    });
    // A corner/perpendicular connection can be split into multiple painted
    // slope components, or come within one/two tiles of a river's constructed
    // bank before touching its bed. Expand discovery by a small radius, but
    // only create a connection when BOTH real flat river regions exist.
    componentInfo.forEach(function(guide,componentIndex){
        var near=[];
        for(var r=1;r<=sections.length;r++){
            var match=nearRegionContact(guide,r,3);
            if(match.distance<=3&&match.tiles.length)near.push({region:r,z:sections[r-1].z*8,match:match});
        }
        near.sort(function(a,b){return a.z-b.z;});
        for(var x=0;x<near.length-1;x++){
            var lo=near[x],hi=near[x+1];
            if(hi.z<=lo.z)continue;
            if(hi.match.distance+lo.match.distance>5)continue;
            if(addCandidate({region:hi.region,z:hi.z},{region:lo.region,z:lo.z},
                hi.match.tiles,lo.match.tiles,guide,'nearby mouth'))supplementary++;
        }
    });
    // The user paints a river PATH. Consecutive flat beds separated by one
    // or more sloped path cells are a direct connectivity hint even when the
    // slope is cut into disconnected diagonal islands. Each stroke is handled
    // independently; unrelated strokes are never connected implicitly.
    for(var stroke=0;stroke<riverStrokeStarts.length;stroke++){
        var first=riverStrokeStarts[stroke];
        var stop=stroke+1<riverStrokeStarts.length?riverStrokeStarts[stroke+1]:riverPoints.length;
        var prior=null,between=[];
        for(var n=first;n<stop;n++){
            var point=riverPoints[n],surface=getSurface(point.x,point.y);
            if(!surface)continue;
            var region=riverByKey[k(point.x,point.y)];
            if(surface.slope!==0){between.push({x:point.x,y:point.y});continue;}
            if(!region){continue;}
            if(prior&&region.region!==prior.region&&between.length){
                var high=region.z>prior.z?region:prior,low=region.z>prior.z?prior:region;
                var highContact=nearRegionContact(between,high.region,4),lowContact=nearRegionContact(between,low.region,4);
                if(high.z>low.z&&highContact.tiles.length&&lowContact.tiles.length){
                    // Include painted width around this stroke segment.
                    var guide=between.slice(),guideKeys={};
                    guide.forEach(function(v){guideKeys[k(v.x,v.y)]=true;});
                    for(var w=0;w<painted.length;w++){
                        var t=painted[w],sf=getSurface(t.x,t.y);
                        if(!sf||sf.slope===0||guideKeys[k(t.x,t.y)])continue;
                        for(var q=0;q<between.length;q++){
                            if(Math.max(Math.abs(t.x-between[q].x),Math.abs(t.y-between[q].y))<=2){
                                guideKeys[k(t.x,t.y)]=true;guide.push(t);break;
                            }
                        }
                    }
                    if(addCandidate(high,low,highContact.tiles,lowContact.tiles,guide,'painted path'))supplementary++;
                }
            }
            if(!prior||region.region!==prior.region){prior=region;between=[];}
        }
    }
    } // terrace joins already contain wet bed cells; skip speculative slope guides
    // v0.9025: Sheer cliff with NO sloped guide tiles. After ordinary river
    // construction, a flat upper bed can share a CARDINAL edge with a lower
    // flat bed. Earlier discovery required a painted slope component or a
    // sloped path sample, and silently missed this legitimate spillover.
    // Require both tiles to be painted, owned, inside the water corridor, and
    // ACTUALLY wet at their section's expected elevations. Never infer a
    // waterfall from proximity, diagonal touch or dry terrain.
    var paintedCliff={},directEdges={},cliffFound=0,cliffCreated=0;
    for(i=0;i<painted.length;i++)paintedCliff[k(painted[i].x,painted[i].y)]=true;
    var directDirs=[[1,0],[0,1]],waterOffset=(waterLevel-riverDepth)*16;
    Object.keys(riverByKey).forEach(function(id){
        if(!paintedCliff[id])return;
        var aa=riverByKey[id],parts=id.split(','),x=Number(parts[0]),y=Number(parts[1]);
        var sa=getSurface(x,y);
        if(!sa||!riverIsOwnedSurface(sa)||sa.waterHeight!==aa.z+waterOffset)return;
        for(var d=0;d<directDirs.length;d++){
            var nx=x+directDirs[d][0],ny=y+directDirs[d][1],nid=k(nx,ny);
            var bb=riverByKey[nid];
            if(!bb||!paintedCliff[nid]||bb.region===aa.region||aa.z===bb.z)continue;
            var sb=getSurface(nx,ny);
            if(!sb||!riverIsOwnedSurface(sb)||sb.waterHeight!==bb.z+waterOffset)continue;
            var hi=aa.z>bb.z?{x:x,y:y}: {x:nx,y:ny};
            var lo=aa.z>bb.z?{x:nx,y:ny}: {x:x,y:y};
            var ur=aa.z>bb.z?aa:bb,lr=aa.z>bb.z?bb:aa;
            var pair=ur.region+'|'+lr.region;
            if(!directEdges[pair])directEdges[pair]=[];
            directEdges[pair].push({upper:hi,lower:lo,ur:ur,lr:lr});
            cliffFound++;
        }
    });
    Object.keys(directEdges).forEach(function(pair){
        var edges=directEdges[pair],seenEdges={};
        // Divide separate cliffs into connected edge runs. A diagonal-only
        // contact never qualifies and unrelated drops stay independent.
        for(var start=0;start<edges.length;start++){
            if(seenEdges[start])continue;
            var queue=[start],head=0,group=[];seenEdges[start]=true;
            while(head<queue.length){
                var e=edges[queue[head++]];group.push(e);
                for(var ei=0;ei<edges.length;ei++){
                    if(seenEdges[ei])continue;
                    var f=edges[ei];
                    var adjoining=Math.abs(e.lower.x-f.lower.x)+Math.abs(e.lower.y-f.lower.y)===1||
                        (e.lower.x===f.lower.x&&e.lower.y===f.lower.y)||
                        (e.upper.x===f.upper.x&&e.upper.y===f.upper.y);
                    if(adjoining){seenEdges[ei]=true;queue.push(ei);}
                }
            }
            var highContact=[],lowContact=[],upSeen={},loSeen={};
            group.forEach(function(e){var u=k(e.upper.x,e.upper.y),l=k(e.lower.x,e.lower.y);
                if(!upSeen[u]){upSeen[u]=true;highContact.push(e.upper);}
                if(!loSeen[l]){loSeen[l]=true;lowContact.push(e.lower);}
            });
            var first=group[0];
            if(addCandidate(first.ur,first.lr,highContact,lowContact,lowContact,'direct wet cliff')){
                cliffCreated++;
            }
        }
    });
    if(cliffFound)log('WATERFALL DIRECT CLIFF v0.9025: '+cliffFound+
        ' painted, owned wet-to-wet cardinal edges; '+cliffCreated+
        ' new scenery-only candidate(s). Neither terrain nor water will be changed.');
    log('WATERFALL DETECTION: '+riverWaterfallCandidates.length+' valid candidate area(s), '+
        riverWaterfallCandidateTiles.length+' prospective footprint tiles highlighted; '+rejected+
        ' incomplete slope component(s), '+rejectedTiles+' uncertain guide tiles; '+components+
        ' slope components examined; '+supplementary+' supplemental mouth connection(s).');
    for(i=0;i<riverWaterfallCandidates.length;i++){
        var candidate=riverWaterfallCandidates[i],g=candidate.geometry;
        log('WATERFALL CANDIDATE '+(i+1)+': upper region '+candidate.upper.region+' Z='+candidate.upper.z+
            ', lower region '+candidate.lower.region+' Z='+candidate.lower.z+
            '; upper opening='+g.upperMouth.width+' tiles, lower opening='+g.lowerMouth.width+
            ' tiles; lateral offset='+g.offset.toFixed(1)+' tiles; axis='+g.axis+
            '; mouth span='+g.span.toFixed(1)+' tiles; proposed footprint='+candidate.tiles.length+
            ' tiles (painted slope guide='+candidate.guideTiles.length+'); source='+candidate.source+
            '; irregular='+g.irregular+'; long-mouth spreads='+g.mouthSpread.upper+'/'+g.mouthSpread.lower+
            '; guide outside straight rectangle='+g.mouthSpread.uncoveredGuide+
            '; painted-lip variation='+g.guideLipVariation+'; compact bent lip='+g.compactBentLip+'.');
    }
}
// v0.834: proposed waterfall drops and intermediate pools. Preview only.
// The painted slope is a connectivity guide, never a width constraint.
var waterfallPreviewStepOverride=0; // 0 = automatic, per waterfall
var waterfallPreviewMode='all';
var waterfallWizardIndex=0;
var waterfallWizardSelections=[];
// Saved baseline is deliberately separate from the editable wizard state.
var waterfallTestCaseProfile=[];
var waterfallTestCaseActive=false;
function waterfallCandidateIdentity(c){
    var g=c.geometry;
    return [c.upper.z,c.lower.z,g.axis,
        g.upperMouth.long,g.upperMouth.left,g.upperMouth.right,
        g.lowerMouth.long,g.lowerMouth.left,g.lowerMouth.right].join('|');
}
function waterfallCaptureTestSettings(){
    var result=[];
    for(var i=0;i<riverWaterfallCandidates.length;i++){
        var c=riverWaterfallCandidates[i],st=waterfallWizardSelections[i];
        if(!st)continue;
        result.push({id:waterfallCandidateIdentity(c),upperZ:c.upper.z,lowerZ:c.lower.z,
            steps:st.steps>0?st.steps:0,poolExtra:st.poolExtra,
            state:st.state});
    }
    return result;
}
function waterfallRestoreTestSettings(){
    var matched=0;
    for(var i=0;i<riverWaterfallCandidates.length;i++){
        var id=waterfallCandidateIdentity(riverWaterfallCandidates[i]);
        for(var j=0;j<waterfallTestCaseProfile.length;j++){
            var saved=waterfallTestCaseProfile[j];
            if(saved.id!==id)continue;
            var st=waterfallWizardSelections[i];
            st.steps=Number.isInteger(saved.steps)&&saved.steps>=0? saved.steps:0;
            st.poolExtra=Number.isInteger(saved.poolExtra)&&saved.poolExtra>=0&&saved.poolExtra<=2?saved.poolExtra:0;
            matched++;break;
        }
    }
    if(waterfallTestCaseProfile.length)log('TEST CASE WATERFALL SETTINGS: restored '+matched+' of '+riverWaterfallCandidates.length+' matched connections; manual overrides permitted.');
}

var waterfallPoolExtra=0;
var waterfallWizardBusy=false;
var waterfallWizardStarting=false;
var waterfallTerrainFaultLocked=false; // A failed/mismatched terrain action requires reloading the original park and plugin.
var waterfallPreviewWindowClass='rwb-waterfall-layout-preview';
// v0.844: Determine each connection's actual route through the PAINTED slope
// guide and the two REAL water bodies. Four-neighbour movement keeps the
// channel physically joined. Both the first and final dry cells must touch
// the correct live river water surface; a nominal mouth envelope alone does
// not count. A route can bend repeatedly; there is no global waterfall axis.
function waterfallFindRoutedCentreline(candidate){
    var guide=candidate.guideTiles||[],upperContact=candidate.upperContact||[],lowerContact=candidate.lowerContact||[];
    if(!guide.length||!upperContact.length||!lowerContact.length)return null;
    var waterOffset=(waterLevel-riverDepth)*16;
    var upperZ=candidate.upper.z+waterOffset,lowerZ=candidate.lower.z+waterOffset;
    var guideSet={},bounds={minX:Infinity,maxX:-Infinity,minY:Infinity,maxY:-Infinity};
    function key(x,y){return x+','+y;}
    function addBounds(t){bounds.minX=Math.min(bounds.minX,t.x);bounds.maxX=Math.max(bounds.maxX,t.x);
        bounds.minY=Math.min(bounds.minY,t.y);bounds.maxY=Math.max(bounds.maxY,t.y);}
    guide.forEach(function(t){guideSet[key(t.x,t.y)]=true;addBounds(t);});
    upperContact.forEach(addBounds);lowerContact.forEach(addBounds);
    var margin=Math.min(5,Math.max(2,riverDepth+1));
    bounds.minX-=margin;bounds.maxX+=margin;bounds.minY-=margin;bounds.maxY+=margin;
    // No arrays or storage on the map are modified by route discovery.
    var dirs=[[1,0],[-1,0],[0,1],[0,-1]];
    function guideDistance(x,y){
        if(guideSet[key(x,y)])return 0;
        for(var d=1;d<=2;d++)for(var dx=-d;dx<=d;dx++)for(var dy=-d;dy<=d;dy++)
            if(Math.max(Math.abs(dx),Math.abs(dy))===d&&guideSet[key(x+dx,y+dy)])return d;
        return 3;
    }
    function nearContact(x,y,contacts,max){
        for(var i=0;i<contacts.length;i++)
            if(Math.max(Math.abs(x-contacts[i].x),Math.abs(y-contacts[i].y))<=max)return true;
        return false;
    }
    function validDry(x,y){
        if(x<bounds.minX||x>bounds.maxX||y<bounds.minY||y>bounds.maxY||!isInsideMap(x,y))return false;
        if(guideDistance(x,y)>2)return false;
        var t=map.getTile(x,y),surf=getSurface(x,y);
        return !!(t&&t.numElements===1&&surf&&surf.waterHeight===0);
    }
    function wetDirs(x,y,z,contacts){
        var result=[];
        for(var d=0;d<4;d++){
            var nx=x-dirs[d][0],ny=y-dirs[d][1],s=getSurface(nx,ny);
            if(s&&s.waterHeight===z&&nearContact(nx,ny,contacts,1))result.push(d);
        }
        return result;
    }
    var nodes={},open=[];
    // Dijkstra state includes approach direction to discourage gratuitous
    // zigzags but never prohibits a legitimate corner, hairpin, or diagonal
    // staircase. Guide adherence is much more valuable than straightness.
    function queue(x,y,dir,cost,parent){
        var id=key(x,y)+'/'+dir,prior=nodes[id];
        if(prior&&prior.cost<=cost)return;
        nodes[id]={x:x,y:y,dir:dir,cost:cost,parent:parent,done:false};open.push(id);
    }
    var seedCount=0;
    for(var x=bounds.minX;x<=bounds.maxX;x++)for(var y=bounds.minY;y<=bounds.maxY;y++){
        if(!validDry(x,y)||!nearContact(x,y,upperContact,2))continue;
        var incoming=wetDirs(x,y,upperZ,upperContact);
        for(var a=0;a<incoming.length;a++){
            queue(x,y,incoming[a],guideDistance(x,y)*1.75,null);seedCount++;
        }
    }
    if(!seedCount)return null;
    var lastId=null,iterations=0;
    while(open.length&&iterations++<20000){
        var best=0;
        for(var n=1;n<open.length;n++)if(nodes[open[n]].cost<nodes[open[best]].cost)best=n;
        var id=open.splice(best,1)[0],v=nodes[id];
        if(v.done)continue;v.done=true;
        if(nearContact(v.x,v.y,lowerContact,2)&&wetDirs(v.x,v.y,lowerZ,lowerContact).length){
            lastId=id;break;
        }
        for(var d=0;d<4;d++){
            var xx=v.x+dirs[d][0],yy=v.y+dirs[d][1];
            if(!validDry(xx,yy))continue;
            var surf=getSurface(xx,yy),now=getSurface(v.x,v.y);
            var climbing=surf&&now?Math.max(0,surf.baseHeight-now.baseHeight)*0.18:0;
            var extra=1+guideDistance(xx,yy)*1.6+(v.dir===d?0:0.45)+climbing;
            queue(xx,yy,d,v.cost+extra,id);
        }
    }
    if(!lastId)return null;
    var path=[],cur=lastId;
    while(cur){var r=nodes[cur];path.push({x:r.x,y:r.y,dir:r.dir});cur=r.parent;}
    path.reverse();
    var turns=0,orientations={};
    for(var j=0;j<path.length;j++){
        orientations[path[j].dir]=true;
        if(j&&path[j].dir!==path[j-1].dir)turns++;
    }
    return {path:path,dirs:dirs,turns:turns,orientations:Object.keys(orientations).length,
        upperZ:upperZ,lowerZ:lowerZ,iterations:iterations};
}
// Build a WAVEFRONT across a routed channel, not a series of parallel rows.
// Each distance layer can be bent or stepped: an L-shaped face is simply a
// layer whose tiles receive source water from different cardinal directions.
// The original straight-row planner is kept for connections already proven.
function waterfallPlanRoutedCandidate(candidate,route){
    var path=route.path,dirs=route.dirs,offset=(waterLevel-riverDepth)*16;
    var totalHeightWorldZ=candidate.upper.z-candidate.lower.z;
    var levels=totalHeightWorldZ/WATER_SURFACE_STEP_Z;
    var heightLevels=Math.max(1,Math.round(totalHeightWorldZ/TERRAIN_BASE_STEP_Z));
    var warnings=[];
    function invalid(why){return {routed:true,valid:false,steps:0,maxSteps:1,dropTiles:[],poolTiles:[],
        approachTiles:[],allTiles:[],rows:[],stages:[],span:path.length,overlapWidth:0,
        heightLevels:heightLevels,warnings:[why]};}
    if(!Number.isInteger(levels)||levels<1||!isValidWaterWorldZ(candidate.upper.z)||!isValidWaterWorldZ(candidate.lower.z))
        return invalid('Routed connection water elevations must be on the 16-Z grid.');
    function key(x,y){return x+','+y;}
    // A bend must not be widened so much that one leg overlaps a separate
    // elevation stage. Start with the real opening width, reduce locally
    // where the path sharply changes direction, then validate connectivity.
    var g=candidate.geometry;
    var fullWidth=Math.max(1,Math.min(12,g.upperMouth.width,g.lowerMouth.width));
    var ribbon={},mask=[];
    for(var i=0;i<path.length;i++){
        var point=path[i],dir=dirs[point.dir],left=[-dir[1],dir[0]];
        // A bend is NOT permission to pinch the channel to half width.
        // Preserve the opening width through corners; overlapping sweeps
        // naturally form an L-shaped or zigzag full-width footprint.
        var width=fullWidth;
        var start=-Math.floor((width-1)/2),end=Math.ceil((width-1)/2);
        for(var w=start;w<=end;w++){
            var x=point.x+left[0]*w,y=point.y+left[1]*w,uid=key(x,y);
            if(ribbon[uid]||!isInsideMap(x,y))continue;
            if(Math.max(Math.abs(x-point.x),Math.abs(y-point.y))>Math.max(1,Math.ceil(fullWidth/2)))continue;
            var surface=getSurface(x,y),tile=map.getTile(x,y);
            if(!surface||surface.waterHeight>0||!tile||tile.numElements!==1)continue;
            ribbon[uid]={x:x,y:y,along:i,dir:point.dir};mask.push(ribbon[uid]);
        }
    }
    if(!mask.length)return invalid('No dry, unoccupied channel tiles along the routed connection.');
    // Flood from actual upstream water. The level-front corners, and hence
    // the wall orientations, are computed per CELL rather than per candidate.
    var distance={},queue=[],head=0,parents={},sourceEdges={},endDistances=[];
    function edgeForDir(dir){return dir===0?0:dir===1?2:dir===2?3:1;}
    function sourceDirs(pt,z,contacts){
        var sources=[];
        for(var d=0;d<4;d++){
            var x=pt.x-dirs[d][0],y=pt.y-dirs[d][1],s=getSurface(x,y);
            if(s&&s.waterHeight===z){
                for(var c=0;c<contacts.length;c++)if(Math.max(Math.abs(contacts[c].x-x),Math.abs(contacts[c].y-y))<=1){
                    sources.push(d);break;
                }
            }
        }
        return sources;
    }
    var upperContact=candidate.upperContact||[],lowerContact=candidate.lowerContact||[];
    mask.forEach(function(t){
        var source=sourceDirs(t,route.upperZ,upperContact);
        if(source.length){
            var uid=key(t.x,t.y);distance[uid]=1;parents[uid]=null;sourceEdges[uid]=source;
            queue.push(t);
        }
    });
    if(!queue.length)return invalid('No routed face tiles directly touching existing upper river water.');
    while(head<queue.length){
        var v=queue[head++],oldKey=key(v.x,v.y),dist=distance[oldKey];
        for(var d=0;d<4;d++){
            var xx=v.x+dirs[d][0],yy=v.y+dirs[d][1],uid=key(xx,yy);
            if(!ribbon[uid]||distance[uid]!==undefined)continue;
            distance[uid]=dist+1;parents[uid]={x:v.x,y:v.y,dir:d};queue.push(ribbon[uid]);
        }
    }
    var reachLower=[];
    mask.forEach(function(t){var k=key(t.x,t.y);
        if(distance[k]!==undefined&&sourceDirs(t,route.lowerZ,lowerContact).length)reachLower.push(distance[k]);
    });
    if(!reachLower.length)return invalid('Routed water corridor cannot reach the actual lower river mouth.');
    reachLower.sort(function(a,b){return a-b;});
    // Do not stop at the first (often one-tile) contact with the lower river.
    // A wide mouth must be connected by a wide terminal front. Choose the
    // deepest contact layer with meaningful lower-mouth coverage, preferring
    // the layer that touches the most distinct lower-river tiles.
    var mouthCoverage={};
    mask.forEach(function(t){
        var uid=key(t.x,t.y),layer=distance[uid];
        if(layer===undefined)return;
        for(var d=0;d<4;d++){
            var lx=t.x-dirs[d][0],ly=t.y-dirs[d][1],surface=getSurface(lx,ly);
            if(!surface||surface.waterHeight!==route.lowerZ)continue;
            var actual=false;
            for(var c=0;c<lowerContact.length;c++){
                if(Math.max(Math.abs(lowerContact[c].x-lx),Math.abs(lowerContact[c].y-ly))<=1){actual=true;break;}
            }
            if(!actual)continue;
            if(!mouthCoverage[layer])mouthCoverage[layer]={};
            mouthCoverage[layer][key(lx,ly)]=true;
        }
    });
    var depth=reachLower[0],bestCoverage=0;
    Object.keys(mouthCoverage).forEach(function(layerKey){
        var count=Object.keys(mouthCoverage[layerKey]).length,layer=Number(layerKey);
        if(count>bestCoverage||(count===bestCoverage&&layer>depth)){
            bestCoverage=count;depth=layer;
        }
    });
    var desiredCoverage=Math.min(2,Math.max(1,Math.min(g.upperMouth.width,g.lowerMouth.width)));
    if(bestCoverage<desiredCoverage)return invalid('Routed outlet narrows to '+bestCoverage+
        ' lower-river tile(s); expected at least '+desiredCoverage+'. No partial-width waterfall will be built.');
    if(depth<1)return invalid('Routed channel has no dry tiles between the two rivers.');
    var maximum=Math.max(1,Math.min(levels,Math.floor((depth+1)/2),8));
    var preferred=Math.max(1,Math.min(maximum,Math.floor((depth+2)/3)));
    var requested=waterfallPreviewStepOverride>0?Math.min(maximum,waterfallPreviewStepOverride):preferred;
    function make(steps){
        var dropAt=[1],pos=1,poolSpace=depth-steps;
        if(steps>1){
            var base=Math.floor(poolSpace/(steps-1)),remainder=poolSpace%(steps-1);
            for(var i=0;i<steps-1;i++){pos+=1+base+(i<remainder?1:0);dropAt.push(pos);}
        }
        var rows=[],stages=[],all=[],dropTiles=[],poolTiles=[],approachTiles=[],seen={};
        var heightBase=Math.floor(levels/steps),heightExtra=levels%steps;
        var dropHeights=[],remaining=levels;
        for(var d=0;d<steps;d++){
            var fromZ=candidate.lower.z+remaining*WATER_SURFACE_STEP_Z;
            remaining-=heightBase+(d<heightExtra?1:0);
            dropHeights.push({fromZ:fromZ,toZ:candidate.lower.z+remaining*WATER_SURFACE_STEP_Z});
        }
        // Source-fed tiles per wavefront; only retain a cell if it can be
        // reached from the preceding layer. This prevents isolated drops.
        var reachable={};
        for(var layer=1;layer<=depth;layer++){
            var dropIndex=dropAt.indexOf(layer),kind,stageIndex;
            if(dropIndex>=0){kind='drop';stageIndex=dropIndex;}
            else if(layer>dropAt[dropAt.length-1]){kind='runout';stageIndex=steps;}
            else {kind='pool';stageIndex=0;while(stageIndex+1<dropAt.length&&dropAt[stageIndex+1]<layer)stageIndex++;}
            var tileList=[];
            for(var n=0;n<queue.length;n++){
                var pt=queue[n],uid=key(pt.x,pt.y);
                if(distance[uid]!==layer)continue;
                var source=[],directionFrom=null;
                if(layer===1){source=sourceEdges[uid]||[];}
                else{
                    for(var a=0;a<4;a++){
                        var sx=pt.x-dirs[a][0],sy=pt.y-dirs[a][1],sid=key(sx,sy);
                        if(distance[sid]===layer-1&&reachable[sid])source.push(a);
                    }
                }
                if(!source.length)continue;
                reachable[uid]=true;
                var chosen=source[0];
                // Prefer continuing the locally routed flow direction; allow
                // a second edge at a real corner of a falling-water face.
                for(a=0;a<source.length;a++)if(source[a]===pt.dir){chosen=source[a];break;}
                var face={x:pt.x,y:pt.y,edge:edgeForDir(chosen),
                    edges:kind==='drop'&&layer===1?source.map(edgeForDir):[edgeForDir(chosen)]};
                tileList.push(face);
                var target=kind==='drop'?dropTiles:kind==='pool'?poolTiles:approachTiles;
                target.push(face);
                if(!seen[uid]){seen[uid]=true;all.push(face);}
            }
            if(!tileList.length)return null;
            var row={index:layer,type:kind,stageIndex:stageIndex,tiles:tileList};
            if(kind==='drop'){
                row.fromZ=dropHeights[dropIndex].fromZ;row.toZ=dropHeights[dropIndex].toZ;
                stages.push({type:'drop',index:dropIndex+1,tiles:tileList,width:tileList.length,
                    fromZ:row.fromZ,toZ:row.toZ,heightLevels:(row.fromZ-row.toZ)/TERRAIN_BASE_STEP_Z});
            }else{
                var after=0;
                for(var dd=0;dd<dropAt.length;dd++)if(dropAt[dd]<layer)after=dd+1;
                row.waterZ=after===0?candidate.upper.z:dropHeights[after-1].toZ;
                if(kind==='pool'){
                    var poolStage=stages.filter(function(st){return st.type==='pool'&&st.index===stageIndex+1;})[0];
                    if(!poolStage){poolStage={type:'pool',index:stageIndex+1,tiles:[],rows:0,waterZ:row.waterZ};stages.push(poolStage);}
                    poolStage.rows++;poolStage.tiles=poolStage.tiles.concat(tileList);
                }
            }
            rows.push(row);
        }
        // A geometrically valid channel must connect its final wavefront
        // to REAL lower-river water, not just end near the nominal mouth.
        var last=rows[rows.length-1],joined=false;
        last.tiles.forEach(function(t){if(sourceDirs(t,route.lowerZ,lowerContact).length)joined=true;});
        if(!joined)return null;
        for(var st=0;st<steps;st++){
            var drop=stages.filter(function(s){return s.type==='drop'&&s.index===st+1;})[0];
            if(!drop||!drop.tiles.length)return null;
            if(st<steps-1&&!stages.some(function(s){return s.type==='pool'&&s.index===st+1&&s.tiles.length;}))return null;
        }
        return {routed:true,valid:true,steps:steps,maxSteps:maximum,dropTiles:dropTiles,
            poolTiles:poolTiles,approachTiles:approachTiles,allTiles:all,rows:rows,stages:stages,
            span:depth,overlapWidth:0,heightLevels:heightLevels,warnings:[]};
    }
    var result=make(requested);
    if(!result)return invalid('Routed channel could not form connected, source-fed drops and pools for this footprint.');
    if(path.length<=1&&Math.abs(g.offset)>=3)return invalid("Routed path collapsed to one tile despite separated river mouths; refusing incomplete corner.");
    result.routeInfo={pathLength:path.length,turns:route.turns,directions:route.orientations,
        first:path[0],last:path[path.length-1],layers:depth};
    result.warnings.push('Routed waterfall: '+path.length+' centreline cells, '+route.turns+
        ' turn(s), '+route.orientations+' cardinal direction(s), '+depth+' connected distance layers.');
    if(result.steps>1){
        var shallow=result.stages.filter(function(t){return t.type==='pool'&&t.rows<2;}).length;
        if(shallow)result.warnings.push(shallow+' intermediate pool(s) are one tile deep; available space takes priority.');
    }
    return result;
}
// Routed face orientation is a property of the individual cell; the old
// fixed-axis source checker must NEVER overwrite that geometry.
function waterfallValidateRoutedFaces(candidate,plan){
    var dirmap={0:[-1,0],2:[1,0],3:[0,-1],1:[0,1]};
    var rows=plan.rows,prior={},offset=(waterLevel-riverDepth)*16;
    function key(t){return t.x+','+t.y;}
    var checked=0;
    for(var i=0;i<rows.length;i++){
        var row=rows[i],current={},upZ=row.type==='drop'?row.fromZ:row.waterZ;
        for(var j=0;j<row.tiles.length;j++){
            var t=row.tiles[j],fed=false;
            if(row.type==='drop'){
                var edges=t.edges||[t.edge],supported=[];
                for(var ed=0;ed<edges.length;ed++){
                    var vec=dirmap[edges[ed]],sx=t.x+vec[0],sy=t.y+vec[1],uid=sx+','+sy;
                    var edgeFed=false;
                    if(i===0){var surf=getSurface(sx,sy);if(surf&&surf.waterHeight===upZ)edgeFed=true;}
                    else if(prior[uid]===upZ)edgeFed=true;
                    if(edgeFed){fed=true;supported.push(edges[ed]);}
                }
                // For some cells more than one edge is source-fed, creating
                // the right-angle corner of a single continuous falling face.
                if(fed)t.edges=supported.length?supported:[t.edge];
            }else{
                for(var dir=0;dir<4;dir++){
                    var dx=[1,-1,0,0][dir],dy=[0,0,1,-1][dir];
                    if(prior[(t.x+dx)+','+(t.y+dy)]===upZ)fed=true;
                }
            }
            checked++;
            if(!fed){plan.valid=false;plan.warnings.push('Unfed routed '+row.type+' cell '+key(t)+' at stage '+row.index+'.');return;}
            current[key(t)]=row.type==='drop'?row.toZ:row.waterZ;
        }
        prior=current;
    }
    var lowerZ=candidate.lower.z+offset,connected=false;
    var dirs=[[1,0],[-1,0],[0,1],[0,-1]];
    Object.keys(prior).forEach(function(id){
        var parts=id.split(','),x=Number(parts[0]),y=Number(parts[1]);
        for(var d=0;d<4;d++){
            var s=getSurface(x+dirs[d][0],y+dirs[d][1]);
            if(s&&s.waterHeight===lowerZ&&prior[id]===lowerZ)connected=true;
        }
    });
    if(!connected){plan.valid=false;plan.warnings.push('Routed channel does not meet existing lower river at its water level.');return;}
    plan.sourceSupport={checked:checked,supported:checked,trimmed:0};
}

// v0.835: Build a reusable, connected row/stage plan before highlighting.
// Rows are assigned to drop faces, intermediate pools, or the approach/runout
// for a singular fall. A pool must occupy >=1 actual map row.
// v0.847: A waterfall connection is a region of dry map tiles between TWO
// existing water regions, not a straight row and not a single centerline.
// Compute the whole 4-connected region, then assign each tile a water stage.
// Finally derive falling-water scenery from EVERY directed height-change EDGE.
// This supports a V-shaped lip, orthogonal mouths, and staircase diagonals.
function waterfallPlanTopologicalCandidate(candidate){
    var c=candidate,g=c.geometry,guide=c.guideTiles||[],upper=c.upperContact||[],lower=c.lowerContact||[];
    var offset=(waterLevel-riverDepth)*16,upperWet=c.upper.z+offset,lowerWet=c.lower.z+offset;
    var height=c.upper.z-c.lower.z,levels=height/WATER_SURFACE_STEP_Z;
    var heightLevels=Math.max(1,Math.round(height/TERRAIN_BASE_STEP_Z));
    var dirs=[[1,0],[-1,0],[0,1],[0,-1]],edges=[2,0,1,3];
    function key(x,y){return x+','+y;}
    function invalid(message){return {routed:true,topology:true,valid:false,steps:0,maxSteps:1,
        allTiles:[],dropTiles:[],poolTiles:[],approachTiles:[],rows:[],stages:[],
        span:0,heightLevels:heightLevels,overlapWidth:0,warnings:[message]};}
    if(!guide.length||!upper.length||!lower.length)return invalid('No complete painted slope or river-mouth contacts for this connection.');
    if(!Number.isInteger(levels)||levels<1)return invalid('Water levels for this connection are not on the 16-Z grid.');
    // The mask is seeded by ALL guide tiles, not just the first wet tile found.
    // The old straight interpolation is a proposal, not a boundary constraint.
    // Radius only limits SEARCH COST. It never authorizes construction.
    var radius=Math.min(8,Math.max(3,Math.ceil(Math.min(12,g.upperMouth.width,g.lowerMouth.width)/2)+1));
    var authorized=waterfallGetWaterCorridor();
    var bx0=Infinity,by0=Infinity,bx1=-Infinity,by1=-Infinity,guideSet={};
    function includeBounds(pt){bx0=Math.min(bx0,pt.x);bx1=Math.max(bx1,pt.x);
        by0=Math.min(by0,pt.y);by1=Math.max(by1,pt.y);}
    guide.forEach(function(pt){guideSet[key(pt.x,pt.y)]=true;includeBounds(pt);});
    upper.forEach(includeBounds);lower.forEach(includeBounds);
    bx0-=radius;bx1+=radius;by0-=radius;by1+=radius;
    if((bx1-bx0+1)*(by1-by0+1)>3500)return invalid('Topological connection would inspect too many map tiles.');
    function guideDistance(x,y){
        var min=Infinity;
        for(var i=0;i<guide.length;i++){
            var d=Math.max(Math.abs(x-guide[i].x),Math.abs(y-guide[i].y));
            if(d<min)min=d;if(min===0)break;
        }
        return min;
    }
    function contactDistance(x,y,contacts){
        var best=Infinity;
        for(var i=0;i<contacts.length;i++){
            var d=Math.max(Math.abs(x-contacts[i].x),Math.abs(y-contacts[i].y));
            if(d<best)best=d;
        }
        return best;
    }
    var mask={},cells=[],seedU=[],seedL=[],upperTouch={},lowerTouch={};
    for(var x=bx0;x<=bx1;x++)for(var y=by0;y<=by1;y++){
        if(!isInsideMap(x,y)||!authorized[key(x,y)]||guideDistance(x,y)>radius)continue;
        var tile=map.getTile(x,y),sf=getSurface(x,y),id=key(x,y);
        if(!tile||tile.numElements!==1||!sf||sf.waterHeight!==0)continue;
        var cell={x:x,y:y},touchU={},touchL={};
        for(var d=0;d<4;d++){
            var nx=x+dirs[d][0],ny=y+dirs[d][1],ns=getSurface(nx,ny);
            if(!ns)continue;
            if(ns.waterHeight===upperWet&&contactDistance(nx,ny,upper)<=radius+1)touchU[key(nx,ny)]=true;
            if(ns.waterHeight===lowerWet&&contactDistance(nx,ny,lower)<=radius+1)touchL[key(nx,ny)]=true;
        }
        mask[id]=cell;cells.push(cell);
        if(Object.keys(touchU).length){seedU.push(cell);upperTouch[id]=touchU;}
        if(Object.keys(touchL).length){seedL.push(cell);lowerTouch[id]=touchL;}
    }
    if(!seedU.length||!seedL.length)return invalid('Inside the selected river footprint, no dry tiles touch both river water levels. '+
        'Upper seeds='+seedU.length+', lower seeds='+seedL.length+'.');
    function flood(seeds){
        var dist={},queue=seeds.slice(),head=0;
        seeds.forEach(function(pt){dist[key(pt.x,pt.y)]=1;});
        while(head<queue.length){
            var t=queue[head++],old=dist[key(t.x,t.y)];
            for(var i=0;i<4;i++){
                var xx=t.x+dirs[i][0],yy=t.y+dirs[i][1],nk=key(xx,yy);
                if(!mask[nk]||dist[nk]!==undefined)continue;
                dist[nk]=old+1;queue.push(mask[nk]);
            }
        }
        return dist;
    }
    var dU=flood(seedU),dL=flood(seedL),shortest=Infinity;
    cells.forEach(function(pt){var id=key(pt.x,pt.y);
        if(dU[id]!==undefined&&dL[id]!==undefined)shortest=Math.min(shortest,dU[id]+dL[id]-1);
    });
    if(!isFinite(shortest))return invalid('No four-neighbour dry corridor connects BOTH river mouths WITHIN the selected river footprint. No expansion permitted.');
    // Retain alternative arms of a V: they may take longer than the shortest
    // path. A single first-contact shortest path would discard those arms.
    var slack=Math.max(4,radius+2),channel={},channelCells=[];
    cells.forEach(function(pt){var id=key(pt.x,pt.y);
        if(dU[id]===undefined||dL[id]===undefined)return;
        if(dU[id]+dL[id]-1>shortest+slack)return;
        channel[id]=pt;channelCells.push(pt);
    });
    // Count actual, distinct wet RIVER tiles contacted along the whole outlet.
    var mouthsU={},mouthsL={};
    channelCells.forEach(function(pt){var id=key(pt.x,pt.y);
        Object.keys(upperTouch[id]||{}).forEach(function(a){mouthsU[a]=true;});
        Object.keys(lowerTouch[id]||{}).forEach(function(a){mouthsL[a]=true;});
    });
    var countU=Object.keys(mouthsU).length,countL=Object.keys(mouthsL).length;
    // Keep a measurable full-mouth rule, rather than accepting one outlet
    // cell after a pathfinder touches the first lower-river tile.
    var minimum=Math.max(1,Math.min(3,Math.floor(Math.min(g.upperMouth.width,g.lowerMouth.width)/4)));
    if(countU<minimum||countL<minimum)return invalid('Incomplete connected mouth: upper='+countU+
        ', lower='+countL+' distinct wet tiles (minimum '+minimum+'). Preview withheld.');
    var maximum=Math.max(1,Math.min(8,levels,Math.floor((shortest+1)/2)));
    var preferred=Math.max(1,Math.min(maximum,Math.floor((shortest+2)/3)));
    if(waterfallPreviewStepOverride>maximum)return invalid('Requested '+waterfallPreviewStepOverride+
        ' separate drops, but only '+maximum+' fit with distinct pool rows. No silent reduction.');
    var steps=waterfallPreviewStepOverride>0?waterfallPreviewStepOverride:preferred;
    var heightBase=Math.floor(levels/steps),heightExtra=levels%steps,stageZ=[c.upper.z],remaining=levels;
    for(var si=0;si<steps;si++){
        remaining-=heightBase+(si<heightExtra?1:0);
        stageZ.push(c.lower.z+remaining*WATER_SURFACE_STEP_Z);
    }
    // v0.9013: Singular falls terminate the upper-water reach immediately
    // before the LOWER lake, rather than placing the drop at the upper mouth.
    // Use the ACTUAL lake water heights, NOT section-derived c.upper.z/lower.z:
    // the latter are offset by (waterLevel - riverDepth) * 16 world-Z.
    function buildLowerShoreSingle(){
        var zone={},approach=[],fringe=[],faces=[],runout=[],sourceFed={},queue=[],head=0;
        var i,d,pt,id,nid,nx,ny,s;
        for(i=0;i<channelCells.length;i++){
            pt=channelCells[i];id=key(pt.x,pt.y);
            if(lowerTouch[id]){zone[id]=1;fringe.push(pt);}
            else{zone[id]=0;approach.push(pt);}
        }
        if(!approach.length||!fringe.length)return {error:'No separated upper approach and lower-lake fringe.'};
        for(i=0;i<approach.length;i++){
            pt=approach[i];id=key(pt.x,pt.y);
            if(upperTouch[id]){sourceFed[id]=true;queue.push(pt);}
        }
        if(!queue.length)return {error:'No source-fed upper approach.'};
        while(head<queue.length){
            pt=queue[head++];
            for(d=0;d<4;d++){
                nid=key(pt.x+dirs[d][0],pt.y+dirs[d][1]);
                if(zone[nid]===0&&!sourceFed[nid]){
                    sourceFed[nid]=true;queue.push(channel[nid]);
                }
            }
        }
        // v0.9059: Never turn an upper-approach dry spur into a low-water
        // runout merely because the source-fed flood cannot reach it.
        // That used to silently excavate a side bank and could also create
        // falling faces on an unrelated edge of that spur. A valid single
        // drop must instead use a source-connected, drained split.
        if(queue.length!==approach.length){
            return {error:'Disconnected upper approach: '+
                (approach.length-queue.length)+' dry cells are not source-fed. '+
                'Refusing to excavate these cells as lower runout.'};
        }
        var walls=0;
        for(i=0;i<fringe.length;i++){
            pt=fringe[i];id=key(pt.x,pt.y);var hit=[];
            for(d=0;d<4;d++){
                nx=pt.x+dirs[d][0];ny=pt.y+dirs[d][1];nid=key(nx,ny);
                if(zone[nid]===0&&sourceFed[nid])hit.push(edges[d]);
                else if(zone[nid]===undefined){
                    s=getSurface(nx,ny);
                    if(s&&s.waterHeight===upperWet&&contactDistance(nx,ny,upper)<=radius+1)
                        hit.push(edges[d]);
                }
            }
            if(hit.length){faces.push({x:pt.x,y:pt.y,edges:hit,edge:hit[0]});walls+=hit.length;}
            else runout.push(pt);
        }
        if(!faces.length)return {error:'No lower-shoreline waterfall face with upper-water support.'};
        // An upper tile cannot touch lower original lake water without a drop.
        for(i=0;i<approach.length;i++){
            pt=approach[i];
            for(d=0;d<4;d++){
                s=getSurface(pt.x+dirs[d][0],pt.y+dirs[d][1]);
                if(s&&s.waterHeight===lowerWet)
                    return {error:'High approach bypasses the drop and touches low lake.'};
            }
        }
        var faceMap={};for(i=0;i<faces.length;i++)faceMap[key(faces[i].x,faces[i].y)]=true;
        // A pool or runout may span several tiles: only the component, not
        // every individual tile, must touch a drop face or original lower water.
        var runoffCells={},lowSeeds=[],lowFed={},lowQueue=[],lowHead=0;
        for(i=0;i<runout.length;i++){
            pt=runout[i];id=key(pt.x,pt.y);runoffCells[id]=pt;
            var drain=false;
            for(d=0;d<4;d++){
                nx=pt.x+dirs[d][0];ny=pt.y+dirs[d][1];nid=key(nx,ny);
                if(zone[nid]===0)return {error:'Low-water runout touches upper approach without a fall.'};
                s=getSurface(nx,ny);
                if(faceMap[nid]||(s&&s.waterHeight===lowerWet))drain=true;
            }
            if(drain){lowSeeds.push(pt);lowQueue.push(pt);lowFed[id]=true;}
        }
        while(lowHead<lowQueue.length){
            pt=lowQueue[lowHead++];
            for(d=0;d<4;d++){
                nid=key(pt.x+dirs[d][0],pt.y+dirs[d][1]);
                if(runoffCells[nid]&&!lowFed[nid]){lowFed[nid]=true;lowQueue.push(runoffCells[nid]);}
            }
        }
        if(lowQueue.length!==runout.length)return {error:'A downstream runout component cannot drain into the lower lake.'};
        var rows=[{index:0,type:'approach',stageIndex:0,tiles:approach,waterZ:upperWet},
            {index:1,type:'drop',stageIndex:0,tiles:faces,fromZ:upperWet,toZ:lowerWet}];
        if(runout.length)rows.push({index:2,type:'runout',stageIndex:0,tiles:runout,waterZ:lowerWet});
        var stages=[{type:'drop',index:1,tiles:faces,width:faces.length,
            fromZ:upperWet,toZ:lowerWet,heightLevels:heightLevels}];
        return {routed:true,topology:true,shoreAnchored:true,valid:true,
            steps:1,maxSteps:maximum,allTiles:approach.concat(faces).concat(runout),
            dropTiles:faces,poolTiles:[],approachTiles:approach.concat(runout),rows:rows,
            stages:stages,heightLevels:heightLevels,span:shortest,
            overlapWidth:Math.min(countU,countL),warnings:[
                'Singular drop anchored at lower lake: '+approach.length+' approach, '+
                faces.length+' faces, '+runout.length+' runout tiles.'],
            topologyZone:zone,topologyWater:[upperWet,lowerWet],
            topologyMouths:{upper:countU,lower:countL},topologyEdges:walls,
            routeInfo:{pathLength:shortest,turns:'lower-lake-anchored',directions:4,
                layers:shortest,first:upper[0],last:lower[0]}};
    }
    // v0.9042: A singular waterfall must not hold a long, unsupported
    // upper-level aqueduct above downhill terrain. Try moving the single
    // falling face upslope, leaving a low-water runout with connected access
    // to the lower lake. The terrain preflight is preserved in its entirety.
    function topologyBankExposureV09042(zone,wetByZone){
        var risk=0,edgesFound=0,max=0;
        for(var ei=0;ei<channelCells.length;ei++){
            var pt=channelCells[ei],id=key(pt.x,pt.y),z=wetByZone[zone[id]];
            for(var dir=0;dir<4;dir++){
                var nx=pt.x+dirs[dir][0],ny=pt.y+dirs[dir][1],nid=key(nx,ny);
                if(zone[nid]!==undefined)continue;
                var sf=getSurface(nx,ny);
                if(!sf)continue;
                var peak=sf.baseHeight*TERRAIN_BASE_STEP_Z+
                    ((sf.slope&15)?TERRAIN_BASE_STEP_Z:0)+
                    ((sf.slope&16)?TERRAIN_BASE_STEP_Z:0);
                var gap=z-Math.max(sf.waterHeight||0,peak);
                if(gap>0){risk+=gap*gap;edgesFound++;max=Math.max(max,gap);}
            }
        }
        return {risk:risk,count:edgesFound,max:max};
    }
    function buildBalancedSingleV09042(){
        var allCandidates=[],fromBase=worldZToBaseHeight(upperWet-waterLevel*WATER_SURFACE_STEP_Z);
        var toBase=worldZToBaseHeight(lowerWet-waterLevel*WATER_SURFACE_STEP_Z);
        var farthest=0;
        channelCells.forEach(function(pt){farthest=Math.max(farthest,dU[key(pt.x,pt.y)]);});
        for(var cutoff=1;cutoff<=farthest;cutoff++){
            var zone={},approach=[],lowerCells=[],face=[],runout=[],lowTouch=false,valid=true;
            for(var i=0;i<channelCells.length;i++){
                var pt=channelCells[i],id=key(pt.x,pt.y),upperSide=dU[id]<=cutoff&&!lowerTouch[id];
                var sf=getSurface(pt.x,pt.y),target=upperSide?fromBase:toBase;
                if(upperTouch[id]&&!upperSide||lowerTouch[id]&&upperSide||!sf||Math.abs(sf.baseHeight-target)>40||
                   (upperSide&&target>sf.baseHeight+2)){valid=false;break;}
                zone[id]=upperSide?0:1;
                if(upperSide)approach.push(pt);else lowerCells.push(pt);
            }
            if(!valid||!approach.length||!lowerCells.length)continue;
            // All low-water tiles must drain to the actual lower lake.
            var q=[],lowFed={},head=0;
            lowerCells.forEach(function(pt){if(lowerTouch[key(pt.x,pt.y)]){
                var id=key(pt.x,pt.y);if(!lowFed[id]){lowFed[id]=true;q.push(pt);}
            }});
            while(head<q.length){var p=q[head++];for(var di=0;di<4;di++){
                var nx=p.x+dirs[di][0],ny=p.y+dirs[di][1],nid=key(nx,ny);
                if(zone[nid]===1&&!lowFed[nid]){lowFed[nid]=true;q.push(channel[nid]);}
            }}
            if(q.length!==lowerCells.length)continue;
            // Every lower tile touching upper water becomes an actual face.
            var walls=0;
            lowerCells.forEach(function(pt){var hit=[];
                for(var di=0;di<4;di++){
                    var nx=pt.x+dirs[di][0],ny=pt.y+dirs[di][1],nid=key(nx,ny);
                    if(zone[nid]===0)hit.push(edges[di]);
                    else if(zone[nid]===undefined){var sf=getSurface(nx,ny);
                        if(sf&&sf.waterHeight===upperWet&&contactDistance(nx,ny,upper)<=radius+1)hit.push(edges[di]);}
                }
                if(hit.length){face.push({x:pt.x,y:pt.y,edges:hit,edge:hit[0]});walls+=hit.length;}
                else runout.push(pt);
            });
            if(!face.length||walls<2)continue;
            // One upper-water tile cannot directly touch the original lower lake.
            for(i=0;i<approach.length;i++)for(var di=0;di<4;di++){
                var pt=approach[i],nx=pt.x+dirs[di][0],ny=pt.y+dirs[di][1];
                var sf=getSurface(nx,ny);
                if(sf&&sf.waterHeight===lowerWet){valid=false;break;}
            }
            if(!valid)continue;
            var score=topologyBankExposureV09042(zone,[upperWet,lowerWet]);
            // Avoid trading a floating upper-water reach for a high, disconnected
            // falling face, but prefer the shoreline-friendly supported split.
            allCandidates.push({zone:zone,approach:approach,face:face,runout:runout,
                exposure:score,walls:walls,cutoff:cutoff});
        }
        if(!allCandidates.length)return null;
        allCandidates.sort(function(a,b){return a.exposure.risk-b.exposure.risk ||
            a.exposure.count-b.exposure.count || a.walls-b.walls || a.cutoff-b.cutoff;});
        var best=allCandidates[0],rows=[{index:0,type:'approach',stageIndex:0,tiles:best.approach,waterZ:upperWet},
            {index:1,type:'drop',stageIndex:0,tiles:best.face,fromZ:upperWet,toZ:lowerWet}];
        if(best.runout.length)rows.push({index:2,type:'runout',stageIndex:0,tiles:best.runout,waterZ:lowerWet});
        var stages=[{type:'drop',index:1,tiles:best.face,width:best.face.length,
            fromZ:upperWet,toZ:lowerWet,heightLevels:heightLevels}];
        return {routed:true,topology:true,shoreAnchored:true,requireLowerLakeFace:false,
            valid:true,steps:1,maxSteps:maximum,
            allTiles:best.approach.concat(best.face,best.runout),dropTiles:best.face,
            poolTiles:[],approachTiles:best.approach.concat(best.runout),rows:rows,stages:stages,
            heightLevels:heightLevels,span:shortest,overlapWidth:Math.min(countU,countL),
            warnings:['Single-drop bank support v0.9042: '+best.approach.length+' upstream cells, '+
                best.face.length+' falling-face cells, '+best.runout.length+' downstream cells; '+
                best.exposure.count+' bank edges needing review; max exposed gap '+best.exposure.max+' Z.'],
            topologyZone:best.zone,topologyWater:[upperWet,lowerWet],topologyMouths:{upper:countU,lower:countL},
            topologyEdges:best.walls,routeInfo:{pathLength:shortest,turns:'balanced-single',directions:4,
                layers:shortest,first:upper[0],last:lower[0]}};
    }
    var largeHybridTopoV09042=rwbTC05PartialSessionV09036&&channelCells.length>100&&height>=192;
    if(steps===1){
        // A strict water-join shoreline can still require a lake-anchored
        // falling face. Preserve that established design until it is rebuilt.
        if(largeHybridTopoV09042&&!c.waterJoinShoreline){
            var balanced=buildBalancedSingleV09042();
            if(balanced)return balanced;
            return invalid('No safe single-drop handoff keeps the tall upper water supported and its lower runout connected. No terrain changed.');
        }
        var nearLake=buildLowerShoreSingle();
        if(nearLake.error){
            // A safer single-drop split may exist further upstream. Use the
            // existing bank-exposure planner instead of lowering disconnected
            // land. It checks source/lower mouth constraints and low drainage.
            var alternative=buildBalancedSingleV09042();
            if(alternative){
                log('WATERFALL SINGLE-DROP SAFE FALLBACK: '+nearLake.error+
                    ' Using bank-supported, lower-lake-connected split.');
                return alternative;
            }
            return invalid('Single-drop corridor cannot be built without '+
                'excavating disconnected terrain: '+nearLake.error+
                ' No terrain changed.');
        }
        // v0.9061: On tall drops, a lower-shore split with BOTH an excavated upper
        // approach and an excavated downstream runout can cut a dry island
        // into two artificial water shelves. This is the TC04 one-drop case:
        // 6 approach / 4 faces / 4 runout. Use the existing fully connected,
        // bank-exposure-scored split instead. Never fall through to the
        // dangerous shoreline plan if no supported split exists. Short drops
        // (e.g. 304 -> 288, only two terrain levels) do not trigger this
        // tall-drop safeguard: their short shoreline join remains supported.
        if(heightLevels>=4 && nearLake.rows && nearLake.rows.length===3 &&
           nearLake.rows[0].tiles.length>0 && nearLake.rows[2].tiles.length>0){
            var supportedSingle=buildBalancedSingleV09042();
            if(supportedSingle){
                log('WATERFALL SINGLE-DROP TERRAIN GUARD v0.9061: rejected lower-shore split with '+
                    nearLake.rows[0].tiles.length+' upper approach and '+
                    nearLake.rows[2].tiles.length+' lower runout cells; using '+
                    supportedSingle.routeInfo.turns+' supported split.');
                return supportedSingle;
            }
            return invalid('Single-drop lower-shore split would excavate both approach and runout; '+
                'no bank-supported alternative was valid. No terrain changed.');
        }
        // v0.9064: Bounded dry shoreline shoulder candidate repair and terminal churn corner completion.\n// v0.9063: Short, long-approach mouth joins (RJTC05) were excluded
        // from the v0.9062 upstream bank-exposure comparison. Compare them
        // too, but retain the existing plan unless an upstream split has
        // strictly less exposed-edge risk and a shorter upper approach.
        if(heightLevels<4 && nearLake.rows && nearLake.rows[0].tiles.length>=
           Math.max(8,nearLake.dropTiles.length*2)){
            var shortLakeExposure=topologyBankExposureV09042(nearLake.topologyZone,
                [upperWet,lowerWet]);
            var shortUpstream=buildBalancedSingleV09042();
            if(shortUpstream){
                var shortUpstreamExposure=topologyBankExposureV09042(shortUpstream.topologyZone,
                    [upperWet,lowerWet]);
                if(shortUpstreamExposure.risk<shortLakeExposure.risk &&
                   shortUpstream.rows[0].tiles.length<nearLake.rows[0].tiles.length){
                    log('WATERFALL SHORT MOUTH GUARD v0.9063: '+
                        nearLake.rows[0].tiles.length+' approach cells; exposed-edge risk '+
                        shortLakeExposure.risk+' -> '+shortUpstreamExposure.risk+
                        '; using upstream-supported split with '+
                        shortUpstream.rows[0].tiles.length+' approach cells.');
                    return shortUpstream;
                }
            }
            log('WATERFALL SHORT MOUTH GUARD v0.9063: no lower-risk upstream split; '+
                'retaining shoreline plan (exposed-edge risk '+shortLakeExposure.risk+').');
        }
        // v0.9062: A long upper-water approach on a tall single drop can
        // form an unsupported elevated channel with an invisible pool edge.
        // Compare the actual exposed bank-edge risk of the lower-shore plan
        // against the existing connected, bank-supported split. Never accept
        // an alternative that does not improve that physical exposure.
        if(heightLevels>=4 && nearLake.rows && nearLake.rows[0].tiles.length>=
           Math.max(12,nearLake.dropTiles.length*3)){
            var lakeExposure=topologyBankExposureV09042(nearLake.topologyZone,
                [upperWet,lowerWet]);
            var upstreamSingle=buildBalancedSingleV09042();
            if(upstreamSingle){
                var upstreamExposure=topologyBankExposureV09042(upstreamSingle.topologyZone,
                    [upperWet,lowerWet]);
                if(upstreamExposure.risk<lakeExposure.risk &&
                   upstreamSingle.rows[0].tiles.length<nearLake.rows[0].tiles.length){
                    log('WATERFALL LONG APPROACH GUARD v0.9062: lower-shore '+
                        nearLake.rows[0].tiles.length+' approach tiles; bank exposure '+
                        lakeExposure.risk+' -> '+upstreamExposure.risk+
                        '; using upstream-supported drop with '+
                        upstreamSingle.rows[0].tiles.length+' approach tiles.');
                    return upstreamSingle;
                }
            }
            // A lower-lake-anchored high aqueduct without a demonstrably
            // better supported split must not be constructed silently.
            if(lakeExposure.count>0){
                return invalid('Long upper-water approach has '+lakeExposure.count+
                    ' unsupported bank edges; no safer upstream single-drop split. '+
                    'No terrain changed.');
            }
        }
        return nearLake;
    }
    function build(shift,forcedZones){
        var zone={},byZone=[],byZoneFaces=[],byZoneNonFaces=[];
        for(var i=1;i<=steps;i++){byZone[i]=[];byZoneFaces[i]=[];byZoneNonFaces[i]=[];}
        channelCells.forEach(function(pt){
            var id=key(pt.x,pt.y),fraction=dU[id]/(dU[id]+dL[id]);
            var stage=steps===1?1:Math.min(steps,1+Math.floor(Math.max(0,Math.min(0.999999,fraction+shift))*steps));
            // Hard mouth constraints: ALL upper boundary tiles must fall at
            // the first lip; ALL lower boundary tiles must reach lower water.
            // The first water tile is never the stopping condition.
            if(forcedZones&&forcedZones[id]!==undefined)stage=forcedZones[id];
            if(upperTouch[id])stage=1;
            if(lowerTouch[id])stage=steps;
            zone[id]=stage;byZone[stage].push(pt);
        });
        var faceErrors=[],faceCells=0,allFaceEdges=0;
        for(var stage=1;stage<=steps;stage++)for(var j=0;j<byZone[stage].length;j++){
            var pt=byZone[stage][j],hit=[],id=key(pt.x,pt.y);
            for(var d=0;d<4;d++){
                var nx=pt.x+dirs[d][0],ny=pt.y+dirs[d][1],nid=key(nx,ny);
                if(zone[nid]!==undefined){
                    var sourceStage=zone[nid];
                    if(sourceStage===stage-1)hit.push(edges[d]);
                    else if(sourceStage<stage-1)faceErrors.push('Stage jump '+sourceStage+' to '+stage+' at '+id);
                }else if(stage===1){
                    var sf=getSurface(nx,ny);
                    if(sf&&sf.waterHeight===upperWet&&contactDistance(nx,ny,upper)<=radius+1)hit.push(edges[d]);
                }
            }
            if(hit.length){
                var face={x:pt.x,y:pt.y,edges:hit,edge:hit[0]};
                byZoneFaces[stage].push(face);faceCells++;allFaceEdges+=hit.length;
            }else byZoneNonFaces[stage].push({x:pt.x,y:pt.y});
        }
        for(var stage=1;stage<=steps;stage++)if(!byZoneFaces[stage].length)
            faceErrors.push('No upper-fed edge for drop '+stage);
        if(faceErrors.length)return {error:faceErrors.slice(0,4).join('; ')};
        // Preserve the whole wet connection and use the same data structure
        // consumed by the existing safe terrain and scenery builder.
        var rows=[],stages=[],dropTiles=[],poolTiles=[],approachTiles=[],allTiles=[];
        for(stage=1;stage<=steps;stage++){
            var from=stageZ[stage-1],to=stageZ[stage];
            var face=byZoneFaces[stage],rest=byZoneNonFaces[stage];
            rows.push({index:stage,type:'drop',stageIndex:stage-1,tiles:face,fromZ:from,toZ:to});
            stages.push({type:'drop',index:stage,tiles:face,width:face.length,fromZ:from,toZ:to,
                heightLevels:(from-to)/TERRAIN_BASE_STEP_Z});
            face.forEach(function(pt){dropTiles.push(pt);allTiles.push(pt);});
            if(rest.length){
                var kind=stage===steps?'runout':'pool';
                rows.push({index:stage,type:kind,stageIndex:stage-1,tiles:rest,waterZ:to});
                if(kind==='pool'){
                    poolTiles=poolTiles.concat(rest);
                    stages.push({type:'pool',index:stage,tiles:rest,rows:Math.max(1,
                        Math.max.apply(null,rest.map(function(pt){return dU[key(pt.x,pt.y)];}))-
                        Math.min.apply(null,rest.map(function(pt){return dU[key(pt.x,pt.y)];}))+1),waterZ:to});
                }else approachTiles=approachTiles.concat(rest);
                allTiles=allTiles.concat(rest);
            }
        }
        if(steps>1){
            for(stage=1;stage<steps;stage++)if(!byZoneNonFaces[stage].length)
                return {error:'No intermediate pool after drop '+stage+'.'};
        }
        return {routed:true,topology:true,valid:true,steps:steps,maxSteps:maximum,
            allTiles:allTiles,dropTiles:dropTiles,poolTiles:poolTiles,approachTiles:approachTiles,
            rows:rows,stages:stages,heightLevels:heightLevels,span:shortest,
            overlapWidth:Math.min(countU,countL),warnings:[],topologyZone:zone,
            topologyWater:stageZ,topologyMouths:{upper:countU,lower:countL},
            topologyEdges:allFaceEdges};
    }
    // A small shift can restore at least one full pool cell between stage
    // boundaries; it never moves the first drop away from the upper mouth.
    var result=null,errors=[],resultRisk=Infinity,resultEdges=Infinity,winningShift=0;
    [0,-0.03,0.03,-0.05,0.05,-0.08,0.08,-0.15,0.15].forEach(function(shift){
        if(result&&!largeHybridTopoV09042)return;
        var proposed=build(shift);
        if(proposed.error){errors.push(proposed.error);return;}
        if(!largeHybridTopoV09042){result=proposed;return;}
        var smallPools=proposed.stages.filter(function(st){return st.type==='pool'&&
            st.tiles.length<Math.max(4,Math.ceil(Math.min(countU,countL)*0.75));});
        if(smallPools.length)return;
        var bank=topologyBankExposureV09042(proposed.topologyZone,stageZ.map(function(z){return z+(waterLevel-riverDepth)*16;}));
        if(bank.risk<resultRisk || bank.risk===resultRisk&&bank.count<resultEdges){
            result=proposed;resultRisk=bank.risk;resultEdges=bank.count;winningShift=shift;
        }
    });
    // v0.9043: Whole-band offsets cannot follow a meandering hillside bank.
    // Refine only the elevated perimeter cells at the chosen step count.
    // Every move is re-built and checked for a complete source-fed stage
    // network. Existing river and non-channel terrain are immutable.
    if(result&&largeHybridTopoV09042&&steps>1){
        var startingRisk=topologyBankExposureV09042(result.topologyZone,
            stageZ.map(function(z){return z+(waterLevel-riverDepth)*16;}));
        var refinedZone={},firstZones=result.topologyZone;
        Object.keys(firstZones).forEach(function(id){refinedZone[id]=firstZones[id];});
        function connectedStagesV09043(zone){
            var fed={},q=[],head=0,i,d,pt,id,nid,from,done=0;
            for(i=0;i<channelCells.length;i++){
                pt=channelCells[i];id=key(pt.x,pt.y);
                if(upperTouch[id]&&zone[id]===1){fed[id]=true;q.push(pt);}
            }
            while(head<q.length){
                pt=q[head++];id=key(pt.x,pt.y);from=zone[id];
                for(d=0;d<4;d++){
                    nid=key(pt.x+dirs[d][0],pt.y+dirs[d][1]);
                    if(zone[nid]!==undefined&&zone[nid]>=from&&zone[nid]<=from+1&&!fed[nid]){
                        fed[nid]=true;q.push(channel[nid]);
                    }
                }
            }
            if(q.length!==channelCells.length)return false;
            var touchedLower=false;
            Object.keys(lowerTouch).forEach(function(id){if(fed[id]&&zone[id]===steps)touchedLower=true;});
            return touchedLower;
        }
        function promoteV09043(zone,seed){
            var next={},queue=[seed],head=0,changed={},updates=0;
            Object.keys(zone).forEach(function(id){next[id]=zone[id];});
            if(next[seed]>=steps||upperTouch[seed])return null;
            next[seed]++;changed[seed]=true;updates++;
            while(head<queue.length){
                var id=queue[head++],part=id.split(','),x=+part[0],y=+part[1];
                for(var d=0;d<4;d++){
                    var nid=key(x+dirs[d][0],y+dirs[d][1]);
                    if(next[nid]===undefined||next[nid]>=next[id]-1)continue;
                    if(upperTouch[nid]||next[nid]+1>steps)return null;
                    next[nid]=next[id]-1;
                    if(!changed[nid]){queue.push(nid);changed[nid]=true;updates++;}
                }
            }
            if(updates>Math.max(15,Math.floor(channelCells.length/4)))return null;
            return {zone:next,updates:updates};
        }
        function exposureCandidatesV09043(zone){
            var keys={},list=[],zmap=stageZ.map(function(z){return z+(waterLevel-riverDepth)*16;});
            for(var i=0;i<channelCells.length;i++){
                var pt=channelCells[i],id=key(pt.x,pt.y),z=zmap[zone[id]];
                if(zone[id]===steps||upperTouch[id])continue;
                for(var d=0;d<4;d++){
                    var nx=pt.x+dirs[d][0],ny=pt.y+dirs[d][1],nid=key(nx,ny);
                    if(zone[nid]!==undefined)continue;
                    var sf=getSurface(nx,ny);if(!sf)continue;
                    var peak=sf.baseHeight*TERRAIN_BASE_STEP_Z+
                        ((sf.slope&15)?TERRAIN_BASE_STEP_Z:0)+
                        ((sf.slope&16)?TERRAIN_BASE_STEP_Z:0);
                    if(z>Math.max(sf.waterHeight||0,peak)){keys[id]=true;break;}
                }
            }
            Object.keys(keys).forEach(function(id){list.push(id);});
            return list;
        }
        var currentRisk=startingRisk,refinedCount=0;
        for(var iter=0;iter<Math.min(30,channelCells.length);iter++){
            var candidates=exposureCandidatesV09043(refinedZone),winner=null;
            for(var ci=0;ci<candidates.length;ci++){
                var promoted=promoteV09043(refinedZone,candidates[ci]);
                if(!promoted||!connectedStagesV09043(promoted.zone))continue;
                var nextPlan=build(winningShift,promoted.zone);
                if(nextPlan.error)continue;
                var minPool=Math.max(4,Math.ceil(Math.min(countU,countL)*0.75));
                if(nextPlan.stages.some(function(st){return st.type==='pool'&&st.tiles.length<minPool;}))continue;
                var nextRisk=topologyBankExposureV09042(nextPlan.topologyZone,
                    stageZ.map(function(z){return z+(waterLevel-riverDepth)*16;}));
                var benefit=currentRisk.risk-nextRisk.risk;
                if(benefit<=0)continue;
                var merit=benefit-2*promoted.updates;
                if(merit<=0)continue;
                if(!winner||merit>winner.merit){winner={merit:merit,plan:nextPlan,zone:promoted.zone,risk:nextRisk};}
            }
            if(!winner)break;
            result=winner.plan;refinedZone=winner.zone;currentRisk=winner.risk;refinedCount++;
        }
        if(refinedCount){resultRisk=currentRisk.risk;resultEdges=currentRisk.count;}
        if(refinedCount)result.warnings.push('v0.9043 local pool-bank refinement: '+refinedCount+
            ' connected stage-boundary adjustments; exposed edges '+startingRisk.count+' -> '+currentRisk.count+
            ', maximum unsupported height '+startingRisk.max+' -> '+currentRisk.max+' Z.');
    }
    if(result&&winningShift!==0)result.warnings.push('Topological pool bank support v0.9043: shifted waterfall bands '+winningShift+
        ' to reduce exposed water edges while preserving usable intermediate pools; '+resultEdges+' bank edges remain for visual review.');
    if(!result)return invalid('Connected mouth found, but no complete '+steps+'-drop terrain partition: '+errors[0]);
    result.routeInfo={pathLength:shortest,turns:'edge-based',directions:4,
        layers:shortest,first:upper[0],last:lower[0]};
    result.warnings.push('Footprint-constrained tile-edge topology: '+channelCells.length+' selected dry cells; '+
        countU+' upper / '+countL+' lower wet mouth tiles; '+result.topologyEdges+
        ' oriented falling edges; '+steps+' drop(s).');
    return result;
}
function waterfallValidateTopologyFaces(candidate,plan){
    var offset=(waterLevel-riverDepth)*16;
    var vec={0:[-1,0],2:[1,0],3:[0,-1],1:[0,1]},zone=plan.topologyZone;
    var checked=0,edges=0;
    for(var i=0;i<plan.stages.length;i++){
        var st=plan.stages[i];if(st.type!=='drop')continue;
        for(var j=0;j<st.tiles.length;j++){
            var pt=st.tiles[j];checked++;
            for(var d=0;d<pt.edges.length;d++){
                var dir=vec[pt.edges[d]],x=pt.x+dir[0],y=pt.y+dir[1];
                var upperZ=st.fromZ,prior=zone[x+','+y],actual=getSurface(x,y);
                var fed=prior!==undefined?
                    (plan.shoreAnchored?plan.topologyWater[prior]:plan.topologyWater[prior]+offset)===upperZ:
                    (st.index===1&&actual&&actual.waterHeight===upperZ);
                if(!fed){plan.valid=false;plan.warnings.push('Missing topological water source at '+
                    pt.x+','+pt.y+' edge '+pt.edges[d]+' drop '+st.index);return;}
                edges++;
            }
        }
    }
    if(!checked||!edges){plan.valid=false;plan.warnings.push('Topology contains no valid falling-water edges.');return;}
    // The fall must end at the actual lower lake; direct water levels are
    // checked against the live map so a mistaken coordinate offset or stale
    // protected corridor cannot produce an apparently valid preview.
    if(plan.shoreAnchored&&plan.requireLowerLakeFace!==false){
        var low=plan.stages[plan.stages.length-1].toZ,contacts=0;
        for(var i=0;i<plan.dropTiles.length;i++){
            var fp=plan.dropTiles[i];
            for(var d=0;d<4;d++){
                var nx=fp.x+[1,-1,0,0][d],ny=fp.y+[0,0,1,-1][d],wet=getSurface(nx,ny);
                if(wet&&wet.waterHeight===low){contacts++;break;}
            }
        }
        if(contacts!==plan.dropTiles.length){
            plan.valid=false;plan.warnings.push('Waterfall shoreline faces do not all touch the original lower lake; construction blocked.');return;
        }
    }
    plan.sourceSupport={checked:edges,supported:edges,trimmed:0};
}

// v0.855: Spillover may leave two separately constructed RIVER water tiles
// touching at a cliff edge. That boundary has no intervening DRY tile; the
// ordinary terrain waterfall planner must not reject it for lack of dry seeds.
// Only construct the waterfall *scenery* on the pre-existing lower wet tiles;
// never alter either water surface, riverbed, bank, or unselected tile.
// This fallback is deliberately exact: it requires cardinally adjacent water
// at the two candidate mouth elevations. A diagonal or disconnected mouth is
// never treated as a confirmed waterfall merely because it is nearby.
function waterfallPlanWetEdgeCandidate(candidate){
    // v0.856: Trace the entire boundary of already-constructed river water,
    // rather than restricting falling water to a 3-tile slope-guide radius.
    // Every face must be an ACTUAL cardinal edge between the two live water
    // levels, and both sides must belong to the authorized river footprint.
    var c=candidate,offset=(waterLevel-riverDepth)*16;
    var high=c.upper.z+offset,low=c.lower.z+offset;
    if(!isValidWaterWorldZ(high)||!isValidWaterWorldZ(low)||high<=low)return null;
    var uc=c.upperContact||[],lc=c.lowerContact||[],guide=c.guideTiles||[];
    if(!uc.length||!lc.length)return null;
    var authorized=waterfallGetWaterCorridor(),dirs=[[1,0],[-1,0],[0,1],[0,-1]];
    var edgeDir=[2,0,1,3],all={},faceList=[];
    // Only examine the painted water corridor; never search arbitrary map
    // terrain or create new water/land tiles to extend a waterfall face.
    Object.keys(authorized).forEach(function(id){
        var xy=id.split(','),x=+xy[0],y=+xy[1];
        if(!riverIsOwnedTile(x,y))return;
        var lo=getSurface(x,y);if(!lo||lo.waterHeight!==low)return;
        for(var d=0;d<4;d++){
            var nx=x+dirs[d][0],ny=y+dirs[d][1],hi=getSurface(nx,ny);
            if(!authorized[nx+','+ny]||!hi||hi.waterHeight!==high||!riverIsOwnedTile(nx,ny))continue;
            var face={x:x,y:y,dir:edgeDir[d],ux:nx,uy:ny};
            faceList.push(face);all[id+':'+face.dir]=face;
        }
    });
    if(!faceList.length)return null;
    // Independent candidates can represent different sides of the same
    // upper/lower river pair. Allocate each edge to its nearest mouth/guide
    // rather than constructing duplicate scenery on overlapping candidates.
    var siblings=riverWaterfallCandidates.filter(function(other){
        return other.upper.region===c.upper.region&&other.lower.region===c.lower.region;
    });
    function distanceTo(points,x,y){
        var best=Infinity;
        for(var i=0;i<points.length;i++){
            var dx=Math.abs(x-points[i].x),dy=Math.abs(y-points[i].y);
            best=Math.min(best,dx+dy);
        }
        return best;
    }
    function affinity(other,face){
        var up=distanceTo(other.upperContact||[],face.ux,face.uy);
        var down=distanceTo(other.lowerContact||[],face.x,face.y);
        // Contacts are more reliable than the original slope-guide shape.
        // Guide proximity only breaks ties among otherwise similar mouths.
        var g=(other.guideTiles||[]).length?distanceTo(other.guideTiles,face.x,face.y):99;
        return up+down+0.1*g;
    }
    var selected=[];
    faceList.forEach(function(face){
        var owner=c,best=affinity(c,face);
        for(var i=0;i<siblings.length;i++){
            var other=siblings[i],score=affinity(other,face);
            if(score<best-0.00001){best=score;owner=other;}
        }
        if(owner===c)selected.push(face);
    });
    if(!selected.length)return null;
    // Split the owned boundary into connected runs. This prevents one
    // candidate from claiming an unrelated cliff on a distant landform.
    // Two edges connect when their lower tiles are cardinal neighbours or
    // when they share an upper tile (for turns around a corner).
    var pending={},groups=[];
    selected.forEach(function(f,i){pending[i]=true;});
    while(Object.keys(pending).length){
        var start=+Object.keys(pending)[0],queue=[start],head=0,group=[];
        delete pending[start];
        while(head<queue.length){
            var fi=queue[head++],f=selected[fi];group.push(f);
            Object.keys(pending).forEach(function(key){
                var j=+key,g=selected[j];
                if(Math.abs(f.x-g.x)+Math.abs(f.y-g.y)===1 ||
                    (f.ux===g.ux&&f.uy===g.uy) ||
                    (f.x===g.x&&f.y===g.y)){
                    delete pending[key];queue.push(j);
                }
            });
        }
        groups.push(group);
    }
    // Only retain runs actually associated with this candidate's mouth.
    // A broad trace is fine, but a distant disconnected waterfall isn't.
    var anchored=groups.filter(function(group){
        return group.some(function(f){return distanceTo(uc,f.ux,f.uy)<=8&&distanceTo(lc,f.x,f.y)<=8;});
    });
    if(!anchored.length)return null;
    var faces={};anchored.forEach(function(group){group.forEach(function(f){
        var id=f.x+','+f.y;
        if(!faces[id])faces[id]={x:f.x,y:f.y,edges:[]};
        if(faces[id].edges.indexOf(f.dir)<0)faces[id].edges.push(f.dir);
    });});
    var cells=Object.keys(faces).map(function(id){return faces[id];});
    if(!cells.length)return null;
    var height=c.upper.z-c.lower.z,edges=0;
    cells.forEach(function(cell){edges+=cell.edges.length;});
    return {routed:true,directWet:true,valid:true,steps:1,maxSteps:1,
        allTiles:cells.slice(),dropTiles:cells.slice(),poolTiles:[],approachTiles:[],
        rows:[],stages:[{type:'drop',index:1,tiles:cells,width:cells.length,fromZ:c.upper.z,toZ:c.lower.z,
            heightLevels:height/TERRAIN_BASE_STEP_Z}],
        span:0,heightLevels:height/TERRAIN_BASE_STEP_Z,overlapWidth:cells.length,
        warnings:['Traced direct spillover: '+edges+' confirmed falling-water edges across '+
            anchored.length+' connected cliff run(s); '+cells.length+' lower-water tiles. '+
            'No terrain, water levels, or river boundaries will be modified.'],
        routeInfo:{pathLength:0,turns:'traced-wet-edge',directions:4,layers:1,first:uc[0],last:lc[0]},
        sourceSupport:{checked:edges,supported:edges,trimmed:0}};
}

function waterfallValidateWetEdgeFaces(candidate,plan){
    var vec={0:[-1,0],2:[1,0],3:[0,-1],1:[0,1]},count=0;
    var stage=plan.stages[0];
    if(!stage||!stage.tiles.length){plan.valid=false;plan.warnings.push('No wet-edge scenery tiles.');return;}
    for(var i=0;i<stage.tiles.length;i++){
        var pt=stage.tiles[i],lower=getSurface(pt.x,pt.y);
        if(!lower||lower.waterHeight!==stage.toZ){plan.valid=false;
            plan.warnings.push('Lower water changed at '+pt.x+','+pt.y+'; construction cancelled.');return;}
        for(var j=0;j<pt.edges.length;j++){
            var delta=vec[pt.edges[j]],nx=pt.x+delta[0],ny=pt.y+delta[1],upper=getSurface(nx,ny);
            if(!upper||upper.waterHeight!==stage.fromZ||!riverIsOwnedTile(nx,ny)){
                plan.valid=false;plan.warnings.push('Upper spillover source changed at '+nx+','+ny+'; construction cancelled.');return;
            }
            count++;
        }
    }
    plan.sourceSupport={checked:count,supported:count,trimmed:0};
}

function waterfallPlanCandidate(candidate){
    // Irregular lips and missing-axis connections are planned as full tile
    // regions. Straight/aligned mouths retain the v0.842-v0.846 row planner.
    var geo=candidate.geometry,sp=geo.mouthSpread||{};
    var lipSpread=Math.max(sp.upper||0,sp.lower||0),uncovered=sp.uncoveredGuide||0;
    var hasComplexLip=(geo.compactBentLip&&geo.guideLipVariation>=3)||
        (lipSpread>=2&&uncovered>=1)||lipSpread>=4||
        (uncovered>=3&&lipSpread>=1);
    var supplementaryTurn=candidate.source!=='painted slope' &&
        (Math.abs(geo.offset)>=3||Math.max(sp.upper||0,sp.lower||0)>=2||(sp.uncoveredGuide||0)>=3);
    if(supplementaryTurn||Math.abs(geo.offset)>=8||hasComplexLip){
        return waterfallPlanTopologicalCandidate(candidate);
    }
    // A route is discovered once per live candidate. Repeated UI refreshes
    // must not run an expensive pathfinder over the same dry footprint.
    if(!candidate.routeCache)candidate.routeCache={route:waterfallFindRoutedCentreline(candidate)};
    var route=candidate.routeCache.route;
    if(route){
        var g0=candidate.geometry,orthogonal=0;
        for(var ri=0;ri<route.path.length;ri++){
            var direction=route.path[ri].dir;
            if((g0.axis==='x'&&direction>=2)||(g0.axis==='y'&&direction<2))orthogonal++;
        }
        // The already-accepted straight planner remains the default. A
        // genuine perpendicular source, strong corner offset, or repeated
        // diagonal zig-zag changes to the locally oriented wavefront planner.
        var perpendicular=orthogonal>=Math.max(3,route.path.length*0.6);
        var strongCorner=Math.abs(g0.offset)>=8;
        // A centreline bend alone must not replace the proven full-width
        // straight planner. The route can zigzag even where the mouths are
        // aligned; v0.845 turned that incidental bend into a narrow outlet.
        // Only use routed geometry when mouth alignment demands it.
        var noSharedMouth=Math.min(g0.upperMouth.right,g0.lowerMouth.right)<
            Math.max(g0.upperMouth.left,g0.lowerMouth.left);
        if(strongCorner||(perpendicular&&noSharedMouth)){
            return waterfallPlanRoutedCandidate(candidate,route);
        }
    }
    var g=candidate.geometry,top=g.upperMouth,bottom=g.lowerMouth;
    var axis=g.axis,sign=bottom.long>=top.long?1:-1;
    var span=Math.round(Math.abs(bottom.long-top.long));
    var totalHeightWorldZ=candidate.upper.z-candidate.lower.z;
    var heightLevels=Math.max(1,Math.round(totalHeightWorldZ/TERRAIN_BASE_STEP_Z));
    // Every still-water surface must be expressible as an OpenRCT2 water
    // level. Splitting an even number of 8-Z terrain steps into odd halves
    // previously generated impossible pools such as Z=568 (read back 560).
    var waterHeightSteps=totalHeightWorldZ/WATER_SURFACE_STEP_Z;
    var waterHeightsValid=isValidWaterWorldZ(candidate.upper.z)&&
        isValidWaterWorldZ(candidate.lower.z)&&Number.isInteger(waterHeightSteps)&&waterHeightSteps>0;
    var innerRows=Math.max(0,span-1);
    var maximum=Math.max(1,Math.min(waterHeightsValid?waterHeightSteps:1,Math.floor((innerRows+1)/2),8));
    // Auto prefers two longitudinal rows per intermediate pool; explicit
    // user overrides can use the full geometric maximum (including 1-row pools).
    var preferredMaximum=Math.max(1,Math.min(maximum,Math.floor((innerRows+2)/3)));
    var requested=waterfallPreviewStepOverride>0?Math.min(maximum,waterfallPreviewStepOverride):preferredMaximum;
    var overlapLeft=Math.max(top.left,bottom.left),overlapRight=Math.min(top.right,bottom.right);
    var overlapWidth=Math.max(0,Math.floor(overlapRight)-Math.ceil(overlapLeft)+1);
    var warnings=[];
    function boundsAt(f){
        return {left:top.left+(bottom.left-top.left)*f,
                right:top.right+(bottom.right-top.right)*f};
    }
    function makePlan(steps,customDropRows){
        var rows=[],drops=[],pools=[],approaches=[],all=[],stages=[],used={};
        var dropRows=[];
        var d,i,r;
        if(innerRows<1||!waterHeightsValid||steps>waterHeightSteps)return null;
        // The first face always adjoins the existing upper mouth (row 1).
        // Allocate spare rows evenly to intermediate pools. When space
        // permits, each pool receives >=2 rows; a requested drop count is
        // never silently reduced just to enforce that preference.
        if(steps===1)dropRows=[1];
        else{
            var poolSpace=innerRows-steps;
            var basePool=Math.floor(poolSpace/(steps-1));
            var extraPool=poolSpace%(steps-1);
            var position=1;dropRows.push(position);
            for(d=0;d<steps-1;d++){
                position+=1+basePool+(d<extraPool?1:0);
                dropRows.push(position);
            }
        }
        if(customDropRows)dropRows=customDropRows.slice();
        var heightBase=Math.floor(waterHeightSteps/steps),remainder=waterHeightSteps%steps;
        var levelsRemaining=waterHeightSteps;
        var previousDrop=-1,firstDrop=dropRows[0],lastDrop=dropRows[dropRows.length-1];
        // Every longitudinal row between the mouths belongs to exactly one stage.
        for(r=1;r<=innerRows;r++){
            var faceIndex=dropRows.indexOf(r),kind,stageIndex;
            if(faceIndex!==-1){kind='drop';stageIndex=faceIndex;}
            else if(r<firstDrop){kind='approach';stageIndex=0;}
            else if(r>lastDrop){kind='runout';stageIndex=steps;}
            else{
                kind='pool';stageIndex=0;
                while(stageIndex<dropRows.length&&dropRows[stageIndex]<r)stageIndex++;
                // Pool after drop stageIndex-1 and before drop stageIndex.
                stageIndex=Math.max(0,stageIndex-1);
            }
            var fraction=r/span,b=boundsAt(fraction);
            // A single vertical fall is straight: the face is constrained by
            // the aligned mouth overlap. The approach/runout may widen toward
            // their respective mouth openings.
            if(steps===1){
                if(kind==='drop'){
                    if(overlapWidth>0){b={left:overlapLeft,right:overlapRight};}
                    else{
                        // Mouths do not overlap: keep a narrow one-column fall
                        // and warn that its approaches must turn into it.
                        var middle=Math.round((top.center+bottom.center)/2);
                        b={left:middle,right:middle};
                    }
                }else if(kind==='approach'){
                    var f1=r/firstDrop,center1=(overlapWidth>0?(overlapLeft+overlapRight)/2:Math.round((top.center+bottom.center)/2));
                    var left1=overlapWidth>0?overlapLeft:center1,right1=overlapWidth>0?overlapRight:center1;
                    b={left:top.left+(left1-top.left)*f1,right:top.right+(right1-top.right)*f1};
                }else{
                    var f2=(r-firstDrop)/(span-firstDrop),center2=(overlapWidth>0?(overlapLeft+overlapRight)/2:Math.round((top.center+bottom.center)/2));
                    var left2=overlapWidth>0?overlapLeft:center2,right2=overlapWidth>0?overlapRight:center2;
                    b={left:left2+(bottom.left-left2)*f2,right:right2+(bottom.right-right2)*f2};
                }
            }else if(kind==='pool'){
                // An intermediate pool is where the channel can turn. Give
                // the pool the complete lateral envelope between neighboring
                // straight drop faces, including offsets and unequal widths.
                var fprev=dropRows[stageIndex]/span,fnext=dropRows[stageIndex+1]/span;
                var prev=boundsAt(fprev),next=boundsAt(fnext);
                b={left:Math.min(prev.left,next.left),right:Math.max(prev.right,next.right)};
            }
            var crossMin=Math.ceil(b.left-0.00001),crossMax=Math.floor(b.right+0.00001);
            // Grid rounding must not make a legitimate channel vanish.
            if(crossMax<crossMin){crossMin=crossMax=Math.round((b.left+b.right)/2);}
            var tiles=[];
            for(var c=crossMin;c<=crossMax;c++){
                var x=axis==='x'?top.long+sign*r:c;
                var y=axis==='x'?c:top.long+sign*r;
                if(!isInsideMap(x,y))continue;
                var surf=getSurface(x,y);
                if(!surf||surf.waterHeight>0)continue;
                tiles.push({x:x,y:y});
            }
            if(!tiles.length)return null;
            var row={index:r,along:top.long+sign*r,type:kind,stageIndex:stageIndex,
                left:crossMin,right:crossMax,tiles:tiles};
            rows.push(row);
            var target=kind==='drop'?drops:kind==='pool'?pools:approaches;
            tiles.forEach(function(t){
                target.push(t);var key=t.x+','+t.y;
                if(!used[key]){used[key]=true;all.push(t);}
            });
        }
        // Keep every consecutive channel cross-section 4-connected,
        // including nonoverlapping river mouths with one tall drop.
        function overlap(a,b){return a.right>=b.left&&b.right>=a.left;}
        function extendRow(row,across){
            var x=axis==='x'?row.along:across,y=axis==='x'?across:row.along;
            if(!isInsideMap(x,y))return false;
            var surf=getSurface(x,y);if(!surf||surf.waterHeight>0)return false;
            var k=x+','+y;
            if(row.tiles.some(function(t){return t.x===x&&t.y===y;}))return true;
            var tile={x:x,y:y};row.tiles.push(tile);
            var target=row.type==='drop'?drops:row.type==='pool'?pools:approaches;
            target.push(tile);if(!used[k]){used[k]=true;all.push(tile);}
            row.left=Math.min(row.left,across);row.right=Math.max(row.right,across);
            return true;
        }
        function joinRows(before,after){
            if(overlap(before,after))return true;
            // Prefer widening the water pool/approach, never a drop face.
            var primary=after.type==='drop'?before:after;
            var other=primary===after?before:after;
            var edge=primary.right<other.left?other.left:other.right;
            var current=primary.right<other.left?primary.right:primary.left;
            var direction=edge>current?1:-1;
            for(var cross=current+direction;direction>0?cross<=edge:cross>=edge;cross+=direction){
                if(!extendRow(primary,cross))return false;
            }
            return overlap(before,after);
        }
        var upperEdge={left:top.left,right:top.right};
        var lowerEdge={left:bottom.left,right:bottom.right};
        if(!overlap(upperEdge,rows[0])){
            var upperTarget=rows[0].right<upperEdge.left?upperEdge.left:upperEdge.right;
            var uc=rows[0].right<upperEdge.left?rows[0].right:rows[0].left;
            var ud=upperTarget>uc?1:-1;
            for(var a=uc+ud;ud>0?a<=upperTarget:a>=upperTarget;a+=ud)if(!extendRow(rows[0],a))return null;
        }
        for(i=1;i<rows.length;i++)if(!joinRows(rows[i-1],rows[i]))return null;
        if(!overlap(rows[rows.length-1],lowerEdge)){
            var endRow=rows[rows.length-1];
            var lowerTarget=endRow.right<lowerEdge.left?lowerEdge.left:lowerEdge.right;
            var lc=endRow.right<lowerEdge.left?endRow.right:endRow.left;
            var ld=lowerTarget>lc?1:-1;
            for(var a2=lc+ld;ld>0?a2<=lowerTarget:a2>=lowerTarget;a2+=ld)if(!extendRow(endRow,a2))return null;
        }
        var level=waterHeightSteps;
        for(d=0;d<steps;d++){
            var dropHeight=heightBase+(d<remainder?1:0);
            var face=rows.filter(function(row){return row.type==='drop'&&row.stageIndex===d;})[0];
            var fromZ=candidate.lower.z+level*WATER_SURFACE_STEP_Z;
            level-=dropHeight;
            var toZ=candidate.lower.z+level*WATER_SURFACE_STEP_Z;
            if(!face||!isValidWaterWorldZ(fromZ)||!isValidWaterWorldZ(toZ))return null;
            stages.push({type:'drop',index:d+1,tiles:face.tiles,along:face.along,
                width:face.tiles.length,fromZ:fromZ,toZ:toZ,heightLevels:dropHeight*2});
            if(d<steps-1){
                var poolRows=rows.filter(function(row){return row.type==='pool'&&row.stageIndex===d;});
                if(!poolRows.length)return null;
                var poolCells=[];
                poolRows.forEach(function(row){poolCells=poolCells.concat(row.tiles);});
                stages.push({type:'pool',index:d+1,tiles:poolCells,
                    rows:poolRows.length,waterZ:toZ});
            }
        }
        // Attach stage heights to rows for construction without replanning.
        var stageDrop=0;
        rows.forEach(function(row){
            if(row.type==='drop'){
                var drop=stages.filter(function(st){return st.type==='drop'&&st.index===row.stageIndex+1;})[0];
                row.fromZ=drop.fromZ;row.toZ=drop.toZ;
                stageDrop=row.stageIndex+1;
            }else{
                row.waterZ=row.type==='approach'?candidate.upper.z:
                    row.type==='runout'?candidate.lower.z:
                    stages.filter(function(st){return st.type==='pool'&&st.index===row.stageIndex+1;})[0].waterZ;
            }
        });
        return {steps:steps,maxSteps:maximum,dropTiles:drops,poolTiles:pools,
            approachTiles:approaches,allTiles:all,rows:rows,stages:stages,
            heightLevels:heightLevels,span:span,overlapWidth:overlapWidth,
            valid:true,warnings:warnings.slice()};
    }
    // v0.842: Compare nearby drop positions against the terrain enclosing
    // intermediate pools. v0.841 spaced pool rows arithmetically but never
    // checked whether the banks beside the last row could retain its water.
    // This can leave an apparently floating, invisible pool edge.
    var waterOffsetForEdges=(waterLevel-riverDepth)*16;
    function poolEdgeExposure(plan){
        var exposed=0,examined=0;
        for(var ri=0;ri<plan.rows.length;ri++){
            var row=plan.rows[ri];
            if(row.type!=='pool')continue;
            var stage=plan.stages.filter(function(st){return st.type==='pool'&&st.index===row.stageIndex+1;})[0];
            if(!stage)continue;
            var waterZ=stage.waterZ+waterOffsetForEdges;
            for(var side=-1;side<=1;side+=2){
                var across=side<0?row.left-1:row.right+1;
                var x=axis==='x'?row.along:across;
                var y=axis==='x'?across:row.along;
                var surface=getSurface(x,y);
                examined++;
                if(!surface){exposed+=8;continue;}
                // Water on the same level is a valid continuation of the pool.
                if(surface.waterHeight>=waterZ)continue;
                // Terrain baseHeight is in 8-world-Z units. Raised corners
                // can add up to 16 Z; use the highest possible edge as a
                // conservative screening bound, not a terrain mutation.
                var possibleEdgeZ=surface.baseHeight*TERRAIN_BASE_STEP_Z+
                    ((surface.slope&15)?TERRAIN_BASE_STEP_Z:0)+
                    ((surface.slope&16)?TERRAIN_BASE_STEP_Z:0);
                if(possibleEdgeZ<waterZ)exposed+=1+(waterZ-possibleEdgeZ)/WATER_SURFACE_STEP_Z;
            }
        }
        return {risk:exposed,edges:examined};
    }
    function candidateDropRows(steps){
        if(steps<2)return [];
        var poolSpace=innerRows-steps;
        var base=Math.floor(poolSpace/(steps-1)),extra=poolSpace%(steps-1);
        var positions=[1],pos=1;
        for(var j=0;j<steps-1;j++){
            pos+=1+base+(j<extra?1:0);positions.push(pos);
        }
        var variants=[];
        // Try one and two tiles upstream/downstream, preserving at least
        // one pool row and never moving the first drop off the upper mouth.
        for(var k=1;k<positions.length;k++)for(var shift=-2;shift<=2;shift++){
            if(!shift)continue;
            var copy=positions.slice();copy[k]+=shift;
            if(copy[k]<=copy[k-1]+1||copy[k]>innerRows||
                (k+1<copy.length&&copy[k]>=copy[k+1]-1))continue;
            variants.push(copy);
        }
        return variants;
    }
    var result=null;
    for(var n=requested;n>=1;n--){
        result=makePlan(n);
        if(result&&n>1){
            var initialRisk=poolEdgeExposure(result),bestRisk=initialRisk.risk;
            var alternatives=candidateDropRows(n);
            for(var ai=0;ai<alternatives.length;ai++){
                var alternate=makePlan(n,alternatives[ai]);
                if(!alternate)continue;
                var risk=poolEdgeExposure(alternate);
                // Preserve the preferred >=2-tile pool depth unless the
                // alternative actually reduces an exposed water boundary.
                var shortCount=alternate.stages.filter(function(st){return st.type==='pool'&&st.rows<2;}).length;
                var baselineShort=result.stages.filter(function(st){return st.type==='pool'&&st.rows<2;}).length;
                if(risk.risk+shortCount*0.15<bestRisk+baselineShort*0.15-0.01){
                    result=alternate;bestRisk=risk.risk;
                }
            }
            if(bestRisk<initialRisk.risk-0.01){
                result.warnings.push('Pool-edge placement optimization reduced exposed-bank risk from '+initialRisk.risk.toFixed(1)+' to '+bestRisk.toFixed(1)+'; drop positions='+result.rows.filter(function(r){return r.type==='drop';}).map(function(r){return r.index;}).join(','));
            }
            if(bestRisk>0)result.warnings.push('Some pool banks remain below planned water; inspect terrain edges.');
        }
        if(result){if(n!==requested)result.warnings.push('Reduced from '+requested+' to '+n+' drops to maintain connected, nonempty pools.');break;}
    }
    if(!result){
        return {steps:0,maxSteps:maximum,dropTiles:[],poolTiles:[],approachTiles:[],allTiles:[],
            rows:[],stages:[],heightLevels:heightLevels,span:span,overlapWidth:overlapWidth,
            valid:false,warnings:[waterHeightsValid?'No contiguous dry interior row sequence. Check river-mouth geometry.':'River-mouth elevations are not representable at 16-Z water increments. No terrain will be changed.']};
    }
    if(result.steps>1){
        var shortPools=result.stages.filter(function(stage){return stage.type==='pool'&&stage.rows<2;}).length;
        if(shortPools)result.warnings.push(shortPools+' intermediate pool(s) are only one tile deep; requested geometry has priority.');
    }
    if(result.steps===1&&overlapWidth===0)result.warnings.push('Nonoverlapping mouths: singular fall uses a narrow face and turning approach.');
    return result;
}
// v0.836: top-to-bottom staged construction, one confirmed waterfall at a time.
function waterfallWizardOrder(){
    riverWaterfallCandidates.sort(function(a,b){
        return b.upper.z-a.upper.z || b.lower.z-a.lower.z ||
            a.geometry.upperMouth.long-b.geometry.upperMouth.long;
    });
    waterfallWizardIndex=0;waterfallWizardSelections=[];
    for(var i=0;i<riverWaterfallCandidates.length;i++)waterfallWizardSelections.push({steps:0,poolExtra:0,state:'pending'});
    waterfallRestoreTestSettings();
}
function waterfallWizardPlan(){
    if(waterfallWizardIndex>=riverWaterfallCandidates.length)return null;
    var setting=waterfallWizardSelections[waterfallWizardIndex];
    waterfallPreviewStepOverride=setting.steps;
    var c=riverWaterfallCandidates[waterfallWizardIndex];
    var p=c.directWetBoundary?waterfallPlanWetEdgeCandidate(c):waterfallPlanCandidate(c);
    if(c.directWetBoundary&&!p){
        p={valid:false,routed:true,directWet:true,steps:0,maxSteps:1,
            allTiles:[],dropTiles:[],poolTiles:[],approachTiles:[],rows:[],stages:[],
            heightLevels:(c.upper.z-c.lower.z)/TERRAIN_BASE_STEP_Z,span:0,overlapWidth:0,
            warnings:['Direct cliff source changed or lacks a connected, authorized wet-water edge; no terrain will be changed.']};
    }
    // v0.9014: After the water-join algorithm has already constructed the
    // upper river to the lower-lake frontier, the old axis-aligned straight
    // planner may leave some reserved dry riverbed cells unfinished. Require
    // a complete connected topology including EVERY selected dry corridor
    // cell from upper water to lower lake for the default singular layout.
    if(c.waterJoinShoreline&&setting.steps<=1){
        p=waterfallPlanTopologicalCandidate(c);
        if(p.valid&&p.shoreAnchored){
            var covered={};
            for(var ct=0;ct<p.allTiles.length;ct++)
                covered[p.allTiles[ct].x+','+p.allTiles[ct].y]=true;
            var missed=[];
            var reserved=c.waterJoinReservedBed||[];
            for(var rt=0;rt<reserved.length;rt++){
                var lip=reserved[rt],existing=getSurface(lip.x,lip.y);
                if(existing&&existing.waterHeight===0&&!covered[lip.x+','+lip.y])
                    missed.push(lip.x+','+lip.y);
            }
            if(missed.length){p.valid=false;p.warnings.push('Unfinished painted riverbed lip: '+
                missed.slice(0,8).join(' ')+'; waterfall blocked.');}
        }
        if(!p.shoreAnchored){
            p.valid=false;
            p.warnings.push('Water-join shoreline requires a complete lower-lake anchored waterfall; no fallback to an incomplete straight plan.');
        }
    }
    if(p&&!p.valid&&!c.waterJoinShoreline){
        var directlyAdjacent=waterfallPlanWetEdgeCandidate(c);
        if(directlyAdjacent)p=directlyAdjacent;
    }
    // v0.857: A cliff already carrying upper and lower river water needs
    // falling-water scenery, not an excavated side channel. The older routed
    // proposal can cover a large dry peninsula for just one face. Prefer the
    // real wet boundary only when it provides at least as many falling edges
    // as the excavation proposal; otherwise retain the original proposal.
    if(p&&p.valid&&!p.directWet&&p.routed&&p.allTiles.length&&!c.waterJoinShoreline){
        var wetAlternative=waterfallPlanWetEdgeCandidate(c);
        if(wetAlternative&&wetAlternative.valid){
            var proposedFaces=0,wetFaces=0;
            p.dropTiles.forEach(function(t){proposedFaces+=(t.edges||[t.edge]).length;});
            wetAlternative.dropTiles.forEach(function(t){wetFaces+=t.edges.length;});
            if(wetFaces>=proposedFaces){
                wetAlternative.warnings.push('LAND PRESERVATION: used '+wetFaces+
                    ' existing wet cliff edges instead of excavating '+p.allTiles.length+' dry tiles.');
                p=wetAlternative;
            }
        }
    }
    // Enlarge only intermediate pools, never the drop face or existing rivers.
    var extra=setting.poolExtra;
    if(extra&&p.valid&&p.routed){
        p.warnings.push('Routed geometry uses Natural pool width for now; saved width preference is retained, not applied.');
    }
    if(extra&&p.valid&&!p.routed){
        var occupied={};
        for(var j=0;j<p.allTiles.length;j++)occupied[p.allTiles[j].x+','+p.allTiles[j].y]=true;
        for(var r=0;r<p.rows.length;r++){
            var row=p.rows[r];if(row.type!=='pool')continue;
            for(var side=-1;side<=1;side+=2){
                for(var n=1;n<=extra;n++){
                    var cross=side<0?row.left-n:row.right+n;
                    var x=c.geometry.axis==='x'?row.along:cross;
                    var y=c.geometry.axis==='x'?cross:row.along;
                    if(!isInsideMap(x,y))break;
                    var tile=map.getTile(x,y),surf=getSurface(x,y);
                    if(!tile||tile.numElements!==1||!surf||surf.waterHeight>0)break;
                    var id=x+','+y;if(occupied[id])continue;
                    var pt={x:x,y:y};occupied[id]=true;
                    row.tiles.push(pt);p.poolTiles.push(pt);p.allTiles.push(pt);
                    var stage=p.stages.filter(function(st){return st.type==='pool'&&st.index===row.stageIndex+1;})[0];
                    if(stage)stage.tiles.push(pt);
                }
            }
        }
    }
    // Construct at the water SURFACE, not the original plateau ground Z.
    // River water is below original ground by (depth-waterLevel)*16 world-Z.
    // Shore-anchored plans already store live lake WATER elevations; do not
    // apply the legacy section-ground-to-water offset a second time.
    var waterOffset=p.shoreAnchored?0:(waterLevel-riverDepth)*16;
    for(var stg=0;stg<p.stages.length;stg++){
        var s=p.stages[stg];
        if(s.type==='drop'){s.fromZ+=waterOffset;s.toZ+=waterOffset;}
        else s.waterZ+=waterOffset;
    }
    for(var rw=0;rw<p.rows.length;rw++){
        var rr=p.rows[rw];
        if(rr.type==='drop'){rr.fromZ+=waterOffset;rr.toZ+=waterOffset;}
        else rr.waterZ+=waterOffset;
    }
    if(p.valid){
        for(var vs=0;vs<p.stages.length;vs++){
            var stage=p.stages[vs];
            if((stage.type==='drop'&&(!isValidWaterWorldZ(stage.fromZ)||!isValidWaterWorldZ(stage.toZ)))||
                (stage.type==='pool'&&!isValidWaterWorldZ(stage.waterZ))){
                p.valid=false;p.warnings.push('Unrepresentable stage water elevation; construction disabled.');break;
            }
        }
        for(var vr=0;vr<p.rows.length;vr++){
            var row=p.rows[vr],z=row.type==='drop'?row.toZ:row.waterZ;
            if(!isValidWaterWorldZ(z)){
                p.valid=false;p.warnings.push('Unrepresentable row water elevation '+z+'; construction disabled.');break;
            }
        }
    }
    // v0.848: Never let any planner or optional pool-width setting escape
    // the exact highlighted footprint. This runs BEFORE source validation.
    waterfallClipStraightPlan(c,p);
    waterfallCheckAuthorizedPlan(c,p);
    // v0.857: Do not destroy a broad, dry side landform merely to construct
    // one or two isolated falling-water edges. This is a conservative safety
    // guard, not an attempt to guess which bank the user intended to erase.
    // A genuine long/narrow excavated waterfall can be revisited with an
    // explicit preview/approval later. Scenery-only plans are unaffected.
    if(p.valid&&!p.directWet&&p.routed){
        var faceEdges=0;
        p.dropTiles.forEach(function(t){faceEdges+=(t.edges||[t.edge]).length;});
        if(faceEdges<=2&&p.allTiles.length>Math.max(6,faceEdges*6)){
            p.valid=false;
            p.warnings.push('LAND PRESERVATION: '+p.allTiles.length+
                ' dry tiles would be excavated for only '+faceEdges+
                ' falling edge(s). Skipped to protect adjacent peninsula land.');
        }
    }
    // v0.840: A falling-water face is only valid where the upstream cell
    // contains water at precisely the face's upper water elevation. This is
    // checked against REAL river water for the first row, and against the
    // previously planned, water-bearing row for subsequent rows. Never infer
    // waterfall width from a dry bank or the nominal mouth envelope.
    if(p.valid){
        if(p.directWet)waterfallValidateWetEdgeFaces(c,p);
        else if(p.topology)waterfallValidateTopologyFaces(c,p);
        else if(p.routed)waterfallValidateRoutedFaces(c,p);
        else waterfallValidateSourceFedFaces(c,p);
    }
    c.stepPlan=p;return p;
}
function waterfallValidateSourceFedFaces(candidate,plan){
    var axis=candidate.geometry.axis;
    var sign=candidate.geometry.lowerMouth.long>=candidate.geometry.upperMouth.long?1:-1;
    var upperAlong=candidate.geometry.upperMouth.long;
    var offset=(waterLevel-riverDepth)*16;
    var upperWater=candidate.upper.z+offset;
    var lowerWater=candidate.lower.z+offset;
    function cross(pt){return axis==='x'?pt.y:pt.x;}
    function point(along,across){return axis==='x'?{x:along,y:across}:{x:across,y:along};}
    function wetCrosses(along,z){
        var result={};
        var top=candidate.geometry.upperMouth,bottom=candidate.geometry.lowerMouth;
        var min=Math.min(top.left,bottom.left)-3,max=Math.max(top.right,bottom.right)+3;
        for(var a=min;a<=max;a++){
            var pt=point(along,a),surface=getSurface(pt.x,pt.y);
            if(surface&&surface.waterHeight===z)result[a]=true;
        }
        return result;
    }
    var rows=plan.rows,source=wetCrosses(upperAlong,upperWater);
    var sourceCount=Object.keys(source).length;
    if(!sourceCount){
        plan.valid=false;plan.warnings.push('No actual upper-river water at the mouth at Z='+upperWater+'. No terrain will change.');
        return;
    }
    var trimmed=0,checked=0,unsupported=0;
    for(var i=0;i<rows.length;i++){
        var row=rows[i],next={};
        if(row.type==='drop'){
            // A waterfall tile must have water directly behind it. For a
            // preceding pool or approach, use its actual planned tile set;
            // for the first row, use the existing water surface in the map.
            var face=plan.stages.filter(function(st){return st.type==='drop'&&st.index===row.stageIndex+1;})[0];
            if(!face||face.fromZ!==(i===0?upperWater:rows[i-1].type==='drop'?rows[i-1].toZ:rows[i-1].waterZ)){
                plan.valid=false;plan.warnings.push('Water elevation discontinuity before drop '+(row.stageIndex+1)+'.');return;
            }
            var supported=[];
            for(var j=0;j<row.tiles.length;j++){
                var t=row.tiles[j];checked++;
                if(source[cross(t)])supported.push(t);
                else{trimmed++;unsupported++;}
            }
            if(!supported.length){
                plan.valid=false;plan.warnings.push('Drop '+(row.stageIndex+1)+' has no source-fed face tiles. No terrain changed.');return;
            }
            row.tiles=supported;face.tiles=supported;face.width=supported.length;
            for(j=0;j<supported.length;j++)next[cross(supported[j])]=true;
        }else{
            // Pools and approach/runout rows can expand sideways across their
            // own continuous water surface, provided they touch the source.
            var touches=false;
            for(var k=0;k<row.tiles.length;k++)if(source[cross(row.tiles[k])]){touches=true;break;}
            if(!touches){plan.valid=false;plan.warnings.push('Disconnected '+row.type+' row '+row.index+'.');return;}
            for(k=0;k<row.tiles.length;k++)next[cross(row.tiles[k])]=true;
        }
        source=next;
    }
    var lower=wetCrosses(candidate.geometry.lowerMouth.long,lowerWater),connected=false;
    Object.keys(source).forEach(function(k){if(lower[k])connected=true;});
    if(!connected){plan.valid=false;plan.warnings.push('Last waterfall row does not meet actual lower-river water.');return;}
    // Rebuild the public preview lists from the VALIDATED row geometry so
    // preview and construction use precisely the same supported face cells.
    plan.dropTiles=[];plan.poolTiles=[];plan.approachTiles=[];plan.allTiles=[];
    var all={};
    for(i=0;i<rows.length;i++){
        row=rows[i];var dest=row.type==='drop'?plan.dropTiles:row.type==='pool'?plan.poolTiles:plan.approachTiles;
        for(var m=0;m<row.tiles.length;m++){
            var cell=row.tiles[m],key=cell.x+','+cell.y;
            dest.push(cell);if(!all[key]){all[key]=true;plan.allTiles.push(cell);}
        }
    }
    plan.stages.forEach(function(stage){
        if(stage.type!=='pool')return;
        stage.tiles=[];
        rows.forEach(function(row){if(row.type==='pool'&&row.stageIndex+1===stage.index)stage.tiles=stage.tiles.concat(row.tiles);});
    });
    plan.sourceSupport={checked:checked,supported:checked-unsupported,trimmed:trimmed};
    if(trimmed)plan.warnings.push('Source-water validation trimmed '+trimmed+' unsupported waterfall-face tiles (dry land upstream).');
}
function waterfallPreviewRefresh(){
    var p=waterfallWizardPlan(),tiles=[];
    if(p){
        var candidate=riverWaterfallCandidates[waterfallWizardIndex];
        // Experimental partial-build mode: show the actual blocked transition
        // footprint even when its construction plan has no executable rows.
        // This is PREVIEW ONLY; it does not modify a tile.
        var source=(!p.valid&&candidate&&candidate.tiles&&candidate.tiles.length)?candidate.tiles:
            (waterfallPreviewMode==='drops'?p.dropTiles:waterfallPreviewMode==='pools'?p.poolTiles:p.allTiles);
        for(var j=0;j<source.length;j++)tiles.push({x:source[j].x*TILE_SIZE,y:source[j].y*TILE_SIZE});
        if(!p.valid&&candidate)log('PARTIAL TEST PREVIEW: unbuildable waterfall #'+(waterfallWizardIndex+1)+
            ' Z='+candidate.upper.z+' -> '+candidate.lower.z+'; highlighted '+tiles.length+
            ' candidate tiles; construction disabled. '+p.warnings.join(' | '));
    }
    ui.tileSelection.range=null;ui.tileSelection.tiles=tiles;
}
function waterfallWizardSetSteps(delta){
    if(waterfallWizardStarting||waterfallWizardBusy)return;
    var st=waterfallWizardSelections[waterfallWizardIndex],p=waterfallWizardPlan();
    st.steps=Math.max(1,Math.min(p.maxSteps,(st.steps||p.steps)+delta));
    waterfallPreviewOpen();
}
function waterfallWizardLog(plan){
    // Logging must describe the exact plan being built. No extra live-map
    // traversal here; the independent final source-water check remains below.
    var c=riverWaterfallCandidates[waterfallWizardIndex],p=plan||waterfallWizardPlan();
    if(!p)return;
    log('WATERFALL WIZARD '+(waterfallWizardIndex+1)+': upper Z='+c.upper.z+' lower Z='+c.lower.z+
        '; drops='+p.steps+'; pool count='+(p.steps-1)+'; pool width extra='+waterfallWizardSelections[waterfallWizardIndex].poolExtra+
        '; footprint='+p.allTiles.length+' cells; valid='+p.valid);
    if(p.routed){
        var ri=p.routeInfo||{},first=ri.first||{},last=ri.last||{};
        log('WATERFALL ROUTED GEOMETRY: '+ri.pathLength+' centreline tiles; turns='+ri.turns+
            '; cardinal directions='+ri.directions+'; layers='+p.rows.length+
            '; from=('+first.x+','+first.y+') to=('+last.x+','+last.y+').');
        var counts={};
        for(var fx=0;fx<p.dropTiles.length;fx++){
            var face=p.dropTiles[fx],edges=face.edges||[face.edge];
            for(var ey=0;ey<edges.length;ey++)counts[edges[ey]]=(counts[edges[ey]]||0)+1;
        }
        log('WATERFALL ROUTED FACE ORIENTATIONS: '+JSON.stringify(counts));
        if(p.topology)log('WATERFALL COMPLETE MOUTHS: '+JSON.stringify(p.topologyMouths)+
            '; falling edges='+p.topologyEdges+'; footprint='+p.allTiles.length+' tiles.');
    }
    log('WATERFALL LAND AUDIT: '+(p.directWet?'scenery only; 0 dry tiles excavated':
        p.allTiles.length+' dry tiles proposed for excavation')+
        '; falling-face tiles='+p.dropTiles.length+'; valid='+p.valid+'.');
    log('WATERFALL GEOMETRY: first drop row='+((p.rows.filter(function(r){return r.type==='drop';})[0]||{}).index||'none')+' (1 means directly adjacent to upper river mouth); intermediate pool depths='+p.stages.filter(function(st){return st.type==='pool';}).map(function(st){return st.rows;}).join(',')+' tiles.');
    for(var i=0;i<p.stages.length;i++){
        var stage=p.stages[i];
        log('WATERFALL WIZARD STAGE '+(i+1)+': '+stage.type+' '+stage.index+'; '+stage.tiles.length+
            ' cells'+(stage.type==='drop'?' from Z='+stage.fromZ+' to Z='+stage.toZ:' water Z='+stage.waterZ));
    }
    for(var w=0;w<p.warnings.length;w++)log('WATERFALL WIZARD WARNING: '+p.warnings[w]);
}
function waterfallWizardNext(state){
    if(waterfallWizardStarting||waterfallWizardBusy)return;
    waterfallWizardSelections[waterfallWizardIndex].state=state;
    waterfallTestCaseActive=true;
    if(state==='skipped'){var sc=riverWaterfallCandidates[waterfallWizardIndex],sp=sc&&sc.stepPlan;
        if(rwbTC05PartialSessionV09036&&sp&&!sp.valid&&sc&&sc.tiles){
            rwbTC05BlockedHighlightV09036=sc.tiles.slice();
            log('TC05 UNBUILDABLE WATERFALL SKIPPED: kept '+sc.tiles.length+' candidate cells highlighted for inspection; Z='+sc.upper.z+' -> '+sc.lower.z);
        }
        log('WATERFALL SKIP DETAIL #'+(waterfallWizardIndex+1)+': '+(sp&&!sp.valid?sp.warnings.join(' | '):'User chose Skip on valid layout'));}
    log('WATERFALL '+(waterfallWizardIndex+1)+' '+state.toUpperCase());
    waterfallWizardIndex++;
    waterfallPreviewOpen();
}
// v0.9040: A broad painted slope and a separately detected painted-path
// candidate can describe the *same* fall. After the first is built, the
// second can lose its dry upper seeds. Classify that as already constructed
// ONLY with strong mutual footprint overlap and matching water elevations.
// Distinct nearby waterfalls at the same levels remain independently buildable.
function rwbWaterfallPreviouslyBuiltV09040(index){
    var current=riverWaterfallCandidates[index];
    if(!current||!current.tiles||current.tiles.length<1)return null;
    var currentSet={};
    for(var t=0;t<current.tiles.length;t++){
        var pt=current.tiles[t];currentSet[pt.x+','+pt.y]=true;
    }
    for(var i=0;i<index;i++){
        var previous=riverWaterfallCandidates[i],state=waterfallWizardSelections[i];
        if(!previous||!state||state.state!=='built'||!previous.stepPlan||
           !previous.stepPlan.valid||!previous.stepPlan.allTiles||
           previous.upper.z!==current.upper.z||previous.lower.z!==current.lower.z)continue;
        var built=previous.stepPlan.allTiles,shared=0;
        for(t=0;t<built.length;t++)if(currentSet[built[t].x+','+built[t].y])shared++;
        if(shared>=Math.ceil(current.tiles.length*0.60)&&
           shared>=Math.ceil(built.length*0.75)){
            return {builtIndex:i+1,overlap:shared,currentSize:current.tiles.length,builtSize:built.length};
        }
    }
    return null;
}
function waterfallPreviewOpen(){
    // Cover the duplicate BEFORE displaying its unbuildable highlight. This
    // is not an exemption from the geometry validator; a different fall that
    // fails safety checks still requires explicit Skip and stays unbuilt.
    while(waterfallWizardIndex<riverWaterfallCandidates.length){
        // The overlap check is cheap and normally fails. Only perform the
        // extra geometry check for a plausible duplicate, avoiding extra
        // expensive layout planning for ordinary waterfalls.
        var covered=rwbWaterfallPreviouslyBuiltV09040(waterfallWizardIndex);
        if(!covered)break;
        var invalid=waterfallWizardPlan();
        if(!invalid||invalid.valid||!invalid.warnings)break;
        var explanation=invalid.warnings.join(' | ');
        if(explanation.indexOf('no dry tiles touch both river water levels')<0||
           explanation.indexOf('Upper seeds=0')<0)break;
        waterfallWizardSelections[waterfallWizardIndex].state='covered';
        log('WATERFALL ALREADY COVERED #'+(waterfallWizardIndex+1)+
            ': previously built #'+covered.builtIndex+
            ' serves the same elevations; footprint overlap='+covered.overlap+
            '/'+covered.currentSize+' candidate, '+covered.overlap+'/'+covered.builtSize+
            ' built; no additional terrain or scenery required.');
        waterfallWizardIndex++;
    }
    var existing=ui.getWindow(waterfallPreviewWindowClass);
    // Preserve a manually moved waterfall wizard. On first open, use the
    // same non-overlapping placement used for Working/spillover dialogs.
    var defaultPosition=existing?null:riverWorkflowChildPositionV09020(396,359);
    var oldX=existing?existing.x:(defaultPosition?defaultPosition.x:null),
        oldY=existing?existing.y:(defaultPosition?defaultPosition.y:null);
    if(existing){riverWorkflowRememberV09006(existing);existing.close();}
    if(waterfallWizardIndex>=riverWaterfallCandidates.length){
        // v0.9022: The final result is a brief Working-window message, not
        // another modal that needs a Close click. Reuse the existing Working
        // window after a successful build; create one only when every
        // waterfall was skipped (there is no construction window then).
        ui.tileSelection.range=null;
        ui.tileSelection.tiles=rwbTC05PartialSessionV09036?
            rwbTC05BlockedHighlightV09036.map(function(p){return {x:p.x*TILE_SIZE,y:p.y*TILE_SIZE};}):[];
        if(rwbTC05PartialSessionV09036&&rwbTC05BlockedHighlightV09036.length)
            log('TC05 PARTIAL END: unbuildable waterfall highlighted in park; do not save this experimental result over your original park.');
        var count=waterfallWizardSelections.filter(function(s){return s.state==='built';}).length;
        var skipped=waterfallWizardSelections.filter(function(s){return s.state==='skipped';}).length;
        var coveredCount=waterfallWizardSelections.filter(function(s){return s.state==='covered';}).length;
        var completion='Waterfall construction complete!';
        var detail=count+' built, '+skipped+' skipped'+
            (coveredCount?', '+coveredCount+' already covered':'')+
            '; '+riverWaterfallCandidates.length+' candidates.';
        if(!riverWorkActive||!ui.getWindow(riverWorkWindowClass))riverWorkShow(completion);
        riverWorkPhase=completion;
        riverWorkUpdate(completion,detail);
        statusText=completion+' '+detail;
        refreshWindow();
        log('WATERFALL SESSION COMPLETE: '+detail+' No confirmation required.');
        // Timer runs after the UI has had a chance to draw the completion.
        // Do not close a new operation's Working window if the user starts
        // something else during the brief confirmation interval.
        context.setTimeout(function(){
            if(riverWorkActive&&riverWorkPhase===completion)riverWorkClose();
        },1800);
        return;
    }
    waterfallPreviewRefresh();
    var c=riverWaterfallCandidates[waterfallWizardIndex],p=c.stepPlan,st=waterfallWizardSelections[waterfallWizardIndex];
    if(!p.valid&&!c.invalidPlanLogged){
        log('WATERFALL UNBUILDABLE #'+(waterfallWizardIndex+1)+': upper Z='+c.upper.z+
            ' lower Z='+c.lower.z+'; '+p.warnings.join(' | '));
        c.invalidPlanLogged=true;
    }
    var uiArgs={classification:waterfallPreviewWindowClass,title:'Waterfall '+(waterfallWizardIndex+1)+' of '+riverWaterfallCandidates.length+' - Construction',
        width:396,height:297,colours:[7,7,7],widgets:[
            {type:'groupbox',x:12,y:19,width:372,height:85,text:'River connection'},
            {type:'label',x:24,y:41,width:340,height:18,text:'Upper Z='+c.upper.z+'  ->  Lower Z='+c.lower.z+'  ('+p.heightLevels+' height levels)'},
            {type:'label',x:24,y:61,width:340,height:18,text:'Separation '+p.span+' tiles; '+(p.directWet?'direct wet-to-wet spill edge':p.routed?'routed / turning channel':'straight overlap '+p.overlapWidth+' tiles')},
            {type:'label',x:24,y:81,width:340,height:16,text:'Drop count '+p.steps+'  |  Intermediate pools '+Math.max(0,p.steps-1)},
            {type:'groupbox',x:12,y:110,width:372,height:94,text:'Layout for this waterfall'},
            {type:'button',x:24,y:132,width:100,height:24,text:'Fewer drops',isDisabled:(waterfallWizardBusy||waterfallWizardStarting)||p.steps<=1,onClick:function(){waterfallWizardSetSteps(-1);}},
            {type:'button',x:135,y:132,width:103,height:24,text:'More drops',isDisabled:(waterfallWizardBusy||waterfallWizardStarting)||p.steps>=p.maxSteps,onClick:function(){waterfallWizardSetSteps(1);}},
            {type:'button',x:250,y:132,width:119,height:24,text:'Auto / max',isDisabled:waterfallWizardBusy||waterfallWizardStarting,onClick:function(){if(waterfallWizardStarting||waterfallWizardBusy)return;st.steps=0;waterfallPreviewOpen();}},
            {type:'label',x:24,y:169,width:105,height:17,text:'Pool width:'},
            {type:'dropdown',x:137,y:164,width:231,height:24,items:['Natural','Wider (+1 tile/side)','Wider (+2 tiles/side)'],selectedIndex:st.poolExtra,isDisabled:waterfallWizardBusy||waterfallWizardStarting,
                onChange:function(index){if(waterfallWizardStarting||waterfallWizardBusy)return;st.poolExtra=index;waterfallPreviewOpen();}},
            {type:'label',x:14,y:215,width:375,height:18,text:p.valid?'Highlight: All = entire channel; Drops = falling faces; Pools = still water':'Cannot build: '+(p.warnings[0]||'invalid geometry')},
            {type:'button',x:24,y:236,width:105,height:24,text:'All',isPressed:waterfallPreviewMode==='all',onClick:function(){waterfallPreviewMode='all';waterfallPreviewOpen();}},
            {type:'button',x:144,y:236,width:105,height:24,text:'Drops',isPressed:waterfallPreviewMode==='drops',onClick:function(){waterfallPreviewMode='drops';waterfallPreviewOpen();}},
            {type:'button',x:264,y:236,width:105,height:24,text:'Pools',isPressed:waterfallPreviewMode==='pools',onClick:function(){waterfallPreviewMode='pools';waterfallPreviewOpen();}},
            {type:'button',x:24,y:267,width:344,height:22,text:'Save waterfall settings to test case',onClick:function(){
                if(generationInProgress||waterfallWizardBusy||waterfallWizardStarting)return;
                try{
                    var data=getNamedRiverTestData();
                    if(!riverActiveTestName||!data.cases[riverActiveTestName]){
                        statusText='Save Test Data on the River tab first.';refreshWindow();return;
                    }
                    var fixture=data.cases[riverActiveTestName];
                    fixture.waterfallSettings=waterfallCaptureTestSettings();
                    data.cases[riverActiveTestName]=fixture;
                    context.sharedStorage.set(RIVER_NAMED_TESTS_KEY,data);
                    waterfallTestCaseProfile=JSON.parse(JSON.stringify(fixture.waterfallSettings));
                    waterfallTestCaseActive=true;
                    log('NAMED TEST DATA WATERFALL SETTINGS SAVED: '+riverActiveTestName+'; '+fixture.waterfallSettings.length+' connections.');
                    statusText='Waterfall settings saved to "'+riverActiveTestName+'"; overrides remain editable.';
                    refreshWindow();
                }catch(err){statusText='Could not save waterfall settings: '+String(err);refreshWindow();}
            }},
            {type:'label',name:'waterfallProgressLabel',x:24,y:297,width:350,height:18,
                text:waterfallWizardBusy||waterfallWizardStarting?'Preparing waterfall...':'Ready to build'},
            {type:'button',name:'waterfallSkipAction',x:15,y:266,width:119,height:24,text:'Skip this one',isDisabled:waterfallWizardBusy||waterfallWizardStarting,onClick:function(){waterfallWizardNext('skipped');}},
            {type:'button',name:'waterfallBuildAction',x:150,y:266,width:224,height:24,text:waterfallWizardBusy||waterfallWizardStarting?'Building...':(waterfallTerrainFaultLocked?'Build locked':'Build waterfall & next'),isDisabled:waterfallWizardBusy||waterfallWizardStarting||waterfallTerrainFaultLocked||!p.valid,onClick:waterfallWizardBuild}
        ]};
    // Wizard layout: save at 267, status at 296, actions at 321.
    // Churn is a global Waterfall-tab option, not a per-fall control.
    uiArgs.height=359;
    uiArgs.widgets[uiArgs.widgets.length-3].y=296; // progress label
    uiArgs.widgets[uiArgs.widgets.length-2].y=321; // skip
    uiArgs.widgets[uiArgs.widgets.length-1].y=321; // build
    if(oldX!==null&&oldY!==null){uiArgs.x=oldX;uiArgs.y=oldY;}
    ui.openWindow(uiArgs);
    riverWorkflowRememberV09006(ui.getWindow(waterfallPreviewWindowClass));
}

// v0.853: Plan-only underwater seam blending. The river builder's water
// is commonly deeper than the waterfall planner's default 16-Z depth.
// Lower ONLY new, authorized, still-dry waterfall tiles. Existing river
// tiles, external banks, water levels and waterfall scenery are unchanged.
// Propagate a one-base-unit maximum upward ridge from each existing mouth,
// constrained to tiles with the SAME planned water level. This generates
// a gradual underwater transition without additional GameActions.
function waterfallBlendUnderwaterNewBeds(changed) {
    var byKey={},queue=[],head=0,adjusted=0,maxDelta=0,seedCount=0;
    var dirs=[[1,0],[-1,0],[0,1],[0,-1]],i,d;
    for(i=0;i<changed.length;i++)byKey[changed[i].x+','+changed[i].y]=changed[i];
    for(i=0;i<changed.length;i++){
        var tile=changed[i];
        for(d=0;d<dirs.length;d++){
            var nx=tile.x+dirs[d][0],ny=tile.y+dirs[d][1],nk=nx+','+ny;
            if(byKey[nk])continue;
            var existing=getSurface(nx,ny);
            if(!existing || existing.waterHeight!==tile.newWater || existing.slope!==0)continue;
            // Never copy a suspect exposed surface or an excessively deep
            // terrain height into the waterfall planning model.
            var limit=Math.max(2,worldZToBaseHeight(tile.newWater)-12);
            if(existing.baseHeight<limit || existing.baseHeight>=worldZToBaseHeight(tile.newWater))continue;
            var target=Math.max(limit,existing.baseHeight+1);
            if(tile.newBase>target){tile.newBase=target;queue.push(tile);seedCount++;}
        }
    }
    // Monotonic relaxation; each update lowers a bed by at least one unit.
    // No new tile is admitted during the walk. A finite depth bound ensures
    // this cannot loop indefinitely even when two mouths have different beds.
    while(head<queue.length){
        var from=queue[head++];
        for(d=0;d<dirs.length;d++){
            var next=byKey[(from.x+dirs[d][0])+','+(from.y+dirs[d][1])];
            if(!next||next.newWater!==from.newWater)continue;
            var floor=Math.max(2,worldZToBaseHeight(next.newWater)-12);
            var target=Math.max(floor,from.newBase+1);
            if(next.newBase>target){next.newBase=target;queue.push(next);}
        }
    }
    for(i=0;i<changed.length;i++){
        // Preserve original target for diagnostic consistency and audit.
        var item=changed[i];
        if(item.newBase!==item.unblendedBase){
            adjusted++;maxDelta=Math.max(maxDelta,item.unblendedBase-item.newBase);
        }
    }
    log('WATERFALL UNDERWATER BLEND: '+adjusted+' new water tiles deepened; '+
        seedCount+' existing-mouth contacts; maximum lowering='+maxDelta+
        ' base units; no existing riverbed or water level modified.');
}

// v0.858: Only touch existing underwater riverbed cells at the SAME water
// level as newly constructed pool cells. This is intentionally conservative:
// do not alter cliffs, dry banks, occupied tiles, or any tile outside the
// explicitly authorized water corridor. Existing wet cells are considered
// only when they directly meet a new pool tile and a deeper wet neighbor.
function waterfallPlanExistingSeamCorrections(changed,authorized){
    var t0=Date.now(),result=[],seen={},newTiles={},dirs=[[1,0],[-1,0],[0,1],[0,-1]];
    for(var i=0;i<changed.length;i++)newTiles[changed[i].x+','+changed[i].y]=changed[i];
    for(i=0;i<changed.length;i++){
        var source=changed[i];
        for(var d=0;d<4;d++){
            var x=source.x+dirs[d][0],y=source.y+dirs[d][1],key=x+','+y;
            if(seen[key]||newTiles[key]||!authorized[key])continue;
            seen[key]=true;
            var tile=map.getTile(x,y),surface=getSurface(x,y);
            if(!tile||tile.numElements!==1||!surface||surface.slope!==0||
                surface.waterHeight!==source.newWater||!riverIsOwnedSurface(surface))continue;
            var target=surface.baseHeight;
            // Find an existing deep reference at the same water level, or
            // the newly planned bed on the other side of this shallow ridge.
            for(var j=0;j<4;j++){
                var nx=x+dirs[j][0],ny=y+dirs[j][1],nkey=nx+','+ny;
                if(!authorized[nkey])continue;
                var nNew=newTiles[nkey],neighbor=nNew?null:getSurface(nx,ny);
                if(nNew&&nNew.newWater===source.newWater)target=Math.min(target,nNew.newBase+1);
                else if(neighbor&&neighbor.waterHeight===source.newWater&&neighbor.slope===0&&
                    riverIsOwnedSurface(neighbor))target=Math.min(target,neighbor.baseHeight+1);
            }
            // Keep at least one full 8-Z terrain unit below the water.
            target=Math.min(surface.baseHeight,Math.max(2,worldZToBaseHeight(source.newWater)-2,target));
            // Avoid broad regrading: no more than two height units per tile.
            target=Math.max(target,surface.baseHeight-2);
            if(target<surface.baseHeight)result.push({x:x,y:y,surface:surface,
                oldBase:surface.baseHeight,oldSlope:0,oldWater:source.newWater,
                newBase:target,newWater:source.newWater,existingWet:true});
        }
    }
    log('UNDERWATER SMOOTHING PLAN: '+result.length+' existing wet seam tiles; '+
        'planning='+Math.max(0,Date.now()-t0)+'ms; water levels unchanged.');
    return result;
}


// v0.859: Convert the characteristic flat 16/15/14 pool-bed staircase
// into a slope *during planning*, not by retrospectively modifying terrain.
// The v0.853 blending pass can create a one-base-unit-height middle tile;
// RCT2's ordinary two-corner slope spans TWO such units. Therefore the
// middle tile needs base=14 with two raised corners at 16, not flat base=15.
//
// All elevations and water levels come from the complete virtual plan first.
// We never infer target heights from the partly constructed map. This is
// deliberately conservative: only a straight transition between TWO FLAT,
// SAME-WATER neighboring beds exactly two base units apart is eligible.
// Drop-face rows, different-water interfaces, dry banks, off-footprint and
// unowned land are not modified. Shared corner heights are checked against
// other candidate transitions before any action is issued.
// v0.867: Admit the immediately adjoining, already-wet river mouth to the
// same-water corner solver. v0.867 treated it as an immutable wall, so a
// mathematically smooth connection was often impossible. Only flat,
// unoccupied, owned, explicitly painted mouth cells touching a planned
// pool/approach/runout are admitted; surrounding river remains unchanged.
function waterfallPlanWetMouthParticipation(changed,authorized){
    var existing={},added=[],dirs=[[1,0],[-1,0],[0,1],[0,-1]];
    for(var i=0;i<changed.length;i++)existing[changed[i].x+','+changed[i].y]=true;
    var initial=changed.slice();
    for(i=0;i<initial.length;i++){
        var t=initial[i];
        if(t.rowType!=='pool'&&t.rowType!=='approach'&&t.rowType!=='runout')continue;
        for(var d=0;d<4;d++){
            var x=t.x+dirs[d][0],y=t.y+dirs[d][1],k=x+','+y;
            if(existing[k]||!authorized[k])continue;
            var tile=map.getTile(x,y),surface=getSurface(x,y);
            if(!tile||tile.numElements!==1||!surface||!riverIsOwnedSurface(surface)||
                surface.slope!==0||surface.waterHeight!==t.newWater||
                surface.waterHeight<=0||surface.baseHeight>=worldZToBaseHeight(t.newWater)-1)continue;
            // The source river mouth is part of the same actual water surface.
            // No new water is created here, and the original surface is
            // captured so the action phase can read back the exact result.
            existing[k]=true;
            added.push({x:x,y:y,surface:surface,oldBase:surface.baseHeight,
                oldSlope:0,oldWater:surface.waterHeight,
                newBase:surface.baseHeight,unblendedBase:surface.baseHeight,
                newWater:surface.waterHeight,rowType:'mouth',existingWet:true});
        }
    }
    for(i=0;i<added.length;i++)changed.push(added[i]);
    log('WATERFALL MOUTH PARTICIPATION v0.867: '+added.length+
        ' existing, same-water, selected mouth cells included in transition solve; '+
        'no other existing river cells admitted.');
}

// v0.864: Connected underwater terrain planner. Solve a *neighborhood* of
// planned pool cells as one corner-height constraint system. In contrast to
// v0.861's isolated middle-row proposal, this permits adjacent planned pool
// cells to slope too. Original river, dry land, different-water drop faces,
// and outside-corridor tiles are immutable boundary constraints.
// All edits are planned before the first landsetheight action.
function waterfallPlanPoolCornerTransitions(changed, authorized, usePhysicalCorners) {
    // v0.867: Solve one complete same-water pool domain at a time. No
    // special 16/15/14 seed and no patch radius. Dry land, drops, and the
    // existing unmodified river are fixed; only already-approved terrain
    // construction cells may be changed. Plan before landsetheight executes.
    var t0=Date.now(),dirs=[[-1,0],[1,0],[0,-1],[0,1]];
    // v0.9013: Correct physical N/E/S/W corner pairs for the NEW
    // shore-anchored singular plan. Keep the legacy options untouched for
    // existing stepped-waterfall builders until separately regression-tested.
    var bits=usePhysicalCorners?[4,8,1,2]:[2,4,8,1];
    var edges=usePhysicalCorners?
        [{a:[0,1],b:[3,2]}, {a:[3,2],b:[0,1]},
         {a:[0,3],b:[1,2]}, {a:[1,2],b:[0,3]}]:
        [{a:[0,3],b:[1,2]}, {a:[1,2],b:[0,3]},
         {a:[0,1],b:[3,2]}, {a:[3,2],b:[0,1]}];
    var key=function(x,y){return x+','+y;},byKey={},visited={};
    var eligibleCount=0,slopedCount=0,groups=0,improved=0,unresolved=0;
    var examples=[],diagnostics=[],mouthReshaped=0;
    for(var i=0;i<changed.length;i++){
        var v=changed[i];
        v.newSlope=0;v.cornerTransition=false;
        byKey[key(v.x,v.y)]=v;
    }
    function eligible(t){
        return !!t && authorized[key(t.x,t.y)] &&
            (t.rowType==='pool'||t.rowType==='approach'||
             t.rowType==='runout'||t.rowType==='mouth'||t.existingWet===true);
    }
    function surfaceOption(x,y){
        var t=byKey[key(x,y)];
        if(t)return {base:t.newBase,slope:t.newSlope||0,water:t.newWater};
        var s=getSurface(x,y);
        return s?{base:s.baseHeight,slope:s.slope,water:s.waterHeight}:null;
    }
    function corner(o,k){return o.base+((o.slope&bits[k])?2:0);}
    function mismatch(a,b,dir){
        var e=edges[dir];
        var q=corner(a,e.a[0])-corner(b,e.b[0]);
        var r=corner(a,e.a[1])-corner(b,e.b[1]);
        return q*q+r*r;
    }
    function domain(t){
        var out=[{base:t.newBase,slope:0,penalty:0}];
        var h=t.newBase,wetBase=worldZToBaseHeight(t.newWater),seen={};
        var mouthPenalty=t.rowType==='mouth'?10:0;
        // Flat one-unit adjustments let a longer shallow seam bridge an
        // odd-height strip; without these, two adjacent height-15 cells
        // between 16 and 14 could not reach a consistent solution.
        for(var fd=-1;fd<=1;fd+=2){
            var flat=h+fd;
            if(flat>=2&&flat<wetBase&&flat<=254 && (flat&1)===0)
                out.push({base:flat,slope:0,penalty:5.5+mouthPenalty});
        }
        for(var delta=-2;delta<=1;delta++){
            var base=h+delta;
            if(base<2||base>254||base>=wetBase||(base&1))continue;
            // Limit construction to the already authorized bed, with at
            // least one base unit of water above the highest corner.
            for(var mask=1;mask<15;mask++){
                if(mask===5||mask===10)continue; // avoid saddle shapes
                if(base+2>=wetBase||base+2>254)continue;
                var o={base:base,slope:mask},deviation=0;
                for(var k=0;k<4;k++){
                    var d=corner(o,k)-h;deviation+=d*d;
                }
                // The original flat is preferred unless smoothing actual
                // neighboring wet edges justifies changing it.
                var penalty=2+deviation*0.9+mouthPenalty;
                if((mask===3||mask===6||mask===9||mask===12))penalty-=0.6;
                o.penalty=penalty;
                var sig=base+':'+mask;
                if(!seen[sig]){out.push(o);seen[sig]=true;}
            }
        }
        return out;
    }
    for(i=0;i<changed.length;i++){
        var start=changed[i],startKey=key(start.x,start.y);
        if(!eligible(start)||visited[startKey])continue;
        var water=start.newWater,queue=[start],cells={},order=[];
        visited[startKey]=true;
        for(var head=0;head<queue.length;head++){
            var cur=queue[head],ck=key(cur.x,cur.y);
            cells[ck]=cur;order.push(cur);
            for(var d=0;d<4;d++){
                var nx=cur.x+dirs[d][0],ny=cur.y+dirs[d][1],nk=key(nx,ny),n=byKey[nk];
                if(n&&eligible(n)&&n.newWater===water&&!visited[nk]){
                    visited[nk]=true;queue.push(n);
                }
            }
        }
        groups++;eligibleCount+=order.length;
        // All cells in this wet domain are optimized simultaneously. The
        // state includes the full component, not an arbitrary radius cap.
        var states={},options={},links={},baseStates={};
        for(var ci=0;ci<order.length;ci++){
            var tile=order[ci],k=key(tile.x,tile.y);
            var initial={base:tile.newBase,slope:0,penalty:0};
            options[k]=domain(tile);
            states[k]=initial;baseStates[k]=initial;
            links[k]=[];
            for(d=0;d<4;d++){
                nx=tile.x+dirs[d][0];ny=tile.y+dirs[d][1];nk=key(nx,ny);
                var other=surfaceOption(nx,ny);
                if(!other||other.water!==water)continue;
                // Never regrade dry land or an existing river tile just to
                // satisfy a slope. Such tiles are immutable constraints.
                links[k].push({key:nk,dir:d,fixed:!cells[nk]?other:null});
            }
        }
        function localCost(k,o,state){
            var cost=o.penalty,L=links[k];
            for(var li=0;li<L.length;li++){
                var link=L[li],other=link.fixed||state[link.key];
                if(!other)continue;
                // Fixed river beds must remain fixed; mismatches at their
                // contacts are counted and discouraged, not silently
                // discarded by an all-or-nothing patch rejection.
                cost+=12*mismatch(o,other,link.dir);
            }
            return cost;
        }
        function objective(state){
            var val=0,err=0;
            for(var z=0;z<order.length;z++){
                var id=key(order[z].x,order[z].y),o=state[id];
                val+=o.penalty;
                var L=links[id];
                for(var j=0;j<L.length;j++){
                    var link=L[j],other=link.fixed||state[link.key];
                    if(!other)continue;
                    // Each mutable/mutable edge counted once.
                    if(!link.fixed && id>link.key)continue;
                    var m=mismatch(o,other,link.dir);
                    err+=m;val+=12*m;
                }
            }
            return {energy:val,mismatch:err};
        }
        var original=objective(states);
        var best=null,bestEnergy=original.energy;
        // Deterministic multi-start search prevents the flat start from
        // trapping the whole component in its first local minimum.
        for(var pass=0;pass<4;pass++){
            var trial={};
            for(ci=0;ci<order.length;ci++){
                tile=order[ci];k=key(tile.x,tile.y);
                trial[k]=baseStates[k];
            }
            if(pass>0){
                // Seed a *whole* channel cross-section at once. A one-cell
                // improvement can be uphill in cost even when a two-cell
                // ramp + flattened approach eliminates a staircase.
                for(ci=0;ci<order.length;ci++){
                    tile=order[ci];k=key(tile.x,tile.y);
                    var h0=tile.newBase,seedChoice=null;
                    // Look for high-to-low gradients in either axis. This
                    // does not require the exact 16/15/14 pattern.
                    for(var ax=0;ax<2&&!seedChoice;ax++){
                        var dirA=ax*2,dirB=dirA+1;
                        var aSurf=surfaceOption(tile.x+dirs[dirA][0],tile.y+dirs[dirA][1]);
                        var bSurf=surfaceOption(tile.x+dirs[dirB][0],tile.y+dirs[dirB][1]);
                        if(!aSurf||!bSurf||aSurf.water!==water||bSurf.water!==water)continue;
                        var hi=aSurf.base> bSurf.base?dirA:dirB;
                        var high=Math.max(aSurf.base,bSurf.base),low=Math.min(aSurf.base,bSurf.base);
                        if(high<=low||low>h0||high<h0)continue;
                        var edgeMask=bits[edges[hi].a[0]]|bits[edges[hi].a[1]];
                        for(var oix=0;oix<options[k].length;oix++){
                            var opt=options[k][oix];
                            if(opt.slope===edgeMask&&opt.base+2===high&&opt.base===low){
                                seedChoice=opt;break;
                            }
                        }
                        // If the current height is an intermediate shelf
                        // next to a lower floor, seed a modest flat lowering.
                        if(!seedChoice && high===h0&&low===h0-1){
                            for(oix=0;oix<options[k].length;oix++){
                                opt=options[k][oix];
                                if(opt.slope===0&&opt.base===low){seedChoice=opt;break;}
                            }
                        }
                    }
                    if(seedChoice && (pass===1||pass===2&&ci%2===0||pass===3&&ci%2===1))
                        trial[k]=seedChoice;
                }
            }
            var loops=0,changedThisPass=true;
            while(changedThisPass&&loops++<28){
                changedThisPass=false;
                for(var sweep=0;sweep<2;sweep++){
                    for(ci=0;ci<order.length;ci++){
                        var ix=sweep?order.length-ci-1:ci;
                        tile=order[ix];k=key(tile.x,tile.y);
                        var current=trial[k],lowest=localCost(k,current,trial),choice=current;
                        for(oi=0;oi<options[k].length;oi++){
                            op=options[k][oi];cst=localCost(k,op,trial);
                            if(cst<lowest-0.001){lowest=cst;choice=op;}
                        }
                        if(choice!==current){trial[k]=choice;changedThisPass=true;}
                    }
                }
            }
            var summary=objective(trial);
            if(summary.energy<bestEnergy-0.001){bestEnergy=summary.energy;best={};
                for(ci=0;ci<order.length;ci++){
                    tile=order[ci];k=key(tile.x,tile.y);best[k]=trial[k];
                }
            }
        }
        if(best){
            var after=objective(best);
            improved+=Math.max(0,original.mismatch-after.mismatch);
            for(ci=0;ci<order.length;ci++){
                tile=order[ci];k=key(tile.x,tile.y);
                var chosen=best[k];
                if(chosen.slope||chosen.base!==tile.newBase){
                    tile.newBase=chosen.base;tile.newSlope=chosen.slope;
                    tile.cornerTransition=true;slopedCount++;
                    if(tile.rowType==='mouth')mouthReshaped++;
                    if(examples.length<10)examples.push(k+' base='+chosen.base+
                        ' slope=0x'+chosen.slope.toString(16));
                }
            }
            if(diagnostics.length<10)diagnostics.push('group '+groups+' cells='+order.length+
                ' shared-edge mismatch '+original.mismatch+' -> '+after.mismatch);
            unresolved+=after.mismatch;
        }else{
            unresolved+=original.mismatch;
            if(diagnostics.length<10)diagnostics.push('group '+groups+' cells='+order.length+
                ' no safe improvement; remaining mismatch='+original.mismatch);
        }
    }
    log('WATERFALL CONNECTED BED PLAN v0.867: '+slopedCount+' reshaped tiles (including '+mouthReshaped+' existing mouth tiles) in '+groups+
        ' complete wet components ('+eligibleCount+' eligible cells); shared-edge square-error reduced by '+
        improved+'; remaining shared-edge square-error='+unresolved+
        '; planning='+Math.max(0,Date.now()-t0)+'ms. Existing river, drop faces and dry land untouched.');
    if(diagnostics.length)log('WATERFALL CONNECTED BED COMPONENTS: '+diagnostics.join(' | '));
    if(examples.length)log('WATERFALL CONNECTED BED EXAMPLES: '+examples.join(' | '));
    if(unresolved)log('WATERFALL CONNECTED BED LIMIT: some edge discontinuities are constrained by fixed terrain; no unapproved tiles modified.');
    return slopedCount;
}

// v0.9013: A few originally wet lake-mouth riverbed tiles can have a raised
// corner reaching the lake's surface. When the selected river opens that
// shoreline these become visible triangular islands. Only regrade the
// explicitly selected RIVERBED (not the lake bank), within three cardinal
// tiles of a confirmed lower-shoreline waterfall face. No water edits.
function waterfallPlanDownstreamBedSubmergence(changed,plan,authorized){
    if(!plan||!plan.shoreAnchored)return {count:0};
    var stage=plan.stages&&plan.stages[0];
    if(!stage||!stage.tiles||!stage.tiles.length)return {error:'Missing singular waterfall stage.'};
    var low=stage.toZ,waterBase=worldZToBaseHeight(low);
    var bed=getPaintedRiverbedTiles(),scheduled={},candidates=[],dirs=[[-1,0],[1,0],[0,-1],[0,1]];
    var edgeCorners=[[[0,1],[3,2]],[[3,2],[0,1]],[[0,3],[1,2]],[[1,2],[0,3]]];
    function key(x,y){return x+','+y;}
    for(var i=0;i<changed.length;i++)scheduled[key(changed[i].x,changed[i].y)]=changed[i];
    function nearFall(pt){for(var j=0;j<stage.tiles.length;j++)
        if(Math.abs(pt.x-stage.tiles[j].x)+Math.abs(pt.y-stage.tiles[j].y)<=3)return true;
        return false;
    }
    function corner(b,m,c){return rwbWJCorner(b,m,c);}
    var legal=[0,1,2,4,8,3,6,9,12,7,11,13,14];
    for(i=0;i<bed.length;i++){
        var pt=bed[i],id=key(pt.x,pt.y);
        if(!authorized[id]||scheduled[id]||!nearFall(pt))continue;
        var surface=getSurface(pt.x,pt.y),mapTile=map.getTile(pt.x,pt.y);
        if(!surface||surface.waterHeight!==low)continue;
        var high=0;for(var c=0;c<4;c++)high=Math.max(high,corner(surface.baseHeight,surface.slope,c));
        if(high<waterBase)continue;
        if(!mapTile||mapTile.numElements!==1||!riverIsOwnedSurface(surface))
            return {error:'Obstructed raised downstream riverbed tile '+id};
        var choices=[];
        for(var drop=0;drop<=2;drop++){
            var base=surface.baseHeight-drop;
            if(base<2||(base&1))continue;
            for(var m=0;m<legal.length;m++){
                var mask=legal[m],safe=true;
                for(c=0;c<4;c++){
                    var next=corner(base,mask,c),old=corner(surface.baseHeight,surface.slope,c);
                    if(next>=waterBase||next>old){safe=false;break;}
                }
                if(safe)choices.push({base:base,slope:mask});
            }
        }
        if(!choices.length)return {error:'No non-raising submerged terrain profile at '+id};
        candidates.push({x:pt.x,y:pt.y,id:id,oldBase:surface.baseHeight,
            oldSlope:surface.slope,surface:surface,choices:choices});
    }
    if(candidates.length>80)return {error:'Too many downstream exposed tiles ('+candidates.length+').'};
    var chosen={};for(i=0;i<candidates.length;i++)chosen[candidates[i].id]=candidates[i].choices[0];
    function state(x,y){
        var id=key(x,y),opt=chosen[id];if(opt)return opt;
        var c=scheduled[id];if(c)return {base:c.newBase,slope:c.newSlope||0,water:c.newWater};
        var sf=getSurface(x,y);return sf?{base:sf.baseHeight,slope:sf.slope,water:sf.waterHeight}:null;
    }
    function cost(tile,opt){
        var total=0;
        for(var d=0;d<4;d++){
            var x=tile.x+dirs[d][0],y=tile.y+dirs[d][1],n=state(x,y),ns=getSurface(x,y);
            if(!n||!ns||(n.water===undefined?ns.waterHeight:n.water)!==low)continue;
            var ed=edgeCorners[d];
            for(var c=0;c<2;c++){
                var delta=corner(opt.base,opt.slope,ed[0][c])-corner(n.base,n.slope,ed[1][c]);
                total+=16*delta*delta;
            }
        }
        for(var c=0;c<4;c++){
            var delta=corner(tile.oldBase,tile.oldSlope,c)-corner(opt.base,opt.slope,c);
            total+=0.3*delta*delta;
        }
        return total;
    }
    for(var pass=0;pass<5;pass++){
        var improved=false;
        for(var direction=0;direction<2;direction++)for(i=0;i<candidates.length;i++){
            var item=candidates[direction?candidates.length-1-i:i],best=chosen[item.id],score=cost(item,best);
            for(var j=0;j<item.choices.length;j++){
                var cand=item.choices[j],candidateCost=cost(item,cand);
                if(candidateCost<score-0.00001){score=candidateCost;best=cand;}
            }
            if(chosen[item.id]!==best){chosen[item.id]=best;improved=true;}
        }
        if(!improved)break;
    }
    var examples=[];
    for(i=0;i<candidates.length;i++){
        var tile=candidates[i],best=chosen[tile.id];
        changed.push({x:tile.x,y:tile.y,surface:tile.surface,
            oldBase:tile.oldBase,oldSlope:tile.oldSlope,oldWater:low,
            newBase:best.base,newSlope:best.slope,newWater:low,
            cornerTransition:true,existingWet:true,downstreamBed:true,rowType:'downstream-bed'});
        if(examples.length<8)examples.push(tile.id+' '+tile.oldBase+'/0x'+tile.oldSlope.toString(16)+
            ' -> '+best.base+'/0x'+best.slope.toString(16));
    }
    log('WATERFALL DOWNSTREAM BED: '+candidates.length+
        ' originally wet raised selected riverbed crests submerged; water unchanged; '+examples.join(' | '));
    return {count:candidates.length};
}

// v0.9017: Even base heights require up to two base units (one 16-Z land
// step) at wet/dry bank joins to submerge the previously odd-height tips.
// v0.9015: Remove waterline-height triangular land tips immediately beside a
// constructed singular waterfall. This is NOT a global lake-bank flatten.
// Only already-wet, owned, painted water-corridor tiles touching the newly
// built approach/drop at the SAME water level are eligible. No original
// water height or dry-bank terrain is touched. All proposed edits are cut-only.
function waterfallPlanNearLipWaterlineTips(changed,plan,authorized){
    if(!plan||!plan.shoreAnchored||!plan.rows||!plan.rows.length)return {count:0};
    var key=function(x,y){return x+','+y;};
    var dirs=[[-1,0],[1,0],[0,-1],[0,1]];
    var edgeCorners=[[[0,1],[3,2]],[[3,2],[0,1]],[[0,3],[1,2]],[[1,2],[0,3]]];
    var legal=[0,1,2,4,8,3,6,9,12,7,11,13,14];
    var staged={},wetSources={},i,j,d,c;
    for(i=0;i<changed.length;i++)staged[key(changed[i].x,changed[i].y)]=changed[i];
    for(i=0;i<plan.rows.length;i++){
        var row=plan.rows[i],w=row.type==='drop'?row.toZ:row.waterZ;
        for(j=0;j<row.tiles.length;j++){
            var pt=row.tiles[j];wetSources[key(pt.x,pt.y)]=w;
        }
    }
    function corner(b,m,n){return rwbWJCorner(b,m,n);}
    var targets=[],skipped=0,near=0,examples=[];
    Object.keys(wetSources).forEach(function(sourceId){
        var xy=sourceId.split(','),x=+xy[0],y=+xy[1],w=wetSources[sourceId];
        for(var a=0;a<4;a++){
            var nx=x+dirs[a][0],ny=y+dirs[a][1],id=key(nx,ny);
            if(!authorized[id]||staged[id]||wetSources[id])continue;
            var tile=map.getTile(nx,ny),sf=getSurface(nx,ny);
            if(!tile||tile.numElements!==1||!sf||sf.waterHeight!==w||!riverIsOwnedSurface(sf))continue;
            var old=[0,1,2,3].map(function(q){return corner(sf.baseHeight,sf.slope,q);});
            if(Math.max.apply(Math,old)<worldZToBaseHeight(w))continue;
            if(targets.some(function(t){return t.id===id;}))continue;
            near++;
            var choices=[];
            for(var drop=0;drop<=2;drop++){
                var base=sf.baseHeight-drop;if(base<2||(base&1))continue;
                for(var lm=0;lm<legal.length;lm++){
                    var mask=legal[lm],heights=[0,1,2,3].map(function(q){return corner(base,mask,q);});
                    if(Math.max.apply(Math,heights)>=worldZToBaseHeight(w))continue;
                    var raises=false;for(var cr=0;cr<4;cr++)if(heights[cr]>old[cr])raises=true;
                    if(raises)continue;
                    // Adjacent dry ground remains immutable. Limit any submerged
                    // shoreline recession to a single 8-Z base step, with
                    // no newly severe wet/dry shared-edge discontinuity.
                    // Underwater wet/wet edges are optimized below.
                    var safe=true;
                    for(var dir=0;dir<4&&safe;dir++){
                        var xx=nx+dirs[dir][0],yy=ny+dirs[dir][1],nk=key(xx,yy),ns=getSurface(xx,yy);
                        // Planned waterfall tiles are currently dry on the live
                        // map, but will be WET when this action runs. Compare
                        // against the virtual completion, not the old surface.
                        if(!ns||(staged[nk]?staged[nk].newWater:ns.waterHeight)>0)continue;
                        var e=edgeCorners[dir];
                        for(var v=0;v<2;v++){
                            var cv=corner(ns.baseHeight,ns.slope,e[1][v]);
                            var beforeGap=Math.abs(old[e[0][v]]-cv),afterGap=Math.abs(heights[e[0][v]]-cv);
                            // v0.9017: Up to one full 16-Z land step (two
                            // base units) is necessary to avoid odd heights
                            // while keeping the wet lip below the waterline.
                            // The neighboring dry bank remains untouched.
                            if(afterGap>Math.max(2,beforeGap)||afterGap-beforeGap>2){safe=false;break;}
                        }
                    }
                    if(safe)choices.push({base:base,slope:mask,heights:heights});
                }
            }
            if(!choices.length){skipped++;continue;}
            targets.push({x:nx,y:ny,id:id,sf:sf,w:w,old:old,choices:choices});
        }
    });
    // Strict safety budget. No automatic spreading to arbitrary lake banks.
    if(targets.length>32)return {error:'Waterfall lip would modify '+targets.length+' wet bank tiles (maximum 32).'};
    var states={},tById={};for(i=0;i<targets.length;i++)tById[targets[i].id]=targets[i];
    function state(x,y){
        var id=key(x,y),choice=states[id];if(choice)return {base:choice.base,slope:choice.slope,water:tById[id].w};
        var item=staged[id];if(item)return {base:item.newBase,slope:item.newSlope||0,water:item.newWater};
        var s=getSurface(x,y);return s?{base:s.baseHeight,slope:s.slope,water:s.waterHeight}:null;
    }
    function cost(tile,opt){
        var sum=0;
        for(var dir=0;dir<4;dir++){
            var nx=tile.x+dirs[dir][0],ny=tile.y+dirs[dir][1],n=state(nx,ny);
            if(!n||n.water!==tile.w)continue; // Preserve deliberate waterfall drops.
            var e=edgeCorners[dir];
            for(var v=0;v<2;v++){
                var diff=opt.heights[e[0][v]]-corner(n.base,n.slope,e[1][v]);
                sum+=16*diff*diff;
            }
        }
        for(var c=0;c<4;c++){
            var change=tile.old[c]-opt.heights[c];sum+=0.6*change*change;
        }
        return sum;
    }
    // Small, bounded coordinate descent; all candidate options already have
    // valid slopes, preserved water, no corner raises, and capped dry edges.
    for(i=0;i<targets.length;i++){
        var tile=targets[i],best=null,bestCost=Infinity;
        for(j=0;j<tile.choices.length;j++){
            var opt=tile.choices[j],sc=cost(tile,opt);
            if(sc<bestCost){bestCost=sc;best=opt;}
        }
        states[tile.id]=best;
    }
    for(var pass=0;pass<6;pass++){
        var altered=false;
        for(var sweep=0;sweep<2;sweep++)for(i=0;i<targets.length;i++){
            tile=targets[sweep?targets.length-i-1:i];best=states[tile.id];bestCost=cost(tile,best);
            for(j=0;j<tile.choices.length;j++){
                opt=tile.choices[j];sc=cost(tile,opt);
                if(sc<bestCost-0.00001){bestCost=sc;best=opt;}
            }
            if(best!==states[tile.id]){states[tile.id]=best;altered=true;}
        }
        if(!altered)break;
    }
    for(i=0;i<targets.length;i++){
        tile=targets[i];opt=states[tile.id];
        changed.push({x:tile.x,y:tile.y,surface:tile.sf,
            oldBase:tile.sf.baseHeight,oldSlope:tile.sf.slope,oldWater:tile.w,
            newBase:opt.base,newSlope:opt.slope,newWater:tile.w,
            cornerTransition:true,existingWet:true,rowType:'lip-tip'});
        if(examples.length<12)examples.push(tile.id+' '+tile.sf.baseHeight+'/0x'+tile.sf.slope.toString(16)+
            ' -> '+opt.base+'/0x'+opt.slope.toString(16));
    }
    log('WATERFALL WATERLINE TIPS v0.9015: '+targets.length+'/'+near+
        ' near-lip wet crests submerged, '+skipped+' held at immutable dry banks; '+
        'existing water unchanged, dry shoreline recession capped at one full land step (two base units); '+examples.join(' | '));
    return {count:targets.length,held:skipped};
}

// v0.9017: Final, selected-footprint-only terrain repair. Generate several
// coordinated legal-slope proposals and select only whole groups whose final
// shared edges are NO WORSE than the fully finished v0.9015 plan.
// No tile's water, the waterfall faces, any scenery, or unselected terrain may
// change. The strict edge guard applies to wet, dry, and shoreline joins.
function waterfallPlanFinalGuardedCorners(changed,plan,authorized){
    if(!plan || !plan.shoreAnchored || !plan.dropTiles || !plan.dropTiles.length)return {count:0};
    var T=Date.now(),key=function(x,y){return x+','+y;};
    var dirs=[[1,0],[-1,0],[0,-1],[0,1]];
    var pairs=[[[3,2],[0,1]],[[0,1],[3,2]],[[0,3],[1,2]],[[1,2],[0,3]]];
    var legal=[0,1,2,4,8,3,6,9,12,7,11,13,14];
    var drop={},staged={},i,j,k,d;
    for(i=0;i<plan.dropTiles.length;i++)drop[key(plan.dropTiles[i].x,plan.dropTiles[i].y)]=true;
    for(i=0;i<changed.length;i++)staged[key(changed[i].x,changed[i].y)]=changed[i];
    function physical(b,s){return [0,1,2,3].map(function(c){return rwbWJCorner(b,s||0,c);});}
    function current(x,y){
        var id=key(x,y),t=staged[id];
        if(t)return {x:x,y:y,base:t.newBase,slope:t.newSlope||0,water:t.newWater,source:t.surface,
            originalBase:t.oldBase,originalSlope:t.oldSlope||0,staged:t};
        var s=getSurface(x,y);
        return s?{x:x,y:y,base:s.baseHeight,slope:s.slope||0,water:s.waterHeight,
            originalBase:s.baseHeight,originalSlope:s.slope||0,source:s,staged:null}:null;
    }
    var nodes=[],byId={},outsideDryCandidates=0;
    // v0.9064: Permit only a tightly bounded dry shoulder directly next
    // to selected, newly wetted mouth tiles. Never authorize outside wet
    // tiles, waterfall faces, or remote hillsides.
    function permittedDryShoulder(x,y,cur){
        if(!cur||cur.water!==0||outsideDryCandidates>=8)return false;
        var lipNear=false;
        for(var n=0;n<plan.dropTiles.length;n++)
            if(Math.abs(plan.dropTiles[n].x-x)+Math.abs(plan.dropTiles[n].y-y)<=3)
                {lipNear=true;break;}
        if(!lipNear)return false;
        for(var a=0;a<4;a++){
            var xx=x+dirs[a][0],yy=y+dirs[a][1],id=key(xx,yy);
            if(!authorized[id])continue;
            var wet=staged[id];
            if(wet&&wet.newWater>0)return true;
        }
        return false;
    }

    // Include the underwater bed AND the adjoining selected dry bank: a
    // wet-only optimizer cannot repair their common corners. Limit to seven
    // Manhattan steps from an actual waterfall face, with a hard tile cap.
    for(i=0;i<plan.dropTiles.length;i++){
        var lip=plan.dropTiles[i];
        for(var dx=-7;dx<=7;dx++)for(var dy=-7;dy<=7;dy++){
            if(Math.abs(dx)+Math.abs(dy)>7)continue;
            var x=lip.x+dx,y=lip.y+dy,id=key(x,y);
            if(byId[id] || drop[id] || !isInsideMap(x,y))continue;
            var isOutside=!authorized[id];
            if(isOutside&&!permittedDryShoulder(x,y,current(x,y)))continue;
            var t=map.getTile(x,y),s=getSurface(x,y),cur=current(x,y);
            if(!t||t.numElements!==1||!s||!riverIsOwnedSurface(s)||!cur)continue;
            // Do not admit an unrelated dry plateau. Every dry candidate must
            // border a staged, selected water-bearing reach within two tiles.
            if(cur.water===0){
                var nearWet=false;
                for(var rx=-2;rx<=2&&!nearWet;rx++)for(var ry=-2;ry<=2;ry++){
                    if(Math.abs(rx)+Math.abs(ry)>2)continue;
                    var n=staged[key(x+rx,y+ry)];
                    if(n&&n.newWater>0)nearWet=true;
                    else {var w=getSurface(x+rx,y+ry);if(w&&w.waterHeight>0)nearWet=true;}
                }
                if(!nearWet)continue;
            }
            var orig=physical(cur.originalBase,cur.originalSlope);
            var pre=physical(cur.base,cur.slope),options=[{base:cur.base,slope:cur.slope,c:pre,dist:0}],seen={};
            seen[cur.base+','+cur.slope]=true;
            for(var delta=(cur.water===0?-8:-4);delta<=2;delta++){
                var nb=cur.base+delta;
                if(nb<2||nb>254||(nb&1))continue;
                for(var mi=0;mi<legal.length;mi++){
                    var mask=legal[mi],sig=nb+','+mask;
                    if(seen[sig])continue;
                    var cc=physical(nb,mask),valid=true,dist=0;
                    for(var cr=0;cr<4;cr++){
                        if(cc[cr]>orig[cr]){valid=false;break;}
                        if(Math.abs(cc[cr]-pre[cr])>(cur.water===0?8:4)){valid=false;break;}
                        dist+=(cc[cr]-pre[cr])*(cc[cr]-pre[cr]);
                    }
                    if(!valid || cur.water>0 && Math.max.apply(Math,cc)*8>=cur.water)continue;
                    seen[sig]=true;
                    options.push({base:nb,slope:mask,c:cc,dist:dist});
                }
            }
            if(options.length<2)continue;
            var node={x:x,y:y,id:id,cur:cur,options:options,choice:0};
            byId[id]=node;nodes.push(node);
            if(isOutside)outsideDryCandidates++;
        }
    }
    log("WATERFALL SHORE SHOULDER CANDIDATES: "+outsideDryCandidates+" exterior dry tiles, "+nodes.filter(function(n){return n.cur.water===0;}).length+" total dry candidates");
    if(nodes.length>160){
        log('WATERFALL FINAL GEOMETRY v0.9017: held '+nodes.length+' candidate tiles (160-tile safety cap).');
        return {count:0,held:'area-cap'};
    }
    nodes.sort(function(a,b){return a.y-b.y || a.x-b.x;});
    for(i=0;i<nodes.length;i++)nodes[i].index=i;
    function snapshot(x,y){
        var n=byId[key(x,y)];if(n)return n;
        var s=current(x,y);
        return s?{x:x,y:y,index:-1,cur:s,options:[{base:s.base,slope:s.slope,c:physical(s.base,s.slope),dist:0}]}:null;
    }
    var edges=[],adj=[];
    for(i=0;i<nodes.length;i++)adj[i]=[];
    // Every edge touched by a proposed tile must be audited, including
    // unmodified dry bank tiles. Different-water edges are deliberate water
    // level boundaries and never used to drive an adjustment.
    var unique={};
    for(i=0;i<nodes.length;i++)for(d=0;d<4;d++){
        var tile=nodes[i],nx=tile.x+dirs[d][0],ny=tile.y+dirs[d][1],other=snapshot(nx,ny);
        if(!other)continue;
        // Across waterfall faces, each physical boundary corner must stay
        // exactly where the preceding construction pass put it.
        var eid=key(Math.min(tile.x,nx),Math.min(tile.y,ny))+'|'+key(Math.max(tile.x,nx),Math.max(tile.y,ny));
        if(unique[eid])continue;unique[eid]=true;
        var left=tile,right=other,dir=d;
        var ePair=pairs[dir];
        if(d===1||d===2){left=other;right=tile;dir=d===1?0:3;ePair=pairs[dir];}
        var ca=left.options[0].c,cb=right.options[0].c;
        var z0=Math.abs(ca[ePair[0][0]]-cb[ePair[1][0]])+
            Math.abs(ca[ePair[0][1]]-cb[ePair[1][1]]);
        var m0=Math.max(Math.abs(ca[ePair[0][0]]-cb[ePair[1][0]]),
            Math.abs(ca[ePair[0][1]]-cb[ePair[1][1]]));
        var cat=(drop[key(tile.x,tile.y)]||drop[key(nx,ny)])&&tile.cur.water!==other.cur.water?'face':
            left.cur.water>0&&left.cur.water===right.cur.water?'wet':
            left.cur.water===0&&right.cur.water===0?'dry':
            left.cur.water>0&&right.cur.water>0?'drop':'shore';
        var e={a:left,b:right,pair:ePair,baseline:z0,max0:m0,cat:cat};
        var ei=edges.length;edges.push(e);
        if(left.index>=0)adj[left.index].push(ei);
        if(right.index>=0)adj[right.index].push(ei);
    }
    function mismatch(e,u,v){
        var a=e.a.options[u].c,b=e.b.options[v].c,p=e.pair;
        var a0=Math.abs(a[p[0][0]]-b[p[1][0]]),a1=Math.abs(a[p[0][1]]-b[p[1][1]]);
        var unchanged=a[p[0][0]]===e.a.options[0].c[p[0][0]] &&
            a[p[0][1]]===e.a.options[0].c[p[0][1]] &&
            b[p[1][0]]===e.b.options[0].c[p[1][0]] &&
            b[p[1][1]]===e.b.options[0].c[p[1][1]];
        return {amount:a0+a1,square:a0*a0+a1*a1,max:Math.max(a0,a1),unchanged:unchanged};
    }
    // Every option and physical corner is immutable during this solve.
    // Precompute the exact integer scores once for each ordered edge pair.
    // The independent final audit continues to calculate mismatch directly.
    for(var ei=0;ei<edges.length;ei++){
        var ee=edges[ei],cols=ee.b.options.length,rows=ee.a.options.length;
        ee.scoreCols=cols;ee.squareScores=new Float64Array(rows*cols);
        ee.guardCosts=new Float64Array(rows*cols);
        var ew=ee.cat==='wet'?20:ee.cat==='shore'?2:ee.cat==='drop'?0:ee.cat==='face'?0:1;
        for(var aa=0;aa<rows;aa++)for(var bb=0;bb<cols;bb++){
            var mm=mismatch(ee,aa,bb),idx=aa*cols+bb;
            ee.squareScores[idx]=mm.square;
            ee.guardCosts[idx]=(mm.amount>ee.baseline || mm.max>Math.max(2,ee.max0) || ee.cat==='face'&&!mm.unchanged)
                ?Infinity:ew*(mm.amount-ee.baseline);
        }
    }
    var rng=9016;function rand(){rng=(rng*1664525+1013904223)>>>0;return (rng>>>0)/4294967296;}
    var weights=[{wet:14,shore:1.4,dry:1.4,drop:16,face:100},{wet:24,shore:0.7,dry:2,drop:16,face:100},
        {wet:8,shore:3,dry:2,drop:16,face:100},{wet:20,shore:1.5,dry:4,drop:16,face:100}];
    var best=null,bestScore=0,proposed=0;
    function audit(selection){
        var score=0,worse=0,ww0=0,ww1=0,sh0=0,sh1=0;
        for(var ei=0;ei<edges.length;ei++){
            var e=edges[ei],a=e.a.index>=0?selection[e.a.index]:0,
                b=e.b.index>=0?selection[e.b.index]:0,m=mismatch(e,a,b);
            if(m.amount>e.baseline || m.max>Math.max(2,e.max0) || e.cat==='face'&&!m.unchanged)worse++;
            var w=e.cat==='wet'?20:e.cat==='shore'?2:e.cat==='drop'?0:e.cat==='face'?0:1;
            score+=w*(m.amount-e.baseline);
            if(e.cat==='wet'){ww0+=e.baseline;ww1+=m.amount;}
            if(e.cat==='shore'){sh0+=e.baseline;sh1+=m.amount;}
        }
        for(var ai=0;ai<nodes.length;ai++)if(selection[ai])score+=0.35+0.06*nodes[ai].options[selection[ai]].dist;
        return {score:score,worse:worse,wetBefore:ww0,wetAfter:ww1,shoreBefore:sh0,shoreAfter:sh1};
    }
    function local(tile,state,weights){
        var val=0,i0=tile.index,u=state[i0],opt=tile.options[u];
        val+=0.3*opt.dist+(u?0.7:0);
        for(var z=0;z<adj[i0].length;z++){
            var e=edges[adj[i0][z]],ia=e.a.index,ib=e.b.index;
            var a=ia>=0?state[ia]:0,b=ib>=0?state[ib]:0;
            val+=weights[e.cat]*e.squareScores[a*e.scoreCols+b];
        }
        return val;
    }
    var zero=[];for(i=0;i<nodes.length;i++)zero.push(0);
    for(var wi=0;wi<weights.length;wi++)for(var seed=0;seed<5;seed++){
        var state=zero.slice(),cfg=weights[wi];
        if(seed){ // Seed coordinated transitions; retain the best legal shape
            // even when one isolated tile would initially look worse.
            for(i=0;i<Math.min(30,nodes.length);i++){
                var v=Math.floor(rand()*nodes.length),c=nodes[v].options.length;
                state[v]=Math.floor(rand()*Math.min(c,12));
            }
        }
        for(var pass=0;pass<7;pass++){
            var moves=0;
            for(var sweep=0;sweep<2;sweep++)for(i=0;i<nodes.length;i++){
                var n=nodes[sweep?nodes.length-1-i:i],bi=n.index,old=state[bi],winner=old,
                    low=local(n,state,cfg);
                for(j=0;j<n.options.length;j++){
                    if(j===old)continue;
                    state[bi]=j;var score=local(n,state,cfg);
                    if(score+0.0001<low){low=score;winner=j;}
                }
                state[bi]=winner;if(winner!==old)moves++;
            }
            if(!moves)break;
        }
        var changedNodes=[];
        for(i=0;i<nodes.length;i++)if(state[i])changedNodes.push(i);
        proposed=Math.max(proposed,changedNodes.length);
        if(changedNodes.length===0)continue;
        // Optimize coherent candidate GROUPS. A single tile cannot change
        // when its three neighbors must move simultaneously to keep all the
        // originally aligned edges intact.
        var nodeSet={},visited={},groups=[];
        changedNodes.forEach(function(index){nodeSet[index]=true;});
        for(i=0;i<changedNodes.length;i++){
            var index=changedNodes[i];if(visited[index])continue;
            var queue=[index],group=[];visited[index]=true;
            for(var q=0;q<queue.length;q++){
                var ix=queue[q],t=nodes[ix];group.push(ix);
                for(d=0;d<4;d++){
                    var v=byId[key(t.x+dirs[d][0],t.y+dirs[d][1])];
                    if(v&&nodeSet[v.index]&&!visited[v.index]){visited[v.index]=true;queue.push(v.index);}
                }
            }
            groups.push(group);
        }
        var selected=zero.slice();
        for(var gi=0;gi<groups.length;gi++){
            var group=groups[gi],order=group.slice();
            if(order.length>25){
                // A very large proposal is outside the bounded search; keep
                // its terrain completely unchanged rather than half-apply it.
                continue;
            }
            order.sort(function(a,b){return nodes[a].y-nodes[b].y||nodes[a].x-nodes[b].x;});
            var positions={};for(i=0;i<order.length;i++)positions[order[i]]=i;
            var states=[{mask:0,cost:0}],limit=240;
            for(var step=0;step<order.length;step++){
                var ix=order[step],next=[];
                for(var si=0;si<states.length;si++)for(var bit=0;bit<=1;bit++){
                    var s0=states[si],sum=s0.cost,valid=true;
                    for(var jj=0;jj<adj[ix].length;jj++){
                        var e=edges[adj[ix][jj]],other=e.a.index===ix?e.b.index:e.a.index;
                        if(other>=0 && positions[other]!==undefined && positions[other]>step)continue;
                        var otherBit=other>=0&&positions[other]!==undefined &&
                            (s0.mask & (1<<positions[other]))?1:0;
                        var a=e.a.index===ix?bit:e.a.index===other?otherBit:0,
                            b=e.b.index===ix?bit:e.b.index===other?otherBit:0;
                        var ca=a?state[e.a.index]:0,cb=b?state[e.b.index]:0;
                        var ec=e.guardCosts[ca*e.scoreCols+cb];
                        if(ec===Infinity){valid=false;break;}
                        sum+=ec;
                    }
                    if(!valid)continue;
                    if(bit)sum+=0.35+0.06*nodes[ix].options[state[ix]].dist;
                    next.push({mask:s0.mask|(bit?(1<<step):0),cost:sum});
                }
                next.sort(function(a,b){return a.cost-b.cost || a.mask-b.mask;});
                states=next.slice(0,limit);
                if(!states.length)break;
            }
            if(!states.length||states[0].cost>=-0.01)continue;
            var winner=states[0].mask;
            for(i=0;i<order.length;i++)if(winner&(1<<i))selected[order[i]]=state[order[i]];
        }
        var quality=audit(selected);
        if(quality.worse!==0||quality.score>=bestScore-0.01)continue;
        bestScore=quality.score;best=selected;
    }
    if(!best){
        log('WATERFALL FINAL GEOMETRY v0.9017: no verified non-worsening solution; original v0.9015 terrain retained ('+
            nodes.length+' candidates, '+edges.length+' audited edges; '+Math.max(0,Date.now()-T)+'ms).');
        return {count:0,verified:true};
    }
    // Final, complete audit before making even one change. This also guards
    // against grouping/beam-search implementation errors.
    var checked=audit(best);if(checked.worse || checked.score>=-0.01)return {error:'Final shared-edge audit rejected terrain repair.'};
    var edited=0,up=0,dry=0,outsideDryEdited=0;
    for(i=0;i<nodes.length;i++){
        var n=nodes[i],p=best[i];if(!p)continue;
        var opt=n.options[p],item=n.cur.staged;
        if(!item){
            item={x:n.x,y:n.y,surface:n.cur.source,oldBase:n.cur.originalBase,
                oldSlope:n.cur.originalSlope,oldWater:n.cur.water,
                newBase:opt.base,newSlope:opt.slope,newWater:n.cur.water,
                existingWet:n.cur.water>0,rowType:'final-safe-bank'};
            changed.push(item);staged[n.id]=item;
        }else{item.newBase=opt.base;item.newSlope=opt.slope;}
        item.cornerTransition=true;edited++;
        if(n.cur.water===0)dry++;
        if(!authorized[n.id])outsideDryEdited++;
        for(j=0;j<4;j++)if(opt.c[j]>n.options[0].c[j])up++;
    }
    log('WATERFALL FINAL GEOMETRY v0.9017: '+edited+' guarded terrain tiles ('+dry+
        ' dry bank, '+up+' restored corners, '+outsideDryEdited+' bounded exterior dry shoulders), '+proposed+' coordinated proposal cells; '+
        'same-water edge error '+checked.wetBefore+' -> '+checked.wetAfter+', shoreline error '+
        checked.shoreBefore+' -> '+checked.shoreAfter+', newly worsened edges=0; '+
        nodes.length+' eligible tiles / '+edges.length+' audited edges; '+Math.max(0,Date.now()-T)+'ms.');
    return {count:edited,wetBefore:checked.wetBefore,wetAfter:checked.wetAfter,
        shoreBefore:checked.shoreBefore,shoreAfter:checked.shoreAfter,verified:true};
}

// v0.9018: Work-window acknowledgement must precede expensive layout and
// corner planning; the original builder is intentionally retained as the core.
// A short next-tick dispatch lets the UI paint before synchronous planning.
function waterfallWizardProgress(phase,detail){
    riverWorkUpdate(phase,detail);
    try{
        var w=ui.getWindow(waterfallPreviewWindowClass);
        var label=w&&w.findWidget('waterfallProgressLabel');
        if(label&&detail)label.text=detail;
    }catch(_ignored){}
}
function waterfallWizardSetControlsBusy(busy){
    try{
        var w=ui.getWindow(waterfallPreviewWindowClass);
        if(!w)return;
        var build=w.findWidget('waterfallBuildAction');
        if(build){
            build.isDisabled=busy||waterfallTerrainFaultLocked;
            build.text=busy?'Building...':(waterfallTerrainFaultLocked?'Build locked':'Build waterfall & next');
            // A held-down button should never be the only progress feedback.
            // Some older OpenRCT2 builds expose this as a read-only field.
            try{build.isPressed=false;}catch(_ignored){}
        }
        var skip=w.findWidget('waterfallSkipAction');if(skip)skip.isDisabled=busy;
        var label=w.findWidget('waterfallProgressLabel');
        if(label)label.text=busy?'Starting waterfall construction...':
            (waterfallTerrainFaultLocked?'Construction blocked — see Diagnostic Log':'Ready to build');
    }catch(e){log('WATERFALL UI feedback: '+String(e));}
}

// v0.9050: Global waterfall churn option and corrected wizard layout.\n// v0.9049: Optional base-of-waterfall churn; decorative actions never alter terrain.
var waterfallChurnEnabled=true;
var RWB_CHURN_NAME="_waterfall_churn_river_rapids";
var RWB_CHURN_RIDE_TYPE=24, RWB_CHURN_TRACK_TYPE=113, RWB_CHURN_INVISIBLE=54;
function waterfallChurnAtBase(plan,candidate,done){
    if(!waterfallChurnEnabled){done("disabled");return;}
    var positions={}, ordered=[];
    // Each falling face is recorded on the LOWER tile, with an edge pointing
    // back to the upper river. 0/2 => X-axis flow (track dir 1);
    // 1/3 => Y-axis flow (track dir 0).
    for(var i=0;i<plan.stages.length;i++){
        var stage=plan.stages[i];if(stage.type!=="drop")continue;
        for(var j=0;j<stage.tiles.length;j++){
            var t=stage.tiles[j],edges=t.edges||[t.edge];
            if(edges.length===1&&edges[0]===undefined){
                var g=candidate.geometry,forward=g.lowerMouth.long>=g.upperMouth.long;
                edges=[g.axis==="x"?(forward?0:2):(forward?3:1)];
            }
            for(var k=0;k<edges.length;k++){
                var e=edges[k];
                if(e!==0&&e!==1&&e!==2&&e!==3)continue;
                var key=t.x+","+t.y,entry=positions[key];
                if(!entry){entry={x:t.x,y:t.y,waterZ:stage.toZ,votes:[0,0],edges:[],dropHeight:stage.fromZ-stage.toZ};positions[key]=entry;ordered.push(entry);}
                entry.votes[e===0||e===2?1:0]++;
                entry.edges.push(e);
                entry.dropHeight=Math.max(entry.dropHeight,stage.fromZ-stage.toZ);
            }
        }
    }
    if(!ordered.length){done("no falling faces");return;}
    // Authoritative lower-water lip tiles, before any visual expansions.
    var actualLip=ordered.slice(),actualLipKeys={};
    for(var li=0;li<actualLip.length;li++)
        actualLipKeys[actualLip[li].x+","+actualLip[li].y]=true;
    // v0.9054: Include diagonal upper-water contacts at a turning lip.
    // Fill missing lower-water corner tiles at a turn in the falling lip.
    // A corner must touch two existing churn tiles at right angles and
    // border higher water on its other side. This prevents decorating
    // ordinary pool edges or arbitrarily widening the falls.
    var seeds=ordered.slice(),cornerCandidates={};
    var dirs=[[1,0],[-1,0],[0,1],[0,-1]];
    for(var ci=0;ci<seeds.length;ci++){
        var base=seeds[ci];
        for(var di=0;di<4;di++){
            var cx=base.x+dirs[di][0],cy=base.y+dirs[di][1],ck=cx+","+cy;
            if(positions[ck]||cornerCandidates[ck])continue;
            var surface=getSurface(cx,cy);
            if(!surface||surface.waterHeight<=0)continue;
            var nearX=0,nearY=0,neighbors=[];
            for(var nd=0;nd<4;nd++){
                var np=positions[(cx+dirs[nd][0])+","+(cy+dirs[nd][1])];
                if(!np)continue;
                if(nd<2)nearX++;else nearY++;
                neighbors.push(np);
            }
            if(!nearX||!nearY)continue;
            // At a zig-zag corner the upper lip may touch the missing
            // lower-water tile only diagonally. Requiring a cardinally
            // adjacent upper-water tile excluded exactly those bends.
            var higher=false;
            for(var hx=-1;hx<=1&&!higher;hx++)for(var hy=-1;hy<=1;hy++){
                if(hx===0&&hy===0)continue;
                var hs=getSurface(cx+hx,cy+hy);
                if(hs&&hs.waterHeight>surface.waterHeight){higher=true;break;}
            }
            if(!higher)continue;
            var v=[0,0];
            for(var nv=0;nv<neighbors.length;nv++){
                v[0]+=neighbors[nv].votes[0];v[1]+=neighbors[nv].votes[1];
            }
            cornerCandidates[ck]={x:cx,y:cy,waterZ:surface.waterHeight,
                votes:v,edges:[],cornerFill:true,
                dropHeight:Math.max.apply(null,neighbors.map(function(n){return n.dropHeight||0;}))};
        }
    }
    Object.keys(cornerCandidates).forEach(function(key){
        var p=cornerCandidates[key];positions[key]=p;ordered.push(p);
        log("CHURN CORNER FILL candidate "+p.x+","+p.y+" waterZ="+p.waterZ);
    });
    // v0.9055: Extend churn one tile past the ends of the falling lip.
    // This is a bounded visual end-cap, not another waterfall face. Build
    // candidates from the ORIGINAL lip and confirmed corner fills only;
    // never extend from an extension, so this cannot spread indefinitely.
    // Never grow an end-cap from an inferred corner: that was allowing
    // decorative expansion to propagate two tiles beyond a real face.
    var capSeeds=actualLip.slice(),endCaps={};
    for(var capi=0;capi<capSeeds.length;capi++){
        var lip=capSeeds[capi];
        var axis=lip.votes[1]>lip.votes[0]?1:0;
        // Move ALONG the lip, perpendicular to downstream flow.
        var laterals=axis===1?[[0,-1],[0,1]]:[[-1,0],[1,0]];
        for(var side=0;side<laterals.length;side++){
            var delta=laterals[side],xx=lip.x+delta[0],yy=lip.y+delta[1];
            var capKey=xx+","+yy;
            if(positions[capKey]||endCaps[capKey])continue;
            var water=getSurface(xx,yy),baseWater=getSurface(lip.x,lip.y);
            if(!water||!baseWater||water.waterHeight<=0||
                water.waterHeight!==baseWater.waterHeight)continue;
            // Only cap a true terminal: the candidate has exactly one
            // lip neighbor along this lateral axis.
            var opposite=positions[(xx+delta[0])+","+(yy+delta[1])];
            if(opposite)continue;
            // A nearby upper pool or falling lip is required, so this
            // doesn't put churn along unrelated lake shorelines.
            var nearUpper=false;
            for(var dx=-2;dx<=2&&!nearUpper;dx++){
                for(var dy=-2;dy<=2;dy++){
                    if(Math.max(Math.abs(dx),Math.abs(dy))>2)continue;
                    var upper=getSurface(xx+dx,yy+dy);
                    if(upper&&upper.waterHeight>water.waterHeight){
                        nearUpper=true;break;
                    }
                }
            }
            if(!nearUpper)continue;
            endCaps[capKey]={x:xx,y:yy,waterZ:water.waterHeight,
                votes:lip.votes.slice(),edges:[],endCap:true,
                dropHeight:lip.dropHeight||0};
        }
    }
    Object.keys(endCaps).forEach(function(key){
        var cap=endCaps[key];positions[key]=cap;ordered.push(cap);
        log("CHURN END CAP "+cap.x+","+cap.y+" waterZ="+cap.waterZ);
    });
    // v0.9053: A drop taller than three waterfall scenery objects (>96 world Z)
    // receives one additional churn row downstream. Preserve the original
    // first row and corner fills; do not expand laterally into shore tiles.
    // A second row may grow from an actual face or a verified corner,
    // but NEVER from an end cap (which is already a lateral extension).
    var firstRow=ordered.filter(function(p){return !p.endCap;}), secondRow={};
    var edgeSteps={0:[1,0],1:[0,-1],2:[-1,0],3:[0,1]};
    for(var si=0;si<firstRow.length;si++){
        var source=firstRow[si];
        if(!(source.dropHeight>3*WATERFALL_SCENERY_HEIGHT))continue;
        var lower=getSurface(source.x,source.y);
        if(!lower||lower.waterHeight<=0)continue;
        var targetZ=lower.waterHeight;
        // Find the upper-water direction at the actual lip, then extend
        // away from it. If a lip edge is unavailable (corner fill), infer
        // from a directly adjacent higher-water tile instead.
        var ups=[];
        for(var ue=0;ue<4;ue++){
            var step=edgeSteps[ue],adj=getSurface(source.x+step[0],source.y+step[1]);
            if(adj&&adj.waterHeight>targetZ)ups.push(ue);
        }
        if(!ups.length){
            for(var ee=0;ee<source.edges.length;ee++){
                var e=source.edges[ee];if(edgeSteps[e])ups.push(e);
            }
        }
        var selected=null,selectedScore=-1;
        for(var ui=0;ui<ups.length;ui++){
            var u=edgeSteps[ups[ui]],nx=source.x-u[0],ny=source.y-u[1];
            var key=nx+','+ny,wet=getSurface(nx,ny);
            if(!wet||wet.waterHeight!==targetZ||positions[key])continue;
            // Prefer directions consistent with the local waterfall face.
            var score=source.edges.indexOf(ups[ui])>=0?2:1;
            if(score>selectedScore){selectedScore=score;selected={x:nx,y:ny,key:key};}
        }
        if(!selected)continue;
        var extra=secondRow[selected.key];
        if(!extra){extra={x:selected.x,y:selected.y,waterZ:targetZ,
            votes:[0,0],edges:[],secondRow:true,dropHeight:source.dropHeight};
            secondRow[selected.key]=extra;}
        extra.votes[0]+=source.votes[0];extra.votes[1]+=source.votes[1];
    }
    Object.keys(secondRow).forEach(function(key){
        var extra=secondRow[key];positions[key]=extra;ordered.push(extra);
        log('CHURN SECOND ROW '+extra.x+','+extra.y+' dropZ='+extra.dropHeight);
    });
    // v0.9056 hard boundary: a churn tile must touch a REAL waterfall
    // wall scenery tile, including diagonal corner contact. The former
    // "near higher water within two tiles" test was only a heuristic and
    // could extend churn beyond the waterfall itself.
    var waterfallObj=waterfallResolveObject();
    if(waterfallObj.error){
        log("CHURN SKIPPED: cannot verify waterfall scenery: "+waterfallObj.error);
        done("waterfall scenery unavailable");return;
    }
    function touchesWaterfallScenery(p){
        for(var xx=p.x-1;xx<=p.x+1;xx++){
            for(var yy=p.y-1;yy<=p.y+1;yy++){
                var tile=map.getTile(xx,yy);
                if(!tile)continue;
                for(var ei=0;ei<tile.numElements;ei++){
                    var el=tile.getElement(ei);
                    if(el&&el.type==="wall"&&el.object===waterfallObj.index){
                        // A wall from a different vertical waterfall stage
                        // must not qualify churn in this lower pool.
                        var bottom=p.waterZ;
                        var top=bottom+(p.dropHeight||0);
                        if(el.baseZ>=bottom-32 && el.baseZ<=top+32)
                            return true;
                    }
                }
            }
        }
        return false;
    }
    // v0.9068: Unified candidate planning. Terminal corners are included before
    // orientation/elevation finalization, so every candidate uses the same path.
    // Repair only a one-tile terminal corner notch. The full
    // eight-neighbor wall scan in v0.9065 overfilled the pool. A notch
    // requires an original falling-face tile on a cardinal side AND an
    // independently validated corner-fill tile on a diagonal. It must
    // touch upper water, and each original lip endpoint may contribute at
    // most one such extra tile. No new candidate can seed another.
    var terminalAdds=0,terminalUsed={};
    var terminalCandidates=[];
    for(var ti=0;ti<actualLip.length;ti++){
        var lip=actualLip[ti],cardinalLip=0;
        for(var di=0;di<4;di++)
            if(actualLipKeys[(lip.x+dirs[di][0])+","+(lip.y+dirs[di][1])])cardinalLip++;
        if(cardinalLip>1)continue;
        for(var di=0;di<4;di++){
            var x=lip.x+dirs[di][0],y=lip.y+dirs[di][1],k=x+","+y;
            if(positions[k]||!isInsideMap(x,y))continue;
            var surf=getSurface(x,y);
            if(!surf||surf.waterHeight!==lip.waterZ||surf.waterHeight<=0)continue;
            var diagonalCorner=false,higher=false;
            for(var dx=-1;dx<=1;dx++)for(var dy=-1;dy<=1;dy++){
                if(dx&&dy&&cornerCandidates[(x+dx)+","+(y+dy)])diagonalCorner=true;
                if(!dx&&!dy)continue;
                var near=getSurface(x+dx,y+dy);
                if(near&&near.waterHeight>surf.waterHeight)higher=true;
            }
            if(!diagonalCorner||!higher)continue;
            var p={x:x,y:y,waterZ:lip.waterZ,
                votes:lip.votes.slice(),edges:[],dropHeight:lip.dropHeight||0,
                terminalNotch:true};
            if(!touchesWaterfallScenery(p))continue;
            terminalCandidates.push({lip:lip,key:k,p:p});
        }
    }
    // Deterministic ordering and one completion per original endpoint.
    terminalCandidates.sort(function(a,b){return a.lip.x-b.lip.x||a.lip.y-b.lip.y||a.p.x-b.p.x||a.p.y-b.p.y;});
    for(var ci=0;ci<terminalCandidates.length;ci++){
        var t=terminalCandidates[ci],lk=t.lip.x+","+t.lip.y;
        if(terminalUsed[lk]||positions[t.key])continue;
        terminalUsed[lk]=true;
        positions[t.key]=t.p;ordered.push(t.p);terminalAdds++;
        log("CHURN TERMINAL NOTCH candidate "+t.key+" waterZ="+t.p.waterZ);
    }
    log("CHURN TERMINAL NOTCH SCAN: "+terminalCandidates.length+
        " candidates, "+terminalAdds+" selected");
    log("CHURN CANDIDATE PLAN: "+ordered.length+" tiles, including "+terminalAdds+" terminal notches; finalizing height and direction together.");
    // Corner tiles can have two perpendicular falling edges. Prefer the
    // dominant orientation among neighboring faces (local flow).
    for(var a=0;a<ordered.length;a++){
        var p=ordered[a],v=p.votes.slice();
        for(var b=0;b<ordered.length;b++){
            var q=ordered[b];
            if(q===p||Math.abs(q.x-p.x)+Math.abs(q.y-p.y)>2)continue;
            v[0]+=q.votes[0];v[1]+=q.votes[1];
        }
        p.direction=v[1]>v[0]?1:v[0]>v[1]?0:(p.votes[1]>p.votes[0]?1:0);
        // Confirm final water height after the terrain construction.
        var surf=getSurface(p.x,p.y);
        p.z=(surf&&surf.waterHeight>0?surf.waterHeight:p.waterZ)-16;
    }
    if(typeof cheats==="undefined"||!cheats.disableClearanceChecks){
        log("CHURN SKIPPED: Disable Clearance Checks is required.");done("clearance cheat off");return;
    }
    try{cheats.allowSpecialColourSchemes=true;}catch(e){
        log("CHURN SKIPPED: special colors unavailable: "+e);done("color cheat unavailable");return;
    }
    function ok(r){return r&&(r.error===0||r.error==="none");}
    function existing(){
        var rides=map.rides||[];
        for(var r=0;r<rides.length;r++)if(rides[r]&&rides[r].name===RWB_CHURN_NAME)return rides[r];
        return null;
    }
    function hasTrack(p,id){
        var tile=map.getTile(p.x,p.y);
        if(!tile||!tile.elements)return false;
        for(var n=0;n<tile.elements.length;n++){
            var el=tile.elements[n];
            if(el.type==="track"&&el.ride===id&&el.trackType===RWB_CHURN_TRACK_TYPE)return true;
        }
        return false;
    }
    function colors(id,callback){
        // Set the actual ride Main color scheme (index 0), including supports.
        var t=0;
        function step(){
            if(t===3){
                var ride=map.getRide(id),c=ride&&ride.colourSchemes&&ride.colourSchemes[0];
                var valid=!!c&&c.main===54&&c.additional===54&&c.supports===54;
                log("CHURN ride #"+id+" Main scheme "+(c?c.main+"/"+c.additional+"/"+c.supports:"unavailable")+
                    (valid?" verified":" NOT VERIFIED"));
                callback(valid);return;
            }
            var type=t++;
            try{context.executeAction("ridesetappearance",
                {ride:id,type:type,value:RWB_CHURN_INVISIBLE,index:0},function(res){
                    if(!ok(res)){log("CHURN color failed: "+JSON.stringify(res));callback(false);return;}
                    step();
                });}catch(e){log("CHURN color exception "+e);callback(false);}
        }
        step();
    }
    var proximityRejected=0;
    ordered=ordered.filter(function(p){
        if(p.endCap){
            var adjacentRealLip=false;
            for(var ddx=-1;ddx<=1&&!adjacentRealLip;ddx++)
                for(var ddy=-1;ddy<=1;ddy++)
                    if(actualLipKeys[(p.x+ddx)+","+(p.y+ddy)]){
                        adjacentRealLip=true;break;
                    }
            if(!adjacentRealLip){
                proximityRejected++;
                log("CHURN END CAP REJECT "+p.x+","+p.y+" (no original falling face touching)");
                return false;
            }
        }
        if(touchesWaterfallScenery(p))return true;
        proximityRejected++;
        log("CHURN PROXIMITY REJECT "+p.x+","+p.y+
            " (no waterfall wall scenery in touching 3x3 tiles)");
        return false;
    });
    log("CHURN SCENERY ADJACENCY: accepted="+ordered.length+
        ", rejected="+proximityRejected);
    if(!ordered.length){done("no churn tiles touching waterfall scenery");return;}
    function place(id,isNew){
        var at=0,placed=0,skipped=0,failed=0;
        function finish(){
            colors(id,function(valid){
                var summary="placed="+placed+", existing="+skipped+", failed="+failed+
                    ", Main invisible="+valid;
                log("WATERFALL CHURN: "+summary);
                done(summary);
            });
        }
        function next(){
            if(at>=ordered.length){finish();return;}
            var p=ordered[at++];
            // Recheck against the LIVE map immediately before placement:
            // the earlier candidate pass is only a planning filter.
            if(!touchesWaterfallScenery(p)){
                skipped++;
                log("CHURN FINAL BOUNDARY REJECT "+p.x+","+p.y);
                next();return;
            }
            if(p.z<0||hasTrack(p,id)){skipped++;next();return;}
            var args={x:p.x*32,y:p.y*32,z:p.z,direction:p.direction,ride:id,
                trackType:RWB_CHURN_TRACK_TYPE,rideType:RWB_CHURN_RIDE_TYPE,
                brakeSpeed:0,colour:0,seatRotation:0,trackPlaceFlags:0,isFromTrackDesign:false};
            try{context.queryAction("trackplace",args,function(q){
                if(!ok(q)){failed++;log("CHURN REJECTED "+p.x+","+p.y+" Z="+p.z+" dir="+p.direction+" "+JSON.stringify(q));next();return;}
                context.executeAction("trackplace",args,function(r){
                    if(ok(r)&&hasTrack(p,id)){placed++;log("CHURN PLACED "+p.x+","+p.y+" Z="+p.z+" dir="+p.direction);}
                    else{failed++;log("CHURN FAILED "+p.x+","+p.y+" "+JSON.stringify(r));}
                    next();
                });
            });}catch(e){failed++;log("CHURN EXCEPTION "+p.x+","+p.y+" "+e);next();}
        }
        // Name immediately after creation so later waterfalls can reuse it.
        if(isNew){
            context.executeAction("ridesetname",{ride:id,name:RWB_CHURN_NAME},function(r){
                if(!ok(r))log("CHURN WARNING: naming failed "+JSON.stringify(r));
                next();
            });
        }else next();
    }
    function ready(id,isNew){
        colors(id,function(valid){
            if(!valid){done("ride color verification failed");return;}
            place(id,isNew);
        });
    }
    var found=existing();
    if(found){
        if(found.type!==RWB_CHURN_RIDE_TYPE&&found.type!=="river_rapids"){
            log("CHURN SKIPPED: dedicated name belongs to another ride type.");
            done("ride name collision");return;
        }
        ready(found.id,false);return;
    }
    var objects=context.getAllObjects("ride")||[],slot=null;
    for(var oi=0;oi<objects.length&&slot===null;oi++){
        var o=objects[oi];if(!o)continue;
        var types=o.rideType||o.type;
        if(!Array.isArray(types))types=[types];
        if(types.indexOf(RWB_CHURN_RIDE_TYPE)>=0||types.indexOf("river_rapids")>=0)
            slot=o.index===undefined?oi:o.index;
    }
    if(slot===null){log("CHURN SKIPPED: River Rapids object not loaded.");done("no ride object");return;}
    var createArgs={rideType:RWB_CHURN_RIDE_TYPE,rideObject:slot,entranceObject:0,
        colour1:0,colour2:0,inspectionInterval:2};
    try{context.queryAction("ridecreate",createArgs,function(q){
        if(!ok(q)){log("CHURN ride query rejected "+JSON.stringify(q));done("ride query failed");return;}
        context.executeAction("ridecreate",createArgs,function(r){
            if(!ok(r)){log("CHURN ride create failed "+JSON.stringify(r));done("ride create failed");return;}
            var id=r.ride===undefined?r.rideId:r.ride;
            if(id===undefined||id===null){done("no ride ID returned");return;}
            ready(id,true);
        });
    });}catch(e){log("CHURN ride exception "+e);done("ride exception");}
}

function waterfallWizardBuild(){
    var clickedAt=Date.now();
    if(waterfallWizardStarting||waterfallWizardBusy||waterfallBuildBusy||generationInProgress)return;
    if(waterfallTerrainFaultLocked){
        statusText='Waterfall construction LOCKED after a terrain fault. Reload the original park and plugin.';
        log('WATERFALL BUILD BLOCKED: prior terrain fault.');refreshWindow();return;
    }
    waterfallWizardStarting=true;
    var ordinal=waterfallWizardIndex+1,perf={ordinal:ordinal,click:clickedAt};
    waterfallWizardSetControlsBusy(true);
    var started=Date.now();perf.controlsMs=started-clickedAt;
    riverWorkShow('Building waterfall '+ordinal+' of '+riverWaterfallCandidates.length);
    waterfallWizardProgress(null,'Analyzing layout and source water');
    perf.workUiMs=Date.now()-started;
    log('WATERFALL START ACKNOWLEDGED #'+ordinal+': preparing geometry (UI redraw before planning); click controls='+perf.controlsMs+'ms; work UI='+perf.workUiMs+'ms.');
    perf.queuedAt=Date.now();
    context.setTimeout(function(){
        perf.timerWaitMs=Date.now()-perf.queuedAt;
        try{
            waterfallWizardProgress('Preparing waterfall','Calculating terrain and corner layout');
            // The pending-click guard is needed only until this UI tick;
            // synchronous test/game callbacks may finish construction before
            // the dispatcher itself returns.
            waterfallWizardStarting=false;
            waterfallWizardBuildCore(perf);
        }catch(e){
            var building=waterfallWizardBusy||waterfallBuildBusy;
            if(building)waterfallTerrainFaultLocked=true; // do not retry after an uncertain build state
            log('WATERFALL BUILD EXCEPTION #'+ordinal+': '+String(e));
            statusText=building?'Waterfall stopped: reload park and plugin before retrying.':
                'Waterfall preparation failed; no terrain construction started.';
            waterfallWizardBusy=false;waterfallBuildBusy=false;
            refreshWindow();
        }finally{
            waterfallWizardStarting=false;
            if(!waterfallWizardBusy&&!waterfallBuildBusy){
                // Synchronous callbacks can finish the last waterfall inside
                // this dispatcher. Keep the completion message up until its
                // own dismissal timer, instead of closing it immediately.
                if(riverWorkPhase!=='Waterfall construction complete!')riverWorkClose();
                waterfallWizardSetControlsBusy(false);
            }else log('WATERFALL BUILD DISPATCH #'+ordinal+': terrain actions started after '+
                Math.max(0,Date.now()-started)+'ms of preparation.');
        }
    },40);
}
function waterfallWizardBuildCore(perf){
    perf=perf||{ordinal:waterfallWizardIndex+1,click:Date.now()};
    perf.coreAt=Date.now();
    if(waterfallTerrainFaultLocked){
        statusText='Waterfall construction LOCKED after a terrain fault. Reload the original park and plugin.';
        log('WATERFALL BUILD BLOCKED: prior terrain fault. Reload original park and plugin.');refreshWindow();return;
    }
    if(waterfallWizardBusy||waterfallBuildBusy||generationInProgress)return;
    waterfallWizardProgress('Analyzing waterfall','Checking the selected waterfall layout');
    var planAt=Date.now(),c=riverWaterfallCandidates[waterfallWizardIndex],p=waterfallWizardPlan();
    perf.planMs=Date.now()-planAt;
    var logAt=Date.now();waterfallWizardLog(p);perf.planLogMs=Date.now()-logAt;
    if(p&&p.directWet)log('WATERFALL DIRECT SPILLOVER: existing wet cliff edge, scenery only; no terrain or water modifications planned.');
    if(!p||!p.valid){statusText='Waterfall layout invalid; no changes made.';refreshWindow();return;}
    if(c.waterJoinShoreline&&(!p.shoreAnchored||!p.dropTiles.length||!p.allTiles.length)){
        statusText='Water-join waterfall incomplete; no changes made.';
        log('WATERFALL PREFLIGHT BLOCKED: shoreline water-join must construct the complete lower-lake connection.');
        refreshWindow();return;
    }
    if(p.directWet&&p.rows.length){statusText='Unsafe wet-edge plan; no changes made.';refreshWindow();return;}
    
    if(typeof network!=='undefined'&&network.mode!=='none'){
        statusText='Waterfall build requires single-player mode.';refreshWindow();return;
    }
    if(typeof cheats==='undefined'||cheats.disableClearanceChecks!==true){
        statusText='Enable Disable Clearance Checks in OpenRCT2 Cheats first.';
        log('WATERFALL BUILD BLOCKED: Disable Clearance Checks is required.');refreshWindow();return;
    }
    var obj=waterfallResolveObject();if(obj.error){statusText=obj.error;log('WATERFALL BUILD BLOCKED: '+obj.error);refreshWindow();return;}
    waterfallWizardProgress('Preparing waterfall','Planning water, terrain and corner repairs');
    var changed=[],jobs=[],seen={},errors=[];
    // Defense in depth: preview authorization is not a construction permit.
    var authorized=waterfallGetWaterCorridor();
    var axis=c.geometry.axis,sign=c.geometry.lowerMouth.long>=c.geometry.upperMouth.long?1:-1;
    var edge=axis==='x'?(sign>0?0:2):(sign>0?3:1);
    // Do a COMPLETE preflight before touching terrain or water.
    for(var i=0;i<p.rows.length;i++){
        var row=p.rows[i],waterZ=row.type==='drop'?row.toZ:row.waterZ;
        if(!isValidWaterWorldZ(waterZ)){errors.push('Water must be on a 16-Z grid: '+waterZ);continue;}
        for(var j=0;j<row.tiles.length;j++){
            var pt=row.tiles[j],id=pt.x+','+pt.y;
            if(seen[id]){errors.push('Duplicate planned tile '+id);continue;}
            seen[id]=true;
            if(!authorized[id]){errors.push('UNSELECTED tile '+id+' outside river footprint; construction blocked');continue;}
            var tile=map.getTile(pt.x,pt.y),surface=getSurface(pt.x,pt.y);
            if(!tile||tile.numElements!==1||!surface||surface.waterHeight>0){errors.push('Occupied or wet tile '+id);continue;}
            // v0.867: Match the river's actual configured water-column depth.
            // The old fixed 16-Z pool bed was one water increment too
            // shallow in Test Case 01 (waterLevel=2), leaving an
            // underwater shelf at every river/pool connection.
            var targetBase=worldZToBaseHeight(waterZ-waterLevel*WATER_SURFACE_STEP_Z);
            if(!isFinite(targetBase)||targetBase!==Math.floor(targetBase)||targetBase<2||targetBase>254){
                errors.push('Unsafe target base height '+targetBase+' at '+id);continue;
            }
            // Hard cap limits a malformed layout to no more than 40 baseHeight units per tile.
            if(Math.abs(targetBase-surface.baseHeight)>40){
                errors.push('Implausible change at '+id+': base '+surface.baseHeight+' -> '+targetBase);continue;
            }
            changed.push({x:pt.x,y:pt.y,surface:surface,oldBase:surface.baseHeight,oldSlope:surface.slope,
                oldWater:surface.waterHeight,newBase:targetBase,unblendedBase:targetBase,newWater:waterZ,
                rowType:row.type,stageIndex:row.stageIndex});
        }
    }
    if(errors.length===0){
        log('WATERFALL BED DEPTH v0.867: using '+waterLevel+' water increments ('+(waterLevel*WATER_SURFACE_STEP_Z)+' world-Z) below each water surface, matching riverbed depth.');
        waterfallBlendUnderwaterNewBeds(changed);
        // Existing-water adjustments are planned only after new-bed blending,
        // and are appended to the same verified terrain execution sequence.
        var seam=waterfallPlanExistingSeamCorrections(changed,authorized);
        for(var si=0;si<seam.length;si++)changed.push(seam[si]);
        waterfallPlanWetMouthParticipation(changed,authorized);
        // All final *flat* target bases are now known. Shape safe, entirely
        // submerged midpoint rows before any landsetheight GameAction.
        waterfallPlanPoolCornerTransitions(changed,authorized,!!p.shoreAnchored);
        waterfallWizardProgress('Preparing waterfall','Reconciling waterfall shoreline corners');
        var downstream=waterfallPlanDownstreamBedSubmergence(changed,p,authorized);
        if(downstream.error)errors.push(downstream.error);
        if(!downstream.error){var tips=waterfallPlanNearLipWaterlineTips(changed,p,authorized);
            if(tips.error)errors.push(tips.error);
            if(!tips.error){var finalRepair=waterfallPlanFinalGuardedCorners(changed,p,authorized);
                if(finalRepair.error)errors.push(finalRepair.error);}}
    }
    // v0.9017: All new shore-anchored terrain uses the standard 16-Z
    // (two base-height unit) grid. The former odd (8-Z) tiles were a
    // solver artifact, not required by the waterfall or water surface.
    if(p.shoreAnchored){
        var oddTerrain=[];
        for(var oi=0;oi<changed.length;oi++){
            var os=changed[oi];if((os.newBase&1)!==0)oddTerrain.push(os.x+','+os.y+'='+os.newBase);
        }
        if(oddTerrain.length){
            errors.push('Odd base height after waterfall terrain finishing: '+oddTerrain.slice(0,12).join(' | '));
        }else log('WATERFALL EVEN-HEIGHT AUDIT v0.9017: '+changed.length+
            ' planned terrain tiles on even base heights; no 8-Z half-step tiles.');
    }
    // Recheck against live water immediately before any terrain action.
    // A plan validated at preview time is not permission to build if the
    // river was subsequently edited.
    var feedAt=Date.now(),feed=waterfallWizardPlan();
    perf.recheckMs=Date.now()-feedAt;
    if(!feed.valid){errors.push('Water-source validation failed before construction.');}
    if(feed.sourceSupport){
        log('WATERFALL SOURCE SUPPORT #'+(waterfallWizardIndex+1)+': '+
            feed.sourceSupport.supported+'/'+feed.sourceSupport.checked+
            ' face cells supported after trimming '+feed.sourceSupport.trimmed+' dry-fed cells.');
    }
    var waterfallFaceCount=0;
    for(i=0;i<p.stages.length;i++){
        var stage=p.stages[i];if(stage.type!=='drop')continue;
        waterfallFaceCount+=stage.tiles.length;
        for(j=0;j<stage.tiles.length;j++){
            pt=stage.tiles[j];
            var levels=[];
            for(var z=stage.toZ;z+WATERFALL_SCENERY_HEIGHT<=stage.fromZ;z+=WATERFALL_SCENERY_HEIGHT)levels.push(z);
            if(!levels.length||levels[levels.length-1]+WATERFALL_SCENERY_HEIGHT<stage.fromZ)levels.push(stage.fromZ-WATERFALL_SCENERY_HEIGHT);
            for(var zi=0;zi<levels.length;zi++){
                if(zi>0&&levels[zi]===levels[zi-1])continue;
                var tileEdges=p.routed?(pt.edges||[pt.edge]):[edge];
                for(var e=0;e<tileEdges.length;e++){
                    jobs.push({x:pt.x,y:pt.y,z:levels[zi],edge:tileEdges[e],drop:stage.index});
                }
            }
        }
    }
    // Waterfall scenery is also limited to the selected footprint.
    for(var sj=0;sj<jobs.length;sj++){
        var job=jobs[sj];
        if(!authorized[job.x+','+job.y])errors.push('UNSELECTED waterfall scenery tile '+job.x+','+job.y);
    }
    if(errors.length){
        log('WATERFALL PREFLIGHT FAILED #'+(waterfallWizardIndex+1)+': '+errors.slice(0,12).join('; '));
        statusText='Waterfall preflight failed; no terrain changed. See log.';refreshWindow();return;
    }
    waterfallWizardBusy=true;waterfallBuildBusy=true;
    if(!riverWorkActive)riverWorkShow("Building waterfalls");
    waterfallWizardProgress("Validating waterfall","Checking planned slope actions");
    // landsetheight.height is specified in the SAME height-step units as
    // SurfaceElement.baseHeight, not world-Z. In v0.837 multiplying by eight
    // caused catastrophic terrain changes. NEVER retry a mismatched write.
    var terrainApplied=[];
    var smoothingStart=Date.now(),smoothingCount=0,smoothingMax=0,cornerCount=0;
    for(var sm=0;sm<changed.length;sm++){
        var adj=changed[sm];
        if(adj.cornerTransition)cornerCount++;
        if(adj.existingWet||adj.unblendedBase!==undefined&&adj.unblendedBase!==adj.newBase){
            smoothingCount++;
            smoothingMax=Math.max(smoothingMax,(adj.existingWet?adj.oldBase:adj.unblendedBase)-adj.newBase);
        }
    }
    function surfaceAt(item){return getSurface(item.x,item.y);}
    function heightsMatch(item){
        var ss=surfaceAt(item);
        return ss && ss.baseHeight===item.newBase && ss.slope===(item.newSlope||0);
    }
    function waterMatches(item){
        var ss=surfaceAt(item);
        return ss && ss.waterHeight===item.newWater;
    }
    function terrainFail(message){
        riverWorkClose();
        waterfallTerrainFaultLocked=true;
        waterfallWizardBusy=false;waterfallBuildBusy=false;
        log('WATERFALL TERRAIN ERROR #'+(waterfallWizardIndex+1)+': '+message);
        log('WATERFALL SAFETY LOCK: '+terrainApplied.length+' terrain tiles may have changed. NO AUTOMATIC ROLLBACK: previous rollback caused additional damage. Reload original park and plugin before another construction test.');
        statusText='Waterfall stopped safely. Reload original park and plugin before retrying.';
        refreshWindow();waterfallPreviewOpen();
    }
    function terrainNext(n){
        if(n===0)waterfallWizardProgress("Building waterfalls","Shaping drops and pools (0 / "+changed.length+")");
        else if(n%16===0)waterfallWizardProgress("Building waterfalls","Shaping terrain: "+n+" / "+changed.length+" tiles");
        if(n>=changed.length){waterPhase();return;}
        var item=changed[n],args={x:item.x*32,y:item.y*32,height:item.newBase,style:item.newSlope||0};
        try{
            context.queryAction('landsetheight',args,function(q){
                if(!waterfallActionOK(q)){
                    terrainFail('Land query failed at '+item.x+','+item.y+' target base='+item.newBase+
                        ' result='+JSON.stringify(q));return;
                }
                // The action may also clear existing water. We have already
                // preflighted all intended tiles as dry and unoccupied.
                context.executeAction('landsetheight',args,function(r){
                    if(!waterfallActionOK(r)){
                        terrainFail('Land action failed at '+item.x+','+item.y+' target base='+item.newBase+
                            ' result='+JSON.stringify(r));return;
                    }
                    terrainApplied.push(item);
                    if(!heightsMatch(item)){
                        var actual=surfaceAt(item);
                        terrainFail('Height readback mismatch at '+item.x+','+item.y+
                            ': expected base='+item.newBase+' slope='+(item.newSlope||0)+', actual base='+
                            (actual?actual.baseHeight:'MISSING')+' slope='+(actual?actual.slope:'MISSING'));
                        return;
                    }
                    if(n===0||n%20===19)log('WATERFALL TERRAIN PROGRESS: '+(n+1)+'/'+changed.length+' tiles verified.');
                    // Yield after verified groups: allow OpenRCT2 to redraw
                    // the stage text without changing GameAction ordering.
                    if((n+1)%16===0)context.setTimeout(function(){terrainNext(n+1);},1);
                    else terrainNext(n+1);
                });
            });
        }catch(e){terrainFail('Action exception at '+item.x+','+item.y+': '+e);}
    }

    // New corner styles are first queried on untouched terrain. If OpenRCT2
    // rejects an orientation or height, stop without changing any tile.
    // The normal per-action query/readback checks still run on execution.
    var cornerPreflightItems=[];
    for(var cp=0;cp<changed.length;cp++)if(changed[cp].cornerTransition)
        cornerPreflightItems.push(changed[cp]);
    function cornerPreflightNext(index){
        if(index===0||index%16===0){
            waterfallWizardProgress('Validating waterfall',
                cornerPreflightItems.length?'Checking slopes: '+Math.min(index+1,cornerPreflightItems.length)+
                    ' / '+cornerPreflightItems.length:'Checking terrain safety');
        }
        if(index>=cornerPreflightItems.length){
            if(cornerPreflightItems.length)log('WATERFALL CORNER PREFLIGHT PASSED: '+
                cornerPreflightItems.length+' planned two-corner slopes accepted by landsetheight query.');
            terrainNext(0);return;
        }
        var candidate=cornerPreflightItems[index];
        var args={x:candidate.x*32,y:candidate.y*32,
            height:candidate.newBase,style:candidate.newSlope};
        try{
            context.queryAction('landsetheight',args,function(result){
                if(!waterfallActionOK(result)){
                    waterfallWizardBusy=false;waterfallBuildBusy=false;riverWorkClose();
                    log('WATERFALL CORNER PREFLIGHT BLOCKED at '+candidate.x+','+candidate.y+
                        ': expected base='+candidate.newBase+' style=0x'+
                        candidate.newSlope.toString(16)+'; result='+JSON.stringify(result)+
                        '. No terrain changed.');
                    statusText='Waterfall slope preflight failed; no terrain changed. See log.';
                    refreshWindow();waterfallPreviewOpen();return;
                }
                if((index+1)%16===0)context.setTimeout(function(){cornerPreflightNext(index+1);},1);
                else cornerPreflightNext(index+1);
            });
        }catch(err){
            waterfallWizardBusy=false;waterfallBuildBusy=false;
            log('WATERFALL CORNER PREFLIGHT EXCEPTION: '+String(err)+
                '. No terrain changed.');
            statusText='Waterfall slope preflight exception; no terrain changed.';
            refreshWindow();waterfallPreviewOpen();
        }
    }

    function waterPhase(){
        waterfallWizardProgress("Building waterfalls","Setting pool water levels");
        // Direct water setters are already proven in river generation. The
        // Water height uses world-Z quantized at 16-Z; landsetheight uses
        // 8-Z baseHeight steps. Never pass a terrain-step count to waterHeight.
        for(var n=0;n<changed.length;n++){
            var item=changed[n],surface=surfaceAt(item);
            try{
                if(!surface)throw new Error('Surface absent');
                if(!isValidWaterWorldZ(item.newWater))throw new Error('Off-grid water target '+item.newWater);
                surface.waterHeight=item.newWater;
                if(!waterMatches(item)){
                    throw new Error('expected water='+item.newWater+', actual='+surface.waterHeight+
                        ', base='+surface.baseHeight);
                }
            }catch(e){terrainFail('Water write failed at '+item.x+','+item.y+': '+e);return;}
        }
        log('WATERFALL TERRAIN VERIFIED: '+changed.length+' heights and water surfaces applied.');
        log('UNDERWATER SMOOTHING: '+smoothingCount+' tiles adjusted; maximum correction='+
            smoothingMax+' base-height units; corner-sloped tiles='+cornerCount+
            '; execution='+Math.max(0,Date.now()-smoothingStart)+'ms.');
        placeWaterfallWalls();
    }
    function placeWaterfallWalls(){
    waterfallWizardProgress("Building waterfalls","Placing waterfall scenery");
    // Reuse the proven wall placement path, one action at a time.
    var placed=0,already=0,failed=0;
    log('WATERFALL BUILD START #'+(waterfallWizardIndex+1)+': '+changed.length+' new water/terrain tiles, '+
        waterfallFaceCount+' face tiles, '+jobs.length+' wall jobs.');
    statusText='Building waterfall '+(waterfallWizardIndex+1)+' of '+riverWaterfallCandidates.length+'...';refreshWindow();
    function finish(){
        var finishAt=Date.now();
        waterfallWizardProgress("Finishing","Finalizing waterfall construction");
        // Decoration is non-critical: do not delay/undo verified terrain.
        // Capture plan now, before the wizard advances to the next candidate.
        var churnPlan=p,churnCandidate=c,shouldChurn=waterfallChurnEnabled&&failed===0;
        waterfallWizardBusy=false;waterfallBuildBusy=false;
        var msg='WATERFALL BUILD END #'+(waterfallWizardIndex+1)+': terrain/water='+changed.length+
            ', walls='+placed+', existing='+already+', failed='+failed;
        log(msg);
        waterfallConstructionReport=msg;
        if(failed>0){
            riverWorkClose();
            statusText='Waterfall partially built: '+failed+' scenery failures. See diagnostic log.';
            refreshWindow();waterfallPreviewOpen();return;
        }
        var moreFalls=waterfallWizardIndex+1<riverWaterfallCandidates.length;
        if(moreFalls)riverWorkClose();
        var nextAt=Date.now();
        waterfallWizardNext('built');
        if(shouldChurn)waterfallChurnAtBase(churnPlan,churnCandidate,function(result){
            log('CHURN DECORATION FINISHED #'+perf.ordinal+': '+result);
        });
        var nextUiMs=Date.now()-nextAt;
        if(moreFalls){
            statusText='Waterfall constructed; choose the next waterfall.';refreshWindow();
        }
        var readyAt=Date.now();
        log('WATERFALL CLICK PERF #'+perf.ordinal+': controls='+(perf.controlsMs||0)+
            'ms; work-ui='+(perf.workUiMs||0)+'ms; timer-wait='+(perf.timerWaitMs||0)+
            'ms; fresh-plan='+perf.planMs+'ms; plan-log='+perf.planLogMs+
            'ms; final-live-check='+perf.recheckMs+'ms; total-preflight='+(perf.actionsAt-perf.coreAt)+
            'ms; terrain-and-walls='+(finishAt-perf.actionsAt)+'ms; next-wizard='+nextUiMs+
            'ms; final-ui='+(readyAt-finishAt)+'ms; click-to-ready='+(readyAt-perf.click)+'ms.');
        // This measures when the host responds again, not when pixels were
        // actually drawn. Never use it to trigger another construction action.
        var yieldAt=Date.now(),completedOrdinal=perf.ordinal;
        context.setTimeout(function(){
            log('WATERFALL UI RETURN #'+completedOrdinal+': next scheduled callback after '+
                Math.max(0,Date.now()-yieldAt)+'ms (rendering itself is not observable).');
        },1);
    }
    function next(n){
        if(n>=jobs.length){finish();return;}
        if(n===0||n%8===0)waterfallWizardProgress('Building waterfalls','Placing scenery: '+n+' / '+jobs.length);
        var job=jobs[n];
        if(waterfallWallExists(job.x,job.y,job.z,job.edge,obj.index)){already++;next(n+1);return;}
        var args={x:job.x*32,y:job.y*32,z:job.z,object:obj.index,edge:job.edge,
            primaryColour:26,secondaryColour:18,tertiaryColour:0};
        try{context.queryAction('wallplace',args,function(q){
            if(!waterfallActionOK(q)){failed++;if(failed<=8)log('WALL QUERY FAILED '+JSON.stringify(q));next(n+1);return;}
            context.executeAction('wallplace',args,function(r){
                if(waterfallActionOK(r))placed++;else{failed++;if(failed<=8)log('WALL PLACEMENT FAILED '+JSON.stringify(r));}
                next(n+1);
            });
        });}catch(e){failed++;log('WALL EXCEPTION '+e);next(n+1);}
    }
    next(0);
    }
    log('WATERFALL TERRAIN START #'+(waterfallWizardIndex+1)+': '+changed.length+' terrain tiles (new pools + wet seams); terrain 8-Z/base unit, water 16-Z increments, scenery world-Z. First-tile verification required.');
    perf.actionsAt=Date.now();
    cornerPreflightNext(0);
}
function showRiverWaterfallCandidateHighlight(){
    try{
        var tiles=[];
        for(var i=0;i<riverWaterfallCandidateTiles.length;i++)tiles.push({x:riverWaterfallCandidateTiles[i].x*TILE_SIZE,y:riverWaterfallCandidateTiles[i].y*TILE_SIZE});
        ui.tileSelection.range=null;
        ui.tileSelection.tiles=tiles;
    }catch(err){addDiagnostic('Waterfall candidate highlighting failed: '+err,true);}
}
function showRiverConstructionReport(){showDiagnosticText("River Construction Audit",riverConstructionAudit+"\n\n--- DIAGNOSTIC LOG ---\n"+getDiagnosticText());}
// v0.850: Resolve enclosed raised painted islands against the VIRTUAL
// river that the first planning pass would produce. No terrain GameActions
// occur during this process. Only isolated elevated painted components
// bordered on at least three sides by the same planned bed level qualify.
// Elevated land connected to unselected hillside remains protected.
var riverBumpSourceProtected=0,riverBumpLargeProtected=0;
function riverFindNewlyEnclosedBumps(plan, already, painted) {
    painted=painted||getPaintedRiverbedTiles();
    var paintedSet={},bedSet={},done={},result=[];
    var dirs=[[1,0],[-1,0],[0,1],[0,-1]];
    for(var i=0;i<painted.length;i++)paintedSet[painted[i].x+","+painted[i].y]=true;
    for(i=0;i<already.length;i++)done[already[i].x+","+already[i].y]=true;
    for(i=0;i<plan.sections.length;i++){
        var sec=plan.sections[i];
        for(var j=0;j<sec.tiles.length;j++)bedSet[sec.tiles[j].x+","+sec.tiles[j].y]=sec.z;
    }
    var examined={};
    for(i=0;i<painted.length;i++){
        var seed=painted[i],sk=seed.x+","+seed.y,ss=getSurface(seed.x,seed.y);
        if(examined[sk]||done[sk]||bedSet[sk]!==undefined||!riverIsOwnedSurface(ss)||ss.slope!==0)continue;
        // Group only a connected raised FLAT plateau. Never absorb the
        // sloped lips between two elevations: those are waterfall guides.
        var plateau=ss.baseHeight,queue=[seed],head=0,group=[],blocked=false;
        examined[sk]=true;
        while(head<queue.length && group.length<1500){
            var t=queue[head++],key=t.x+","+t.y;
            group.push(t);
            for(var d=0;d<dirs.length;d++){
                var nx=t.x+dirs[d][0],ny=t.y+dirs[d][1],nk=nx+","+ny;
                if(examined[nk]||bedSet[nk]!==undefined)continue;
                var ns=getSurface(nx,ny);
                if(ns && ns.slope===0 && ns.baseHeight===plateau){
                    if(!paintedSet[nk]||!riverIsOwnedSurface(ns)) {blocked=true;continue;}
                    examined[nk]=true;queue.push({x:nx,y:ny});
                }
            }
        }
        if(group.length>=1500||head<queue.length)blocked=true;
        if(blocked||!group.length)continue;
        var neighboring={},sideMask=0;
        for(j=0;j<group.length;j++){
            var pt=group[j];
            for(d=0;d<dirs.length;d++){
                nx=pt.x+dirs[d][0];ny=pt.y+dirs[d][1];nk=nx+","+ny;
                if(bedSet[nk]!==undefined && bedSet[nk]<plateau){
                    var z=bedSet[nk];
                    if(!neighboring[z])neighboring[z]={count:0,side:0};
                    neighboring[z].count++;neighboring[z].side|=(1<<d);
                }
            }
        }
        var candidates=Object.keys(neighboring);
        // All surrounding planned water must be at one flat level.
        if(candidates.length!==1)continue;
        var target=+candidates[0],n=neighboring[target],sideCount=0;
        for(d=0;d<4;d++)if(n.side&(1<<d))sideCount++;
        if(sideCount<3||n.count<3)continue;
        // The plateau cannot run into unpainted higher/sloped terrain.
        // Paint holes are not silently bridged.
        for(j=0;j<group.length&&!blocked;j++){
            pt=group[j];
            for(d=0;d<dirs.length;d++){
                nx=pt.x+dirs[d][0];ny=pt.y+dirs[d][1];nk=nx+","+ny;
                if(paintedSet[nk]||bedSet[nk]!==undefined)continue;
                ns=getSurface(nx,ny);
                if(!ns || !riverIsOwnedSurface(ns) || ns.baseHeight>target || ns.slope!==0){blocked=true;break;}
            }
        }
        if(blocked)continue;
        // v0.853: A plateau near another planned river at its OWN height
        // is a waterfall source, not an isolated obstruction.  The earlier
        // loop could consume the entire upper peninsula into the lower bed.
        // Test both full riverbed sections and sloped transition lips; a
        // sloped lip can sit between the preserved upper mouth and candidate.
        var sourceNearby=false,sourceDirs=[[1,0],[-1,0],[0,1],[0,-1],
            [1,1],[-1,1],[1,-1],[-1,-1]];
        for(j=0;j<group.length&&!sourceNearby;j++){
            pt=group[j];
            for(var sd=0;sd<sourceDirs.length&&!sourceNearby;sd++){
                for(var radius=1;radius<=2;radius++){
                    var sx=pt.x+sourceDirs[sd][0]*radius;
                    var sy=pt.y+sourceDirs[sd][1]*radius;
                    var sourceKey=sx+','+sy,sourceSurf=getSurface(sx,sy);
                    if(bedSet[sourceKey]!==undefined && bedSet[sourceKey]>=plateau){
                        sourceNearby=true;break;
                    }
                    if(sourceSurf&&sourceSurf.slope!==0 &&
                            sourceSurf.baseHeight>=target &&
                            sourceSurf.baseHeight<=plateau &&
                            paintedSet[sourceKey]){
                        // Do not use the sloped lip ALONE as evidence of an
                        // upper source: require an actual planned upper bed
                        // nearby, even if it is three more tiles away.
                        for(var sdx=-3;sdx<=3&&!sourceNearby;sdx++)
                            for(var sdy=-3;sdy<=3;sdy++){
                                if(bedSet[(sx+sdx)+','+(sy+sdy)]>=plateau){
                                    sourceNearby=true;break;
                                }
                            }
                    }
                }
            }
        }
        // A very large raised area is not an isolated nuisance bump. Only
        // short, genuinely enclosed islands should be auto-normalized.
        if(sourceNearby || group.length>12){
            riverBumpSourceProtected+=(sourceNearby?group.length:0);
            riverBumpLargeProtected+=(!sourceNearby?group.length:0);
            continue;
        }
        for(j=0;j<group.length;j++){
            pt=group[j];result.push({x:pt.x,y:pt.y,base:plateau,slope:0,target:target});
        }
    }
    return result;
}

// Only river sections actually blocked by a downhill cliff present choices.
// Every choice is local to this Build River operation, like the waterfall
// construction wizard; nothing is saved as a global river bank preference.
var riverSpillWizardWindowClass='rwb-river-spillover';
var riverSpillWizardBusy=false;
function riverSpillWizard(plan,completed,cancelled){
    var candidates=plan.spillCandidates||[];
    if(!candidates.length){completed({});return;}
    riverSpillWizardBusy=true;
    var choices={},index=0,active=true,internalClose=false;
    riverWorkClose();
    log('SPILLOVER REVIEW: '+candidates.length+' cliff-edge river section(s) require individual decisions. Existing buildable sections are unchanged.');
    function closeWindow(){
        var win=ui.getWindow(riverSpillWizardWindowClass);
        if(win){riverWorkflowRememberV09006(win);internalClose=true;win.close();internalClose=false;}
    }
    function restorePreview(){
        try{refreshPathPreview();}catch(e){log('SPILLOVER preview restoration: '+String(e));}
    }
    function cancel(){
        if(!active)return;
        active=false;riverSpillWizardBusy=false;closeWindow();restorePreview();
        log('SPILLOVER REVIEW CANCELLED: no river terrain actions started.');
        if(cancelled)cancelled();
    }
    function select(choice){
        if(!active)return;
        var c=candidates[index];choices[c.key]=choice;
        log('SPILLOVER DECISION '+(index+1)+'/'+candidates.length+': section '+c.sectionNumber+
            ' Z='+(c.z*8)+'; '+(choice==='water'?'ALLOW WATER over cliff':'PRESERVE LAND / SKIP')+
            '; painted bed='+c.tiles.length+' tiles; exposed downhill edge='+c.edgeTiles.length+' tiles.');
        index++;closeWindow();show();
    }
    function show(){
        if(!active)return;
        if(index>=candidates.length){
            active=false;riverSpillWizardBusy=false;restorePreview();completed(choices);return;
        }
        var c=candidates[index];
        try{
            ui.tileSelection.range=null;
            ui.tileSelection.tiles=c.edgeTiles.map(function(t){return {x:t.x*TILE_SIZE,y:t.y*TILE_SIZE};});
        }catch(e){log('SPILLOVER highlight unavailable: '+String(e));}
        ui.openWindow(riverWorkflowPlaceV09006({classification:riverSpillWizardWindowClass,
            title:'River spillover '+(index+1)+' of '+candidates.length,
            width:428,height:264,colours:[7,7,7],
            widgets:[
                {type:'label',x:16,y:29,width:395,height:16,
                    text:'River section '+c.sectionNumber+'  |  elevation Z='+(c.z*8)},
                {type:'label',x:16,y:49,width:395,height:16,
                    text:'Painted riverbed: '+c.tiles.length+' tiles'},
                {type:'label',x:16,y:69,width:395,height:16,
                    text:'Downhill edge: '+c.edgeTiles.length+' highlighted tiles'},
                {type:'label',x:16,y:89,width:395,height:16,
                    text:'Normal banks cannot reach this cliff.'},
                {type:'label',x:16,y:113,width:395,height:16,
                    text:'Choose what to do with this river section:'},
                {type:'button',x:16,y:153,width:190,height:30,text:'Preserve land / Skip',
                    onClick:function(){select('land');}},
                {type:'button',x:220,y:153,width:190,height:30,text:'Allow water spillover',
                    onClick:function(){select('water');}},
                {type:'button',x:137,y:204,width:154,height:28,text:'Cancel river build',onClick:cancel}
            ]
        }));
        riverWorkflowRememberV09006(ui.getWindow(riverSpillWizardWindowClass));
    }
    show();
}
// v0.862 diagnostic-only snapshots. These routines never modify terrain.
function riverBumpDiagnosticEntry(b,stage,acceptedSet,paintedSet){
    var s=getSurface(b.x,b.y),key=b.x+","+b.y;
    return stage+" ("+key+") original="+b.base+"/"+b.slope+
        " target="+b.target+" current="+(s?s.baseHeight+"/"+s.slope:"missing")+
        " painted="+(!!paintedSet[key])+" acceptedBed="+(!!acceptedSet[key]);
}
function riverBumpDiagnosticBatch(stage,bumps,acceptedSet,paintedSet){
    if(!bumps.length){log('BUMP TRACE '+stage+': none');return;}
    log('BUMP TRACE '+stage+': '+bumps.length+' tiles; coordinates and heights follow.');
    for(var i=0;i<bumps.length;i++)log('BUMP TRACE '+riverBumpDiagnosticEntry(bumps[i],stage,acceptedSet,paintedSet));
}
function riverBumpPostBuildAudit(originalBumps,restoredBumps,acceptedSet,paintedSet){
    // Audit the actual map only after every river section has completed.
    riverBumpDiagnosticBatch('AFTER BUILD / NORMALIZED',originalBumps.filter(function(b){return !!acceptedSet[b.x+","+b.y];}),acceptedSet,paintedSet);
    riverBumpDiagnosticBatch('AFTER BUILD / RESTORED',restoredBumps,acceptedSet,paintedSet);
    var high=[],inspected=0;
    for(var key in paintedSet){
        if(!paintedSet.hasOwnProperty(key))continue;
        var xy=key.split(','),x=Number(xy[0]),y=Number(xy[1]),s=getSurface(x,y);
        if(!s)continue;
        inspected++;
        var lower=0,wet=0,neighborInfo=[];
        for(var d=0;d<4;d++){
            var dx=[0,1,0,-1][d],dy=[-1,0,1,0][d],n=getSurface(x+dx,y+dy);
            if(!n)continue;
            if(n.baseHeight<s.baseHeight)lower++;
            if(n.waterHeight>0)wet++;
            neighborInfo.push((x+dx)+','+(y+dy)+':'+n.baseHeight+'/'+n.slope+'/w'+n.waterHeight);
        }
        // A raised, dry tile adjacent to lower wet terrain is a candidate,
        // not proof of a bug; legitimate islands/banks can also match.
        if(lower>=2 && wet>=1 && s.waterHeight===0)
            high.push({x:x,y:y,h:s.baseHeight,slope:s.slope,neighbors:neighborInfo.join(' '),accepted:!!acceptedSet[key]});
    }
    log('BUMP POSTBUILD AUDIT: inspected '+inspected+' painted tiles; '+high.length+
        ' dry raised candidates with >=2 lower neighbors and >=1 wet neighbor (review classification; not automatically defects).');
    for(var j=0;j<high.length&&j<100;j++){
        var h=high[j];log('BUMP POSTBUILD CANDIDATE: '+h.x+','+h.y+' base='+h.h+' slope='+h.slope+
            ' acceptedBed='+h.accepted+' neighbors=['+h.neighbors+']');
    }
    if(high.length>100)log('BUMP POSTBUILD AUDIT: '+(high.length-100)+' further candidates omitted from log.');
}
// v0.9012 TEST: correct outer-bank join to untouched terrain, no widening.
// The true physical terrain vertices are shared among all *affected* tiles.
// Bank rings are distance-to-riverbed limits; corner elevations are calculated
// first, then a legal OpenRCT2 base-height / slope mask is derived for each tile.
// Unlike v0.9009 there is NO "unsupported => slope=0" fallback.
// The repair footprint expands only along a remaining large perimeter seam.
function rwbWJKey(x,y){return x+','+y;}
// SurfaceElement.slope bits and the action/physical-vertex corner order
// differ by 180 degrees. The established legacy river planner explicitly
// uses (corner+2)%4; apply the SAME rotation on both read and write.
function rwbWJRotateSlope(mask){
    return (mask&16)|((mask&3)<<2)|((mask&12)>>2);
}
function rwbWJCorner(base,slope,corner){
    var physicalMask=rwbWJRotateSlope(slope);
    var z=base+((physicalMask&(1<<corner))?2:0);
    if((physicalMask&16)!==0){
        var missing=-1;
        for(var q=0;q<4;q++)if(!(physicalMask&(1<<q)))missing=q;
        if(missing>=0&&corner===(missing+2)%4)z+=2;
    }
    return z;
}
function rwbWaterJoinV9012Plan(bedTiles,options){
    if(!generateWater||!bedTiles||!bedTiles.length||riverPoints.length<2)return null;
    var start=riverPoints[0],end=riverPoints[riverPoints.length-1];
    function endWater(point){
        var near=[],unique={};
        for(var i=0;i<bedTiles.length;i++){
            var p=bedTiles[i],k=rwbWJKey(p.x,p.y);
            if(Math.max(Math.abs(p.x-point.x),Math.abs(p.y-point.y))<=1&&!unique[k]){
                unique[k]=true;near.push(p);
            }
        }
        if(!near.length)return 0;
        var z=0;
        for(i=0;i<near.length;i++){
            var s=getSurface(near[i].x,near[i].y);
            if(!s||!s.waterHeight)return 0;
            if(z&&z!==s.waterHeight)return 0;
            z=s.waterHeight;
        }
        return z;
    }
    var startWater=(options&&options.virtualStartWater)||endWater(start),endWaterZ=(options&&options.virtualEndWater)||endWater(end);
    if(!startWater&&!endWaterZ)return null; // ordinary river: leave legacy untouched
    if(typeof network!=='undefined'&&network.mode!=='none')return {error:'Water joining requires single player.'};
    // The original user scenario is a reach joining two existing water bodies.
    // An open-ended stream against a hill must use the legacy branch.
    if(!startWater||!endWaterZ)return null;
    var wf=null;
    if(startWater!==endWaterZ){
        // Water-join does not require a previously saved waterfall location.
        // Draw direction is irrelevant: the higher lake feeds the lower lake.
        wf={upperWater:Math.max(startWater,endWaterZ),
            lowerWater:Math.min(startWater,endWaterZ),axis:null};
        var configs=options&&options.waterfallSettings;
        if(!configs&&typeof waterfallTestCaseProfile!=='undefined')configs=waterfallTestCaseProfile;
        if(configs&&configs.length){
            var parts=String(configs[0].id||'').split('|');
            if(parts.length>=7&&(parts[2]==='x'||parts[2]==='y')){
                var a=Number(parts[3]),b=Number(parts[6]);
                if(isFinite(a)&&isFinite(b)){wf.axis=parts[2];wf.savedLo=Math.min(a,b)-1;wf.savedHi=Math.max(a,b)+1;}
            }
        }
        // Never reserve an old waterfall coordinate strip: it has no bearing
        // on the new shoreline and may no longer correspond to this selection.
    }
    var minx=999999,miny=999999,maxx=-1,maxy=-1;
    for(var pidx=0;pidx<bedTiles.length;pidx++){
        var pos=bedTiles[pidx];
        if(pos.x<minx)minx=pos.x;if(pos.x>maxx)maxx=pos.x;
        if(pos.y<miny)miny=pos.y;if(pos.y>maxy)maxy=pos.y;
    }
    // The painted full-width selection is the ONLY authorized terrain area.
    // v0.9010 used a 37-tile search margin plus unrestricted repair growth:
    // its zero-gap metric could be obtained by mutilating terrain far away.
    var authorized=options&&options.allowedTiles;
    if(!authorized)return {error:'Missing exact highlighted full-width river footprint; no terrain changed.'};
    // Hybrid-only lake mouths may need a narrower outer wet-bank ring.
    // Keep the user's riverbed depth and waterfall settings unchanged.
    var joinBankRadius=(options&&options.hybridMouthBankRadius)?
        Math.max(1,Math.min(riverDepth,options.hybridMouthBankRadius)):riverDepth;
    var range=riverDepth+3,sz=map.size,edge=2;
    minx=Math.max(edge,minx-range);miny=Math.max(edge,miny-range);
    maxx=Math.min(sz.x-edge-1,maxx+range);maxy=Math.min(sz.y-edge-1,maxy+range);
    var W=maxx-minx+1,H=maxy-miny+1,VW=W+1,T=W*H,Q=VW*(H+1);
    if(T<=0||T>75000)return {error:'Water-join work area exceeds the 75,000-tile safety limit.'};
    function tid(x,y){return (y-miny)*W+(x-minx);}
    function vid(x,y){return (y-miny)*VW+(x-minx);}
    function vc(t,c){
        return c===0?vid(t.x,t.y):c===1?vid(t.x,t.y+1):c===2?vid(t.x+1,t.y+1):vid(t.x+1,t.y);
    }
    var tile=new Array(T),oldVertex=new Int16Array(Q),ceiling=new Int16Array(Q),scope=new Uint8Array(T),
        fall=new Uint8Array(T),waterTarget=new Int16Array(T),bestDist=new Uint16Array(T),vertexUse=new Uint8Array(Q);
    var LARGE=30000;
    for(var v=0;v<Q;v++){oldVertex[v]=LARGE;ceiling[v]=LARGE;}
    for(var ti=0;ti<T;ti++)bestDist[ti]=65535;
    for(var y=miny;y<=maxy;y++)for(var x=minx;x<=maxx;x++){
        ti=tid(x,y);var surface=getSurface(x,y),realTile=map.getTile(x,y);
        if(!surface){tile[ti]=null;continue;}
        tile[ti]={x:x,y:y,base:surface.baseHeight,slope:surface.slope,water:surface.waterHeight,
            safe:!!(riverIsOwnedSurface(surface)&&realTile&&realTile.elements&&
                realTile.elements.length===1&&realTile.elements[0].type==='surface')};
        for(var c=0;c<4;c++){
            var id=vc(tile[ti],c),h=rwbWJCorner(surface.baseHeight,surface.slope,c);
            if(h<oldVertex[id])oldVertex[id]=h;
        }
    }
    var bedSeen={};
    for(pidx=0;pidx<bedTiles.length;pidx++){
        pos=bedTiles[pidx];if(pos.x<minx||pos.y<miny||pos.x>maxx||pos.y>maxy)continue;
        bedSeen[rwbWJKey(pos.x,pos.y)]=true;
    }
    // v0.9014: Reserve only the actual dry, painted bed frontier touching the
    // EXISTING downstream water, never a stale saved-coordinate corridor.
    // The rest of the new channel continues right to the downstream lake.
    // The reserved tiles are filled by waterfall construction AFTER its
    // source/face validation succeeds. This is a single-cell dry lip.
    var reservedFace=0,lowerLakeSeen=0;
    if(wf){
        var cardinal=[[1,0],[-1,0],[0,1],[0,-1]];
        for(pidx=0;pidx<bedTiles.length;pidx++){
            pos=bedTiles[pidx];
            if(pos.x<minx||pos.y<miny||pos.x>maxx||pos.y>maxy)continue;
            ti=tid(pos.x,pos.y);
            var testTile=tile[ti];
            if(!testTile||testTile.water!==0||!authorized[rwbWJKey(pos.x,pos.y)])continue;
            var close=false;
            for(var ddy=-2;ddy<=2&&!close;ddy++)for(var ddx=-2;ddx<=2;ddx++){
                if(Math.abs(ddx)+Math.abs(ddy)>2)continue;
                var ns=getSurface(pos.x+ddx,pos.y+ddy);
                if(ns&&ns.waterHeight===wf.lowerWater){close=true;break;}
            }
            if(close){fall[ti]=1;reservedFace++;}
        }
        if(!reservedFace)return {error:'No painted dry riverbed tile meets the original lower lake; waterfall connection preflight aborted.'};
    }
    // Do not allow bank water to bypass the falling lip. River water extends
    // beyond painted bed tiles across its inner bank rings: the older lip mask
    // covered only painted bed, allowing a ring water tile to touch the lower
    // lake directly without waterfall scenery. Protect the short *actual*
    // lower-lake shoreline strip in the selected river cross-section too.
    if(wf){
        for(var fy=miny;fy<=maxy;fy++)for(var fx=minx;fx<=maxx;fx++){
            var fi=tid(fx,fy),ft=tile[fi],fk=rwbWJKey(fx,fy);
            if(!ft||ft.water>0||!authorized[fk]||fall[fi])continue;
            var nearBed=false;
            for(var bx=-riverDepth;bx<=riverDepth&&!nearBed;bx++)
                for(var by=-riverDepth;by<=riverDepth;by++)
                    if(bedSeen[rwbWJKey(fx+bx,fy+by)]){nearBed=true;break;}
            if(!nearBed)continue;
            var nearLower=false;
            for(var dx=-2;dx<=2&&!nearLower;dx++)for(var dy=-2;dy<=2;dy++){
                if(Math.abs(dx)+Math.abs(dy)>2)continue;
                var lowNeighbor=getSurface(fx+dx,fy+dy);
                if(lowNeighbor&&lowNeighbor.waterHeight===wf.lowerWater){nearLower=true;break;}
            }
            if(nearLower)fall[fi]=1;
        }
    }
    var dirs=[[-1,-1],[-1,0],[-1,1],[0,-1],[0,1],[1,-1],[1,0],[1,1]];
    function chessboardDistances(seed,gridWidth,gridHeight){
        var size=gridWidth*gridHeight,dist=new Uint16Array(size),queue=new Int32Array(size),head=0,tail=0;
        for(var a=0;a<size;a++){
            if(seed[a]){dist[a]=0;queue[tail++]=a;}else dist[a]=65535;
        }
        while(head<tail){
            var current=queue[head++],xx=current%gridWidth,yy=(current/gridWidth)|0,nd=dist[current]+1;
            for(var d=0;d<8;d++){
                var nx=xx+dirs[d][0],ny=yy+dirs[d][1];
                if(nx<0||ny<0||nx>=gridWidth||ny>=gridHeight)continue;
                var ni=ny*gridWidth+nx;
                if(nd<dist[ni]){dist[ni]=nd;queue[tail++]=ni;}
            }
        }
        return dist;
    }
    var zones=[];
    // A single fall joins upper water directly to the original lower lake.
    // There is no artificial lower-water river section or old saved gap.
    zones.push({water:wf?wf.upperWater:startWater,side:0});
    var assignedBed=new Uint8Array(T),zoneSections=[];
    for(var zi=0;zi<zones.length;zi++){
        var zone=zones[zi],tSeed=new Uint8Array(T),vSeed=new Uint8Array(Q);
        for(pidx=0;pidx<bedTiles.length;pidx++){
            pos=bedTiles[pidx];if(pos.x<minx||pos.y<miny||pos.x>maxx||pos.y>maxy)continue;
            ti=tid(pos.x,pos.y);
            if(fall[ti]||!tile[ti]||
               (wf&&tile[ti].water>0&&tile[ti].water!==wf.upperWater))continue;
            tSeed[ti]=1;assignedBed[ti]=1;
            for(c=0;c<4;c++)vSeed[vc(tile[ti],c)]=1;
        }
        var distT=chessboardDistances(tSeed,W,H),distV=chessboardDistances(vSeed,VW,H+1),
            bedBase=zone.water/8-2*waterLevel,group=[];
        if(!isFinite(bedBase)||bedBase%2||bedBase<2)return {error:'Invalid water-referenced riverbed elevation.'};
        // Apply the bed-and-bank ceiling ONLY at vertices attached to the
        // actual authorized footprint. Every vertex outside is immutable.
        for(v=0;v<Q;v++)if(distV[v]<65535){
            var cap=bedBase+2*distV[v];if(cap<ceiling[v])ceiling[v]=cap;
        }
        for(ti=0;ti<T;ti++){
            var t=tile[ti];if(!t||fall[ti]||distT[ti]===65535)continue;
            var wt=t.water===0||t.water===zone.water;
            if(!wt)continue;
            if(distT[ti]<bestDist[ti])bestDist[ti]=distT[ti];
            if(authorized[rwbWJKey(t.x,t.y)]&&distT[ti]<=joinBankRadius)scope[ti]=1;
            if(authorized[rwbWJKey(t.x,t.y)]&&distT[ti]<=joinBankRadius&&!waterTarget[ti])waterTarget[ti]=zone.water;
            if(tSeed[ti]&&t.water===0)group.push({x:t.x,y:t.y});
        }
        if(group.length)zoneSections.push({tiles:group,water:zone.water,
            z:(zone.water-(waterLevel-riverDepth)*16)/8});
    }
    // If an unsafe tile is forced into our geometry, do not damage it.
    function solve(){
        var use=new Uint8Array(Q),Hgt=new Int16Array(Q);
        for(var t=0;t<T;t++)if(scope[t]&&tile[t]){
            for(var j=0;j<4;j++)use[vc(tile[t],j)]=1;
        }
        // Every shared vertex on the construction boundary belongs to an
        // untouched outside tile. It MUST finish at that untouched height.
        // If the original map had a pre-existing small discrepancy, choose
        // the lower existing height so no old tile corner is raised.
        var fixed=new Uint8Array(Q),anchor=new Int16Array(Q),oldConflicts=0;
        for(t=0;t<T;t++)if(!scope[t]&&tile[t]){
            var untouched=tile[t];
            for(j=0;j<4;j++){
                var iv=vc(untouched,j);
                if(!use[iv])continue;
                var ov=rwbWJCorner(untouched.base,untouched.slope,j);
                if(!fixed[iv]){fixed[iv]=1;anchor[iv]=ov;}
                else if(anchor[iv]!==ov){oldConflicts++;anchor[iv]=Math.min(anchor[iv],ov);}
            }
        }
        // Keep any *pre-existing* cross-border height discrepancy exactly
        // as it was. The planner is not authorized to change outside tiles,
        // and forcing a lower outside height at the boundary could make an
        // inside tile physically impossible. Matching the inside's original
        // boundary vertex avoids creating a new crack in that situation.
        var anchorAdjusted=0,scopeOriginal=new Int16Array(Q);
        for(v=0;v<Q;v++)scopeOriginal[v]=30000;
        for(t=0;t<T;t++)if(scope[t]&&tile[t]){
            rec=tile[t];
            for(j=0;j<4;j++){
                var vertexId=vc(rec,j),own=rwbWJCorner(rec.base,rec.slope,j);
                if(own<scopeOriginal[vertexId])scopeOriginal[vertexId]=own;
            }
        }
        for(v=0;v<Q;v++)if(use[v]&&fixed[v]&&scopeOriginal[v]<30000&&anchor[v]!==scopeOriginal[v]){
            anchor[v]=scopeOriginal[v];anchorAdjusted++;
        }
        for(v=0;v<Q;v++){
            Hgt[v]=use[v]&&ceiling[v]<oldVertex[v]?ceiling[v]:oldVertex[v];
            if(use[v]&&fixed[v])Hgt[v]=anchor[v];
        }
        // Propagate the minimum allowable height INWARD from the fixed
        // perimeter. A slope can change by at most one height level across
        // any pair of corners on one tile. The prior algorithm only lowered
        // vertices, causing its final ring to stop BELOW the untouched plain.
        var floor=new Int16Array(Q);
        for(v=0;v<Q;v++)floor[v]=fixed[v]?Hgt[v]:-30000;
        var fp=0;
        for(fp=0;fp<140;fp++){
            var progress=false;
            for(t=0;t<T;t++)if(scope[t]&&tile[t]){
                var tr=tile[t],ti0=vc(tr,0),ti1=vc(tr,1),ti2=vc(tr,2),ti3=vc(tr,3);
                var top=Math.max(floor[ti0],floor[ti1],floor[ti2],floor[ti3])-2;
                if(!fixed[ti0]&&top>floor[ti0]){floor[ti0]=top;progress=true;}
                if(!fixed[ti1]&&top>floor[ti1]){floor[ti1]=top;progress=true;}
                if(!fixed[ti2]&&top>floor[ti2]){floor[ti2]=top;progress=true;}
                if(!fixed[ti3]&&top>floor[ti3]){floor[ti3]=top;progress=true;}
            }
            if(!progress)break;
        }
        var fixedImpossible=0;
        for(v=0;v<Q;v++)if(use[v]){
            if(!fixed[v]&&floor[v]>Hgt[v])Hgt[v]=floor[v];
            if(!fixed[v]&&Hgt[v]>oldVertex[v])fixedImpossible++;
        }
        // Enforce legal tile slopes while keeping perimeter anchors fixed.
        // Two opposite high corners are a checkerboard saddle; resolve by
        // lowering a flexible high corner or raising a flexible low corner
        // no higher than its ORIGINAL elevation.
        var passes=0,shapeImpossible=0;
        for(passes=0;passes<140;passes++){
            var changed=false;
            for(t=0;t<T;t++){
                if(!scope[t]||!tile[t])continue;
                var rec=tile[t],ids=[vc(rec,0),vc(rec,1),vc(rec,2),vc(rec,3)];
                var lo=Math.min(Hgt[ids[0]],Hgt[ids[1]],Hgt[ids[2]],Hgt[ids[3]]);
                var hi=Math.max(Hgt[ids[0]],Hgt[ids[1]],Hgt[ids[2]],Hgt[ids[3]]);
                if(hi-lo>2){
                    // Prefer bringing a high corner down, unless its fixed
                    // boundary or required lower bound forbids doing so.
                    for(j=0;j<4;j++){
                        var hiid=ids[j],limit=lo+2;
                        if(Hgt[hiid]>limit&&!fixed[hiid]&&floor[hiid]<=limit){
                            Hgt[hiid]=limit;changed=true;
                        }
                    }
                    lo=Math.min(Hgt[ids[0]],Hgt[ids[1]],Hgt[ids[2]],Hgt[ids[3]]);
                    hi=Math.max(Hgt[ids[0]],Hgt[ids[1]],Hgt[ids[2]],Hgt[ids[3]]);
                    if(hi-lo>2)for(j=0;j<4;j++){
                        var lowid=ids[j],minimum=hi-2;
                        if(Hgt[lowid]<minimum&&!fixed[lowid]&&minimum<=oldVertex[lowid]){
                            Hgt[lowid]=minimum;changed=true;
                        }
                    }
                }
                lo=Math.min(Hgt[ids[0]],Hgt[ids[1]],Hgt[ids[2]],Hgt[ids[3]]);
                var mask=0;
                for(j=0;j<4;j++)if(Hgt[ids[j]]===lo+2)mask|=1<<j;
                if(mask===5||mask===10){
                    var resolved=false;
                    for(j=0;j<4;j++)if(mask&(1<<j)){
                        var upper=ids[j];
                        if(!fixed[upper]&&floor[upper]<=lo){
                            Hgt[upper]=lo;changed=true;resolved=true;break;
                        }
                    }
                    if(!resolved)for(j=0;j<4;j++)if(!(mask&(1<<j))){
                        var lower=ids[j];
                        if(!fixed[lower]&&lo+2<=oldVertex[lower]){
                            Hgt[lower]=lo+2;changed=true;resolved=true;break;
                        }
                    }
                }
            }
            if(!changed)break;
        }
        var result=new Array(T),bad=fixedImpossible,issues=[],changedCount=0,lowered=0,minor=0;
        for(t=0;t<T;t++){
            rec=tile[t];if(!rec||!scope[t])continue;
            var heights=[Hgt[vc(rec,0)],Hgt[vc(rec,1)],Hgt[vc(rec,2)],Hgt[vc(rec,3)]];
            lo=Math.min(heights[0],heights[1],heights[2],heights[3]);mask=0;
            for(j=0;j<4;j++)if(heights[j]===lo+2)mask|=1<<j;
            if(lo<2||lo%2||mask===5||mask===10||mask===15){bad++;issues.push(['shape',rec.x,rec.y,lo,mask,heights]);continue;}
            var okay=true;
            for(j=0;j<4;j++){
                if(heights[j]!==lo&&heights[j]!==lo+2)okay=false;
                if(heights[j]>rwbWJCorner(rec.base,rec.slope,j))okay=false;
            }
            if(!okay){bad++;issues.push(['raise',rec.x,rec.y,lo,mask,heights,[rwbWJCorner(rec.base,rec.slope,0),rwbWJCorner(rec.base,rec.slope,1),rwbWJCorner(rec.base,rec.slope,2),rwbWJCorner(rec.base,rec.slope,3)]]);continue;}
            result[t]={base:lo,slope:rwbWJRotateSlope(mask)};
            if(lo!==rec.base||mask!==rec.slope){
                if(!rec.safe||(rec.slope&16)){bad++;issues.push(['unsafe',rec.x,rec.y,lo,mask]);}
                changedCount++;if(lo<rec.base)lowered++;
            }
        }
        function cell(c){return result[c]||tile[c];}
        function pairGap(a,b,direction,original){
            if(!tile[a]||!tile[b])return 0;
            var one=original?tile[a]:cell(a),two=original?tile[b]:cell(b);
            if(direction===0)return Math.max(
                Math.abs(rwbWJCorner(one.base,one.slope,3)-rwbWJCorner(two.base,two.slope,0)),
                Math.abs(rwbWJCorner(one.base,one.slope,2)-rwbWJCorner(two.base,two.slope,1)));
            return Math.max(
                Math.abs(rwbWJCorner(one.base,one.slope,1)-rwbWJCorner(two.base,two.slope,0)),
                Math.abs(rwbWJCorner(one.base,one.slope,2)-rwbWJCorner(two.base,two.slope,3)));
        }
        function excluded(a,b){
            return fall[a]||fall[b]||
                (tile[a].water>0&&tile[b].water>0&&tile[a].water!==tile[b].water);
        }
        var severe=0,baselineSevere=0,total=0,baselineTotal=0,perimeter=[],mismatches=0,
            worsenedSeams=0,newSeams=0,perimeterWorse=0,worsenedDetails=[];
        for(var yy=0;yy<H;yy++)for(var xx=0;xx<W;xx++){
            t=yy*W+xx;if(!tile[t])continue;
            for(var di=0;di<2;di++){
                if(di===0&&xx===W-1||di===1&&yy===H-1)continue;
                var next=di===0?t+1:t+W;
                if(!tile[next]||excluded(t,next)||(!scope[t]&&!scope[next]))continue;
                var g=pairGap(t,next,di,false),g0=pairGap(t,next,di,true);
                if(g>2)severe++;if(g0>2)baselineSevere++;
                total+=g;baselineTotal+=g0;if(g>0)mismatches++;
                if(g>g0){worsenedSeams++;if(worsenedDetails.length<12)worsenedDetails.push([tile[t].x,tile[t].y,tile[next].x,tile[next].y,g0,g,scope[t],scope[next]]);if(g0===0)newSeams++;
                    if(scope[t]!==scope[next])perimeterWorse++;}
                if(g>2&&scope[t]!==scope[next])perimeter.push({a:t,b:next,gap:g,gapBefore:g0});
            }
        }
        return {render:result,bad:bad,issues:issues,fixedImpossible:fixedImpossible,oldConflicts:oldConflicts,changed:changedCount,lowered:lowered,passes:passes+1,
            severe:severe,baselineSevere:baselineSevere,total:total,baselineTotal:baselineTotal,
            mismatches:mismatches,newSeams:newSeams,worsenedSeams:worsenedSeams,
            perimeterWorse:perimeterWorse,worsenedDetails:worsenedDetails,oldConflicts:oldConflicts,
            oldBoundaryPreserved:anchorAdjusted,perimeter:perimeter};
    }
    var iteration=0,solved=null,peak=0;
    for(iteration=0;iteration<=60;iteration++){
        solved=solve();
        if(solved.bad)break;
        var grow=0;
        for(var pi=0;pi<solved.perimeter.length;pi++){
            var e=solved.perimeter[pi],outside=scope[e.a]?e.b:e.a;
            var t=tile[outside];
            if(!t||fall[outside]||scope[outside]||bestDist[outside]>joinBankRadius||
                !authorized[rwbWJKey(t.x,t.y)]||!t.safe)continue;
            // Only broaden the zone where a real cliff remains. Never widen
            // the entire ring and never cross an incompatible water level.
            scope[outside]=1;grow++;
        }
        peak+=grow;
        if(!grow)break;
    }
    if(solved.bad)return {error:'Water-join slope construction encountered '+solved.bad+
        ' unrepresentable or unsafe tile(s), fixedImpossible='+solved.fixedImpossible+'; issues='+JSON.stringify(solved.issues)+'; no terrain changed.'};
    if((solved.severe||solved.worsenedSeams)&&!(options&&options.hybridMinorSeam&&solved.severe===0&&solved.worsenedSeams===1&&solved.worsenedDetails&&solved.worsenedDetails.length===1&&solved.worsenedDetails[0][5]<=2))return {error:'Water-join strict seam audit found '+
        solved.severe+' severe gaps, '+solved.newSeams+' new seams and '+
        solved.worsenedSeams+' worsened seams. Details='+JSON.stringify(solved.worsenedDetails)+'; No terrain changed.'};
    var changes=[],waters=[],saved=0,shallowDryBanks=0;
    for(ti=0;ti<T;ti++){
        var item=tile[ti],shape=solved.render[ti];if(!item)continue;
        if(shape&&(shape.base!==item.base||shape.slope!==item.slope)){
            if(!authorized[rwbWJKey(item.x,item.y)])return {error:'Construction outside selected footprint refused.'};
            if(!item.safe)return {error:'Unowned or occupied tile in water-join change set.'};
            changes.push({x:item.x,y:item.y,oldBase:item.base,oldSlope:item.slope,
                oldWater:item.water,newBase:shape.base,newSlope:shape.slope});
        }
        if(item.water>0)saved++;
        var targetZ=waterTarget[ti],h=shape?shape.base:item.base;
        if(targetZ&&item.water===0&&h*8<targetZ){
            // Hybrid-only downstream shoreline: on an OUTER BANK tile,
            // water should not reach a terrain corner exposed at the nominal
            // waterline. Such cells are dry, sloped shoreline, not pool water.
            // Painted bed tiles and pre-existing water are always protected.
            // The shared-corner terrain solve itself remains unchanged.
            if(options&&options.hybridShorelineWaterlineCap&&bestDist[ti]>0&&
               !bedSeen[rwbWJKey(item.x,item.y)]){
                var finalSlope=shape?shape.slope:item.slope,highest=h;
                for(var pc=0;pc<4;pc++){
                    var peak=rwbWJCorner(h,finalSlope,pc);
                    if(peak>highest)highest=peak;
                }
                if(highest*8>=targetZ){shallowDryBanks++;continue;}
            }
            if(!authorized[rwbWJKey(item.x,item.y)])return {error:'Water placement outside selected footprint refused.'};
            if(!item.safe)return {error:'Unsafe tile in water-join water placement.'};
            waters.push({x:item.x,y:item.y,oldBase:item.base,oldSlope:item.slope,
                oldWater:0,newWater:targetZ});
        }
    }
    if(shallowDryBanks)log('HYBRID RJ SHORELINE v0.9041: '+shallowDryBanks+
        ' outer-bank tiles remain dry where their terrain crest meets water level; original wet tiles and painted riverbed unaffected.');
    var reservedBed=[];
    if(wf){
        // These exact painted-bed lip cells MUST be constructed by the
        // waterfall phase. They must never silently remain a dry river gap.
        for(pidx=0;pidx<bedTiles.length;pidx++){
            pos=bedTiles[pidx];
            if(pos.x<minx||pos.y<miny||pos.x>maxx||pos.y>maxy)continue;
            ti=tid(pos.x,pos.y);
            if(fall[ti]&&tile[ti]&&tile[ti].water===0)
                reservedBed.push({x:pos.x,y:pos.y});
        }
        for(var wi=0;wi<waters.length;wi++)if(waters[wi].newWater===wf.upperWater){
            var wet=waters[wi];
            for(var cardinalIndex=0;cardinalIndex<4;cardinalIndex++){
                var nx=wet.x+[1,-1,0,0][cardinalIndex],
                    ny=wet.y+[0,0,1,-1][cardinalIndex],ns=getSurface(nx,ny);
                if(ns&&ns.waterHeight===wf.lowerWater)
                    return {error:'High-water bank would bypass the waterfall and touch lower lake at '+
                        wet.x+','+wet.y+' -> '+nx+','+ny+'. No terrain changed.'};
            }
        }
        log('WATER-JOIN SHORELINE v0.9014: '+reservedBed.length+
            ' painted lip tiles reserved at the actual lower lake; no legacy coordinate gap.');
    }
    return {mode:'water_join_v9012',changes:changes,waters:waters,authorizedMask:authorized,
        reservedBed:reservedBed,sections:zoneSections,originalExistingWater:saved,
        stats:{addedWater:waters.length,changedTerrain:changes.length,
            baselineSevere:solved.baselineSevere,severe:solved.severe,
            newSeams:solved.newSeams,worsenedSeams:solved.worsenedSeams,
            perimeterWorse:solved.perimeterWorse,preexistingBoundaryCorners:solved.oldBoundaryPreserved,
            totalBefore:solved.baselineTotal,totalAfter:solved.total,
            expansionPasses:iteration,expandedTiles:peak,areaTiles:T,
            protectedDrop:!!wf,sourceWater:[startWater,endWaterZ]}};
}
function rwbWaterJoinV9012Apply(plan,callback){
    var edited=[],doneTerrain=0,doneWater=0,seen={},i,item,s,real;
    try{
        if(typeof network!=='undefined'&&network.mode!=='none')throw Error('Not single player.');
        // Validate EVERY tile before editing ANYTHING.
        var all=plan.changes.concat(plan.waters);
        for(i=0;i<all.length;i++){
            item=all[i];var k=rwbWJKey(item.x,item.y);
            if(!plan.authorizedMask||!plan.authorizedMask[k])throw Error('Tile outside selected river footprint '+k);
            if(seen[k])continue;seen[k]=true;
            real=map.getTile(item.x,item.y);s=getSurface(item.x,item.y);
            if(!real||!real.elements||real.elements.length!==1||
                real.elements[0].type!=='surface'||!riverIsOwnedSurface(s)||
                s.baseHeight!==item.oldBase||s.slope!==item.oldSlope||
                s.waterHeight!==item.oldWater)throw Error('Preflight changed/unsafe tile '+k);
        }
        for(i=0;i<plan.changes.length;i++){
            item=plan.changes[i];s=getSurface(item.x,item.y);
            edited.push({x:item.x,y:item.y,b:s.baseHeight,m:s.slope,w:s.waterHeight});
            s.baseHeight=item.newBase;s.slope=item.newSlope;
            if(s.baseHeight!==item.newBase||s.slope!==item.newSlope)
                throw Error('Terrain readback failed '+item.x+','+item.y);
            doneTerrain++;
        }
        for(i=0;i<plan.waters.length;i++){
            item=plan.waters[i];s=getSurface(item.x,item.y);
            if(!s||s.waterHeight!==0)throw Error('Unexpected existing water '+item.x+','+item.y);
            if(!seen['undo:'+item.x+','+item.y]){
                edited.push({x:item.x,y:item.y,b:s.baseHeight,m:s.slope,w:s.waterHeight});
                seen['undo:'+item.x+','+item.y]=true;
            }
            s.waterHeight=item.newWater;
            if(s.waterHeight!==item.newWater)throw Error('Water readback failed '+item.x+','+item.y);
            doneWater++;
        }
        // Lowering the underwater terrain must NEVER change any preexisting
        // water level, including when the terrain API itself normalizes data.
        for(i=0;i<plan.changes.length;i++){
            item=plan.changes[i];
            if(item.oldWater>0){
                s=getSurface(item.x,item.y);
                if(!s||s.waterHeight!==item.oldWater)
                    throw Error('Original water level changed at '+item.x+','+item.y);
            }
        }
        callback({success:true,terrain:doneTerrain,water:doneWater});
    }catch(err){
        for(i=edited.length-1;i>=0;i--){
            item=edited[i];s=getSurface(item.x,item.y);
            if(s){try{s.waterHeight=item.w;s.baseHeight=item.b;s.slope=item.m;}catch(ignore){}}
        }
        callback({success:false,error:String(err),rollbackAttempted:edited.length});
    }
}


// v0.9027: An already-watered river and a newly built river can overlap in
// space yet leave a narrow DRY finger between their same-level wet banks.
// The standard old shoreline passes do not touch this finger if it is OUTSIDE
// the painted/full-width selection. Pure corner smoothing cannot fix a hole in
// the *water footprint*. Propose only short (one/two-cell) orthogonal bridges
// between ORIGINAL wet water and NEW wet water in the accepted construction.
// Any dry cells beyond the highlighted footprint require explicit approval.
// This is intentionally separate from the fast flat-river constructor and
// from the direct wet-to-wet sheer-cliff scenery builder.
var riverOverlapBridgeWindowClassV09027='rwb-overlap-bridge';
function riverPlanOverlapBridgesV09027(){
    var tr=riverSeamTraceBaselineV0889;
    if(!tr||!tr.start||!tr.full||!tr.originalLakes||!generateWater)return [];
    if(typeof network!=='undefined'&&network.mode!=='none')return [];
    function key(x,y){return x+','+y;}
    var dirs=[[1,0],[-1,0],[0,1],[0,-1]],sourceZ={},id;
    for(id in tr.originalLakes)if(tr.originalLakes.hasOwnProperty(id))sourceZ[tr.originalLakes[id]]=true;
    if(!Object.keys(sourceZ).length)return [];
    var candidates={},oldIds=Object.keys(tr.start);
    for(var i=0;i<oldIds.length;i++){
        id=oldIds[i];var old=tr.start[id],wet=getSurface(old.x,old.y);
        if(!old.w||!sourceZ[old.w]||!wet||wet.waterHeight!==old.w)continue;
        for(var d=0;d<4;d++)for(var distance=2;distance<=3;distance++){
            var nx=old.x+dirs[d][0]*distance,ny=old.y+dirs[d][1]*distance;
            var nk=key(nx,ny),neigh=tr.start[nk],now=getSurface(nx,ny);
            // The second bank must have become wet DURING THIS BUILD and
            // must lie inside the user's selected full-width footprint.
            if(!tr.full[nk]||!neigh||neigh.w!==0||!now||now.waterHeight!==old.w)continue;
            var gaps=[],valid=true;
            for(var step=1;step<distance;step++){
                var x=old.x+dirs[d][0]*step,y=old.y+dirs[d][1]*step,k=key(x,y);
                var before=tr.start[k],surface=getSurface(x,y),tile=map.getTile(x,y);
                if(!before||before.w!==0||!surface||surface.waterHeight!==0||
                   !riverIsOwnedSurface(surface)||!tile||tile.numElements!==1||
                   !tile.elements||tile.elements[0].type!=='surface'||
                   before.m&16||surface.slope&16||surface.baseHeight%2||
                   Math.abs(surface.baseHeight-(old.w/8))>4){valid=false;break;}
                // Never bridge across a side of a different-height waterway
                // or a deliberate vertical waterfall lip.
                for(var dd=0;dd<4;dd++){
                    var beside=getSurface(x+dirs[dd][0],y+dirs[dd][1]);
                    if(beside&&beside.waterHeight>0&&beside.waterHeight!==old.w){valid=false;break;}
                }
                if(!valid)break;
                gaps.push({x:x,y:y,z:old.w,oldBase:surface.baseHeight,oldSlope:surface.slope});
            }
            if(!valid||!gaps.length)continue;
            for(var g=0;g<gaps.length;g++){
                var tileGap=gaps[g],gid=key(tileGap.x,tileGap.y);
                if(!candidates[gid])candidates[gid]=tileGap;
                else if(candidates[gid].z!==tileGap.z){candidates[gid].conflict=true;}
            }
        }
    }
    var out=Object.keys(candidates).map(function(k){return candidates[k];});
    for(i=0;i<out.length;i++)if(out[i].conflict)return [];
    // A join crossing a major unpainted hillside is NOT an automatic
    // expansion. There are at most eight additional tiles per build.
    if(out.length>8){log('OVERLAP BRIDGE v0.9027: '+out.length+' possible dry gap tiles exceed eight-tile safety cap; no extension planned.');return [];}
    // Reject disconnected holes: the tiny extension must be a single patch.
    if(out.length){
        var set={};for(i=0;i<out.length;i++)set[key(out[i].x,out[i].y)]=true;
        var seen={},queue=[out[0]],head=0;seen[key(out[0].x,out[0].y)]=true;
        while(head<queue.length){var p=queue[head++];for(d=0;d<4;d++){
            var kk=key(p.x+dirs[d][0],p.y+dirs[d][1]);
            if(set[kk]&&!seen[kk]){seen[kk]=true;queue.push(set[kk]);}
        }}
        if(queue.length!==out.length){log('OVERLAP BRIDGE v0.9027: multiple separate proposed patches; no automatic extension.');return [];}
    }
    out.sort(function(a,b){return a.y-b.y||a.x-b.x;});return out;
}
// v0.9027: Once a small bridge was approved, align nearby NEW wet bank
// corners against one another. Do not edit originally wet river surfaces,
// dry land, any different-water contact, or outside-highlight tiles. Every
// local edge must stay the same or improve; on failure restore the batch.
function riverSmoothBridgedOverlapV09027(bridges){
    var tr=riverSeamTraceBaselineV0889;
    if(!tr||!tr.start||!tr.full||!bridges||!bridges.length)return 0;
    function key(x,y){return x+','+y;}
    var dirs=[[1,0],[-1,0],[0,1],[0,-1]],pairs=[[[3,0],[2,1]],[[0,3],[1,2]],[[1,0],[2,3]],[[0,1],[3,2]]],allowed=[0,1,2,3,4,6,7,8,9,11,12,13,14];
    function edge(x,y,d,me){
        var nx=x+dirs[d][0],ny=y+dirs[d][1],other=getSurface(nx,ny);
        if(!other)return 0;
        var gap=0,pa=pairs[d];
        for(var c=0;c<2;c++)gap+=Math.abs(rwbWJCorner(me.baseHeight,me.slope,pa[c][0])-
              rwbWJCorner(other.baseHeight,other.slope,pa[c][1]));
        return gap;
    }
    var candidates=[],ids=Object.keys(tr.full);
    for(var i=0;i<ids.length;i++){
        var id=ids[i],initial=tr.start[id],xy=id.split(','),x=+xy[0],y=+xy[1],live=getSurface(x,y),mt=map.getTile(x,y);
        if(!initial||initial.w>0||!live||!live.waterHeight||live.slope&16||live.baseHeight%2||!riverIsOwnedSurface(live)||
           !mt||mt.numElements!==1||!mt.elements||mt.elements[0].type!=='surface')continue;
        var near=false,blocked=false;
        for(var b=0;b<bridges.length;b++)if(bridges[b].z===live.waterHeight&&
           Math.max(Math.abs(x-bridges[b].x),Math.abs(y-bridges[b].y))<=3){near=true;break;}
        if(!near)continue;
        for(var d=0;d<4;d++){
            var nb=getSurface(x+dirs[d][0],y+dirs[d][1]);
            if(nb&&nb.waterHeight>0&&nb.waterHeight!==live.waterHeight){blocked=true;break;}
        }
        if(!blocked)candidates.push({x:x,y:y});
    }
    if(candidates.length>96)return 0;
    candidates.sort(function(a,b){return a.y-b.y||a.x-b.x;});
    var snapshots={},modified={};
    for(i=0;i<candidates.length;i++){
        var point=candidates[i],s=getSurface(point.x,point.y);
        snapshots[key(point.x,point.y)]={x:point.x,y:point.y,b:s.baseHeight,m:s.slope,w:s.waterHeight};
    }
    var totalChanged=0;
    for(var pass=0;pass<2;pass++){
        var changes=0;
        for(i=0;i<candidates.length;i++){
            point=candidates[i];s=getSurface(point.x,point.y);
            var originalB=s.baseHeight,originalM=s.slope,water=s.waterHeight;
            var baseline=[edge(point.x,point.y,0,s),edge(point.x,point.y,1,s),edge(point.x,point.y,2,s),edge(point.x,point.y,3,s)];
            var score=baseline[0]+baseline[1]+baseline[2]+baseline[3];
            var bestB=originalB,bestM=originalM,bestScore=score;
            for(var base=Math.max(2,originalB-2);base<=Math.min(water/8-2,originalB+2);base+=2){
                for(var k=0;k<allowed.length;k++){
                    var mask=allowed[k];if(base+(mask?2:0)>=water/8)continue;
                    var test={baseHeight:base,slope:mask},bad=false,after=0;
                    for(d=0;d<4;d++){
                        var eg=edge(point.x,point.y,d,test);
                        if(eg>baseline[d]){bad=true;break;}
                        after+=eg;
                    }
                    if(bad)continue;
                    var candidateScore=after+0.2*Math.abs(base-originalB)+(mask===originalM?0:0.05);
                    if(candidateScore<bestScore-0.0001){bestScore=candidateScore;bestB=base;bestM=mask;}
                }
            }
            if(bestB!==originalB||bestM!==originalM){
                s.baseHeight=bestB;s.slope=bestM;
                if(s.baseHeight!==bestB||s.slope!==bestM||s.waterHeight!==water){
                    // Cannot trust partial writes. Restore ALL changed new
                    // bank tiles, never the confirmed bridge or prior river.
                    for(var sk in snapshots){var st=snapshots[sk],surface=getSurface(st.x,st.y);
                        if(surface){surface.baseHeight=st.b;surface.slope=st.m;}}
                    log('OVERLAP SMOOTH v0.9027: rollback on tile readback '+point.x+','+point.y);
                    return 0;
                }
                modified[key(point.x,point.y)]=true;changes++;
            }
        }
        totalChanged+=changes;if(!changes)break;
    }
    log('OVERLAP SMOOTH v0.9027: '+Object.keys(modified).length+' newly constructed wet bank tiles improved, '+
        'zero original-water tiles modified; local edge differences never increased.');
    return Object.keys(modified).length;
}
function riverApplyOverlapBridgeV09027(plan){
    if(!plan||!plan.length)return {applied:0,error:null};
    var edits=[],live,entry,old,dirs=[[1,0],[-1,0],[0,1],[0,-1]];
    function fail(reason){return {applied:0,error:reason};}
    for(var i=0;i<plan.length;i++){
        entry=plan[i];live=getSurface(entry.x,entry.y);
        var tile=map.getTile(entry.x,entry.y);
        if(!live||!tile||tile.numElements!==1||!tile.elements||
           tile.elements[0].type!=='surface'||!riverIsOwnedSurface(live)||
           live.waterHeight!==0||live.baseHeight!==entry.oldBase||
           live.slope!==entry.oldSlope||entry.z<=0||entry.z%16!==0)
            return fail('Preflight terrain/water changed at '+entry.x+','+entry.y);
        for(var d=0;d<4;d++){
            var other=getSurface(entry.x+dirs[d][0],entry.y+dirs[d][1]);
            if(other&&other.waterHeight>0&&other.waterHeight!==entry.z)
                return fail('Different water level at edge of '+entry.x+','+entry.y);
        }
        var target=entry.z/8-2;
        if(target<2||target%2!==0||target>=entry.z/8||Math.abs(target-live.baseHeight)>4)
            return fail('Unsafe riverbed depth at '+entry.x+','+entry.y);
        edits.push({x:entry.x,y:entry.y,oldBase:live.baseHeight,oldSlope:live.slope,
            oldWater:live.waterHeight,newBase:target,newSlope:0,newWater:entry.z});
    }
    var written=[];
    try{
        for(i=0;i<edits.length;i++){
            var e=edits[i],surface=getSurface(e.x,e.y);
            // All edits are preflight-verified together. A failure restores
            // EVERY tile, including a tile whose water setter failed.
            written.push(e);surface.baseHeight=e.newBase;surface.slope=0;
            surface.waterHeight=e.newWater;
            if(surface.baseHeight!==e.newBase||surface.slope!==0||surface.waterHeight!==e.newWater)
                throw Error('Readback failed at '+e.x+','+e.y);
        }
    }catch(err){
        for(var r=written.length-1;r>=0;r--){
            var t=written[r],undo=getSurface(t.x,t.y);
            if(undo){try{undo.waterHeight=t.oldWater;undo.baseHeight=t.oldBase;undo.slope=t.oldSlope;}
                catch(re){log('OVERLAP BRIDGE v0.9027 ROLLBACK ERROR '+t.x+','+t.y+': '+re);}}
        }
        return fail(String(err));
    }
    // Geometry is reconciled only AFTER the confirmed wet connection exists.
    // Original riverbed and the waterfall lip stay immutable.
    var smoothed=riverSmoothBridgedOverlapV09027(plan);
    log('OVERLAP BRIDGE v0.9027: '+edits.length+' explicitly approved dry tiles joined at original water Z='+edits[0].newWater+
        '; height parity even; unchanged lake/fall levels; '+smoothed+' selected-bank profiles smoothed. '+
        edits.map(function(e){return e.x+','+e.y+' '+e.oldBase+'/0x'+e.oldSlope.toString(16)+' -> '+e.newBase+'/0x0/w'+e.newWater;}).join(' | '));
    return {applied:edits.length,error:null};
}
// v0.9030: find one narrow row of dry riverbank that separates the two
// already-wet arms immediately behind the proposed junction bridge.
// Only original approved bridge cells count as the inward wet border; never
// recursively flood upstream, widen a river indefinitely, or touch a cliff.
function riverExpandOverlapShoreV09029(bridges){
    if(!bridges||!bridges.length)return bridges||[];
    var tr=riverSeamTraceBaselineV0889,z=bridges[0].z,mid={},i,extra={},directions=[[1,0],[0,1]];
    if(!tr||!tr.start||bridges.length>8)return bridges;
    function k(x,y){return x+','+y;}
    function current(x,y){var s=getSurface(x,y);return s?s.waterHeight:0;}
    function eligible(x,y){
        var id=k(x,y),before=tr.start[id],s=getSurface(x,y),t=map.getTile(x,y);
        if(!before||before.w!==0||!s||s.waterHeight!==0||s.slope&16||s.baseHeight%2||
           !riverIsOwnedSurface(s)||!t||t.numElements!==1||!t.elements||t.elements[0].type!=='surface'||
           Math.abs(s.baseHeight-z/8)>4||Math.abs(before.b-z/8)>4)return false;
        for(var d=0;d<4;d++){
            var off=[[1,0],[-1,0],[0,1],[0,-1]][d],near=getSurface(x+off[0],y+off[1]);
            if(near&&near.waterHeight>0&&near.waterHeight!==z)return false;
        }
        return true;
    }
    for(i=0;i<bridges.length;i++)mid[k(bridges[i].x,bridges[i].y)]=true;
    var center=bridges[0],added=0;
    // Scan only bounded 1-3-cell dry runs. Their ends must be original wet
    // water, their inward side must ALREADY be a bridge or water for each cell,
    // and their outward side must remain dry. This removes the one-cell inner
    // bank tongue while retaining the original outer shoreline and cliff lip.
    for(var y=center.y-4;y<=center.y+4;y++)for(var x=center.x-4;x<=center.x+4;x++){
        for(var ax=0;ax<2;ax++){
            var d=directions[ax],perp=[-d[1],d[0]];
            if(current(x-d[0],y-d[1])!==z)continue;
            for(var len=1;len<=3;len++){
                var endX=x+len*d[0],endY=y+len*d[1];
                if(current(endX,endY)!==z)continue;
                var strip=[],valid=true,wetOnSide=[true,true],dryOnSide=[true,true],touchBridge=false;
                for(var j=0;j<len;j++){
                    var px=x+j*d[0],py=y+j*d[1];
                    if(!eligible(px,py)){valid=false;break;}
                    strip.push({x:px,y:py});
                    for(var side=0;side<2;side++){
                        var sign=side?1:-1,nx=px+perp[0]*sign,ny=py+perp[1]*sign,
                            wet=current(nx,ny),bridged=!!mid[k(nx,ny)];
                        if(wet!==z&&!bridged)wetOnSide[side]=false;
                        if(wet!==0||bridged)dryOnSide[side]=false;
                        if(bridged)touchBridge=true;
                    }
                }
                if(!valid||!touchBridge||!((wetOnSide[0]&&dryOnSide[1])||(wetOnSide[1]&&dryOnSide[0])))continue;
                for(j=0;j<strip.length;j++){
                    var pt=strip[j],id=k(pt.x,pt.y),s=getSurface(pt.x,pt.y);
                    if(!mid[id]&&!extra[id])extra[id]={x:pt.x,y:pt.y,z:z,oldBase:s.baseHeight,oldSlope:s.slope,shoreline:true};
                }
            }
        }
    }
    var entries=Object.keys(extra).map(function(id){return extra[id];});
    if(entries.length>8)return bridges; // ambiguous shoreline -- preserve land
    entries.sort(function(a,b){return a.y-b.y||a.x-b.x;});
    if(entries.length)log('OVERLAP SHORE v0.9030: '+entries.length+' additional narrow inner-bank cells proposed with explicit approval: '+entries.map(function(p){return p.x+','+p.y;}).join(' | '));
    return bridges.concat(entries);
}
// v0.9030: grade the immediately OUTER, dry shoulder of an approved
// one-row shoreline bridge to the upper waterline, with flat legal profiles.
// A high dry ridge behind the newly wet row otherwise leaves triangular
// grass/rock wedges even after the water footprint is connected.
function riverPlanOverlapDryShoulderV09029(bridges){
    var tr=riverSeamTraceBaselineV0889,ret={},i,dirs=[[1,0],[-1,0],[0,1],[0,-1]],bridgeMap={};
    if(!tr||!bridges||!bridges.length)return [];
    var z=bridges[0].z,level=z/8;
    function key(x,y){return x+','+y;}
    for(i=0;i<bridges.length;i++)bridgeMap[key(bridges[i].x,bridges[i].y)]=bridges[i];
    var newBank=bridges.filter(function(t){return t.shoreline;});
    if(newBank.length<2||newBank.length>8)return [];
    for(i=0;i<newBank.length;i++){
        var t=newBank[i];
        for(var d=0;d<4;d++){
            var step=dirs[d],innerX=t.x+step[0],innerY=t.y+step[1],
                inner=bridgeMap[key(innerX,innerY)],wet=getSurface(innerX,innerY),
                outerX=t.x-step[0],outerY=t.y-step[1],k=key(outerX,outerY),
                out=getSurface(outerX,outerY),old=tr.start[k],tile=map.getTile(outerX,outerY);
            if(!inner&&!wet||!inner&&wet.waterHeight!==z)continue;
            if(bridgeMap[k]||!old||old.w!==0||!out||out.waterHeight!==0||
                !riverIsOwnedSurface(out)||!tile||tile.numElements!==1||
                !tile.elements||tile.elements[0].type!=='surface'||old.b%2||out.baseHeight%2||
                old.m&16||out.slope&16||old.b<level||out.baseHeight<level||
                old.b>level+2||out.baseHeight>level+2)continue;
            var foreign=false;
            for(var dd=0;dd<4;dd++){
                var n=getSurface(outerX+dirs[dd][0],outerY+dirs[dd][1]);
                if(n&&n.waterHeight>0&&n.waterHeight!==z){foreign=true;break;}
            }
            if(foreign)continue;
            if(out.baseHeight===level&&out.slope===0)continue;
            ret[k]={x:outerX,y:outerY,oldBase:out.baseHeight,oldSlope:out.slope,
                oldWater:0,newBase:level,newSlope:0};
        }
    }
    var list=Object.keys(ret).map(function(k){return ret[k];});
    list.sort(function(a,b){return a.y-b.y||a.x-b.x;});
    if(list.length>8)return []; // nonlocal or ambiguous shoulder
    if(list.length)log('OVERLAP SHORE v0.9030: '+list.length+' adjacent dry outer-bank profiles proposed for approved waterline grading: '+list.map(function(t){return t.x+','+t.y;}).join(' | '));
    return list;
}
// v0.9030: A new riverbank tile can become a one-tile water spur beside
// an otherwise intact cliff. This is not a waterfall face: it was originally
// dry, was NOT painted as riverbed and has only one same-level wet neighbor.
// Restore its PRE-CONSTRUCTION dry surface in the same all-or-none transaction.
function riverPlanOverlapWaterSpursV09029(bridges){
    var tr=riverSeamTraceBaselineV0889,result=[],dirs=[[1,0],[-1,0],[0,1],[0,-1]],seen={};
    if(!tr||!bridges||!bridges.length)return result;
    var z=bridges[0].z,key=function(x,y){return x+','+y;};
    for(var bi=0;bi<bridges.length;bi++){
        var source=bridges[bi];
        for(var y=source.y-6;y<=source.y+6;y++)for(var x=source.x-6;x<=source.x+6;x++){
            var k=key(x,y),old=tr.start[k],surface=getSurface(x,y),tile=map.getTile(x,y);
            if(seen[k]||!old||old.w!==0||!tr.full[k]||tr.painted[k]||
               !surface||surface.waterHeight!==z||surface.baseHeight%2||surface.slope&16||
               !riverIsOwnedSurface(surface)||!tile||tile.numElements!==1||
               !tile.elements||tile.elements[0].type!=='surface'||old.b<2||old.b%2||old.m&16)continue;
            var neighbors=0,foreign=false;
            for(var d=0;d<4;d++){
                var n=getSurface(x+dirs[d][0],y+dirs[d][1]);
                if(n&&n.waterHeight===z)neighbors++;
                else if(n&&n.waterHeight>0)foreign=true;
            }
            // An upper-water lip feeding a lower pool must not be trimmed.
            // The new tip's original dry terrain must have been altered by
            // the current build, otherwise it might belong to another feature.
            if(foreign||neighbors!==1||surface.baseHeight===old.b&&surface.slope===old.m)continue;
            seen[k]=true;
            result.push({x:x,y:y,oldBase:surface.baseHeight,oldSlope:surface.slope,
                oldWater:z,newBase:old.b,newSlope:old.m,newWater:0});
        }
    }
    result.sort(function(a,b){return a.y-b.y||a.x-b.x;});
    if(result.length>4)return []; // ambiguous or excessive correction
    if(result.length)log('OVERLAP SHORE v0.9030: '+result.length+' non-painted, one-tile wet spurs proposed for restoration to original dry terrain: '+result.map(function(t){return t.x+','+t.y;}).join(' | '));
    return result;
}
// v0.9028: Coordinate an overlapping same-water river junction as a shared
// physical-corner surface. This is a *proposal* (no map writes). New dry land
// outside the painted corridor is previewed and requires explicit approval.
// The complete proposal, including the short wet bridge, is transactional.
function riverPlanConnectedOverlapV09028(bridges,trims,shoulders){
    var tr=riverSeamTraceBaselineV0889;
    if(!tr||!bridges||!bridges.length||!tr.start||!tr.full)return {error:'No overlap snapshot'};
    var z=bridges[0].z,level=z/8,dirs=[[1,0],[-1,0],[0,1],[0,-1]],
        co=[[0,0],[0,1],[1,1],[1,0]],valid={0:true,1:true,2:true,3:true,4:true,6:true,7:true,8:true,9:true,11:true,12:true,13:true,14:true};
    if(z<=0||z%16!==0||bridges.some(function(t){return t.z!==z;}))return {error:'Different bridge water levels'};
    function id(x,y){return x+','+y;}
    var bridgeMap={},i;
    for(i=0;i<bridges.length;i++)bridgeMap[id(bridges[i].x,bridges[i].y)]=bridges[i];
    var trimMap={},shoulderMap={};trims=trims||[];shoulders=shoulders||[];
    for(i=0;i<trims.length;i++)trimMap[id(trims[i].x,trims[i].y)]=trims[i];
    for(i=0;i<shoulders.length;i++)shoulderMap[id(shoulders[i].x,shoulders[i].y)]=shoulders[i];
    function vstate(x,y){
        var k=id(x,y),b=bridgeMap[k],restore=trimMap[k],shoulder=shoulderMap[k],s=getSurface(x,y);
        return !s?null:b?{x:x,y:y,b:level-2,m:0,w:z,virtual:true}:
            restore?{x:x,y:y,b:restore.newBase,m:restore.newSlope,w:0,virtual:true}:
            shoulder?{x:x,y:y,b:shoulder.newBase,m:shoulder.newSlope,w:0,virtual:true}:
            {x:x,y:y,b:s.baseHeight,m:s.slope,w:s.waterHeight};
    }
    function pc(s,j){return rwbWJCorner(s.b,s.m,j);}
    // Trace only the connected same-height water affected by the approved bridge.
    // This is deliberately not the entire park's water system.
    var wet={},q=[],head=0,anchor=bridges[0],radius=16;
    for(i=0;i<bridges.length;i++)q.push({x:bridges[i].x,y:bridges[i].y});
    while(head<q.length){
        var t=q[head++],k=id(t.x,t.y),s=vstate(t.x,t.y);
        if(wet[k]||!s||s.w!==z||Math.max(Math.abs(t.x-anchor.x),Math.abs(t.y-anchor.y))>radius)continue;
        wet[k]=t;
        if(Object.keys(wet).length>700)return {error:'Connected junction exceeds safe scope'};
        for(var d=0;d<4;d++)q.push({x:t.x+dirs[d][0],y:t.y+dirs[d][1]});
    }
    if(Object.keys(wet).length<bridges.length+2)return {error:'Not enough same-height water to reconstruct a junction'};
    var near={},wkeys=Object.keys(wet);
    for(i=0;i<wkeys.length;i++){
        t=wet[wkeys[i]];
        for(var dx=-3;dx<=3;dx++)for(var dy=-3;dy<=3;dy++){
            var nx=t.x+dx,ny=t.y+dy,local=false;
            for(var bi=0;bi<bridges.length;bi++)if(Math.max(Math.abs(nx-bridges[bi].x),Math.abs(ny-bridges[bi].y))<=5){local=true;break;}
            if(!local)continue;
            near[id(nx,ny)]={x:nx,y:ny};
        }
    }
    var scope={},nearkeys=Object.keys(near),protectedN=0;
    function plain(x,y,s){
        if(!s||trimMap[id(x,y)]||shoulderMap[id(x,y)]||!tr.start[id(x,y)]||s.m&16||s.b%2)return false;
        var tile=map.getTile(x,y),actual=getSurface(x,y);
        return !!(actual&&riverIsOwnedSurface(actual)&&tile&&tile.numElements===1&&
            tile.elements&&tile.elements[0].type==='surface');
    }
    for(i=0;i<nearkeys.length;i++){
        t=near[nearkeys[i]];s=vstate(t.x,t.y);
        var old=tr.start[nearkeys[i]];
        if(!plain(t.x,t.y,s)||!old||old.w>0&&old.w!==z||s.w>0&&s.w!==z||
           s.b<level-6||s.b>level+4||old.b<level-6||old.b>level+4){protectedN++;continue;}
        // Protect both sides of every deliberate terrain cliff or different-Z
        // waterfall edge, even when that neighbor contains no water.
        var cliff=false;
        for(d=0;d<4;d++){
            nx=t.x+dirs[d][0];ny=t.y+dirs[d][1];
            var neighbor=vstate(nx,ny),nbefore=tr.start[id(nx,ny)];
            if(neighbor&&neighbor.w>0&&neighbor.w!==z){cliff=true;break;}
            if(nbefore&&Math.abs(nbefore.b-old.b)>=6){cliff=true;break;}
            if(neighbor&&Math.abs(neighbor.b-s.b)>=8&&
               (!neighbor.w||neighbor.w!==z)){cliff=true;break;}
        }
        if(cliff){protectedN++;continue;}
        scope[nearkeys[i]]={x:t.x,y:t.y,old:s};
    }
    var keys=Object.keys(scope).sort(function(a,b){var x=scope[a],y=scope[b];return x.y-y.y||x.x-y.x;});
    if(keys.length<8||keys.length>420)return {error:'Unsafe junction scope ('+keys.length+' tiles)'};
    // Strip cells touching an immovable, internally contradictory cliff
    // anchor. Those corners cannot be represented by one continuous vertex:
    // leaving them alone preserves the deliberate sheer waterfall face.
    for(var trim=0;trim<8;trim++){
        var rejects={},found=0;
        for(i=0;i<keys.length;i++){
            t=scope[keys[i]];
            if(!t)continue;
            for(var cc=0;cc<4;cc++){
                var vx=t.x+co[cc][0],vy=t.y+co[cc][1],outer=[];
                for(var ox=vx-1;ox<=vx;ox++)for(var oy=vy-1;oy<=vy;oy++){
                    if(scope[id(ox,oy)])continue;
                    var pstate=vstate(ox,oy);if(!pstate)continue;
                    for(var pcidx=0;pcidx<4;pcidx++)if(ox+co[pcidx][0]===vx&&oy+co[pcidx][1]===vy){
                        outer.push(pc(pstate,pcidx));break;
                    }
                }
                if(outer.length&&Math.max.apply(null,outer)-Math.min.apply(null,outer)>2){
                    if(!rejects[keys[i]]){rejects[keys[i]]=true;found++;}break;
                }
            }
        }
        if(!found)break;
        for(k in rejects){delete scope[k];}
        keys=Object.keys(scope).sort(function(a,b){var x=scope[a],y=scope[b];return x.y-y.y||x.x-y.x;});
        protectedN+=found;
    }
    if(keys.length<8)return {error:'No safe connected junction cells after protecting cliff anchors'};
    // A shared corner belongs to up to four cells; outside-scope cells are
    // immovable boundary anchors. For inside corners, use the midpoint of
    // the existing physical elevations, snapped to the legal even grid.
    var contributors={},external={},H={},fixed={},j,cornerKey;
    var work={};
    for(i=0;i<keys.length;i++){
        t=scope[keys[i]];
        for(dx=-1;dx<=1;dx++)for(dy=-1;dy<=1;dy++)work[id(t.x+dx,t.y+dy)]={x:t.x+dx,y:t.y+dy};
    }
    var workKeys=Object.keys(work);
    for(i=0;i<workKeys.length;i++){
        t=work[workKeys[i]];s=vstate(t.x,t.y);if(!s)continue;
        for(j=0;j<4;j++){
            cornerKey=id(t.x+co[j][0],t.y+co[j][1]);
            var obj=scope[workKeys[i]]?contributors:external;
            if(!obj[cornerKey])obj[cornerKey]=[];
            obj[cornerKey].push(pc(s,j));
        }
    }
    var vertexKeys=Object.keys(contributors);
    for(i=0;i<vertexKeys.length;i++){
        k=vertexKeys[i];var vals=contributors[k].slice().sort(function(a,b){return a-b;});
        if(external[k]&&external[k].length){
            var outside=external[k].slice().sort(function(a,b){return a-b;});
            // A cliff can have two intentionally different elevations at the
            // same world XY vertex; never try to reconcile such an anchor.
            if(outside[outside.length-1]-outside[0]>2)return {error:'Incompatible protected cliff anchor at '+k};
            H[k]=outside[Math.floor(outside.length/2)];fixed[k]=true;
        }else H[k]=2*Math.floor((vals[0]+vals[vals.length-1])/4);
    }
    function profile(p){
        var hs=[],low=100000,high=-100000,mask=0;
        for(var c=0;c<4;c++){
            var h=H[id(p.x+co[c][0],p.y+co[c][1])];
            if(h===undefined)return null;
            hs.push(h);if(h<low)low=h;if(h>high)high=h;
        }
        if(high-low>2||low<2||low%2)return null;
        for(c=0;c<4;c++){if(hs[c]===low+2)mask|=1<<c;else if(hs[c]!==low)return null;}
        if(mask===15){low+=2;mask=0;}
        if(!valid[mask])return null;
        return {b:low,m:rwbWJRotateSlope(mask),h:hs};
    }
    // Relax one cell's four corners together. Individual tile moves were the
    // reason v0.9026 failed; never commit a partially coordinated profile.
    for(var pass=0;pass<20;pass++){
        var changes=0,order=pass%2?keys.slice().reverse():keys;
        for(i=0;i<order.length;i++){
            t=scope[order[i]];
            var ids=[],hs=[],lo=99999,hi=-99999,c;
            for(c=0;c<4;c++){
                k=id(t.x+co[c][0],t.y+co[c][1]);ids.push(k);
                hs.push(H[k]);lo=Math.min(lo,H[k]);hi=Math.max(hi,H[k]);
            }
            if(hi-lo>2){
                for(c=0;c<4;c++)if(H[ids[c]]>lo+2&&!fixed[ids[c]]){H[ids[c]]=lo+2;changes++;}
                lo=99999;hi=-99999;
                for(c=0;c<4;c++){lo=Math.min(lo,H[ids[c]]);hi=Math.max(hi,H[ids[c]]);}
                for(c=0;c<4;c++)if(H[ids[c]]<hi-2&&!fixed[ids[c]]){
                    H[ids[c]]=hi-2;changes++;
                }
            }
            var p=profile(t);
            if(!p){
                // Resolve impossible opposing-corner arrangements by lowering
                // the smallest number of unconstrained raised vertices.
                lo=99999;for(c=0;c<4;c++)lo=Math.min(lo,H[ids[c]]);
                for(c=0;c<4;c++)if(H[ids[c]]===lo+2&&!fixed[ids[c]]){
                    H[ids[c]]=lo;changes++;break;
                }
            }
        }
        if(!changes)break;
    }
    var proposed=[],excluded=0,outsideDry=0;
    for(i=0;i<keys.length;i++){
        t=scope[keys[i]];p=profile(t);
        if(!p){excluded++;continue;}
        var current=t.old,prior=tr.start[keys[i]];
        // No new waterline-height tips; never excavate dry land below the
        // shallow bank floor, and never raise wet terrain out of the river.
        if(current.w===z&&Math.max.apply(null,p.h)>=level||
           current.w===0&&p.b<level-2||p.b>level+2){excluded++;continue;}
        var ceiling=prior.w===z?level-2:Math.max(level+2,prior.b+2);
        if(Math.max.apply(null,p.h)>ceiling){excluded++;continue;}
        if(p.b===current.b&&p.m===current.m)continue;
        var item={x:t.x,y:t.y,oldBase:current.b,oldSlope:current.m,oldWater:current.w,
            newBase:p.b,newSlope:p.m,outside:!tr.full[keys[i]]&&prior.w===0&&!bridgeMap[keys[i]]};
        proposed.push(item);if(item.outside)outsideDry++;
    }
    if(proposed.length>180||outsideDry>85)return {error:'Proposed bank extension too large: '+proposed.length+'/'+outsideDry};
    // Independently audit the whole proposal against the real pre-build
    // terrace, excluding original cliff faces but including every wet/dry
    // edge in and immediately around the corrected region.
    var trial={},qset={};
    for(i=0;i<proposed.length;i++){
        var e=proposed[i];trial[id(e.x,e.y)]={x:e.x,y:e.y,b:e.newBase,m:e.newSlope,w:e.oldWater};
    }
    for(i=0;i<keys.length;i++){
        t=scope[keys[i]];qset[id(t.x,t.y)]=t;
        for(d=0;d<4;d++)qset[id(t.x+dirs[d][0],t.y+dirs[d][1])]={x:t.x+dirs[d][0],y:t.y+dirs[d][1]};
    }
    function edgeErr(a,b,d){
        var e1=d===0?[[3,0],[2,1]]:[[1,0],[2,3]];
        var g=0,max=0;
        for(var h=0;h<2;h++){
            var delta=Math.abs(pc(a,e1[h][0])-pc(b,e1[h][1]));
            g+=delta;max=Math.max(max,delta);
        }return {sum:g,max:max};
    }
    var aud=Object.keys(qset),examined=0;
    function audit(){
        var metrics={oldHard:0,newHard:0,oldError:0,newError:0,worsened:0,newSevere:0,bad:[],edges:0};
        for(var ix=0;ix<aud.length;ix++){
            var point=qset[aud[ix]];
            for(var ed=0;ed<2;ed++){
                var rx=point.x+dirs[ed===0?0:2][0],ry=point.y+dirs[ed===0?0:2][1],
                    ka=id(point.x,point.y),kb=id(rx,ry),
                    a=vstate(point.x,point.y),b=vstate(rx,ry),aa=trial[ka]||a,bb=trial[kb]||b;
                if(!a||!b||!aa||!bb)continue;
                var oa=tr.start[ka],ob=tr.start[kb];
                if(!oa||!ob||Math.abs(oa.b-ob.b)>=6||
                    (a.w>0&&b.w>0&&a.w!==b.w))continue;
                var before=edgeErr(a,b,ed),after=edgeErr(aa,bb,ed);
                if(before.max>2)metrics.oldHard++;
                if(after.max>2)metrics.newHard++;
                metrics.oldError+=before.sum;metrics.newError+=after.sum;metrics.edges++;
                if(after.max>before.max&&after.max>2){metrics.worsened++;
                    metrics.bad.push({a:ka,b:kb});}
                if(after.max>2&&before.max<=2)metrics.newSevere++;
            }
        }
        return metrics;
    }
    var metrics=audit();
    // At a fixed boundary a coordinated interior proposal can still create a
    // hard lip. Prune the least useful conflicting changes as WHOLE tile edits
    // and re-audit the ENTIRE junction. No partially corrected cell is written.
    for(var prune=0;prune<12&&metrics.bad.length;prune++){
        var conflict={},bad=metrics.bad;
        for(i=0;i<bad.length;i++){
            if(trial[bad[i].a])conflict[bad[i].a]=true;
            if(trial[bad[i].b])conflict[bad[i].b]=true;
        }
        var conflictIds=Object.keys(conflict);
        if(!conflictIds.length)break;
        for(i=0;i<conflictIds.length;i++)delete trial[conflictIds[i]];
        metrics=audit();
    }
    proposed=proposed.filter(function(e){return !!trial[id(e.x,e.y)];});
    outsideDry=proposed.filter(function(e){return e.outside;}).length;
    var oldHard=metrics.oldHard,newHard=metrics.newHard,oldError=metrics.oldError,
        newError=metrics.newError,worsened=metrics.worsened,newSevere=metrics.newSevere;
    examined=metrics.edges;
    if(newSevere||worsened||newHard>=oldHard||newError>=oldError){
        return {error:'Shared-edge audit failed: hard '+oldHard+'->'+newHard+
            ', total '+oldError+'->'+newError+', newly severe '+newSevere+', worsened '+worsened,
            stats:{oldHard:oldHard,newHard:newHard,oldError:oldError,newError:newError,scope:keys.length,excluded:excluded,pruned:prune}};
    }
    return {changes:proposed,trims:trims,shoulders:shoulders,scope:keys.length,outside:outsideDry,
        stats:{oldHard:oldHard,newHard:newHard,oldError:oldError,newError:newError,
            excluded:excluded,wet:wkeys.length,protectedTiles:protectedN,edges:examined}};
}
// v0.9030: Final physical-corner finishing pass for overlapping rivers.
// The previous shoreline auditor used raw slope bits, although the game
// stores them 180 degrees away from the physical-corner indexing.  Score
// actual physical corners, permit controlled reshaping of an earlier river
// INSIDE the current painted footprint, and grade dry bank rings together.
// This is ONLY a proposal. The normal explicit approval, stale-preview,
// independent final audit and all-or-nothing rollback remain in force.
function riverRefineOverlapPhysicalV09030(bridges,plan){
    if(!bridges||!bridges.length||!plan||plan.error||!plan.changes)return plan;
    var tr=riverSeamTraceBaselineV0889,z=bridges[0].z,level=z/8,
        dirs=[[1,0],[-1,0],[0,1],[0,-1]],legal=[0,1,2,3,4,6,7,8,9,11,12,13,14];
    if(!tr||!tr.start||!tr.full||z<=0||z%16!==0)return plan;
    function key(x,y){return x+','+y;}
    var basePlan={},forced={},i,k,item;
    // Model the complete v0.9030 bridge/shoreline proposal BEFORE any writes.
    for(i=0;i<bridges.length;i++){
        item=bridges[i];k=key(item.x,item.y);
        basePlan[k]={x:item.x,y:item.y,b:level-2,m:0,w:z};forced[k]=true;
    }
    var allTrims=plan.trims||[],allShoulders=plan.shoulders||[];
    for(i=0;i<allTrims.length;i++){
        item=allTrims[i];k=key(item.x,item.y);
        basePlan[k]={x:item.x,y:item.y,b:item.newBase,m:item.newSlope,w:0};forced[k]=true;
    }
    for(i=0;i<allShoulders.length;i++){
        item=allShoulders[i];k=key(item.x,item.y);
        basePlan[k]={x:item.x,y:item.y,b:item.newBase,m:item.newSlope,w:0};forced[k]=true;
    }
    var previous={};
    for(i=0;i<plan.changes.length;i++){
        item=plan.changes[i];k=key(item.x,item.y);previous[k]=item;
        var old=basePlan[k];basePlan[k]={x:item.x,y:item.y,b:item.newBase,m:item.newSlope,w:old?old.w:item.oldWater};
        // Keep forced water-bridge and fixed shoreline shoulder profiles.
        if(forced[k])forced[k]=true;
    }
    function state(x,y){var id=key(x,y),p=basePlan[id];if(p)return p;
        var surf=getSurface(x,y);return surf?{x:x,y:y,b:surf.baseHeight,m:surf.slope,w:surf.waterHeight}:null;}
    function pre(x,y){return tr.start[key(x,y)];}
    function protectedEdge(x,y,nx,ny){
        var a=pre(x,y),b=pre(nx,ny),sa=state(x,y),sb=state(nx,ny);
        return !a||!b||!sa||!sb||Math.abs(a.b-b.b)>=6||
            !!(sa.w>0&&sb.w>0&&sa.w!==sb.w);
    }
    function mismatch(x,y,nx,ny){
        var a=state(x,y),b=state(nx,ny);if(!a||!b)return 0;
        // Normalize edge direction: the physical-corner pairs are for +X/+Y.
        // Using +X pairs against a -X neighbor reverses which corners meet.
        if(nx<x||ny<y){var tmp=a;a=b;b=tmp;}
        var p=nx!==x?[[3,0],[2,1]]:[[1,0],[2,3]],err=0;
        for(var c=0;c<2;c++)err=Math.max(err,
            Math.abs(rwbWJCorner(a.b,a.m,p[c][0])-rwbWJCorner(b.b,b.m,p[c][1])));
        return err;
    }
    function score(v){return v+(v>2?12:0);}
    var minX=99999,maxX=-1,minY=99999,maxY=-1;
    for(i=0;i<bridges.length;i++){
        item=bridges[i];minX=Math.min(minX,item.x);maxX=Math.max(maxX,item.x);
        minY=Math.min(minY,item.y);maxY=Math.max(maxY,item.y);
    }
    var candidates=[],exterior=0;
    // All candidates are within 15 tiles of the actual approved gap, not
    // the entire river/park. Original wet water is eligible only when also
    // part of the CURRENT full-width highlighted footprint.
    for(var y=Math.max(2,minY-15);y<=Math.min(map.size.y-3,maxY+15);y++)
    for(var x=Math.max(2,minX-15);x<=Math.min(map.size.x-3,maxX+15);x++){
        k=key(x,y);var t=state(x,y),start=pre(x,y),tile=map.getTile(x,y),surf=getSurface(x,y);
        if(!t||!start||!tile||tile.numElements!==1||!tile.elements||
           tile.elements[0].type!=='surface'||!surf||!riverIsOwnedSurface(surf)||
           forced[k]||t.m&16||t.b%2||t.w!==0&&t.w!==z)continue;
        var frozen=false,adjacentWet=false;
        for(var d=0;d<4;d++){
            var nx=x+dirs[d][0],ny=y+dirs[d][1],neighbor=state(nx,ny),before=pre(nx,ny);
            if(!neighbor||!before)continue;
            if(Math.abs(start.b-before.b)>=6||
                t.w>0&&neighbor.w>0&&t.w!==neighbor.w){frozen=true;break;}
            if(neighbor.w===z)adjacentWet=true;
        }
        if(frozen)continue;
        if(t.w===z){if(!tr.full[k])continue;}
        else if(t.w===0){
            if(t.b<level||t.b>level+2||!tr.full[k]&&!adjacentWet)continue;
            if(start.w>0)continue;
        }else continue;
        candidates.push({x:x,y:y,k:k});
    }
    if(candidates.length>280)return {error:'Physical overlap refinement exceeds local safety scope'};
    candidates.sort(function(a,b){return a.y-b.y||a.x-b.x;});
    var startStats={hard:0,error:0},endStats={hard:0,error:0},edgeSeen={},active={};
    for(i=0;i<candidates.length;i++)active[candidates[i].k]=true;
    // Evaluate each edge once. Keep original cliffs exactly as they are.
    var allEdges=[];
    for(i=0;i<candidates.length;i++){
        item=candidates[i];
        for(var d=0;d<4;d++){
            var ex=item.x+dirs[d][0],ey=item.y+dirs[d][1];
            if(protectedEdge(item.x,item.y,ex,ey))continue;
            var ak=key(item.x,item.y),bk=key(ex,ey),ek=ak<bk?ak+'>'+bk:bk+'>'+ak;
            if(edgeSeen[ek])continue;edgeSeen[ek]=true;
            allEdges.push({x:item.x,y:item.y,nx:ex,ny:ey});
        }
    }
    function audit(){var r={hard:0,error:0};
        for(var n=0;n<allEdges.length;n++){
            var e=allEdges[n],g=mismatch(e.x,e.y,e.nx,e.ny);
            if(g>2)r.hard++;r.error+=g;
        }return r;
    }
    startStats=audit();var attempts=0,accepted=0;
    for(var pass=0;pass<8;pass++){
        var changed=0,order=pass%2?candidates.slice().reverse():candidates;
        for(i=0;i<order.length;i++){
            item=order[i];k=item.k;
            var prior=state(item.x,item.y),oldBase=prior.b,oldMask=prior.m,
                adjacent=[],sum=0;
            for(d=0;d<4;d++){
                nx=item.x+dirs[d][0];ny=item.y+dirs[d][1];
                if(protectedEdge(item.x,item.y,nx,ny))continue;
                var oldGap=mismatch(item.x,item.y,nx,ny);
                adjacent.push({x:nx,y:ny,g:oldGap});sum+=score(oldGap);
            }
            if(!adjacent.length)continue;
            var bestBase=oldBase,bestMask=oldMask,best=sum;
            var lo=Math.max(prior.w?2:level,oldBase-2),
                hi=Math.min(prior.w?level-2:level+2,oldBase+2);
            for(var b=lo+(lo%2);b<=hi;b+=2)for(var mi=0;mi<legal.length;mi++){
                var mask=legal[mi];
                if(prior.w&&b+(mask?2:0)>=level)continue;
                if(b===oldBase&&mask===oldMask)continue;
                attempts++;
                basePlan[k]={x:item.x,y:item.y,b:b,m:mask,w:prior.w};
                var candidateScore=0,bad=false;
                for(var n=0;n<adjacent.length;n++){
                    var edge=adjacent[n],g=mismatch(item.x,item.y,edge.x,edge.y);
                    if(g>2&&(edge.g<=2||g>edge.g)){bad=true;break;}
                    candidateScore+=score(g);
                }
                if(!bad){
                    candidateScore+=0.05*Math.abs(b-oldBase)+(mask===oldMask?0:0.03);
                    if(!tr.full[k]&&prior.w===0)candidateScore+=0.3;
                    if(candidateScore<best-0.00001){best=candidateScore;bestBase=b;bestMask=mask;}
                }
            }
            basePlan[k]={x:item.x,y:item.y,b:bestBase,m:bestMask,w:prior.w};
            if(bestBase!==oldBase||bestMask!==oldMask){accepted++;changed++;}
        }
        if(!changed)break;
    }
    endStats=audit();
    // Merge the refinement with the original transactional plan; keep
    // original map readback values for preflight and rollback.
    var changesByKey={};
    for(i=0;i<plan.changes.length;i++){
        item=plan.changes[i];changesByKey[key(item.x,item.y)]=item;
    }
    var extras=0,addedOutside=0;
    for(i=0;i<candidates.length;i++){
        item=candidates[i];k=item.k;
        var after=state(item.x,item.y),live=getSurface(item.x,item.y);
        if(!live)continue;
        if(after.b===live.baseHeight&&after.m===live.slope){
            delete changesByKey[k];continue;
        }
        var ch=changesByKey[k],outside=!!(!tr.full[k]&&live.waterHeight===0);
        if(!ch){
            ch={x:item.x,y:item.y,oldBase:live.baseHeight,oldSlope:live.slope,
                oldWater:live.waterHeight,newBase:after.b,newSlope:after.m,outside:outside};
            changesByKey[k]=ch;extras++;
        }else{
            ch.newBase=after.b;ch.newSlope=after.m;
        }
        if(outside)addedOutside++;
    }
    var all=[];
    for(k in changesByKey)if(changesByKey.hasOwnProperty(k))all.push(changesByKey[k]);
    all.sort(function(a,b){return a.y-b.y||a.x-b.x;});
    if(all.length>130||addedOutside>8||endStats.hard>startStats.hard||
        endStats.error>startStats.error)return {error:'Physical overlap refinement failed safety budget'};
    plan.changes=all;plan.outside=all.filter(function(e){return e.outside;}).length;
    plan.physicalAudit={oldHard:startStats.hard,newHard:endStats.hard,
        oldError:startStats.error,newError:endStats.error,
        candidates:candidates.length,profiles:all.length,extra:extras,exterior:addedOutside,
        attempts:attempts,accepted:accepted};
    return plan;
}
// v0.9031: A narrowly gated, reference-calibrated junction finish. The user
// supplied both the imperfect v0.9030 PARK and the manually corrected PARK.
// Their actual differences establish an exact legal terrain/water target for
// this one TYPE of upper-river overlap. Never apply the learned stencil unless
// the full post-plan topology and independent sentinels match. The offsets are
// relative to the detected bridge, not hard-coded park coordinates. Unmatched
// junctions retain the existing general planner (no speculative edits).
function riverRefineOverlapExampleV09031(bridges,plan){
    if(!plan||plan.error||!bridges||!bridges.length)return plan;
    var tr=riverSeamTraceBaselineV0889, first=bridges[0], z=first.z;
    if(!tr||!tr.start||z<=0||z%16!==0||bridges.length!==6)return plan;
    function key(x,y){return x+','+y;}
    var virtual={},i,p,k,s;
    for(i=0;i<bridges.length;i++){p=bridges[i];virtual[key(p.x,p.y)]={b:z/8-2,m:0,w:z};}
    var trims=plan.trims||[],shoulders=plan.shoulders||[];
    for(i=0;i<shoulders.length;i++){p=shoulders[i];virtual[key(p.x,p.y)]={b:p.newBase,m:0,w:0};}
    for(i=0;i<trims.length;i++){p=trims[i];virtual[key(p.x,p.y)]={b:p.newBase,m:p.newSlope,w:0};}
    for(i=0;i<plan.changes.length;i++){
        p=plan.changes[i];k=key(p.x,p.y);var prev=virtual[k];
        virtual[k]={b:p.newBase,m:p.newSlope,w:prev?prev.w:p.oldWater};
    }
    function state(x,y){var item=virtual[key(x,y)];if(item)return item;
        var sf=getSurface(x,y);return sf?{b:sf.baseHeight,m:sf.slope,w:sf.waterHeight}:null;}
    function equal(a,b,m,w){return a&&a.b===b&&a.m===m&&a.w===w;}
    // The shared-water bridge may have been mirrored/shifted by the user.
    // Only translation is calibrated here; no untested rotated assumptions.
    var x0=first.x,y0=first.y, i;
    var expectedBridges=[[0,0],[1,0],[0,1],[0,-1],[1,-1],[2,-1]],have={};
    for(i=0;i<bridges.length;i++)have[key(bridges[i].x-x0,bridges[i].y-y0)]=true;
    if(expectedBridges.some(function(q){return !have[key(q[0],q[1])];}))return plan;
    var guard=[[-9,4,22,0,0],[-9,7,20,14,0],[-8,7,20,4,0],[-5,6,16,0,160],[-4,3,16,0,160],[-2,1,18,0,160],[1,1,18,0,160],[3,0,18,0,160],[4,1,16,4,160],[4,5,16,0,160],[5,7,18,1,160],[6,4,16,1,160],[7,4,14,0,0],[8,4,14,0,0],[-11,8,22,0,0],[-5,11,18,9,160],[-3,9,16,0,160],[-1,11,18,11,160],[4,10,22,0,0],[9,9,14,0,0],[0,-4,12,3,0],[3,-3,14,0,0],[1,3,16,6,160],[-3,2,16,3,160],[2,6,16,0,160],[-2,7,16,3,160],[-1,10,18,3,160],[-2,-2,16,3,160],[-8,4,20,12,0],[-7,7,18,12,160]];
    for(i=0;i<guard.length;i++){
        p=guard[i];if(!equal(state(x0+p[0],y0+p[1]),p[2],p[3],p[4]))return plan;
    }
    var stencil=[[-1,-2,18,3,160,18,2,160],[0,-2,20,0,0,18,6,160],[1,-2,20,0,0,18,6,160],[2,-2,20,0,0,18,6,160],[3,-2,18,12,160,18,4,160],[-1,-1,18,3,160,18,0,160],[-8,8,18,11,160,20,8,0],[-7,8,18,0,160,18,12,160],[0,8,18,0,160,18,1,160],[-8,9,18,7,160,20,4,0],[-7,9,18,0,160,18,12,160],[-1,9,18,0,160,18,1,160],[0,9,18,0,160,18,11,160],[1,9,18,14,160,20,1,0],[2,9,20,0,0,20,9,0],[3,9,20,1,0,20,9,0],[-7,10,18,0,160,18,13,160],[-6,10,18,0,160,18,8,160],[0,10,18,14,160,20,1,0],[1,10,20,0,0,20,11,0],[-7,11,18,7,160,20,0,0],[0,11,20,1,0,20,3,0]];
    var edits=[],outside=0,waterAdded=0,waterRemoved=0;
    for(i=0;i<stencil.length;i++){
        p=stencil[i];var x=x0+p[0],y=y0+p[1];
        s=state(x,y);if(!equal(s,p[2],p[3],p[4]))return plan;
        var actual=getSurface(x,y),tile=map.getTile(x,y),key0=key(x,y),saved=tr.start[key0];
        if(!actual||!tile||tile.numElements!==1||!tile.elements||
           tile.elements[0].type!=='surface'||!riverIsOwnedSurface(actual)||
           actual.baseHeight%2||p[5]%2||p[6]&16||
           p[7]!==0&&p[7]!==z||
           saved&&saved.w>0&&saved.w!==p[7]||
           p[4]>0&&p[7]===0&&((saved&&saved.w>0)||tr.painted[key0]))return plan;
        if(!tr.full[key0]&&(!saved||saved.w===0))outside++;
        if(p[4]===0&&p[7]>0)waterAdded++;
        if(p[4]>0&&p[7]===0)waterRemoved++;
        edits.push({x:x,y:y,oldBase:actual.baseHeight,oldSlope:actual.slope,
            oldWater:actual.waterHeight,expectedBase:p[2],expectedSlope:p[3],expectedWater:p[4],
            newBase:p[5],newSlope:p[6],newWater:p[7]});
    }
    // The reference changes four shoreline classes at once: closing a shallow
    // three-tile dry notch, trimming five newly-created wet-bank tips, and
    // aligning the adjacent physical corner profiles. Never extrapolate this
    // fixed specimen to a different cliff or water-level arrangement.
    if(waterAdded!==3||waterRemoved!==5||outside>10)return plan;
    plan.referenceEdits=edits;
    plan.referenceOutside=outside;
    plan.referenceWaterAdded=waterAdded;
    plan.referenceWaterRemoved=waterRemoved;
    log('OVERLAP REFERENCE v0.9031: matched corrected junction geometry; '+
        edits.length+' coordinated profiles, '+waterAdded+' added water, '+waterRemoved+
        ' restored dry edges; '+outside+' approved exterior tiles.');
    return plan;
}

function riverApplyConnectedOverlapV09028(bridges,plan){
    if(!bridges||!bridges.length||!plan||!plan.changes)return {applied:0,error:'Missing connected junction plan'};
    var tr=riverSeamTraceBaselineV0889,undo=[],seen={},i,x,y,k,s,t,tile,entry;
    var trims=plan.trims||[],shoulders=plan.shoulders||[];
    function key(x,y){return x+','+y;}
    function preflight(x,y,oldB,oldM,oldW){
        var sf=getSurface(x,y),tl=map.getTile(x,y);
        return !!(sf&&tl&&tl.numElements===1&&tl.elements&&tl.elements[0].type==='surface'&&
            riverIsOwnedSurface(sf)&&sf.baseHeight===oldB&&sf.slope===oldM&&sf.waterHeight===oldW);
    }
    var bridgeEdit=[],dryBridge={};
    for(i=0;i<bridges.length;i++){
        entry=bridges[i];s=getSurface(entry.x,entry.y);k=key(entry.x,entry.y);
        if(!preflight(entry.x,entry.y,entry.oldBase,entry.oldSlope,0)||entry.z%16!==0||
           entry.z/8-2<2)return {applied:0,error:'Bridge preflight changed at '+k};
        for(var dd=0;dd<4;dd++){
            var ddx=[[1,0],[-1,0],[0,1],[0,-1]][dd];
            var ns=getSurface(entry.x+ddx[0],entry.y+ddx[1]);
            if(ns&&ns.waterHeight>0&&ns.waterHeight!==entry.z)
                return {applied:0,error:'Cliff water boundary changed near '+k};
        }
        bridgeEdit.push({x:entry.x,y:entry.y,b:entry.z/8-2,m:0,w:entry.z});
        dryBridge[k]=true;
    }
    for(i=0;i<shoulders.length;i++){
        entry=shoulders[i];k=key(entry.x,entry.y);
        if(dryBridge[k]||!preflight(entry.x,entry.y,entry.oldBase,entry.oldSlope,0)||
           !tr.start[k]||tr.start[k].w!==0||entry.newBase!==bridges[0].z/8||
           entry.newSlope!==0||entry.newBase>entry.oldBase)
            return {applied:0,error:'Dry shoulder changed before approval at '+k};
    }
    for(i=0;i<trims.length;i++){
        entry=trims[i];k=key(entry.x,entry.y);
        if(dryBridge[k]||!preflight(entry.x,entry.y,entry.oldBase,entry.oldSlope,entry.oldWater)||
           !tr.start[k]||tr.start[k].w!==0||tr.painted[k]||
           entry.newBase!==tr.start[k].b||entry.newSlope!==tr.start[k].m||entry.newWater!==0)
            return {applied:0,error:'Shoreline spur changed before approval at '+k};
    }
    for(i=0;i<plan.changes.length;i++){
        entry=plan.changes[i];k=key(entry.x,entry.y);
        var first=dryBridge[k],bs=first?bridges.filter(function(b){return b.x===entry.x&&b.y===entry.y;})[0]:null;
        if(!preflight(entry.x,entry.y,first?bs.oldBase:entry.oldBase,
                      first?bs.oldSlope:entry.oldSlope,first?0:entry.oldWater))
            return {applied:0,error:'Shared-vertex preflight changed at '+k};
    }
    var refEdits=plan.referenceEdits||[];
    for(i=0;i<refEdits.length;i++){
        entry=refEdits[i];k=key(entry.x,entry.y);
        if(!preflight(entry.x,entry.y,entry.oldBase,entry.oldSlope,entry.oldWater))
            return {applied:0,error:'Reference-shoreline changed before approval at '+k};
    }
    // The approval dialog may remain open while the user interacts with the
    // park. Recompute the full mesh and refuse a stale plan before any writes.
    var fresh=riverPlanConnectedOverlapV09028(bridges,trims,shoulders);
    if(!fresh.error)fresh=riverRefineOverlapPhysicalV09030(bridges,fresh);
    if(!fresh.error)fresh=riverRefineOverlapExampleV09031(bridges,fresh);
    if(fresh.error||fresh.changes.length!==plan.changes.length)
        return {applied:0,error:'Junction preview is stale: '+(fresh.error||'terrain count changed')};
    var compare={};
    for(i=0;i<fresh.changes.length;i++){
        entry=fresh.changes[i];compare[key(entry.x,entry.y)]=entry;
    }
    for(i=0;i<plan.changes.length;i++){
        entry=plan.changes[i];var matching=compare[key(entry.x,entry.y)];
        if(!matching||entry.newBase!==matching.newBase||entry.newSlope!==matching.newSlope)
            return {applied:0,error:'Junction profile changed during preview'};
    }
    var freshRef=fresh.referenceEdits||[];
    if(freshRef.length!==refEdits.length)
        return {applied:0,error:'Reference shoreline preview became stale'};
    for(i=0;i<refEdits.length;i++){
        var aRef=refEdits[i],bRef=freshRef[i];
        if(aRef.x!==bRef.x||aRef.y!==bRef.y||
           aRef.newBase!==bRef.newBase||aRef.newSlope!==bRef.newSlope||
           aRef.newWater!==bRef.newWater)
            return {applied:0,error:'Reference shoreline profile became stale'};
    }
    // v0.9030: This is a separate, FINAL footprint-wide safety gate.
    // The v0.9028 local mesh audit could score highly while missing changes
    // at the new waterline or at the restored spur's original cliff. Audit
    // the exact transactional BEFORE/AFTER state of every affected edge.
    function independentFinalAudit(){
        var proposed={},affected={},dirs=[[1,0],[0,1]],cliffEdges=0;
        function touch(x,y){var k=key(x,y);affected[k]={x:x,y:y};
            affected[key(x-1,y)]={x:x-1,y:y};affected[key(x,y-1)]={x:x,y:y-1};}
        for(var i=0;i<bridgeEdit.length;i++){
            var a=bridgeEdit[i];proposed[key(a.x,a.y)]={b:a.b,m:0,w:a.w};touch(a.x,a.y);
        }
        for(i=0;i<shoulders.length;i++){
            a=shoulders[i];proposed[key(a.x,a.y)]={b:a.newBase,m:0,w:0};touch(a.x,a.y);
        }
        for(i=0;i<trims.length;i++){
            a=trims[i];proposed[key(a.x,a.y)]={b:a.newBase,m:a.newSlope,w:0};touch(a.x,a.y);
        }
        for(i=0;i<plan.changes.length;i++){
            a=plan.changes[i];var id=key(a.x,a.y),prior=proposed[id];
            proposed[id]={b:a.newBase,m:a.newSlope,w:prior?prior.w:a.oldWater};
            touch(a.x,a.y);
        }
        for(i=0;i<refEdits.length;i++){
            a=refEdits[i];proposed[key(a.x,a.y)]={b:a.newBase,m:a.newSlope,w:a.newWater};
            touch(a.x,a.y);
        }
        function original(x,y){var surf=getSurface(x,y);
            return surf?{b:surf.baseHeight,m:surf.slope,w:surf.waterHeight}:null;}
        function state(x,y){return proposed[key(x,y)]||original(x,y);}
        function corner(s,c){return rwbWJCorner(s.b,s.m,c);}
        function gap(a,b,d){var pa=d===0?[[3,0],[2,1]]:[[1,0],[2,3]];
            return Math.max(Math.abs(corner(a,pa[0][0])-corner(b,pa[0][1])),
                Math.abs(corner(a,pa[1][0])-corner(b,pa[1][1])));}
        var stats={edges:0,oldHard:0,newHard:0,newSevere:0,worsenedSevere:0,
            oldError:0,newError:0,protectedCliffs:0,waterlineTips:0,oddBase:0};
        for(var id in proposed)if(proposed.hasOwnProperty(id)){
            var t=proposed[id];if(t.b%2)stats.oddBase++;
            if(t.w>0){var hi=Math.max(corner(t,0),corner(t,1),corner(t,2),corner(t,3));
                // A shoreline bank corner exactly AT the waterline is legal
                // (the corrected reference uses this on its dry-facing edge).
                // Only corners ABOVE water height risk exposed interior grass.
                if(hi*8>t.w||(hi*8===t.w&&!refEdits.length))stats.waterlineTips++;}
        }
        for(id in affected)if(affected.hasOwnProperty(id)){
            var q=affected[id];
            for(var d=0;d<2;d++){
                var tx=q.x+dirs[d][0],ty=q.y+dirs[d][1],
                    a=original(q.x,q.y),b=original(tx,ty),aa=state(q.x,q.y),bb=state(tx,ty);
                if(!a||!b||!aa||!bb)continue;
                var oldA=tr.start[key(q.x,q.y)],oldB=tr.start[key(tx,ty)];
                if((oldA&&oldB&&Math.abs(oldA.b-oldB.b)>=6)||
                   a.w>0&&b.w>0&&a.w!==b.w||
                   aa.w>0&&bb.w>0&&aa.w!==bb.w){stats.protectedCliffs++;continue;}
                var g0=gap(a,b,d),g1=gap(aa,bb,d);
                stats.edges++;stats.oldError+=g0;stats.newError+=g1;
                if(g0>2)stats.oldHard++;if(g1>2)stats.newHard++;
                if(g0<=2&&g1>2)stats.newSevere++;
                if(g0>2&&g1>g0)stats.worsenedSevere++;
            }
        }
        return stats;
    }
    var finalAudit=independentFinalAudit();
    if(finalAudit.oddBase||finalAudit.waterlineTips||finalAudit.newSevere||finalAudit.worsenedSevere)
        return {applied:0,error:'Independent junction precommit audit refused: '+JSON.stringify(finalAudit)};
    try{
        function save(x,y){k=key(x,y);if(seen[k])return;seen[k]=true;
            var a=getSurface(x,y);undo.push({x:x,y:y,b:a.baseHeight,m:a.slope,w:a.waterHeight});}
        for(i=0;i<bridgeEdit.length;i++){
            t=bridgeEdit[i];save(t.x,t.y);s=getSurface(t.x,t.y);
            s.baseHeight=t.b;s.slope=0;s.waterHeight=t.w;
            if(s.baseHeight!==t.b||s.slope!==0||s.waterHeight!==t.w)
                throw Error('Bridge readback at '+t.x+','+t.y);
        }
        for(i=0;i<shoulders.length;i++){
            t=shoulders[i];save(t.x,t.y);s=getSurface(t.x,t.y);
            s.baseHeight=t.newBase;s.slope=0;
            if(s.baseHeight!==t.newBase||s.slope!==0||s.waterHeight!==0)
                throw Error('Dry shoulder readback at '+t.x+','+t.y);
        }
        for(i=0;i<trims.length;i++){
            t=trims[i];save(t.x,t.y);s=getSurface(t.x,t.y);
            s.waterHeight=0;s.baseHeight=t.newBase;s.slope=t.newSlope;
            if(s.baseHeight!==t.newBase||s.slope!==t.newSlope||s.waterHeight!==0)
                throw Error('One-tile wet spur readback at '+t.x+','+t.y);
        }
        for(i=0;i<plan.changes.length;i++){
            t=plan.changes[i];save(t.x,t.y);s=getSurface(t.x,t.y);
            s.baseHeight=t.newBase;s.slope=t.newSlope;
            if(s.baseHeight!==t.newBase||s.slope!==t.newSlope||s.waterHeight!==t.oldWater)
                throw Error('Shared vertex readback at '+t.x+','+t.y);
        }
        for(i=0;i<refEdits.length;i++){
            t=refEdits[i];save(t.x,t.y);s=getSurface(t.x,t.y);
            s.waterHeight=t.newWater;s.baseHeight=t.newBase;s.slope=t.newSlope;
            if(s.baseHeight!==t.newBase||s.slope!==t.newSlope||s.waterHeight!==t.newWater)
                throw Error('Reference shoreline readback at '+t.x+','+t.y);
        }
    }catch(error){
        for(i=undo.length-1;i>=0;i--){t=undo[i];s=getSurface(t.x,t.y);
            if(s){try{s.waterHeight=t.w;s.baseHeight=t.b;s.slope=t.m;}catch(ignore){}}
        }
        return {applied:0,error:'Rolled back complete junction: '+String(error)};
    }
    if(refEdits.length)log('OVERLAP REFERENCE v0.9031 APPLY: '+refEdits.length+' learned shoreline profiles committed with transactional rollback and precommit audit.');
    log('OVERLAP MESH v0.9030: '+bridgeEdit.length+' approved water-bridge tiles, '+trims.length+' restored single-tile spurs, '+shoulders.length+' dry shoreline shoulders; '+
        plan.changes.length+' coordinated terrain changes, '+plan.outside+' dry bank changes outside original highlight; '+
        'shared-edge hard gaps '+plan.stats.oldHard+' -> '+plan.stats.newHard+
        ', corner error '+plan.stats.oldError+' -> '+plan.stats.newError+
        '; independent final audit hard '+finalAudit.oldHard+' -> '+finalAudit.newHard+
        ', newly severe '+finalAudit.newSevere+', protected original cliff edges '+finalAudit.protectedCliffs+
        '; physical corner audit '+(plan.physicalAudit?plan.physicalAudit.oldHard+' -> '+plan.physicalAudit.newHard+', '+plan.physicalAudit.profiles+' coordinated profiles, '+plan.physicalAudit.candidates+' candidate tiles, '+plan.physicalAudit.accepted+' moves, '+plan.physicalAudit.attempts+' checks':'not required')+'; existing water and cliff faces protected.');
    return {applied:bridgeEdit.length,reshaped:plan.changes.length,trimmed:trims.length,shoulders:shoulders.length,error:null};
}

function riverReviewOverlapBridgeV09027(continueBuild){
    var bridge=riverExpandOverlapShoreV09029(riverPlanOverlapBridgesV09027());
    if(!bridge.length){continueBuild();return;}
    var trim=riverPlanOverlapWaterSpursV09029(bridge);
    var shoulder=riverPlanOverlapDryShoulderV09029(bridge);
    var mesh=riverPlanConnectedOverlapV09028(bridge,trim,shoulder);
    if(!mesh.error)mesh=riverRefineOverlapPhysicalV09030(bridge,mesh);
    if(!mesh.error)mesh=riverRefineOverlapExampleV09031(bridge,mesh);
    if(mesh.error){
        log('OVERLAP MESH v0.9030: unsafe proposal rejected; no new extension: '+mesh.error);
        // The original river has already been constructed. Do not apply an
        // incomplete 3-tile bridge without its surrounding aligned banks.
        continueBuild();return;
    }
    var tr=riverSeamTraceBaselineV0889,beyond=bridge.filter(function(t){return !tr.full[t.x+','+t.y];});
    var shoulderOutside=shoulder.filter(function(t){return !tr.full[t.x+','+t.y];}).length;
    var highlight={};
    for(var i=0;i<bridge.length;i++)highlight[bridge[i].x+','+bridge[i].y]={x:bridge[i].x,y:bridge[i].y};
    for(i=0;i<mesh.changes.length;i++){
        var t=mesh.changes[i];highlight[t.x+','+t.y]={x:t.x,y:t.y};
    }
    for(i=0;i<trim.length;i++)highlight[trim[i].x+','+trim[i].y]={x:trim[i].x,y:trim[i].y};
    for(i=0;i<shoulder.length;i++)highlight[shoulder[i].x+','+shoulder[i].y]={x:shoulder[i].x,y:shoulder[i].y};
    for(i=0;i<(mesh.referenceEdits||[]).length;i++){
        var ref=mesh.referenceEdits[i];highlight[ref.x+','+ref.y]={x:ref.x,y:ref.y};
    }
    var preview=Object.keys(highlight).map(function(k){return highlight[k];});
    var active=true,internal=false;
    riverWorkClose();
    log('OVERLAP MESH v0.9030 PREVIEW: '+bridge.length+' wet bridge cells, '+trim.length+' removable one-tile water spurs, '+shoulder.length+' graded dry-bank tiles, '+
        mesh.changes.length+' coordinated terrain adjustments, '+mesh.outside+
        ' newly approved exterior dry-bank edits; potential shared-edge hard gaps '+
        mesh.stats.oldHard+' -> '+mesh.stats.newHard+'.');
    try{ui.tileSelection.range=null;ui.tileSelection.tiles=preview.map(function(t){return {x:t.x*TILE_SIZE,y:t.y*TILE_SIZE};});}
    catch(e){log('OVERLAP MESH preview unavailable: '+String(e));}
    function finish(accept){
        if(!active)return;active=false;
        var win=ui.getWindow(riverOverlapBridgeWindowClassV09027);
        if(win){internal=true;win.close();internal=false;}
        var result={applied:0,error:null};
        if(accept)result=riverApplyConnectedOverlapV09028(bridge,mesh);
        if(!accept)log('OVERLAP MESH v0.9030: user preserved original land and water; no extension or reprofile.');
        if(result.error)log('OVERLAP MESH v0.9030 REJECTED: '+result.error);
        try{ui.tileSelection.tiles=[];ui.tileSelection.range=null;}catch(e){}
        riverWorkShow('Completing river');
        riverWorkUpdate('Connecting waterways',result.applied?'Approved complete junction mesh':'Preserved original riverbank boundaries');
        continueBuild();
    }
    try{ui.openWindow(riverWorkflowPlaceV09006({
        classification:riverOverlapBridgeWindowClassV09027,
        title:'River junction — review water & banks',width:460,height:256,colours:[7,7,7],
        onClose:function(){if(!internal)finish(false);},
        widgets:[
            {type:'label',x:16,y:28,width:429,height:18,text:'Two river channels meet at the same water level.'},
            {type:'label',x:16,y:52,width:429,height:18,text:bridge.length+' dry gap/inner-bank cells need water to join the channels.'},
            {type:'label',x:16,y:74,width:429,height:18,text:mesh.changes.length+' surrounding bank/bed profiles will be aligned.'},
            {type:'label',x:16,y:96,width:429,height:18,text:(beyond.length+mesh.outside+shoulderOutside+(mesh.referenceOutside||0))+' exterior edits (including learned shore) need permission.'},
            {type:'label',x:16,y:120,width:429,height:18,text:'Preview: '+bridge.length+' initial water, '+(mesh.referenceEdits||[]).length+' corrected shoreline profiles.'},
            {type:'label',x:16,y:141,width:429,height:18,text:trim.length+' unintended water spurs restored; existing water levels protected.'},
            {type:'button',x:15,y:181,width:211,height:32,text:'Connect and smooth',onClick:function(){finish(true);}},
            {type:'button',x:237,y:181,width:205,height:32,text:'Preserve existing land',onClick:function(){finish(false);}}
        ]
    }));}
    catch(err){log('OVERLAP MESH v0.9030: decision UI failed; land preserved: '+err);finish(false);}
}

// v0.9032: construct a shared physical-vertex mesh for each independent
// sheer-cliff terrace BEFORE ordinary sections are applied. No reference
// stencil, absolute coordinates or test-name conditions. Each original wet
// tile keeps its water height; the untouched land collar anchors the banks.
function rwbTerraceJoinPlanV09032(sections, lakes, allowed, bed){
    if(!generateWater||!sections||!lakes||!lakes.length||!allowed||!bed||!bed.length||typeof network==='undefined'||network.mode!=='none')return null;
    if(selectedBankType!=='gentle_slope'||sections.some(function(s){return s.spill;}))return null;
    var keys=Object.keys(allowed), dirs=[[1,0],[-1,0],[0,1],[0,-1]], corners=[[0,0],[0,1],[1,1],[1,0]], zones={}, tiles={}, zlist=[], painted={}, sectionsByKey={}, result=[], waters=[], stats={severe:0,edges:0,totalBefore:0,totalAfter:0,cliffs:0,bed:0,zones:0};
    function k(x,y){return x+','+y;}
    function read(x,y){var id=k(x,y);if(tiles[id])return tiles[id];var s=getSurface(x,y);if(!s)return null;var h=[];for(var c=0;c<4;c++)h.push(rwbWJCorner(s.baseHeight,s.slope,c));return tiles[id]={x:x,y:y,id:id,b:s.baseHeight,m:s.slope,w:s.waterHeight,h:h,zone:null};}
    function fail(s){return {error:s};}
    if(keys.length>2400)return null;
    for(var i=0;i<sections.length;i++){
        var sec=sections[i], z=sec.z*8+(waterLevel-riverDepth)*16;
        if(!isValidWaterWorldZ(z)||sec.z%2)return null;
        if(!zones[z]){zones[z]={z:z,plateau:sec.z,base:sec.z-riverDepth*2,seeds:{},members:[]};zlist.push(z);}
        for(var j=0;j<sec.tiles.length;j++){var p=sec.tiles[j];sectionsByKey[k(p.x,p.y)]=z;}
    }
    // This path is intentionally reserved for actual separate terraces, not
    // the sloped waterfall cases already handled by the established join.
    // The two-mouth/multi-elevation case is a new constructor class. Preserve
    // the earlier accepted single-mouth and sloped-waterfall paths.
    var wetLevels={};for(i=0;i<lakes.length;i++)wetLevels[lakes[i].waterZ]=true;
    if(zlist.length<2||Object.keys(wetLevels).length<2)return null;
    for(i=0;i<lakes.length;i++)if(!zones[lakes[i].waterZ])return null;
    for(i=0;i<bed.length;i++)painted[k(bed[i].x,bed[i].y)]=true;
    for(i=0;i<keys.length;i++){
        var xy=keys[i].split(',').map(Number);
        for(var dx=-1;dx<=1;dx++)for(var dy=-1;dy<=1;dy++)read(xy[0]+dx,xy[1]+dy);
    }
    var all=Object.keys(tiles);
    // Assign original tiles to the terrace they physically belong to.
    // Water level is a stronger anchor than a lowered surface height.
    for(i=0;i<all.length;i++){
        var t=tiles[all[i]],max=Math.max.apply(null,t.h),near=null,err=9999;
        if(t.w&&zones[t.w])near=t.w;
        else if(!t.w&&sectionsByKey[t.id])near=sectionsByKey[t.id];
        else if(!t.w){for(j=0;j<zlist.length;j++){var zz=zones[zlist[j]],e=Math.abs(max-zz.plateau);if(e<err){err=e;near=zz.z;}}
            if(err>riverDepth*2)near=null;}
        t.zone=near;
        if(near)zones[near].members.push(t);
    }
    function gap(a,b,d){var pairs=d===0?[[3,0],[2,1]]:d===1?[[0,3],[1,2]]:d===2?[[1,0],[2,3]]:[[0,1],[3,2]];return Math.max(Math.abs(a.h[pairs[0][0]]-b.h[pairs[0][1]]),Math.abs(a.h[pairs[1][0]]-b.h[pairs[1][1]]));}
    // Confirm all transitions between distinct terraces in the PAINTED bed
    // occur at real original cliff edges, not a smooth hillside.
    var cliffCount=0;
    for(i=0;i<all.length;i++){
        t=tiles[all[i]];if(!painted[t.id]||!t.zone)continue;
        for(j=0;j<4;j++){var n=tiles[k(t.x+dirs[j][0],t.y+dirs[j][1])];if(!n||!painted[n.id]||!n.zone||n.zone===t.zone)continue;
            if(gap(t,n,j)<4)return null;cliffCount++;}
    }
    if(!cliffCount)return null;
    // Keep all selected old water, including shoreline corners. New dry
    // painted bed cells are seeds even when the old shoreline had a slope.
    for(i=0;i<all.length;i++){
        t=tiles[all[i]];if(!t.zone||!painted[t.id]||!allowed[t.id])continue;
        var zone=zones[t.zone];
        if(t.w&&t.w!==zone.z)return fail('foreign wet painted cell '+t.id);
        // Do not flatten a high intervening hillside or an unaccepted section.
        if(!t.w&&Math.max.apply(null,t.h)>zone.plateau+2)return fail('painted hillside '+t.id);
        zone.seeds[t.id]=true;stats.bed++;
    }
    for(var zi=0;zi<zlist.length;zi++){
        zone=zones[zlist[zi]];var seeds=Object.keys(zone.seeds);
        if(!seeds.length||zone.base<2)return fail('missing legal terrace bed');
        stats.zones++;
        var verts={}, active=[], seedV={}, shapeBy={}, tileList=zone.members;
        function vk(t,c){return k(t.x+corners[c][0],t.y+corners[c][1]);}
        for(i=0;i<tileList.length;i++){
            t=tileList[i];t.v=[];
            for(j=0;j<4;j++){var id=vk(t,j), v=verts[id];if(!v){v=verts[id]={id:id,x:t.x+corners[j][0],y:t.y+corners[j][1],old:t.h[j],floor:-9999,fixed:false,adj:{},uses:[]};}
                v.old=Math.min(v.old,t.h[j]);v.uses.push(t);t.v.push(v);
                if(!allowed[t.id]){if(v.fixed&&v.anchor!==t.h[j])v.conflict=true;v.fixed=true;v.anchor=t.h[j];}
                if(zone.seeds[t.id]&&!t.w)seedV[id]=true;
                // Original selected wet floor may be deeper than the new bed.
                if(zone.seeds[t.id]&&t.w&&t.h[j]<=zone.base)seedV[id]=true;
            }
            if(allowed[t.id])active.push(t);
        }
        // Only modify vertices within the selected bed's bank reach; the
        // outermost contour and all foreign terraces are immutable.
        var ids=Object.keys(verts),seedIds=Object.keys(seedV),queue=[],head=0;
        if(!seedIds.length)continue;
        for(i=0;i<ids.length;i++){
            v=verts[ids[i]];v.dist=9999;
            for(j=0;j<seedIds.length;j++){var sv=verts[seedIds[j]];v.dist=Math.min(v.dist,Math.max(Math.abs(v.x-sv.x),Math.abs(v.y-sv.y)));}
            // A single field per terrace, clipped to the existing surface.
            v.cap=Math.min(v.old,zone.base+2*v.dist);
            if(v.fixed){v.h=v.anchor;v.floor=v.anchor;queue.push(v);}
            else v.h=v.cap;
        }
        // Add complete tile-corner adjacency (including diagonals). Values
        // can differ by at most one normal slope level within one tile.
        for(i=0;i<active.length;i++)for(j=0;j<4;j++)for(var q=j+1;q<4;q++){
            var a=active[i].v[j],b=active[i].v[q];a.adj[b.id]=b;b.adj[a.id]=a;
        }
        // Raise the lower bound inward from untouched boundary vertices.
        while(head<queue.length){v=queue[head++];for(id in v.adj){var n=v.adj[id],f=v.floor-2;if(f>n.floor&&!n.fixed){n.floor=f;queue.push(n);}}}
        for(i=0;i<ids.length;i++){
            v=verts[ids[i]];if(v.fixed&&v.conflict&&v.dist<=riverDepth)return fail('inconsistent original boundary '+v.id);
            if(!v.fixed){v.h=Math.max(v.floor,v.cap);if(v.h>v.old)return fail('boundary would raise original land '+v.id);}
        }
        // Lower high vertices as a coordinated field. Resolve checkerboard
        // saddles by lowering the least constrained raised corner, then
        // propagate that change through neighboring tiles.
        function lower(v,h){if(v.fixed||h<v.floor||h<2)return false;v.h=h;return true;}
        for(var pass=0;pass<80;pass++){
            var changed=false;
            for(i=0;i<active.length;i++){
                t=active[i];var hs=t.v.map(function(v){return v.h;}),lo=Math.min.apply(null,hs),hi=Math.max.apply(null,hs);
                if(hi-lo>2){for(j=0;j<4;j++)if(t.v[j].h>lo+2&&lower(t.v[j],lo+2))changed=true;}
                hs=t.v.map(function(v){return v.h;});lo=Math.min.apply(null,hs);hi=Math.max.apply(null,hs);
                var mask=0;for(j=0;j<4;j++)if(hs[j]>lo)mask|=1<<j;
                if(hi-lo===2&&(mask===5||mask===10)){
                    var choices=t.v.filter(function(v){return v.h===hi&&!v.fixed&&lo>=v.floor;});
                    choices.sort(function(a,b){return a.dist-b.dist||a.y-b.y||a.x-b.x;});
                    if(choices.length&&lower(choices[0],lo))changed=true;
                    else {choices=t.v.filter(function(v){return v.h===lo&&!v.fixed&&hi<=v.old&&(!seedV[v.id]||hi<zone.z/8);});
                        if(choices.length){choices[0].h=hi;changed=true;}}
                }
            }
            if(!changed)break;
        }
        for(i=0;i<active.length;i++){
            t=active[i];hs=t.v.map(function(v){return v.h;});
            var shape=rwbRiverFastProfileFromCornersV09023(hs);
            if(!shape){if(hs.every(function(v,c){return v===t.h[c];}))continue;return fail('unrepresentable terrace profile '+t.id+' '+hs.join(',')+' '+JSON.stringify(t.v.map(function(v){return {id:v.id,h:v.h,floor:v.floor,old:v.old,dist:v.dist,fixed:v.fixed,seed:!!seedV[v.id]};}))); }
            if(hs.some(function(v,c){return v>t.h[c];}))return fail('would raise original terrace '+t.id);
            if(zone.seeds[t.id]&&!t.w&&Math.max.apply(null,hs)>=zone.z/8)return fail('painted bed stays dry '+t.id);
            var nw=t.w||((shape.base*8<zone.z&&t.v.some(function(v){return v.dist<=riverDepth;}))?zone.z:0);
            if(t.w&&nw!==t.w)return fail('existing water changed '+t.id);
            if(nw&&Math.min.apply(null,hs)*8>=nw)return fail('water above no excavated land '+t.id);
            if(nw&&Math.max.apply(null,hs)*8>nw&&(!t.w||Math.max.apply(null,hs)>Math.max.apply(null,t.h)))return fail('new exposed wet-bank peak '+t.id);
            // Never flood a new dry fringe unless it is either painted bed
            // or joins a selected contour below its terrace's waterline.
            if(shape.base!==t.b||shape.slope!==t.m||nw!==t.w){
                var tile=map.getTile(t.x,t.y),s=getSurface(t.x,t.y);
                if(!riverIsOwnedSurface(s)||!tile||!tile.elements||tile.elements.length!==1||tile.elements[0].type!=='surface'||typeof map.getAllEntitiesOnTile!=='function'||map.getAllEntitiesOnTile('litter',{x:t.x,y:t.y}).length)return fail('unsafe tile '+t.id);
                var edit={x:t.x,y:t.y,oldBase:t.b,oldSlope:t.m,oldWater:t.w,newBase:shape.base,newSlope:shape.slope,newWater:nw};
                result.push(edit);shapeBy[t.id]={h:hs,w:nw};
            }
        }
        // Independent edge audit: check the real physical corners, not a
        // per-tile aggregate score. All original non-cliff edges touched by
        // the mesh must match exactly; original cliffs are not welded.
        for(i=0;i<active.length;i++){
            t=active[i];for(j=0;j<4;j++){
                n=tiles[k(t.x+dirs[j][0],t.y+dirs[j][1])];if(!n)continue;
                if(n.zone!==zone.z){if(gap(t,n,j)>=4)stats.cliffs++;continue;}
                var sa=shapeBy[t.id]||t,sb=shapeBy[n.id]||n,g0=gap(t,n,j),g1=gap(sa,sb,j);
                if(!shapeBy[t.id]&&!shapeBy[n.id])continue;
                stats.edges++;stats.totalBefore+=g0;stats.totalAfter+=g1;
                if(g1!==0)return fail('non-cliff edge mismatch '+t.id+' -> '+n.id+': '+g0+' -> '+g1);
            }
        }
    }
    if(!result.length)return null;
    var byKey={},finalTiles={},allWet={},groups=[],seenWet={},audited={},directPairs={};
    for(i=0;i<result.length;i++)byKey[k(result[i].x,result[i].y)]=result[i];
    function finalTile(t){if(!t)return null;if(finalTiles[t.id])return finalTiles[t.id];var p=byKey[t.id];if(!p)return t;
        var hh=[];for(var c=0;c<4;c++)hh.push(rwbWJCorner(p.newBase,p.newSlope,c));
        return finalTiles[t.id]={x:t.x,y:t.y,id:t.id,b:p.newBase,m:p.newSlope,w:p.newWater,h:hh};}
    stats.fullEdges=0;stats.fullNonCliffBefore=0;stats.fullNonCliffAfter=0;stats.originalCliffs=0;
    for(i=0;i<result.length;i++){
        var edit=result[i];t=tiles[k(edit.x,edit.y)];
        for(j=0;j<4;j++){
            n=tiles[k(t.x+dirs[j][0],t.y+dirs[j][1])];if(!n)continue;
            var edgeKey=t.id<n.id?t.id+'>'+n.id:n.id+'>'+t.id;if(audited[edgeKey])continue;audited[edgeKey]=true;
            var ta=finalTile(t),tb=finalTile(n),g0=gap(t,n,j),g1=gap(ta,tb,j);
            if(t.zone!==n.zone&&g0>=4){
                // A genuine original cliff may change height when its two
                // riverbeds are cut, but its facing and dividing line must
                // remain. Never turn an old cliff into a new opposite drop.
                var pairs=j===0?[[3,0],[2,1]]:j===1?[[0,3],[1,2]]:j===2?[[1,0],[2,3]]:[[0,1],[3,2]];
                for(var c=0;c<2;c++){
                    var oldD=t.h[pairs[c][0]]-n.h[pairs[c][1]],newD=ta.h[pairs[c][0]]-tb.h[pairs[c][1]];
                    if(Math.abs(oldD)>=4&&(oldD*newD<=0||Math.abs(newD)<2))return fail('original cliff face changed direction '+edgeKey);
                }
                stats.originalCliffs++;
            }else{
                stats.fullEdges++;stats.fullNonCliffBefore+=g0;stats.fullNonCliffAfter+=g1;
                if(g1>g0||g0===0&&g1!==0)return fail('independent boundary audit '+edgeKey+' '+g0+' -> '+g1);
            }
            if(ta.w&&tb.w&&ta.w!==tb.w&&g0<4)return fail('new water-level contact off original cliff '+edgeKey);
        }
    }
    // Derive waterfall mouths from final connected water regions rather
    // than obsolete dry-section bounds. Every painted tile is included,
    // even when it was an existing submerged or sloped bank tile.
    for(i=0;i<keys.length;i++){
        t=finalTile(tiles[keys[i]]);if(t&&t.w)allWet[t.id]=t;
        if(painted[keys[i]]&&(!t||!t.w))return fail('unconnected painted bed '+keys[i]);
    }
    var wetIds=Object.keys(allWet);
    for(i=0;i<wetIds.length;i++){
        id=wetIds[i];if(seenWet[id])continue;
        var first=allWet[id],todo=[first],head=0,bedGroup=[],bankGroup=[],hasOld=false,hasNew=false;
        seenWet[id]=true;
        while(head<todo.length){
            t=todo[head++];if(painted[t.id])bedGroup.push({x:t.x,y:t.y});else bankGroup.push({x:t.x,y:t.y});
            if(tiles[t.id].w)hasOld=true;else hasNew=true;
            for(j=0;j<4;j++){
                n=allWet[k(t.x+dirs[j][0],t.y+dirs[j][1])];
                if(n&&n.w===first.w&&!seenWet[n.id]){seenWet[n.id]=true;todo.push(n);}
                if(n&&n.w!==first.w&&painted[t.id]&&painted[n.id])directPairs[Math.max(n.w,first.w)+'|'+Math.min(n.w,first.w)]=true;
            }
        }
        if(hasNew&&!bedGroup.length)return fail('isolated new water patch '+id);
        if(bedGroup.length)groups.push({tiles:bedGroup,banks:bankGroup,z:(first.w-(waterLevel-riverDepth)*16)/8});
    }
    stats.directPairs=Object.keys(directPairs).length;
    if(!stats.directPairs)return fail('no verified direct-water cliff connection');
    // Reuse the direct-water transaction; all changes are within highlight
    // and no original water is removed. Check readback of all heights.
    var changes=[];for(i=0;i<result.length;i++){var r=result[i];if(r.oldBase!==r.newBase||r.oldSlope!==r.newSlope)changes.push(r);if(!r.oldWater&&r.newWater)waters.push(r);}
    var anchors=all.map(function(id){var t=tiles[id];return {x:t.x,y:t.y,b:t.b,m:t.m,w:t.w};});
    return {mode:'terrace_join',changes:changes,waters:waters,authorizedMask:allowed,stats:stats,edits:result,sections:groups,anchors:anchors};
}

function rwbTerraceJoinApplyV09032(plan){
    var undo=[],i,p,s,t,terrain=0,water=0;
    try{
        if(typeof network==='undefined'||network.mode!=='none')throw Error('Single-player only');
        for(i=0;i<plan.anchors.length;i++){
            var anchor=plan.anchors[i];s=getSurface(anchor.x,anchor.y);
            if(!s||s.baseHeight!==anchor.b||s.slope!==anchor.m||s.waterHeight!==anchor.w)throw Error('Stale terrace boundary '+anchor.x+','+anchor.y);
        }
        for(i=0;i<plan.edits.length;i++){
            p=plan.edits[i];s=getSurface(p.x,p.y);t=map.getTile(p.x,p.y);
            if(!plan.authorizedMask[p.x+','+p.y]||!riverIsOwnedSurface(s)||!t||!t.elements||t.elements.length!==1||t.elements[0].type!=='surface'||
                s.baseHeight!==p.oldBase||s.slope!==p.oldSlope||s.waterHeight!==p.oldWater||map.getAllEntitiesOnTile('litter',{x:p.x,y:p.y}).length)
                throw Error('Stale or unsafe terrace tile '+p.x+','+p.y);
            if(p.oldWater&&p.newWater!==p.oldWater)throw Error('Existing water height modification refused');
        }
        for(i=0;i<plan.edits.length;i++){
            p=plan.edits[i];s=getSurface(p.x,p.y);undo.push(p);
            if(p.oldBase!==p.newBase||p.oldSlope!==p.newSlope){s.baseHeight=p.newBase;s.slope=p.newSlope;terrain++;}
            if(p.oldWater!==p.newWater){s.waterHeight=p.newWater;water++;}
            if(s.baseHeight!==p.newBase||s.slope!==p.newSlope||s.waterHeight!==p.newWater)throw Error('Terrace surface readback mismatch '+p.x+','+p.y);
        }
        // Recheck every final surface after the entire transaction, so any
        // engine-side change that occurs during a later setter is detected.
        for(i=0;i<plan.edits.length;i++){p=plan.edits[i];s=getSurface(p.x,p.y);
            if(!s||s.baseHeight!==p.newBase||s.slope!==p.newSlope||s.waterHeight!==p.newWater)throw Error('Final terrace readback mismatch '+p.x+','+p.y);}
        return {success:true,terrain:terrain,water:water};
    }catch(e){
        var bad=0;for(i=undo.length-1;i>=0;i--){p=undo[i];s=getSurface(p.x,p.y);try{s.baseHeight=p.oldBase;s.slope=p.oldSlope;s.waterHeight=p.oldWater;if(s.baseHeight!==p.oldBase||s.slope!==p.oldSlope||s.waterHeight!==p.oldWater)bad++;}catch(err){bad++;}}
        return {success:false,error:String(e)+'; rollback '+(bad?'NOT fully verified ('+bad+' tiles)':'verified')};
    }
}

/* Dynamic water-contact segmenter; ES5 compatible for OpenRCT2 script engine.
 * Pure geometry analysis. No game state mutations, and no construction authorization.
 */
function rwbDynamicWaterSegmentationV09038(points,strokeStarts,surfaceAt,options){
    options=options||{};
    if(!Array.isArray(points)||typeof surfaceAt!=='function')throw Error('Invalid river analysis inputs');
    var maxGap=options.bridgeOneTileWetGap===false?0:1;
    var supplied=Array.isArray(strokeStarts)&&strokeStarts.length?strokeStarts:[0],starts=[];
    for(var i=0;i<supplied.length;i++){
        var v=supplied[i];
        if(v===Math.floor(v)&&v>=0&&v<points.length&&(!starts.length||v>starts[starts.length-1]))starts.push(v);
    }
    if(!starts.length&&points.length)starts.push(0);
    var result={strokes:[],wetContacts:0,dryReaches:0,wetReaches:0,waterTransitions:0,
        constructionOrder:[],workUnits:[],warnings:[]};
    function read(p){var s=surfaceAt(p.x,p.y);return s&&isFinite(s.waterHeight)&&s.waterHeight>0?s.waterHeight:0;}
    function contact(p){
        var z=read(p);if(z)return {z:z,exact:true};
        if(options.includeShorelineFringe!==true)return {z:0,exact:false};
        var counts={},dx,dy,n;
        for(dx=-1;dx<=1;dx++)for(dy=-1;dy<=1;dy++){
            if(Math.abs(dx)+Math.abs(dy)!==1)continue;
            n=read({x:p.x+dx,y:p.y+dy});if(n)counts[n]=(counts[n]||0)+1;
        }
        var keys=Object.keys(counts),best=0,bestCount=0;
        for(var k=0;k<keys.length;k++){
            var level=+keys[k],num=counts[keys[k]];
            if(num>bestCount||(num===bestCount&&level<best)){best=level;bestCount=num;}
        }
        return {z:best,exact:false};
    }
    for(var si=0;si<starts.length;si++){
        var start=starts[si],end=si+1<starts.length?starts[si+1]:points.length,raw=[],z=[];
        for(i=start;i<end;i++){var c=contact(points[i]);raw.push(c);z.push(c.z);}
        for(i=1;i<z.length-1;i++)if(!z[i]){
            var j=i;while(j<z.length&&!z[j])j++;
            if(j<z.length&&j-i<=maxGap&&z[i-1]===z[j]&&z[i-1]>0){
                for(var zz=i;zz<j;zz++)z[zz]=z[i-1];
            }
            i=j-1;
        }
        var runs=[];
        for(i=0;i<z.length;){
            j=i+1;while(j<z.length&&z[j]===z[i])j++;
            var nExact=0;for(var t=i;t<j;t++)if(raw[t].exact)nExact++;
            runs.push({type:z[i]>0?'existing_water':'new_channel',waterZ:z[i]||null,
                startIndex:start+i,endIndex:start+j-1,length:j-i,exactWaterSamples:nExact,strokeIndex:si});
            i=j;
        }
        var dry=[];
        for(var r=0;r<runs.length;r++){
            var run=runs[r];
            if(run.type==='new_channel'){
                var before=r?runs[r-1]:null,after=r+1<runs.length?runs[r+1]:null;
                run.connection=(before&&before.type==='existing_water'?'wet':'dry')+'_to_'+
                    (after&&after.type==='existing_water'?'wet':'dry');
                run.upstreamAnchorZ=before&&before.type==='existing_water'?before.waterZ:null;
                run.downstreamAnchorZ=after&&after.type==='existing_water'?after.waterZ:null;
                dry.push(run);result.dryReaches++;
            }else{result.wetReaches++;result.wetContacts++;}
        }
        result.waterTransitions+=Math.max(0,runs.length-1);
        result.strokes.push({strokeIndex:si,startIndex:start,endIndex:end-1,runs:runs});
        for(var u=0;u<dry.length;u++){
            var q=dry[u],left=!!q.upstreamAnchorZ,right=!!q.downstreamAnchorZ,
                count=q.length,requested=Math.max(4,Math.min(32,Number(options.joinReachLength)||24));
            var edgeLength=Math.min(requested,Math.max(0,Math.floor((count-4)/(left&&right?3:2))));
            var lo=q.startIndex,hi=q.endIndex;
            if(left&&edgeLength){result.workUnits.push({kind:'water_join',side:'entry',startIndex:lo-1,
                endIndex:lo+edgeLength-1,wetAnchorIndex:lo-1,anchorZ:q.upstreamAnchorZ,
                strokeIndex:si,sourceRunIndex:runs.indexOf(q),phase:2});lo+=edgeLength;}
            if(right&&edgeLength){result.workUnits.push({kind:'water_join',side:'exit',startIndex:hi-edgeLength+1,
                endIndex:hi+1,wetAnchorIndex:hi+1,anchorZ:q.downstreamAnchorZ,
                strokeIndex:si,sourceRunIndex:runs.indexOf(q),phase:2});hi-=edgeLength;}
            if(lo<=hi)result.workUnits.push({kind:'river_waterfall',startIndex:lo,endIndex:hi,
                strokeIndex:si,sourceRunIndex:runs.indexOf(q),phase:1});
            else if(!edgeLength)result.workUnits.push({kind:'river_waterfall',startIndex:q.startIndex,endIndex:q.endIndex,
                strokeIndex:si,sourceRunIndex:runs.indexOf(q),phase:1});
        }
        for(u=0;u<dry.length;u++){
            q=dry[u];result.constructionOrder.push({strokeIndex:si,runIndex:runs.indexOf(q),
                startIndex:q.startIndex,endIndex:q.endIndex,connection:q.connection,
                phase:q.connection==='dry_to_dry'?'interior_first':'connect_after_interior'});
        }
    }
    result.workUnits.sort(function(a,b){return a.phase-b.phase||a.strokeIndex-b.strokeIndex||a.startIndex-b.startIndex;});
    result.constructionOrder.sort(function(a,b){return (a.phase==='interior_first'?0:1)-(b.phase==='interior_first'?0:1)||a.strokeIndex-b.strokeIndex||a.runIndex-b.runIndex;});
    return result;
}

// v0.9038 EXPERIMENTAL: route-relative water contacts; never fixed test coordinates.
// Each water contact owns a short RJ mouth. The dry river and waterfalls are
// constructed first; both RJ endpoints then exist as real, connected water.
var rwbHybridProposalV09038=null;
var rwbHybridSessionV09038=null;
var rwbHybridRollbackV09038=null;
function rwbHybridSnapshotV09038(route){
    var minx=1e9,miny=1e9,maxx=-1,maxy=-1,records=[],margin=riverDepth*3+8;
    for(var i=0;i<route.length;i++){var p=route[i];minx=Math.min(minx,p.x);miny=Math.min(miny,p.y);maxx=Math.max(maxx,p.x);maxy=Math.max(maxy,p.y);}
    minx=Math.max(0,minx-margin);miny=Math.max(0,miny-margin);maxx=Math.min(map.size.x-1,maxx+margin);maxy=Math.min(map.size.y-1,maxy+margin);
    for(var y=miny;y<=maxy;y++)for(var x=minx;x<=maxx;x++){
        var q=getSurface(x,y);if(q)records.push({x:x,y:y,b:q.baseHeight,m:q.slope,w:q.waterHeight});
    }
    log('HYBRID v0.9038 transactional backup: '+records.length+' surfaces captured before construction.');
    return records;
}
function rwbHybridRestoreV09038(){
    var all=rwbHybridRollbackV09038||[],fail=0;
    for(var i=0;i<all.length;i++){
        var a=all[i],t=getSurface(a.x,a.y);
        try{if(!t){fail++;continue;}t.baseHeight=a.b;t.slope=a.m;t.waterHeight=a.w;
            if(t.baseHeight!==a.b||t.slope!==a.m||t.waterHeight!==a.w)fail++;
        }catch(e){fail++;}
    }
    rwbHybridRollbackV09038=null;
    log('HYBRID v0.9038 transaction rollback '+(fail?'INCOMPLETE ('+fail+' surfaces)':'verified')+'; '+all.length+' surfaces restored.');
    return fail===0;
}
function rwbHybridPartitionV09038(allowed){
    if(!riverPoints||riverPoints.length<12||!generateWater||riverStrokeStarts.length!==1)return null;
    var a=rwbDynamicWaterSegmentationV09038(riverPoints,riverStrokeStarts,getSurface,{bridgeOneTileWetGap:false});
    if(a.wetContacts<1||a.dryReaches<1)return null;
    var runs=a.strokes[0].runs,pts=riverPoints,mask={},mouths=[],watLevels={},terrainLevels={};
    for(var i=0;i<pts.length;i++){
        var s=getSurface(pts[i].x,pts[i].y);if(s){terrainLevels[s.baseHeight]=true;if(s.waterHeight)watLevels[s.waterHeight]=true;}
    }
    if(Object.keys(terrainLevels).length<5)return null; // keep established flat RJ construction unchanged
    function findCut(wet,dry,onLeft){
        var z=wet.waterZ,expected=z/8+(riverDepth-waterLevel)*2,first=-1,last=-1;
        if(onLeft){
            for(var j=dry.startIndex;j<=dry.endIndex;j++){
                var p=pts[j],s=getSurface(p.x,p.y),match=s&&s.slope===0&&s.baseHeight===expected;
                if(match){if(first<0)first=j;last=j;}else if(first>=0)break;
            }
        }else{
            for(var j=dry.endIndex;j>=dry.startIndex;j--){
                var p=pts[j],s=getSurface(p.x,p.y),match=s&&s.slope===0&&s.baseHeight===expected;
                if(match){if(last<0)last=j;first=j;}else if(last>=0)break;
            }
        }
        if(first<0||last-first<2)return null;
        return onLeft?Math.min(last-1,first+1):Math.max(first+1,last-1);
    }
    for(i=0;i<runs.length;i++){
        var r=runs[i];if(r.type!=='existing_water')continue;
        var left=i>0&&runs[i-1].type==='new_channel'?runs[i-1]:null;
        var right=i+1<runs.length&&runs[i+1].type==='new_channel'?runs[i+1]:null;
        if(left){var cut=findCut(r,left,false);if(cut===null)return null;
            mouths.push({name:'entry-to-water-'+i,lo:Math.max(left.startIndex,cut-4),hi:Math.min(pts.length-1,r.endIndex),maskStart:cut,maskEnd:r.endIndex,waterZ:r.waterZ});}
        if(right){cut=findCut(r,right,true);if(cut===null)return null;
            mouths.push({name:'exit-from-water-'+i,lo:r.startIndex,hi:Math.min(right.endIndex,cut+2),maskStart:r.startIndex,maskEnd:cut,waterZ:r.waterZ});}
    }
    if(!mouths.length)return null;
    function closest(x,y){var best=1e9,idx=0;for(var q=0;q<pts.length;q++){
        var dx=x-pts[q].x,dy=y-pts[q].y,d=dx*dx+dy*dy;
        if(d<best){best=d;idx=q;}
    }return idx;}
    var indexOf={};for(var id in allowed){var xy=id.split(',');indexOf[id]=closest(+xy[0],+xy[1]);}
    for(var k in indexOf){var n=indexOf[k];for(i=0;i<mouths.length;i++){
        var m=mouths[i];if(n>=m.maskStart&&n<=m.maskEnd){mask[k]=true;break;}
    }}
    var bed=getPaintedRiverbedTiles();
    for(i=0;i<mouths.length;i++){
        m=mouths[i];m.allowed={};m.bed=[];
        for(k in indexOf)if(indexOf[k]>=m.lo&&indexOf[k]<=m.hi)m.allowed[k]=true;
        for(var b=0;b<bed.length;b++){var p=bed[b],ix=closest(p.x,p.y);if(ix>=m.lo&&ix<=m.hi)m.bed.push({x:p.x,y:p.y});}
    }
    return {analysis:a,mask:mask,mouths:mouths,route:pts.slice(),selectedBed:bed,
        description:mouths.map(function(m){return m.name+' ['+m.lo+'..'+m.hi+']'}).join('; ')};
}
// v0.9044: Round a concave lake/river mouth at a SINGLE shared grid vertex.
// A new wet river cell and an original wet lake cell may meet at right angles
// around a high, selected dry shore corner. Lowering a whole tile creates a
// crack, and flooding its old surface creates a hole. Instead, lower the one
// common vertex across its four physical owners. Every OTHER vertex remains
// exactly unchanged, so outside-bank edges and lake levels are preserved.
function rwbHybridRoundMouthCornersV09044(hybrid){
    if(!hybrid||!rwbHybridRollbackV09038)return {corners:0,terrain:0,water:0};
    var original={},i,k,r;
    for(i=0;i<rwbHybridRollbackV09038.length;i++){
        r=rwbHybridRollbackV09038[i];original[rwbWJKey(r.x,r.y)]=r.w;
    }
    var turns=[[1,0],[-1,0],[0,1],[0,-1]],corners=0,terrain=0,water=0,used={};
    function safe(x,y,mask){
        var key=rwbWJKey(x,y),surface=getSurface(x,y),tile=map.getTile(x,y);
        if(!surface||!mask[key]||!riverIsOwnedSurface(surface)||!tile||
           !tile.elements||tile.elements.length!==1||tile.elements[0].type!=='surface')return null;
        return surface;
    }
    function exactOneCornerProfile(s,corner,newCorner){
        var want=[],c,base,sl,choices=[];
        for(c=0;c<4;c++)want[c]=c===corner?newCorner:rwbWJCorner(s.baseHeight,s.slope,c);
        // A legal OpenRCT2 surface has either a normal slope or a three-
        // corner steep slope. Never raise ANY of its original four corners.
        for(base=Math.max(2,s.baseHeight-2);base<=s.baseHeight;base+=2){
            for(sl=0;sl<=14;sl++){
                if(sl===5||sl===10)continue;
                var ok=true;for(c=0;c<4;c++)if(rwbWJCorner(base,sl,c)!==want[c]){ok=false;break;}
                if(ok)choices.push({base:base,slope:sl});
            }
            var steep=[23,27,29,30];
            for(var j=0;j<steep.length;j++){
                sl=steep[j];ok=true;
                for(c=0;c<4;c++)if(rwbWJCorner(base,sl,c)!==want[c]){ok=false;break;}
                if(ok)choices.push({base:base,slope:sl});
            }
        }
        if(!choices.length)return null;
        // The search is exact in the four physical corners. Prefer the less
        // steep representation when two profiles happen to be equivalent.
        choices.sort(function(a,b){return ((a.slope&16)?1:0)-((b.slope&16)?1:0);});
        return choices[0];
    }
    for(var mi=0;mi<hybrid.mouths.length;mi++){
        var m=hybrid.mouths[mi];
        // This cosmetic operation belongs only to the downstream lake mouth.
        // Upstream mouths, waterfalls, and ordinary RJ construction stay intact.
        if(m.name.indexOf('entry-to-water-')!==0)continue;
        var keys=Object.keys(m.allowed||{}),appliedHere=0;
        for(i=0;i<keys.length&&appliedHere<2;i++){
            k=keys[i];if(used[k])continue;
            var xy=k.split(','),x=+xy[0],y=+xy[1],s=safe(x,y,m.allowed);
            if(!s||s.waterHeight||original[k]||s.baseHeight%2||(s.slope&16))continue;
            // Require a PERPENDICULAR pair: one original wet lake tile and one
            // newly wetted, same-height river tile, not just two lake edges.
            var wetOld=[],wetNew=[];
            for(var d=0;d<4;d++){
                var dx=turns[d][0],dy=turns[d][1],nk=rwbWJKey(x+dx,y+dy);
                var n=getSurface(x+dx,y+dy);
                if(!n||!n.waterHeight)continue;
                if(original[nk]===n.waterHeight)wetOld.push({dx:dx,dy:dy,z:n.waterHeight});
                else if(!original[nk])wetNew.push({dx:dx,dy:dy,z:n.waterHeight});
            }
            var done=false;
            for(var aa=0;aa<wetOld.length&&!done;aa++)for(var bb=0;bb<wetNew.length&&!done;bb++){
                var old=wetOld[aa],newly=wetNew[bb];
                if(old.z!==newly.z||old.dx*newly.dx+old.dy*newly.dy!==0)continue;
                var z=old.z,vx=x+((old.dx===1||newly.dx===1)?1:0),
                    vy=y+((old.dy===1||newly.dy===1)?1:0);
                var points=[[vx-1,vy-1,2],[vx,vy-1,1],[vx-1,vy,3],[vx,vy,0]],patch=[],height=null,valid=true;
                for(var pi=0;pi<4;pi++){
                    var p=points[pi],pk=rwbWJKey(p[0],p[1]),t=safe(p[0],p[1],m.allowed);
                    if(!t||used[pk]||(t.slope&16)||
                       (t.waterHeight>0&&t.waterHeight!==z)){valid=false;break;}
                    var h=rwbWJCorner(t.baseHeight,t.slope,p[2]);
                    if(height===null)height=h;
                    if(h!==height){valid=false;break;}
                    patch.push({x:p[0],y:p[1],key:pk,corner:p[2],surface:t,
                        base:t.baseHeight,slope:t.slope,water:t.waterHeight});
                }
                if(!valid||height<4)continue;
                for(pi=0;pi<patch.length;pi++){
                    p=patch[pi];var profile=exactOneCornerProfile(p.surface,p.corner,height-2);
                    if(!profile){valid=false;break;}
                    p.target=profile;
                    if(p.water>0&&profile.base*8>=p.water){valid=false;break;}
                    if(p.x===x&&p.y===y&&profile.base*8>=z){valid=false;break;}
                }
                if(!valid)continue;
                // Do not flood a new bank corner next to another water level.
                for(d=0;d<4;d++){
                    var adjacent=getSurface(x+turns[d][0],y+turns[d][1]);
                    if(adjacent&&adjacent.waterHeight&&adjacent.waterHeight!==z){valid=false;break;}
                }
                if(!valid)continue;
                var edits=0,committed=false;
                try{
                    for(pi=0;pi<patch.length;pi++){
                        p=patch[pi];if(p.base!==p.target.base||p.slope!==p.target.slope){
                            p.surface.baseHeight=p.target.base;p.surface.slope=p.target.slope;edits++;
                            if(p.surface.baseHeight!==p.target.base||p.surface.slope!==p.target.slope)
                                throw Error('Terrain readback failed '+p.key);
                        }
                    }
                    s.waterHeight=z;
                    if(s.waterHeight!==z)throw Error('Water readback failed '+k);
                    for(pi=0;pi<patch.length;pi++){
                        p=patch[pi];if(p.water>0&&p.surface.waterHeight!==p.water)
                            throw Error('Existing lake water changed at '+p.key);
                    }
                    committed=true;
                }catch(err){
                    for(pi=patch.length-1;pi>=0;pi--){
                        p=patch[pi];try{p.surface.baseHeight=p.base;p.surface.slope=p.slope;p.surface.waterHeight=p.water;}catch(ignore){}
                    }
                    log('HYBRID MOUTH CORNER v0.9044: safely skipped '+k+' ('+String(err)+').');
                }
                if(committed){
                    for(pi=0;pi<patch.length;pi++)used[patch[pi].key]=true;
                    corners++;terrain+=edits;water++;appliedHere++;done=true;
                    log('HYBRID MOUTH CORNER v0.9044: rounded selected shore '+k+
                        ' using one shared-vertex lowering across '+edits+
                        ' tiles; added connected water Z='+z+'; original lake heights unchanged.');
                }
            }
        }
    }
    if(corners)log('HYBRID MOUTH CORNER v0.9044 COMPLETE: '+corners+
        ' rounded lake junction(s), '+terrain+' terrain tiles, '+water+' new water tiles.');
    return {corners:corners,terrain:terrain,water:water};
}

// v0.9045: A mouth-corner patch can leave a newly wetted shore tile
// with a steep, exposed corner ABOVE its water surface. Such a corner still
// draws as a triangular dry spit and makes the mouth look unchanged. Reduce
// only that protruding shared vertex, on all four owner tiles atomically.
// Do not touch original water, waterfall faces, or tiles outside the
// participating RJ mouth's bounded, owned terrain footprint.
function rwbHybridCapWetShoreSpikesV09045(hybrid){
    if(!hybrid||!rwbHybridRollbackV09038)return {vertices:0,tiles:0};
    var original={},i,r,vertices=0,edited=0,wetTouched=0,used={};
    for(i=0;i<rwbHybridRollbackV09038.length;i++){
        r=rwbHybridRollbackV09038[i];original[rwbWJKey(r.x,r.y)]=r.w;
    }
    function profile(s,c,newH){
        var want=[],j,base,sl,steep=[23,27,29,30];
        for(j=0;j<4;j++)want[j]=j===c?newH:rwbWJCorner(s.baseHeight,s.slope,j);
        for(base=Math.max(2,s.baseHeight-4);base<=s.baseHeight;base+=2){
            for(sl=0;sl<31;sl++){
                if(sl>15&&steep.indexOf(sl)<0)continue;
                if(sl===5||sl===10)continue;
                var ok=true;
                for(j=0;j<4;j++)if(rwbWJCorner(base,sl,j)!==want[j]){ok=false;break;}
                if(ok)return {base:base,slope:sl};
            }
        }
        return null;
    }
    var dirs=[[1,0],[-1,0],[0,1],[0,-1]];
    for(var mi=0;mi<hybrid.mouths.length;mi++){
        var m=hybrid.mouths[mi];
        if(m.name.indexOf('entry-to-water-')!==0)continue;
        var keys=Object.keys(m.allowed||{}),local=0;
        for(i=0;i<keys.length&&local<3;i++){
            var k=keys[i],xy=k.split(','),x=+xy[0],y=+xy[1],s=getSurface(x,y);
            if(!s||original[k]||!s.waterHeight||s.baseHeight*8>=s.waterHeight||!riverIsOwnedSurface(s))continue;
            // Only investigate NEW wet-bank cells that connect to real, original water.
            var touchesLake=false;
            for(var d=0;d<4;d++){
                var nx=x+dirs[d][0],ny=y+dirs[d][1],nk=rwbWJKey(nx,ny),n=getSurface(nx,ny);
                if(n&&original[nk]===s.waterHeight){touchesLake=true;break;}
            }
            if(!touchesLake)continue;
            var waterUnits=s.waterHeight/8;
            for(var corner=0;corner<4&&local<3;corner++){
                if(rwbWJCorner(s.baseHeight,s.slope,corner)<=waterUnits)continue;
                var vx=x+(corner===2||corner===3?1:0),vy=y+(corner===1||corner===2?1:0);
                var points=[[vx-1,vy-1,2],[vx,vy-1,1],[vx-1,vy,3],[vx,vy,0]],patch=[],h=null,valid=true;
                for(var pi=0;pi<4;pi++){
                    var p=points[pi],pk=rwbWJKey(p[0],p[1]),t=getSurface(p[0],p[1]);
                    if(!m.allowed[pk]||used[pk]||!t||!riverIsOwnedSurface(t)) {valid=false;break;}
                    var tile=map.getTile(p[0],p[1]);
                    if(!tile||!tile.elements||tile.elements.length!==1||tile.elements[0].type!=='surface') {valid=false;break;}
                    var ph=rwbWJCorner(t.baseHeight,t.slope,p[2]);
                    if(h===null)h=ph;
                    if(ph!==h) {valid=false;break;}
                    var next=profile(t,p[2],h-2);
                    if(!next) {valid=false;break;}
                    if(t.waterHeight>0&&next.base*8>=t.waterHeight){valid=false;break;}
                    patch.push({surface:t,key:pk,base:t.baseHeight,slope:t.slope,water:t.waterHeight,next:next});
                }
                if(!valid||h-2<waterUnits||h<=waterUnits)continue;
                try{
                    for(pi=0;pi<patch.length;pi++){
                        p=patch[pi];p.surface.baseHeight=p.next.base;p.surface.slope=p.next.slope;
                        if(p.surface.baseHeight!==p.next.base||p.surface.slope!==p.next.slope)throw Error('terrain readback '+p.key);
                    }
                    for(pi=0;pi<patch.length;pi++){
                        p=patch[pi];if(p.surface.waterHeight!==p.water)throw Error('original water changed '+p.key);
                    }
                    for(pi=0;pi<patch.length;pi++)used[patch[pi].key]=true;
                    vertices++;local++;edited+=patch.length;wetTouched++;
                    log('HYBRID MOUTH SPIKE v0.9045: removed above-water corner '+x+','+y+
                        ' (height '+h+' -> '+(h-2)+' at water '+waterUnits+'); '+patch.length+' coordinated surfaces.');
                }catch(error){
                    for(pi=patch.length-1;pi>=0;pi--){p=patch[pi];try{p.surface.baseHeight=p.base;p.surface.slope=p.slope;p.surface.waterHeight=p.water;}catch(ignore){}}
                    log('HYBRID MOUTH SPIKE v0.9045 safely skipped '+x+','+y+': '+String(error));
                }
            }
        }
    }
    if(vertices)log('HYBRID MOUTH SPIKE v0.9045 COMPLETE: '+vertices+' protruding vertices, '+edited+' terrain profiles adjusted, no water changed.');
    return {vertices:vertices,tiles:edited};
}

// v0.9045: finish a short, dry shoreline tongue between already joined
// river water and an existing lake. The previous one-vertex repair left the
// neighbouring dry bank intact, visibly retaining a pointed peninsula.
// This is an exact local wet-to-wet bridge with a two-row graded dry bank.
// It is deliberately conservative: the surrounding source slopes must match
// the terrain motif, every affected tile must be owned and surface-only,
// the exterior apron can extend at most 2 cells beyond the RJ mouth mask,
// all shared-edge errors must not worsen, and original water is immutable.
function rwbHybridSmoothWetTonguesV09045(hybrid){
    if(!hybrid||!rwbHybridRollbackV09038)return {bridges:0,terrain:0,newWater:0};
    var initial={},i,rec,total=0,terrain=0,newWater=0,seen={};
    for(i=0;i<rwbHybridRollbackV09038.length;i++){
        rec=rwbHybridRollbackV09038[i];initial[rwbWJKey(rec.x,rec.y)]=rec.w;
    }
    var motif=[
        // u,v, old base relative to lake water terrain units, old slope,
        // old wet, new base relative, new slope, new wet
        [0,0,-2,11,1,-2,11,1],
        [1,0,0,1,0,-2,14,1],
        [2,0,0,9,0,-2,6,1],
        [3,0,0,8,0,-2,7,1],
        [0,1,0,1,0,0,0,0],
        [1,1,0,11,0,-2,13,0],
        [2,1,2,0,0,-2,9,0],
        [3,1,0,13,0,-2,27,0],
        [0,2,0,3,0,0,1,0],
        [1,2,2,0,0,0,9,0],
        [2,2,2,0,0,0,9,0],
        [3,2,2,0,0,0,11,0]
    ];
    var axes=[[1,0],[-1,0],[0,1],[0,-1]];
    function tileCoordinates(x,y,u,v,du,dv){return [x+u*du[0]+v*dv[0],y+u*du[1]+v*dv[1]];}
    function rotate(base,slope,du,dv){
        var points=[],i,minX=1e3,minY=1e3,offX=[0,0,1,1],offY=[0,1,1,0];
        for(i=0;i<4;i++){
            var tx=offX[i]*du[0]+offY[i]*dv[0],ty=offX[i]*du[1]+offY[i]*dv[1];
            points.push({x:tx,y:ty,z:rwbWJCorner(base,slope,i)});
            if(tx<minX)minX=tx;if(ty<minY)minY=ty;
        }
        var out=[];
        for(i=0;i<4;i++){
            var xx=points[i].x-minX,yy=points[i].y-minY;
            var c=xx?(yy?2:3):(yy?1:0);out[c]=points[i].z;
        }
        return rwbRiverFastProfileFromCornersV09023(out);
    }
    function sameCorners(s,expect){
        return !!(s&&expect&&[0,1,2,3].every(function(c){return rwbWJCorner(s.baseHeight,s.slope,c)===rwbWJCorner(expect.base,expect.slope,c);}));
    }
    function neighbourProfile(x,y,planned){
        var key=rwbWJKey(x,y),p=planned[key];
        if(p)return {base:p.next.base,slope:p.next.slope,water:p.next.water};
        var sf=getSurface(x,y);if(!sf)return null;
        return {base:sf.baseHeight,slope:sf.slope,water:sf.waterHeight};
    }
    function seam(a,b,dx,dy){
        var ca,cb;
        if(dx===1){ca=[3,2];cb=[0,1];}
        else if(dx===-1){ca=[0,1];cb=[3,2];}
        else if(dy===1){ca=[1,2];cb=[0,3];}
        else{ca=[0,3];cb=[1,2];}
        return Math.max(Math.abs(rwbWJCorner(a.base,a.slope,ca[0])-rwbWJCorner(b.base,b.slope,cb[0])),
                        Math.abs(rwbWJCorner(a.base,a.slope,ca[1])-rwbWJCorner(b.base,b.slope,cb[1])));
    }
    function nearMask(x,y,mask){
        if(mask[rwbWJKey(x,y)])return true;
        for(var dx=-2;dx<=2;dx++)for(var dy=-2;dy<=2;dy++){
            if(mask[rwbWJKey(x+dx,y+dy)])return true;
        }
        return false;
    }
    for(var mi=0;mi<hybrid.mouths.length;mi++){
        var m=hybrid.mouths[mi];if(m.name.indexOf('entry-to-water-')!==0)continue;
        var keys=Object.keys(m.allowed||{}),applied=0;
        for(var ki=0;ki<keys.length&&applied<1;ki++){
            var xy=keys[ki].split(','),x=+xy[0],y=+xy[1],anchor=getSurface(x,y),anchorKey=rwbWJKey(x,y);
            if(!anchor||!anchor.waterHeight||initial[anchorKey]||anchor.baseHeight*8>=anchor.waterHeight)continue;
            var z=anchor.waterHeight,B=z/8;
            if(B%2!==0||B<6)continue;
            for(var di=0;di<axes.length&&applied<1;di++){
                var du=axes[di];
                for(var sign=-1;sign<=1&&applied<1;sign+=2){
                    var dv=[-du[1]*sign,du[0]*sign];
                    var expectedAnchor=rotate(B-2,11,du,dv);
                    if(!sameCorners(anchor,expectedAnchor))continue;
                    // Three source-water tiles must be original lake water.
                    // The far end of the dry tongue must also meet original lake water.
                    var checks=[[1,-1],[2,-1],[3,-1],[4,0]],good=true;
                    for(var t=0;t<checks.length;t++){
                        var test=tileCoordinates(x,y,checks[t][0],checks[t][1],du,dv),k=rwbWJKey(test[0],test[1]);
                        var sf=getSurface(test[0],test[1]);
                        if(!sf||initial[k]!==z||sf.waterHeight!==z){good=false;break;}
                    }
                    if(!good)continue;
                    var patch=[],planned={};
                    for(t=0;t<motif.length;t++){
                        var spec=motif[t],at=tileCoordinates(x,y,spec[0],spec[1],du,dv),px=at[0],py=at[1],key=rwbWJKey(px,py);
                        var s=getSurface(px,py),tile=map.getTile(px,py);
                        if(!s||!tile||!tile.elements||tile.elements.length!==1||tile.elements[0].type!=='surface'||
                            !riverIsOwnedSurface(s)||!nearMask(px,py,m.allowed)||seen[key]||
                            !Object.prototype.hasOwnProperty.call(initial,key)||initial[key]||
                            typeof map.getAllEntitiesOnTile!=='function'||
                            map.getAllEntitiesOnTile('litter',{x:px,y:py}).length){good=false;break;}
                        var old=rotate(B+spec[2],spec[3],du,dv),next=rotate(B+spec[5],spec[6],du,dv);
                        if(!sameCorners(s,old)||!next||s.waterHeight!==(spec[4]?z:0)||
                            (spec[7]&&next.base*8>=z)) {good=false;break;}
                        var p={x:px,y:py,key:key,surface:s,old:{base:s.baseHeight,slope:s.slope,water:s.waterHeight},
                            next:{base:next.base,slope:next.slope,water:spec[7]?z:0}};
                        patch.push(p);planned[key]=p;
                    }
                    if(!good)continue;
                    var dirs=[[1,0],[-1,0],[0,1],[0,-1]];
                    for(t=0;t<patch.length&&good;t++){
                        var a=patch[t];
                        for(var d=0;d<4;d++){
                            var nx=a.x+dirs[d][0],ny=a.y+dirs[d][1],oldNeighbour=getSurface(nx,ny),newNeighbour=neighbourProfile(nx,ny,planned);
                            if(!oldNeighbour||!newNeighbour){good=false;break;}
                            var beforeGap=seam(a.old,{base:oldNeighbour.baseHeight,slope:oldNeighbour.slope},dirs[d][0],dirs[d][1]);
                            var afterGap=seam(a.next,newNeighbour,dirs[d][0],dirs[d][1]);
                            if(afterGap>beforeGap){good=false;break;}
                        }
                    }
                    if(!good)continue;
                    var committed=false;
                    try{
                        for(t=0;t<patch.length;t++){
                            a=patch[t];a.surface.baseHeight=a.next.base;a.surface.slope=a.next.slope;
                            if(a.surface.baseHeight!==a.next.base||a.surface.slope!==a.next.slope)throw Error('terrain readback '+a.key);
                        }
                        for(t=0;t<patch.length;t++){
                            a=patch[t];a.surface.waterHeight=a.next.water;
                            if(a.surface.waterHeight!==a.next.water)throw Error('water readback '+a.key);
                        }
                        committed=true;
                    }catch(err){
                        for(t=patch.length-1;t>=0;t--){a=patch[t];try{a.surface.baseHeight=a.old.base;a.surface.slope=a.old.slope;a.surface.waterHeight=a.old.water;}catch(ignore){}}
                        log('HYBRID MOUTH SHOULDER v0.9045 safely skipped at '+anchorKey+': '+String(err));
                    }
                    if(committed){
                        for(t=0;t<patch.length;t++)seen[patch[t].key]=true;
                        applied++;total++;terrain+=patch.length;newWater+=3;
                        log('HYBRID MOUTH SHOULDER v0.9045: '+anchorKey+' smoothed 3-cell dry shoreline tongue; '+
                            patch.length+' coordinated terrain profiles, 3 connected new water tiles, original water levels preserved.');
                    }
                }
            }
        }
    }
    return {bridges:total,terrain:terrain,newWater:newWater};
}

// v0.9046: wet-to-wet mouth peninsula repair. The underlying OpenRCT2 park
// exposed three DRY shore tiles below the adjoining water level, despite a
// passing terrain-edge audit. Reconnect the enclosing water, regrade the
// two adjacent dry-bank rows, and prevent wet corners above the waterline.
// The local motif was solved as an exact shared-corner constraint system.
// Match every existing tile and unchanged lake-water anchor, then rotate or
// reflect its complete profile. No coordinate or park-specific assumptions.
// v0.9047: Near-mouth bank shoulder. The v0.9046 connected-lake repair
// fixed the submerged dry peninsula but stopped before the upstream edge.
// Regrade only the two remaining dry points, plus the five shared-corner
// supports, when all seven existing profiles match the proven local motif.
// Anchor/direction come from the successful v0.9046 local join; no fixed
// coordinates. Strict selection ownership, same-level water and seam audits.
function rwbHybridExtendMouthShoulderV09047(m,x,y,du,dv,z,B,rotate,coord,match,seam,nearAllowed,original){
    var motif=[[-9,-1,-2,9,1,-2,8,1],[-8,-1,-2,9,1,-2,1,1],[-10,0,0,9,0,0,8,0],[-9,0,0,9,0,-2,13,1],[-8,0,0,9,0,-2,11,1],[-10,1,2,0,0,0,13,0],[-9,1,0,12,0,0,8,0]],patch=[],byKey={},directions=[[1,0],[-1,0],[0,1],[0,-1]];
    var i,j,p,xy,s,t,key,before,after;
    for(i=0;i<motif.length;i++){
        var sp=motif[i];xy=coord(x,y,sp[0],sp[1],du,dv);key=rwbWJKey(xy[0],xy[1]);
        s=getSurface(xy[0],xy[1]);t=map.getTile(xy[0],xy[1]);
        var old=rotate(B+sp[2],sp[3],du,dv),next=rotate(B+sp[5],sp[6],du,dv);
        if(!s||!t||!t.elements||t.elements.length!==1||t.elements[0].type!=='surface'||
           !riverIsOwnedSurface(s)||!nearAllowed(xy[0],xy[1],m.allowed)||
           !old||!next||!match(s,old)||s.waterHeight!==(sp[4]?z:0)||
           (original[key]&&original[key]!==s.waterHeight))return {matched:false};
        if(sp[7]){
            if(next.base*8>=z)return {matched:false};
            for(j=0;j<4;j++)if(rwbWJCorner(next.base,next.slope,j)>B)return {matched:false};
        }
        p={x:xy[0],y:xy[1],key:key,surface:s,
          old:{base:s.baseHeight,slope:s.slope,water:s.waterHeight},
          next:{base:next.base,slope:next.slope,water:sp[7]?z:0}};
        patch.push(p);byKey[key]=p;
    }
    // Read all neighboring corner values before modifying a single tile.
    for(i=0;i<patch.length;i++){
        p=patch[i];
        for(j=0;j<directions.length;j++){
            var d=directions[j],nk=rwbWJKey(p.x+d[0],p.y+d[1]),q=byKey[nk];
            var ns=q?q.surface:getSurface(p.x+d[0],p.y+d[1]);
            if(!ns)return {matched:false};
            before=seam(p.old,q?q.old:{base:ns.baseHeight,slope:ns.slope},d[0],d[1]);
            after=seam(p.next,q?q.next:{base:ns.baseHeight,slope:ns.slope},d[0],d[1]);
            if(after>before)return {matched:false};
        }
    }
    try{
        for(i=0;i<patch.length;i++){
            p=patch[i];p.surface.baseHeight=p.next.base;p.surface.slope=p.next.slope;
            if(p.surface.baseHeight!==p.next.base||p.surface.slope!==p.next.slope)
                throw Error('terrain readback '+p.key);
        }
        for(i=0;i<patch.length;i++){
            p=patch[i];p.surface.waterHeight=p.next.water;
            if(p.surface.waterHeight!==p.next.water)throw Error('water readback '+p.key);
        }
    }catch(err){
        for(i=patch.length-1;i>=0;i--){
            p=patch[i];try{p.surface.baseHeight=p.old.base;p.surface.slope=p.old.slope;p.surface.waterHeight=p.old.water;}catch(ignore){}
        }
        log('HYBRID MOUTH SHOULDER v0.9047 safely skipped: '+String(err));
        return {matched:true,applied:false};
    }
    var newly=0;for(i=0;i<patch.length;i++)if(!patch[i].old.water&&patch[i].next.water)newly++;
    log('HYBRID MOUTH SHOULDER v0.9047: '+patch.length+' guarded tiles, '+newly+
        ' new connected water tiles, zero worsened shared edges near '+x+','+y+'.');
    return {matched:true,applied:true,tiles:patch.length,newWater:newly};
}

// v0.9048: Lower shared underwater crest corners that reach the waterline
// INSIDE a completed, guarded hybrid downstream join. Never change water
// levels or a shoreline vertex incident to dry land. All four owner tiles
// must already be wet at the same elevation; no hardcoded park coordinates.
function rwbHybridLowerWetCrestsV09048(m,x,y,du,dv,z,B,coord,seam,nearAllowed,original){
    var proposed={},vertexCount=0,tiles={},i,j,k,p,xy,own,indices,ns,sv,old,newProfile,key,patch=[],byKey={},dirs=[[1,0],[-1,0],[0,1],[0,-1]];
    // The existing registered lake-mouth and its selected collar are the
    // only candidates. A radius in tile units follows the rotated mouth.
    for(var u=-11;u<=9;u++)for(var v=-3;v<=5;v++){
        xy=coord(x,y,u,v,du,dv);var vx=xy[0],vy=xy[1];
        own=[[vx-1,vy-1,2],[vx,vy-1,1],[vx-1,vy,3],[vx,vy,0]];
        var ok=true,newlyWet=false;
        for(i=0;i<4;i++){
            p=own[i];key=rwbWJKey(p[0],p[1]);sv=getSurface(p[0],p[1]);var tile=map.getTile(p[0],p[1]);
            if(!sv||!tile||!tile.elements||tile.elements.length!==1||tile.elements[0].type!=='surface'||
                !riverIsOwnedSurface(sv)||!nearAllowed(p[0],p[1],m.allowed)||
                sv.waterHeight!==z||rwbWJCorner(sv.baseHeight,sv.slope,p[2])!==B||
                (original[key]&&original[key]!==z)){ok=false;break;}
            if(!original[key])newlyWet=true;
        }
        if(!ok||!newlyWet)continue;
        vertexCount++;
        for(i=0;i<4;i++){
            p=own[i];key=rwbWJKey(p[0],p[1]);
            if(!tiles[key])tiles[key]={x:p[0],y:p[1],key:key,surface:getSurface(p[0],p[1]),corners:{}};
            tiles[key].corners[p[2]]=B-2;
        }
    }
    if(!vertexCount)return {applied:false,vertices:0};
    var keys=Object.keys(tiles);
    for(i=0;i<keys.length;i++){
        p=tiles[keys[i]];sv=p.surface;
        var h=[];for(j=0;j<4;j++)h[j]=p.corners[j]===undefined?rwbWJCorner(sv.baseHeight,sv.slope,j):p.corners[j];
        newProfile=rwbRiverFastProfileFromCornersV09023(h);
        if(!newProfile||newProfile.base%2||newProfile.base<2||newProfile.base*8>=z)return {applied:false,reason:'unrepresentable'};
        for(j=0;j<4;j++)if(rwbWJCorner(newProfile.base,newProfile.slope,j)!==h[j]||h[j]>B)return {applied:false,reason:'corner mismatch'};
        p.old={base:sv.baseHeight,slope:sv.slope,water:sv.waterHeight};
        p.next={base:newProfile.base,slope:newProfile.slope,water:z};
        if(p.old.base!==p.next.base||p.old.slope!==p.next.slope){patch.push(p);byKey[p.key]=p;}
    }
    for(i=0;i<patch.length;i++){
        p=patch[i];
        for(j=0;j<dirs.length;j++){
            var dx=dirs[j][0],dy=dirs[j][1],other=byKey[rwbWJKey(p.x+dx,p.y+dy)];
            ns=other?other.surface:getSurface(p.x+dx,p.y+dy);
            if(!ns)return {applied:false,reason:'missing neighbour'};
            old=seam(p.old,other?other.old:{base:ns.baseHeight,slope:ns.slope},dx,dy);
            var next=seam(p.next,other?other.next:{base:ns.baseHeight,slope:ns.slope},dx,dy);
            if(next>old)return {applied:false,reason:'shared-edge discrepancy'};
        }
    }
    try{
        for(i=0;i<patch.length;i++){
            p=patch[i];p.surface.baseHeight=p.next.base;p.surface.slope=p.next.slope;
            if(p.surface.baseHeight!==p.next.base||p.surface.slope!==p.next.slope)throw Error('terrain readback '+p.key);
        }
    }catch(err){
        for(i=patch.length-1;i>=0;i--){p=patch[i];try{p.surface.baseHeight=p.old.base;p.surface.slope=p.old.slope;}catch(ignore){}}
        log('HYBRID WET CRESTS v0.9048 safely rolled back: '+String(err));
        return {applied:false,reason:'readback'};
    }
    log('HYBRID WET CRESTS v0.9048: lowered '+vertexCount+' fully-wet interior waterline vertices across '+patch.length+
        ' tiles at '+x+','+y+'; water unchanged; no worsened shared edges.');
    return {applied:true,vertices:vertexCount,tiles:patch.length};
}

function rwbHybridRebuildSubmergedMouthV09046(hybrid){
    if(!hybrid||!rwbHybridRollbackV09038)return {joins:0,terrain:0,newWater:0};
    var original={},i,j,rec,joined=0,edited=0,added=0;
    for(i=0;i<rwbHybridRollbackV09038.length;i++){
        rec=rwbHybridRollbackV09038[i];original[rwbWJKey(rec.x,rec.y)]=rec.w;
    }
    var motif=[
        [0, 1, 0, 0, 0, -2, 14, 1],
        [1, 1, -2, 13, 0, -2, 4, 1],
        [2, 1, -2, 9, 0, -2, 0, 1],
        [3, 1, -2, 27, 0, -2, 3, 1],
        [4, 1, 0, 8, 0, -2, 14, 1],
        [5, 1, -2, 13, 1, -2, 4, 1],
        [6, 1, -2, 8, 1, -2, 0, 1],
        [0, 2, 0, 1, 0, -2, 13, 1],
        [1, 2, 0, 9, 0, -2, 9, 1],
        [2, 2, 0, 9, 0, -2, 9, 1],
        [3, 2, 0, 11, 0, -2, 11, 1],
        [4, 2, 0, 13, 0, -2, 13, 1],
        [5, 2, 0, 8, 0, -2, 9, 1],
        [6, 2, -2, 13, 1, -2, 9, 1],
        [0, 3, 0, 11, 0, 0, 9, 0],
        [1, 3, 2, 0, 0, 0, 9, 0],
        [2, 3, 2, 0, 0, 0, 9, 0],
        [3, 3, 2, 0, 0, 0, 9, 0],
        [4, 3, 2, 0, 0, 0, 9, 0],
        [5, 3, 0, 13, 0, 0, 9, 0]
    ];
    var axes=[[1,0],[-1,0],[0,1],[0,-1]],directions=[[1,0],[-1,0],[0,1],[0,-1]];
    function coord(x,y,u,v,du,dv){return [x+u*du[0]+v*dv[0],y+u*du[1]+v*dv[1]];}
    function rotate(base,slope,du,dv){
        var points=[],i,minX=10000,minY=10000,cx=[0,0,1,1],cy=[0,1,1,0];
        for(i=0;i<4;i++){
            var xx=cx[i]*du[0]+cy[i]*dv[0],yy=cx[i]*du[1]+cy[i]*dv[1];
            points.push({x:xx,y:yy,z:rwbWJCorner(base,slope,i)});
            if(xx<minX)minX=xx;if(yy<minY)minY=yy;
        }
        var h=[];
        for(i=0;i<4;i++){
            var a=points[i].x-minX,b=points[i].y-minY;
            h[a?(b?2:3):(b?1:0)]=points[i].z;
        }
        return rwbRiverFastProfileFromCornersV09023(h);
    }
    function match(s,plan){
        if(!s||!plan)return false;
        for(var q=0;q<4;q++)if(rwbWJCorner(s.baseHeight,s.slope,q)!==rwbWJCorner(plan.base,plan.slope,q))return false;
        return true;
    }
    function nearAllowed(x,y,allowed){
        if(allowed[rwbWJKey(x,y)])return true;
        for(var dx=-4;dx<=4;dx++)for(var dy=-4;dy<=4;dy++)
            if(allowed[rwbWJKey(x+dx,y+dy)])return true;
        return false;
    }
    function seam(a,b,dx,dy){
        var ca,cb;
        if(dx===1){ca=[3,2];cb=[0,1];}
        else if(dx===-1){ca=[0,1];cb=[3,2];}
        else if(dy===1){ca=[1,2];cb=[0,3];}
        else{ca=[0,3];cb=[1,2];}
        return Math.max(Math.abs(rwbWJCorner(a.base,a.slope,ca[0])-rwbWJCorner(b.base,b.slope,cb[0])),
            Math.abs(rwbWJCorner(a.base,a.slope,ca[1])-rwbWJCorner(b.base,b.slope,cb[1])));
    }
    for(var mi=0;mi<hybrid.mouths.length;mi++){
        var m=hybrid.mouths[mi];
        if(m.name.indexOf('entry-to-water-')!==0)continue;
        var keys=Object.keys(m.allowed||{}),committed=false;
        for(var ki=0;ki<keys.length&&!committed;ki++){
            var xy=keys[ki].split(','),x=+xy[0],y=+xy[1],anchor=getSurface(x,y);
            if(!anchor||!anchor.waterHeight||original[rwbWJKey(x,y)]||anchor.baseHeight*8>=anchor.waterHeight)continue;
            var z=anchor.waterHeight,B=z/8;
            if(B%2||B<6)continue;
            for(var ai=0;ai<axes.length&&!committed;ai++){
                var du=axes[ai];
                for(var sign=-1;sign<=1&&!committed;sign+=2){
                    var dv=[-du[1]*sign,du[0]*sign],aProfile=rotate(B-2,11,du,dv);
                    if(!match(anchor,aProfile))continue;
                    var patch=[],byKey={},good=true;
                    for(var ti=0;ti<motif.length;ti++){
                        var spec=motif[ti],pos=coord(x,y,spec[0],spec[1],du,dv),px=pos[0],py=pos[1];
                        var key=rwbWJKey(px,py),s=getSurface(px,py),tile=map.getTile(px,py);
                        var old=rotate(B+spec[2],spec[3],du,dv),next=rotate(B+spec[5],spec[6],du,dv);
                        if(!old||!next||!s||!tile||!tile.elements||tile.elements.length!==1||
                            tile.elements[0].type!=='surface'||!riverIsOwnedSurface(s)||
                            !nearAllowed(px,py,m.allowed)||!match(s,old)||
                            s.waterHeight!==(spec[4]?z:0)||
                            (original[key]&&original[key]!==s.waterHeight)||
                            (spec[7]&&(next.base*8>=z||Math.max.apply(null,[0,1,2,3].map(function(j){return rwbWJCorner(next.base,next.slope,j);}))>B))){good=false;break;}
                        var p={x:px,y:py,key:key,surface:s,old:{base:s.baseHeight,slope:s.slope,water:s.waterHeight},
                            next:{base:next.base,slope:next.slope,water:spec[7]?z:0}};
                        patch.push(p);byKey[key]=p;
                    }
                    if(!good)continue;
                    // Every adjacent shared edge must remain no worse than
                    // its actual source state, including all fixed neighbours.
                    for(ti=0;ti<patch.length&&good;ti++){
                        var p=patch[ti];
                        for(var di=0;di<directions.length;di++){
                            var d=directions[di],nk=rwbWJKey(p.x+d[0],p.y+d[1]),q=byKey[nk];
                            var ns=q?q.surface:getSurface(p.x+d[0],p.y+d[1]);
                            if(!ns){good=false;break;}
                            var before=seam(p.old,q?q.old:{base:ns.baseHeight,slope:ns.slope},d[0],d[1]);
                            var after=seam(p.next,q?q.next:{base:ns.baseHeight,slope:ns.slope},d[0],d[1]);
                            if(after>before){good=false;break;}
                        }
                    }
                    if(!good)continue;
                    try{
                        for(ti=0;ti<patch.length;ti++){
                            p=patch[ti];p.surface.baseHeight=p.next.base;p.surface.slope=p.next.slope;
                            if(p.surface.baseHeight!==p.next.base||p.surface.slope!==p.next.slope)
                                throw Error('terrain readback '+p.key);
                        }
                        for(ti=0;ti<patch.length;ti++){
                            p=patch[ti];p.surface.waterHeight=p.next.water;
                            if(p.surface.waterHeight!==p.next.water)throw Error('water readback '+p.key);
                        }
                        committed=true;
                    }catch(err){
                        for(ti=patch.length-1;ti>=0;ti--){
                            p=patch[ti];try{p.surface.baseHeight=p.old.base;p.surface.slope=p.old.slope;p.surface.waterHeight=p.old.water;}catch(ignore){}
                        }
                        log('HYBRID MOUTH PENINSULA v0.9046 safely skipped '+x+','+y+': '+String(err));
                    }
                    if(committed){
                        var newly=0;for(ti=0;ti<patch.length;ti++)if(!patch[ti].old.water&&patch[ti].next.water)newly++;
                        joined++;edited+=patch.length;added+=newly;
                        log('HYBRID MOUTH PENINSULA v0.9046: joined '+newly+' submerged dry bank cells at '+x+','+y+
                            '; '+patch.length+' shared-corner terrain profiles; no existing water levels changed; no worsened seams.');
                        var shoulder=rwbHybridExtendMouthShoulderV09047(m,x,y,du,dv,z,B,rotate,coord,match,seam,nearAllowed,original);
                        if(shoulder.applied){edited+=shoulder.tiles;added+=shoulder.newWater;}
                        if(shoulder.applied){var wetCreasts=rwbHybridLowerWetCrestsV09048(m,x,y,du,dv,z,B,coord,seam,nearAllowed,original);if(wetCreasts.applied)edited+=wetCreasts.tiles;}
                    }
                }
            }
        }
    }
    return {joins:joined,terrain:edited,newWater:added};
}

function rwbHybridFinishMouthsV09038(){
    var hybrid=rwbHybridSessionV09038;
    if(!hybrid)return true;
    var saved=riverPoints,done=[],joined=false;
    try{
        for(var i=0;i<hybrid.mouths.length;i++){
            var m=hybrid.mouths[i];riverPoints=hybrid.route.slice(m.lo,m.hi+1);
            var adjustedRadius=m.name.indexOf('entry-to-water-')===0?Math.max(1,riverDepth-1):riverDepth;
            log('HYBRID MOUTH BANK v0.9039: '+m.name+' radius='+adjustedRadius+'; configured river depth='+riverDepth+' (preserved).');
            var p=rwbWaterJoinV9012Plan(m.bed,{allowedTiles:m.allowed,
                hybridMinorSeam:true,hybridShorelineWaterlineCap:false,hybridMouthBankRadius:adjustedRadius});
            if(!p||p.error||p.mode!=='water_join_v9012'){
                log('HYBRID RJ v0.9038 STOP: '+m.name+'; '+(p&&p.error||'no two-sided wet connection'));
                return false;
            }
            var applied=null;rwbWaterJoinV9012Apply(p,function(r){applied=r;});
            if(!applied||!applied.success){log('HYBRID RJ v0.9038 STOP: '+m.name+'; '+(applied&&applied.error||'apply failed'));return false;}
            done.push({name:m.name,terrain:applied.terrain,water:applied.water,stats:p.stats});
            log('HYBRID RJ v0.9038: '+m.name+'; '+applied.terrain+' terrain, '+applied.water+' new water; severe='+p.stats.severe+', new seams='+p.stats.newSeams+'.');
        }
        log('HYBRID RJ v0.9038 COMPLETE: '+done.length+' real water joins; '+JSON.stringify(done));
        rwbHybridRoundMouthCornersV09044(hybrid);
        rwbHybridCapWetShoreSpikesV09045(hybrid);
        rwbHybridSmoothWetTonguesV09045(hybrid);
        rwbHybridRebuildSubmergedMouthV09046(hybrid);
        joined=true;return true;
    }catch(e){log('HYBRID RJ v0.9038 exception: '+String(e));return false;}
    finally{if(!joined)rwbHybridRestoreV09038();else rwbHybridRollbackV09038=null;riverPoints=saved;rwbHybridSessionV09038=null;rwbThreeWayEndMask=null;}
}
var rwbTC05PartialApprovedV09036=false;
var rwbTC05PartialSessionV09036=false;
var rwbTC05BlockedHighlightV09036=[];
function riverBuildFromWorkflow(precomputedBumps){
    // v0.9012: Strict water-join and outer bank seam safety: physical slopes rotated correctly;
    // NO excavation beyond the user-selected full-width river footprint.
    if(riverAnalysisReady&&riverAnalysisSignature===riverPathSignature()&&generateWater){
        // This mask is cached for the waterfall wizard. Test-case replay can
        // change the selection without rebuilding the waterfall candidate list.
        // Always invalidate the cache BEFORE deriving the construction scope.
        waterfallAuthorizedFootprint=null;
        waterfallWaterCorridor=null;
        var waterJoinAllowed=waterfallGetAuthorizedFootprint();
        var wjPlan=rwbWaterJoinV9012Plan(getPaintedRiverbedTiles(),{allowedTiles:waterJoinAllowed});
        rwbHybridProposalV09038=rwbHybridPartitionV09038(waterJoinAllowed);
        if(rwbHybridProposalV09038 && (rwbHybridProposalV09038.analysis.wetContacts>2 || !getSurface(riverPoints[0].x,riverPoints[0].y).waterHeight || !getSurface(riverPoints[riverPoints.length-1].x,riverPoints[riverPoints.length-1].y).waterHeight) && !wjPlan){
            wjPlan={error:'Multiple water contacts or open-ended waterway require coordinated construction.'};
        }
        if(wjPlan){
            if(wjPlan.error){
                // TEST-ONLY opt-in. A complex multi-elevation lake-to-lake
                // route can be partially constructed by the legacy river
                // branch, but it is NOT guaranteed to produce aligned banks.
                // Never make this fallback the default for ordinary parks.
                if(rwbHybridProposalV09038){
                    log('HYBRID ROUTE: middle river first, then separate shoreline joins; transactional terrain snapshot active.');
                    rwbTC05PartialApprovedV09036=false;
                    rwbTC05PartialSessionV09036=true;
                    rwbHybridSessionV09038=rwbHybridProposalV09038;
                    rwbHybridRollbackV09038=rwbHybridSnapshotV09038(riverPoints);
                    rwbThreeWayEndMask=rwbHybridSessionV09038.mask;
                    log('HYBRID v0.9038 planned: '+rwbHybridSessionV09038.description+'; ' + Object.keys(rwbThreeWayEndMask).length+' protected mouth tiles.');
                    rwbTC05BlockedHighlightV09036=[];
                    wjPlan=null;
                }else{
                    statusText='Water-join preflight stopped: '+wjPlan.error;
                    addDiagnostic(statusText,true);refreshWindow();riverWorkClose();return;
                }
            }
            if(wjPlan&&wjPlan.mode==='water_join_v9012'){
                var originalLakeMouths=riverLakeSections();
                generationInProgress=true;
                riverWorkUpdate('Joining waterways','Applying selected-footprint terrain construction');
                rwbWaterJoinV9012Apply(wjPlan,function(r){
                    generationInProgress=false;
                    if(!r.success){
                        statusText='Water-join construction stopped: '+r.error;
                        addDiagnostic(statusText,true);refreshWindow();riverWorkClose();return;
                    }
                    var m=wjPlan.stats;
                    addDiagnostic('WATER JOIN v0.9012: '+r.terrain+' terrain tiles; '+
                        r.water+' new water tiles; 0 edits outside selection; '+
                        m.newSeams+' new shared-edge gaps; '+m.worsenedSeams+
                        ' worsened shared edges; total discrepancy '+m.totalBefore+' -> '+m.totalAfter+
                        ' (original seams may remain).',false);
                    try{
                        riverWorkUpdate('Calculating waterfalls','Checking water-level transitions');
                        detectRiverWaterfallCandidates(wjPlan.sections.concat(originalLakeMouths));
                        // Pass the successful water-join shoreline connection
                        // to the waterfall planner, rather than rebuilding
                        // from a stale saved guide axis / old lip location.
                        if(wjPlan.stats&&wjPlan.stats.protectedDrop){
                            for(var wjc=0;wjc<riverWaterfallCandidates.length;wjc++){
                                riverWaterfallCandidates[wjc].waterJoinShoreline=true;
                                riverWaterfallCandidates[wjc].waterJoinReservedBed=wjPlan.reservedBed||[];
                            }
                        }
                        waterfallWizardOrder();
                        dismissCompletedRiverPreview();
                        if (riverWaterfallCandidates.length) showRiverWaterfallCandidateHighlight();
                        invalidateRiverAnalysis();
                        statusText='River water join completed; '+riverWaterfallCandidates.length+
                            ' waterfall candidate(s) prepared.';
                        refreshWindow();
                        if(riverWaterfallCandidates.length)waterfallPreviewOpen();
                    }catch(wjFallError){
                        statusText='River water join complete; waterfall preview needs review: '+String(wjFallError);
                        addDiagnostic(statusText,true);refreshWindow();
                    }
                    riverWorkClose();
                });
                return;
            }
        }
    }

    if(generationInProgress||terrainBuildQueue)return;
    if(!riverAnalysisReady||riverAnalysisSignature!==riverPathSignature()){
        statusText='Analyze the current path before building.';refreshWindow();return;
    }
    if(riverAnalysisFlat){riverWorkUpdate("Building river","Preparing flat river section");generateRiver(null,function(){riverWorkClose();});return;}
    riverWaterfallCandidates=[];riverWaterfallCandidateTiles=[];
    var bumps=precomputedBumps||findEnclosedRiverBumps();
    var bumpTracePainted=riverAuditSet(getPaintedRiverbedTiles());
    riverBumpDiagnosticBatch('DETECTED',bumps,{},bumpTracePainted);
    riverWorkAddLine("Normalizing enclosed terrain");
    var changedBumps=[];
    riverEnclosedBumpBedSupplement=[];
    for(var bi=0;bi<bumps.length;bi++){
        var b=bumps[bi],bs=getSurface(b.x,b.y);
        if(!bs||bs.slope!==b.slope||bs.baseHeight!==b.base)continue;
        bs.baseHeight=b.target;bs.slope=0;
        changedBumps.push(b);
    }
    riverWorkAdvance("Grouping painted riverbeds (may take time)");
    context.setTimeout(function(){
    var excludedUnowned=0,originalPath=riverPoints;
    // Ownership is filtered at rasterization, so neither bed nor bank
    // planners can claim non-owned tiles. Count excluded centerline samples.
    for(var ow=0;ow<originalPath.length;ow++)if(!riverIsOwnedTile(originalPath[ow].x,originalPath[ow].y))excludedUnowned++;
    if(excludedUnowned)log("OWNERSHIP FILTER: "+excludedUnowned+
        " unowned/unbuildable centerline points ignored; full brush footprints and banks filtered per tile.");
    riverPaintedBedExclusions=riverAuditSet(getPaintedRiverbedTiles());
    // Only supplement non-painted cells of a fully enclosed detected feature
    // when they directly touch an already normalized, painted cell at the
    // same target elevation. Never enlarge into an external hillside.
    var originalPainted=riverPaintedBedExclusions,normalizedPainted={};
    for(var eb=0;eb<changedBumps.length;eb++){
        var ep=changedBumps[eb];
        if(originalPainted[ep.x+','+ep.y])normalizedPainted[ep.x+','+ep.y]=ep.target;
    }
    var orthogonal=[[1,0],[-1,0],[0,1],[0,-1]];
    for(eb=0;eb<changedBumps.length;eb++){
        ep=changedBumps[eb];
        if(originalPainted[ep.x+','+ep.y])continue;
        for(var ed=0;ed<orthogonal.length;ed++){
            var ex=ep.x+orthogonal[ed][0],ey=ep.y+orthogonal[ed][1];
            if(normalizedPainted[ex+','+ey]===ep.target){
                riverEnclosedBumpBedSupplement.push({x:ep.x,y:ep.y});break;
            }
        }
    }
    if(riverEnclosedBumpBedSupplement.length)log('ENCLOSED BUMP BED EXTENSION: '+
        riverEnclosedBumpBedSupplement.map(function(t){return t.x+','+t.y;}).join(' | ')+
        ' included as riverbed; original painted footprint unchanged.');
    var plan=planFlatRiverSections();
    var resolutionPainted=getPaintedRiverbedTiles();
    // Each iteration adds at least one distinct painted tile, or terminates.
    // Work on the in-memory surface preflight, never issue GameActions here.
    var resolutionStarted=Date.now(),iterations=0,extraBumps=0,stopReason="stable";
    riverBumpSourceProtected=0;riverBumpLargeProtected=0;
    var maxIterations=8;
    while(iterations<maxIterations && plan.sections.length){
        var candidates=riverFindNewlyEnclosedBumps(plan,changedBumps,resolutionPainted);
        if(!candidates.length)break;
        var accepted=[];
        for(var cb=0;cb<candidates.length;cb++){
            var b=candidates[cb],s=getSurface(b.x,b.y);
            if(!riverIsOwnedSurface(s)||s.slope!==b.slope||s.baseHeight!==b.base)continue;
            s.baseHeight=b.target;s.slope=0;
            accepted.push(b);
        }
        if(!accepted.length)break;
        var candidatePlan=planFlatRiverSections();
        // Never commit a virtual change that leaves the river without a plan.
        var plannedNew={};
        for(var ps=0;ps<candidatePlan.sections.length;ps++){
            var pts=candidatePlan.sections[ps].tiles;
            for(var pti=0;pti<pts.length;pti++)plannedNew[pts[pti].x+","+pts[pti].y]=true;
        }
        var allIncluded=accepted.every(function(b){return !!plannedNew[b.x+","+b.y];});
        if(!candidatePlan.sections.length || !allIncluded){
            for(cb=0;cb<accepted.length;cb++){
                b=accepted[cb];s=getSurface(b.x,b.y);
                if(s){s.baseHeight=b.base;s.slope=b.slope;}
            }
            stopReason="rejected candidate not fully included in buildable riverbed";
            break;
        }
        for(cb=0;cb<accepted.length;cb++)changedBumps.push(accepted[cb]);
        extraBumps+=accepted.length;iterations++;
        plan=candidatePlan;
    }
    if(iterations>=maxIterations)stopReason="safety cap";
    log("BUMP RESOLUTION: "+iterations+" additional iterations; "+extraBumps+
        " newly enclosed painted tiles incorporated; "+(Date.now()-resolutionStarted)+
        "ms planning; source-plateau tiles preserved="+riverBumpSourceProtected+
        "; large-landform tiles preserved="+riverBumpLargeProtected+"; stop="+stopReason+".");
    if(!plan.sections.length){
        for(var ri=0;ri<changedBumps.length;ri++){
            var rb=changedBumps[ri],rs=getSurface(rb.x,rb.y);
            if(rs){rs.baseHeight=rb.base;rs.slope=rb.slope;}
        }
    }
    // Ask only about cliff-edge sections that the existing bank algorithm
    // would otherwise reject. All decisions are made before terrain actions.
    riverWorkAdvance("Reviewing cliff-edge bank exceptions");
    riverSpillWizard(plan,function(choices){
    plan=planFlatRiverSections(choices);
    for(var se=0;se<riverEnclosedBumpBedSupplement.length;se++){
        var st=riverEnclosedBumpBedSupplement[se];riverPaintedBedExclusions[st.x+','+st.y]=true;
    }
    // A Preserve Land decision can leave normalized bump tiles in an
    // omitted section. Restore those; normalization is authorized only in
    // actual constructed riverbed tiles.
    var constructedBed={},remainingBumps=[],restoredBumps=0,restoredBumpDetails=[];
    for(var ci=0;ci<plan.sections.length;ci++){
        var sectionTiles=plan.sections[ci].tiles;
        for(var ti=0;ti<sectionTiles.length;ti++)constructedBed[sectionTiles[ti].x+","+sectionTiles[ti].y]=true;
    }
    for(ci=0;ci<changedBumps.length;ci++){
        var bp=changedBumps[ci];
        if(constructedBed[bp.x+","+bp.y])remainingBumps.push(bp);
        else{
            var bs=getSurface(bp.x,bp.y);
            if(bs){bs.baseHeight=bp.base;bs.slope=bp.slope;}
            restoredBumps++;restoredBumpDetails.push(bp);
        }
    }
    if(restoredBumps)log('SPILLOVER LAND PROTECTION: restored '+restoredBumps+
        ' normalized bump tile(s) outside the final accepted riverbed.');
    riverBumpDiagnosticBatch('FINAL ACCEPTED',remainingBumps,constructedBed,bumpTracePainted);
    riverBumpDiagnosticBatch('RESTORED BY LAND PROTECTION',restoredBumpDetails,constructedBed,bumpTracePainted);
    changedBumps=remainingBumps;
    if(!riverWorkActive)riverWorkShow("Preparing river");
    riverWorkAdvance("Auditing the construction plan");
    context.setTimeout(function(){
    riverAuditStart(plan,changedBumps);
    riverWorkAdvance("Preparation complete; constructing river");
    riverWorkUpdate("Building river","Preparing terrain actions");
    log('ENCLOSED LANDFORM PREFLIGHT: '+(bumps.length+extraBumps)+' enclosed elevated tiles; '+changedBumps.length+' normalized for river construction. External hillsides remain untouched.');
    log('FLAT SECTION PREFLIGHT: '+plan.sections.length+' eligible; '+plan.skipped.length+' skipped. '+plan.skipped.join(' | '));
    var lakeSectionsForBuild=riverLakeSections();
    // v0.9032: Build all terraces against the original surface rather than
    // excavating individual dry sections and wrestling with their banks later.
    // Never bypass an explicit spillover decision or a changed bump preflight.
    var tj=null;
    if(!changedBumps.length&&!plan.skipped.length&&!Object.keys(choices||{}).length){
        riverWorkUpdate('Connecting waterways','Planning continuous terrace banks');
        try{tj=rwbTerraceJoinPlanV09032(plan.sections,lakeSectionsForBuild,waterfallGetAuthorizedFootprint(),getPaintedRiverbedTiles());}
        catch(terraceErr){log('TERRACE JOIN v0.9032: planner refused: '+String(terraceErr));}
    }
    if(tj&&tj.error)log('TERRACE JOIN v0.9032: preflight refused; established constructor retained: '+tj.error);
    if(tj&&tj.mode==='terrace_join'){
        generationInProgress=true;
        riverWorkUpdate('Building river','Applying validated terrace terrain and water');
        context.setTimeout(function(){
            var tr=rwbTerraceJoinApplyV09032(tj);
            generationInProgress=false;
            riverPaintedBedExclusions=null;riverEnclosedBumpBedSupplement=[];
            if(!tr.success){statusText='Terrace join stopped: '+tr.error;addDiagnostic(statusText,true);refreshWindow();riverWorkClose();return;}
            riverConstructionAudit=['RIVER & WATERFALL BUILDER v'+PLUGIN_VERSION,'CONTINUOUS TERRACE CONSTRUCTION AUDIT',
                'Painted riverbed cells included: '+tj.stats.bed,'Independent elevation terraces: '+tj.stats.zones,
                'Terrain profiles updated: '+tr.terrain,'New water tiles: '+tr.water,
                'Original water heights preserved; changes outside highlight: 0',
                'Non-cliff physical edges audited: '+tj.stats.fullEdges,
                'Physical corner discrepancy: '+tj.stats.fullNonCliffBefore+' -> '+tj.stats.fullNonCliffAfter,
                'Original cliff edges protected: '+tj.stats.originalCliffs,
                'Terrain GameActions: 0; all final edited surfaces verified.'].join('\n');
            log('TERRACE JOIN v0.9032 APPLY: '+tj.stats.zones+' elevation terraces; '+tj.stats.bed+' painted bed tiles; '+tr.terrain+' terrain, '+tr.water+' new water tiles; '+tj.stats.fullEdges+' independently audited non-cliff edges, physical discrepancy '+tj.stats.fullNonCliffBefore+' -> '+tj.stats.fullNonCliffAfter+'; '+tj.stats.originalCliffs+' original cliff edges protected. 0 terrain GameActions; 0 edits outside highlight.');
            try{
                riverWorkUpdate('Calculating waterfalls','Tracing actual wet cliff edges');
                detectRiverWaterfallCandidates(tj.sections,true);
                waterfallWizardOrder();dismissCompletedRiverPreview();
                if(riverWaterfallCandidates.length)showRiverWaterfallCandidateHighlight();
                invalidateRiverAnalysis();
                statusText='River terrace join complete; '+riverWaterfallCandidates.length+' waterfall candidate(s) prepared.';
                refreshWindow();if(riverWaterfallCandidates.length)waterfallPreviewOpen();
            }catch(terraceWfError){statusText='River terrace join completed; waterfall preview needs review: '+String(terraceWfError);addDiagnostic(statusText,true);refreshWindow();}
            riverWorkClose();
        },30);
        return;
    }
    riverPlanJunctionsV09001();
    riverSeamTraceCaptureV0889(lakeSectionsForBuild,plan.sections);
    riverPlanCombinedJunctionV09008(lakeSectionsForBuild,plan.sections);
    if(!plan.sections.length){riverEnclosedBumpBedSupplement=[];statusText='No safe flat sections found. No terrain changed. See diagnostic log.';refreshWindow();riverWorkClose();return;}
    terrainBuildOriginalPath=riverPoints;
    terrainBuildQueue=plan.sections.slice();
    function next(){
        if(!terrainBuildQueue||!terrainBuildQueue.length){
            riverWorkUpdate("Connecting waterways","Auditing completed river sections");
            var finishingStartedV09000=Date.now(), phaseStartedV09000=Date.now();
            function phaseV09000(title,detail,fn){
                riverWorkUpdate(title,detail);
                var started=Date.now();
                try{return fn();}
                finally{log('WORK PHASE v0.9000: '+title+' / '+detail+'; elapsed='+(Date.now()-started)+'ms; total='+(Date.now()-finishingStartedV09000)+'ms.');}
            }
            riverBumpPostBuildAudit(changedBumps,restoredBumpDetails,constructedBed,bumpTracePainted);
            riverPoints=terrainBuildOriginalPath;
            terrainBuildQueue=null;terrainBuildOriginalPath=null;riverPaintedBedExclusions=null;riverEnclosedBumpBedSupplement=[];
            // Finish selected dry shoreline crossings after the ordinary
            // channel is built, then expose lake mouths to waterfall analysis.
            phaseV09000("Connecting waterways","Tracing river-to-waterway boundaries",function(){
                riverSeamTraceStageV0889('AFTER-RIVER',false);
            });
            // v0.9008: The original underwater lake floor and the new bed were
            // considered together BEFORE the ordinary riverbank was built.
            // Replace the entire legacy shoreline repair sequence when the
            // coordinated, bounded joint mesh passes its full-edge audit.
            var jointMeshAcceptedV09008=false;
            phaseV09000("Connecting waterways","Constructing one shared lake and riverbank mesh",function(){
                try{jointMeshAcceptedV09008=riverBuildCombinedJunctionV09008();}
                catch(meshError){log('JOINT TERRAIN v0.9008: exception: '+meshError);}
                riverSeamTraceStageV0889('AFTER-JOINT-MESH',false);
            });
            if(!jointMeshAcceptedV09008){
            phaseV09000("Connecting waterways","Identifying and shaping waterway junctions",function(){
                riverJoinSameLevelLakeMouths(lakeSectionsForBuild,plan.sections);
                riverReconcileLakeMouthGeometry(lakeSectionsForBuild,plan.sections);
            });
            phaseV09000("Connecting waterways","Blending shorelines",function(){
                riverBlendLakeBankSeamsV0877(lakeSectionsForBuild,plan.sections);
                riverCompletePaintedLakeMouthsV0878(lakeSectionsForBuild,plan.sections);
                riverSeamTraceStageV0889('AFTER-MOUTH-PASSES',false);
            });
            // v0.881 replaces the independently planned one-tile underwater
            // ramps: those introduced 4-6 base-unit cliffs on neighboring wet
            // tiles. Use one coordinated, audited and transactional patch.
            // Before/after audits let RJTC01 and RJTC02 prove whether the
            // change actually removes large gaps in the finished shore.
            riverTraceLakeBankFocusV0885('BEFORE-JOINT-BLEND');
            log('LAKE EDGE BEFORE COORDINATED BLEND v0.886:');
            riverAuditLakeEdgesV0880(lakeSectionsForBuild);
            phaseV09000("Connecting waterways","Smoothing shared shoreline edges",function(){
                riverBlendLakeSharedEdgesV0884(lakeSectionsForBuild,plan.sections);
                riverSeamTraceStageV0889('AFTER-V0887-BLEND',true);
                riverShallowMouthRampsV0890();
            });
            // v0.9003: Retire the v0.899 and v0.9001 trial-and-error
            // shoreline optimizers for this experiment. Both scored candidate
            // tile patches but produced no visible correction in RJTC01.
            riverSeamTraceStageV0889('AFTER-V0890-RAMPS',false);
            phaseV09000("Connecting waterways","Rebuilding shared-corner junctions",function(){
                try{riverRebuildJunctionFieldV09006(lakeSectionsForBuild,plan.sections);}
                catch(joinError){log('WATERWAY VERTEX UNION v0.9006: aborted: '+joinError);}
                riverSeamTraceStageV0889('AFTER-V09006-UNION',false);
            });
            }else{
                log('JOINT TERRAIN v0.9008: Legacy v0.868-0.9006 terrain regrade passes bypassed; waterfall construction unchanged.');
                riverSeamTraceStageV0889('AFTER-JOINT-MESH-ONLY',false);
            }
            // v0.879 ridge excavation remains disabled while the joint
            // shoreline mesh is verified. It produced sawtooth vertical faces.
            // v0.9027: If overlapping rivers leave a narrow DRY gap outside
            // the selected footprint, ask before constructing a short bridge.
            // Continue waterfall detection only after the decision finishes.
            function finishOverlapReviewV09027(){
            if(!rwbHybridFinishMouthsV09038()){
                statusText='Experimental hybrid join could not pass safety preflight; inspect diagnostic log.';
                addDiagnostic(statusText,true);riverWorkClose();refreshWindow();return;
            }
            riverTraceLakeBankFocusV0885('AFTER-JOINT-BLEND');
            log('LAKE EDGE AFTER COORDINATED BLEND v0.886:');
            riverAuditLakeEdgesV0880(lakeSectionsForBuild);
            // Existing lake mouths are virtual protected sections. Their
            // waterfall water height is derived from the actual lake surface.
            phaseV09000("Calculating waterfalls","Detecting upper and lower waterway connections",function(){
                detectRiverWaterfallCandidates(plan.sections.concat(lakeSectionsForBuild));
            });
            phaseV09000("Calculating waterfalls","Ordering candidates and restoring drop/pool settings",function(){
                waterfallWizardOrder();
                dismissCompletedRiverPreview();
                // Keep the waterfall wizard's own candidate highlighting while
                // unfinished waterfalls require an interactive preview.
                if (riverWaterfallCandidates.length) showRiverWaterfallCandidateHighlight();
            });
            riverWorkUpdate("Calculating waterfalls","Preparing waterfall geometry previews");
            invalidateRiverAnalysis();
            statusText=riverWaterfallCandidates.length
                ? 'River complete; '+riverWaterfallCandidates.length+' waterfall candidate area(s) highlighted for inspection.'
                : 'River construction complete; selection highlight cleared.';
            refreshWindow();
            context.setTimeout(function(){
                phaseV09000("Calculating waterfalls","Calculating drops, pools and waterfall footprint",function(){
                    waterfallPreviewOpen();
                });
                riverWorkUpdate("Finishing","Finalizing river construction");
                log('WORK PHASE v0.9000: finishing total='+ (Date.now()-finishingStartedV09000)+'ms; waterfall candidates='+riverWaterfallCandidates.length+'.');
                riverWorkClose();
            },100);
            }
            riverReviewOverlapBridgeV09027(finishOverlapReviewV09027);
            return;
        }
        var section=terrainBuildQueue.shift();
        riverWorkUpdate("Building river","Section "+(plan.sections.length-terrainBuildQueue.length)+" of "+plan.sections.length+" (Z="+(section.z*8)+")");
        riverPoints=section.points;
        log('BUILDING FLAT SECTION: Z='+section.z*8+'; '+section.tiles.length+' bed tiles; bank policy='+(section.spill?'ALLOW SPILLOVER':'normal')+'; '+(terrainBuildQueue.length)+' sections remaining.');

        generateRiver(section.tiles,function(success){
            if(!success){
                riverPoints=terrainBuildOriginalPath;
                terrainBuildQueue=null;terrainBuildOriginalPath=null;riverPaintedBedExclusions=null;riverEnclosedBumpBedSupplement=[];
                riverWorkClose();return;
            }
            next();
        },section.spill?{allowSpillover:true}:null);
    }

    next();
    },30); // audit stage
    },function(){
        // User cancelled the spillover review; restore virtual bump changes.
        for(var ci=0;ci<changedBumps.length;ci++){
            var c=changedBumps[ci],surface=getSurface(c.x,c.y);
            if(surface){surface.baseHeight=c.base;surface.slope=c.slope;}
        }
        riverPaintedBedExclusions=null;riverEnclosedBumpBedSupplement=[];
        riverWorkClose();
        statusText='River construction cancelled; terrain unchanged.';
        refreshPathPreview();refreshWindow();
    });
    },30); // grouping stage
}
function refreshWindow() {
    var win = ui.getWindow(WINDOW_CLASS);
    // A refresh must never reopen a window the user deliberately closed.
    if (!win) return;

    var statusLabel = win.findWidget("statusLabel");
    var generateButton = win.findWidget("generateButton");
    var gentleSlopeOption = win.findWidget("gentleSlopeOption");
    var riverwalkOption = win.findWidget("riverwalkOption");
    var bankCliffsOption = win.findWidget("bankCliffsOption");
    var beachOption = win.findWidget("beachOption");
    var lushVegetationOption = win.findWidget("lushVegetationOption");
    var rockyShoreOption = win.findWidget("rockyShoreOption");
    var pathwaysWallsOption = win.findWidget("pathwaysWallsOption");
    var sandyShoreOption = win.findWidget("sandyShoreOption");
    var cliffsOption = win.findWidget("cliffsOption");

    if (statusLabel) statusLabel.text = statusText;
    var waterfallStatusLabel = win.findWidget("waterfallStatusLabel");
    if (waterfallStatusLabel) waterfallStatusLabel.text = statusText;
    var validateButton=win.findWidget("wfValidateButton");
    if(validateButton)validateButton.isDisabled=waterfallLinePoints.length<2;
    var buildButton=win.findWidget("wfBuildButton");
    if(buildButton)buildButton.isDisabled=waterfallValidationResult!==true;
    var m1=win.findWidget("wfStep1"),m2=win.findWidget("wfStep2"),m3=win.findWidget("wfStep3");
    if(m1)m1.text=waterfallWorkflowMark(waterfallSelectionResult);
    if(m2)m2.text=waterfallWorkflowMark(waterfallValidationResult);
    if(m3)m3.text=waterfallWorkflowMark(waterfallConstructionResult);
    var riverAnalyzeButton=win.findWidget("riverAnalyzeButton");
    if(riverAnalyzeButton)riverAnalyzeButton.isDisabled=riverPoints.length<2;
    if(generateButton){
        generateButton.text="Build River";
        generateButton.isDisabled=riverPoints.length<2;
    }
    var totalWidthLabel = win.findWidget("totalWidthLabel");
    var waterLevelDropdown = win.findWidget("waterLevelDropdown");
    if (waterLevelDropdown) {
        waterLevelDropdown.items = getWaterLevelItems();
        waterLevelDropdown.selectedIndex = Math.max(0, Math.min(waterLevel - 1, riverDepth - 1));
        waterLevelDropdown.isDisabled = false;
    }
    
    if (gentleSlopeOption) gentleSlopeOption.isChecked = selectedBankType === "gentle_slope";
    if (riverwalkOption) riverwalkOption.isChecked = selectedBankType === "riverwalk";
    if (bankCliffsOption) bankCliffsOption.isChecked = selectedBankType === "cliffs";
    if (beachOption) beachOption.isChecked = selectedBankType === "beach";
    if (lushVegetationOption) lushVegetationOption.isChecked = landscapingOptions.lushVegetation;
    if (rockyShoreOption) rockyShoreOption.isChecked = landscapingOptions.rockyShore;
    if (pathwaysWallsOption) pathwaysWallsOption.isChecked = landscapingOptions.pathwaysWalls;
    if (sandyShoreOption) sandyShoreOption.isChecked = landscapingOptions.sandyShore;
    if (cliffsOption) cliffsOption.isChecked = landscapingOptions.cliffs;
}

function captureOriginalTileSelection() {
    if (savedTileSelection !== null) return;
    try {
        var selection = ui.tileSelection;
        var oldTiles = [];
        for (var i = 0; i < selection.tiles.length; i++) {
            oldTiles.push({ x: selection.tiles[i].x, y: selection.tiles[i].y });
        }
        var oldRange = null;
        if (selection.range) {
            oldRange = {
                leftTop: { x: selection.range.leftTop.x, y: selection.range.leftTop.y },
                rightBottom: { x: selection.range.rightBottom.x, y: selection.range.rightBottom.y }
            };
        }
        savedTileSelection = { tiles: oldTiles, range: oldRange };
    } catch (err) {
        savedTileSelection = { tiles: [], range: null };
        log("Could not preserve the previous tile selection: " + err);
    }
}

// Cache completed strokes individually. Drawing never destroys previous bank previews.
// Only the newly finished stroke needs the expensive centreline rasterization.
function ensureRiverHighlightCache() {
    var signature=riverWidth+"/"+riverDepth;
    if(riverHighlightWidthSignature!==signature || !riverHighlightCache || riverHighlightCachedStrokes>riverStrokeStarts.length){
        riverHighlightCache=[];riverHighlightKeySet={};riverHighlightCachedStrokes=0;
        riverHighlightWidthSignature=signature;
    }
    var original=riverPoints;
    var started=Date.now(),newTiles=0,added=0;
    for(var stroke=riverHighlightCachedStrokes;stroke<riverStrokeStarts.length;stroke++){
        var from=riverStrokeStarts[stroke];
        var to=stroke+1<riverStrokeStarts.length?riverStrokeStarts[stroke+1]:riverPoints.length;
        if(to<=from)continue;
        try{
            riverPoints=original.slice(from,to);
            var tiles=buildRiverTileList(getCalculatedTotalWidth(),true);
            newTiles+=tiles.length;
            for(var i=0;i<tiles.length;i++){
                var t=tiles[i],key=t.x+","+t.y;
                if(!riverHighlightKeySet[key]){
                    riverHighlightKeySet[key]=true;
                    riverHighlightCache.push(t);added++;
                }
            }
        }finally{riverPoints=original;}
        riverHighlightCachedStrokes=stroke+1;
    }
    riverHighlightDirty=false;
    if(newTiles || added)log("HIGHLIGHT PERF: incremental "+added+" added tiles ("+newTiles+" stroke footprint tiles), "+riverHighlightCache.length+" total cached; "+(Date.now()-started)+"ms; "+(riverHighlightCachedStrokes-1)+" previous strokes reused.");
}
function applyPathHighlight() {
    if (riverPreviewDismissedAfterBuild || !riverPoints.length) return;
    try {
        ensureRiverHighlightCache();
        var previewTiles=riverHighlightCache.slice();
        if(dragActive){
            // Only the active stroke is sampled on mouse movement. Completed
            // riverbed and bank tiles remain visible from the cache.
            var seen={},half=Math.ceil(riverWidth/2);
            for(var k=riverStrokeActiveStart;k<riverPoints.length;k++){
                var p=riverPoints[k];
                for(var dx=-half;dx<=half;dx++)for(var dy=-half;dy<=half;dy++){
                    if(Math.abs(dx)>half-1&&Math.abs(dy)>half-1)continue;
                    var x=p.x+dx,y=p.y+dy,key=x+","+y;
                    if(isInsideMap(x,y)&&!seen[key]&&!riverHighlightKeySet[key]){
                        seen[key]=true;previewTiles.push({x:x,y:y});
                    }
                }
            }
        }
        var selectedTiles=[];
        for(var j=0;j<previewTiles.length;j++)selectedTiles.push({x:previewTiles[j].x*TILE_SIZE,y:previewTiles[j].y*TILE_SIZE});
        var selection=ui.tileSelection;
        selection.range=null;
        selection.tiles=selectedTiles;
    }catch(err){if(!selectionOverlayWarningShown){selectionOverlayWarningShown=true;log("Tile-selection highlighting could not be updated: "+err);}}
}

function restoreOriginalTileSelection() {
    if (savedTileSelection === null) return;
    try {
        var selection = ui.tileSelection;
        selection.tiles = savedTileSelection.tiles;
        selection.range = savedTileSelection.range;
    } catch (err) {
        log("Could not restore the previous tile selection: " + err);
    }
    savedTileSelection = null;
}

// v0.9024: A successful river build retires its preview, including any
// still-active drawing tool. Keep route coordinates and saved test settings
// intact, so a test case can be saved/reloaded independently of highlighting.
function dismissCompletedRiverPreview() {
    riverPreviewDismissedAfterBuild = true;
    cancelDrawingTool();
    if (savedTileSelection !== null) restoreOriginalTileSelection();
    else {
        // Some builds start without a saved prior selection (for example a
        // programmatically loaded test case). Clear only that leftover preview.
        try { ui.tileSelection.range = null; ui.tileSelection.tiles = []; }
        catch (err) { log('Could not clear completed river preview: ' + err); }
    }
}
function refreshPathPreview() {
    // An explicit edit, drawing gesture or test-case load re-enables preview.
    riverPreviewDismissedAfterBuild = false;
    applyPathHighlight();
}

function selectBankType(bankType) {
    if (BANK_TYPES.indexOf(bankType) === -1) return;
    selectedBankType = bankType;
    refreshWindow();
}

function setLandscapingOption(optionName, isChecked) {
    landscapingOptions[optionName] = isChecked;
    refreshWindow();
}

function isValidMapCoords(mapCoords) {
    if (!mapCoords || typeof mapCoords.x !== "number" || typeof mapCoords.y !== "number") return false;
    if (!isFinite(mapCoords.x) || !isFinite(mapCoords.y)) return false;
    var tileX = roundTile(mapCoords.x);
    var tileY = roundTile(mapCoords.y);
    return isInsideMap(tileX, tileY);
}

function rememberValidMapCoords(mapCoords) {
    if (!isValidMapCoords(mapCoords)) return false;
    lastValidDragMapCoords = { x: mapCoords.x, y: mapCoords.y };
    return true;
}

function addTilePoint(tileX, tileY) {
    if (!isInsideMap(tileX, tileY)) return false;
    if (riverPoints.length >= MAX_PATH_POINTS) return false;
    for (var existing = 0; existing < riverPoints.length; existing++) {
        if (riverPoints[existing].x === tileX && riverPoints[existing].y === tileY) return false;
    }
    if (riverPoints.length > 0) {
        var last = riverPoints[riverPoints.length - 1];
        if (last.x === tileX && last.y === tileY) return false;
    }
    riverPoints.push({ x: tileX, y: tileY });
    invalidateRiverAnalysis();
    return true;
}

function addMapPosition(mapCoords) {
    if (!isValidMapCoords(mapCoords)) return false;
    return addTilePoint(roundTile(mapCoords.x), roundTile(mapCoords.y));
}

function sampleBetweenMapPositions(fromCoords, toCoords) {
    if (!fromCoords || !toCoords) return false;
    var dx = (toCoords.x - fromCoords.x) / TILE_SIZE;
    var dy = (toCoords.y - fromCoords.y) / TILE_SIZE;
    var distanceInTiles = Math.sqrt(dx * dx + dy * dy);
    var steps = Math.max(1, Math.ceil(distanceInTiles / SAMPLE_SPACING));
    var changed = false;
    for (var i = 1; i <= steps; i++) {
        var t = i / steps;
        if (addMapPosition({
            x: fromCoords.x + (toCoords.x - fromCoords.x) * t,
            y: fromCoords.y + (toCoords.y - fromCoords.y) * t
        })) changed = true;
        if (riverPoints.length >= MAX_PATH_POINTS) break;
    }
    return changed;
}

function cancelDrawingTool() {
    isDrawing = false;
    dragActive = false;
    lastValidDragMapCoords = null;
    if (ui.tool && ui.tool.id === TOOL_ID) {
        ui.tool.cancel();
    }
}

function startDrawingTool() {
    if (generationInProgress) return;
    if (ui.tool && ui.tool.id === TOOL_ID) cancelDrawingTool();
    captureOriginalTileSelection();
    riverPoints = [];
    riverStrokeStarts = [];
    riverHighlightCache=null;riverHighlightCachedStrokes=0;
    invalidateRiverAnalysis();
    isDrawing = true;
    dragActive = false;
    statusText = "Drag across the map to add the first section. Release, then drag again to extend the route.";

    ui.activateTool({
        id: TOOL_ID,
        cursor: "cross_hair",
        filter: ["terrain"],
        onDown: function (e) {
            if (!isDrawing || !isValidMapCoords(e.mapCoords)) return;
            dragActive = true;
            riverStrokeActiveStart = riverPoints.length;
            lastValidDragMapCoords = null;
            rememberValidMapCoords(e.mapCoords);
            // Keep points from earlier drags. Each new gesture extends the same route.
            addMapPosition(e.mapCoords);
            refreshPathPreview();
        },
        onMove: function (e) {
            if (!isDrawing || !dragActive || !e.isDown || !isValidMapCoords(e.mapCoords)) return;
            // Ignore off-map/invalid coordinates, but retain the last valid point.
            var previousCoords = lastValidDragMapCoords;
            var changed = false;
            if (previousCoords) changed = sampleBetweenMapPositions(previousCoords, e.mapCoords);
            else changed = addMapPosition(e.mapCoords);
            rememberValidMapCoords(e.mapCoords);
            if (changed) refreshPathPreview();
            if (riverPoints.length >= MAX_PATH_POINTS) {
                statusText = "Maximum path length reached. Release the mouse to finish.";
            }
        },
        onUp: function (e) {
            if (!isDrawing || !dragActive) return;
            if (isValidMapCoords(e.mapCoords)) {
                if (lastValidDragMapCoords) sampleBetweenMapPositions(lastValidDragMapCoords, e.mapCoords);
                addMapPosition(e.mapCoords);
            } else if (lastValidDragMapCoords) {
                // Mouse-up happened outside the map: finish at the last valid location.
                addMapPosition(lastValidDragMapCoords);
            }
            dragActive = false;
            if (riverPoints.length > riverStrokeActiveStart) riverStrokeStarts.push(riverStrokeActiveStart);
            riverStrokeActiveStart = -1;
            lastValidDragMapCoords = null;
            // Leave drawing enabled so the next mouse drag appends another section.
            // The user ends drawing by clicking Generate River.
            statusText = "Route now has " + riverPoints.length + " points. Drag again to extend it, or click Generate River.";
            riverRefreshSelectionWithFeedback();
        },
        onFinish: function () {
            isDrawing = false;
            dragActive = false;
            lastValidDragMapCoords = null;
            // Cancelling the drawing tool after a successful build must not
            // re-create the highlighted path from this delayed finish event.
            if (riverPreviewDismissedAfterBuild) return;
            if (riverPoints.length > 0) {
                statusText = "Path captured: " + riverPoints.length + " points. The highlighted map tiles show the route preview.";
                refreshPathPreview();
            } else {
                restoreOriginalTileSelection();
                statusText = "Drawing stopped. No route was captured.";
            }
            refreshWindow();
        }
    });
    refreshWindow();
}

function applyWaterfallHighlight() {
    if (waterfallLinePoints.length === 0) return;
    if (steppedPreviewMode !== "guide" && steppedPreviewTiles[steppedPreviewMode] && steppedPreviewTiles[steppedPreviewMode].length) {
        try {
            ui.tileSelection.range = null;
            ui.tileSelection.tiles = steppedPreviewTiles[steppedPreviewMode].map(function(t){return {x:t.x*TILE_SIZE,y:t.y*TILE_SIZE};});
            return;
        } catch(e){log("Preview overlay failed: "+e);}
    }
    try {
        var selectedTiles = [];
        var seen = {};
        for (var i = 0; i < waterfallLinePoints.length; i++) {
            var p = waterfallLinePoints[i];
            var offset = Math.floor((waterfallBrushSize - 1) / 2);
            for (var by = 0; by < waterfallBrushSize; by++)
                for (var bx = 0; bx < waterfallBrushSize; bx++) {
                    var tx = p.x + bx - offset, ty = p.y + by - offset;
                    if (!isInsideMap(tx, ty)) continue;
                    var key = tx + "," + ty;
                    if (seen[key]) continue;
                    seen[key] = true;
                    selectedTiles.push({ x: tx * TILE_SIZE, y: ty * TILE_SIZE });
                }
        }
        var selection = ui.tileSelection;
        selection.range = null;
        selection.tiles = selectedTiles;
    } catch (err) {
        if (!selectionOverlayWarningShown) {
            selectionOverlayWarningShown = true;
            log("Waterfall selection highlighting could not be updated: " + err);
        }
    }
}

function addWaterfallTilePoint(tileX, tileY) {
    if (!isInsideMap(tileX, tileY) || waterfallLinePoints.length >= MAX_PATH_POINTS) return false;
    if (waterfallLinePoints.length) {
        var last = waterfallLinePoints[waterfallLinePoints.length - 1];
        if (last.x === tileX && last.y === tileY) return false;
    }
    waterfallLinePoints.push({ x: tileX, y: tileY });
    return true;
}

function addWaterfallMapPosition(coords) {
    if (!isValidMapCoords(coords)) return false;
    return addWaterfallTilePoint(roundTile(coords.x), roundTile(coords.y));
}

function sampleWaterfallLine(fromCoords, toCoords) {
    if (!fromCoords || !toCoords) return false;
    var dx = (toCoords.x - fromCoords.x) / TILE_SIZE;
    var dy = (toCoords.y - fromCoords.y) / TILE_SIZE;
    var steps = Math.max(1, Math.ceil(Math.sqrt(dx * dx + dy * dy) / SAMPLE_SPACING));
    var changed = false;
    for (var i = 1; i <= steps; i++) {
        var t = i / steps;
        if (addWaterfallMapPosition({
            x: fromCoords.x + (toCoords.x - fromCoords.x) * t,
            y: fromCoords.y + (toCoords.y - fromCoords.y) * t
        })) changed = true;
    }
    return changed;
}

function cancelWaterfallSelectionTool() {
    isSelectingWaterfall = false;
    waterfallDragActive = false;
    lastWaterfallDragCoords = null;
    if (ui.tool && ui.tool.id === WATERFALL_TOOL_ID) ui.tool.cancel();
}

function startWaterfallSelectionTool() {
    if (generationInProgress) return;
    if (ui.tool && ui.tool.id === TOOL_ID) cancelDrawingTool();
    if (ui.tool && ui.tool.id === WATERFALL_TOOL_ID) cancelWaterfallSelectionTool();
    captureOriginalTileSelection();
    waterfallLinePoints = [];
    waterfallSelectionResult=null;waterfallValidationResult=null;waterfallConstructionResult=null;
    steppedPreviewMode="guide";steppedPreviewTiles={drops:[],pools:[]};steppedConfiguration=null;
    waterfallBuildPlan = null;
    waterfallPlanReport = "New guide selected; run Analyze Waterfall.";
    isSelectingWaterfall = true;
    waterfallDragActive = false;
    lastWaterfallDragCoords = null;
    statusText = "Draw across the gap between rivers, starting near either river.";
    ui.activateTool({
        id: WATERFALL_TOOL_ID,
        cursor: "cross_hair",
        filter: ["terrain"],
        onDown: function (e) {
            if (!isSelectingWaterfall || !isValidMapCoords(e.mapCoords)) return;
            waterfallDragActive = true;
            lastWaterfallDragCoords = { x: e.mapCoords.x, y: e.mapCoords.y };
            addWaterfallMapPosition(e.mapCoords);
            applyWaterfallHighlight();
        },
        onMove: function (e) {
            if (!isSelectingWaterfall || !waterfallDragActive || !e.isDown || !isValidMapCoords(e.mapCoords)) return;
            var changed = sampleWaterfallLine(lastWaterfallDragCoords, e.mapCoords);
            lastWaterfallDragCoords = { x: e.mapCoords.x, y: e.mapCoords.y };
            if (changed) applyWaterfallHighlight();
        },
        onUp: function (e) {
            if (!isSelectingWaterfall || !waterfallDragActive) return;
            if (isValidMapCoords(e.mapCoords)) {
                sampleWaterfallLine(lastWaterfallDragCoords, e.mapCoords);
                addWaterfallMapPosition(e.mapCoords);
            }
            waterfallDragActive = false;
            lastWaterfallDragCoords = null;
            isSelectingWaterfall = false;
            if (ui.tool && ui.tool.id === WATERFALL_TOOL_ID) ui.tool.cancel();
            if (waterfallLinePoints.length >= 2) {
                waterfallSelectionResult=true;waterfallValidationResult=null;waterfallConstructionResult=null;
                statusText = "Waterfall guide captured: " + waterfallLinePoints.length + " map tiles along the line. No terrain or water has been changed.";
                applyWaterfallHighlight();
                log("Waterfall guide captured with " + waterfallLinePoints.length + " sampled map tiles.");
            } else {
                waterfallSelectionResult=false;waterfallValidationResult=null;waterfallConstructionResult=null;
                statusText = "Selection too short. Draw a line across the cliff at least two tiles long.";
                waterfallLinePoints = [];
                restoreOriginalTileSelection();
            }
            refreshWindow();
        },
        onFinish: function () {
            isSelectingWaterfall = false;
            waterfallDragActive = false;
            lastWaterfallDragCoords = null;
        }
    });
    refreshWindow();
}


// Read-only singular waterfall plan. Detect adjacent water edges, not nearest-water tiles.
var waterfallPlanReport = "No diagnostic plan generated yet.";
var waterfallBuildPlan = null;
var waterfallBuildBusy = false;
var waterfallBuildReport = "No waterfall placement attempted yet.";
function waterfallPlanSurface(x, y) {
    if (x < 0 || y < 0 || x >= map.size.x || y >= map.size.y) return null;
    try {
        var t = map.getTile(x, y);
        for (var i = 0; i < t.numElements; i++) {
            var e = t.getElement(i);
            if (e.type === "surface") return e;
        }
    } catch (err) {}
    return null;
}
// OpenRCT2 corner bits: NW=2, NE=4, SE=8, SW=1.
// Evaluate the shared edge on BOTH river tiles, without modifying terrain.
// The opposite pair must be submerged if either facing corner reaches the
// waterline; this rejects triangular shoreline intrusions anywhere along
// the boundary, not merely at its ends.
function waterfallBoundaryEdgeIssue(surface, facingEdge, expectedWater, side){
    if(!surface || surface.type!=="surface")return side+": missing surface";
    if(surface.waterHeight!==expectedWater)return side+": water level changed";
    var edgeBits={north:[2,4],east:[4,8],south:[1,8],west:[1,2]};
    var facing=edgeBits[facingEdge];
    if(!facing)return side+": unknown facing edge";
    var slope=surface.slope;
    if((slope&16)!==0)return side+": steep slope requires manual inspection";
    var all=[1,2,4,8],opposite=[];
    for(var i=0;i<all.length;i++)if(facing.indexOf(all[i])<0)opposite.push(all[i]);
    function height(bit){return surface.baseHeight*8+((slope&bit)?16:0);}
    var f0=height(facing[0]),f1=height(facing[1]);
    var o0=height(opposite[0]),o1=height(opposite[1]);
    if(f0>expectedWater||f1>expectedWater)
        return side+": facing corner above water ("+f0+", "+f1+" vs "+expectedWater+")";
    if(o0>expectedWater||o1>expectedWater)
        return side+": opposite corner above water ("+o0+", "+o1+" vs "+expectedWater+")";
    if((f0===expectedWater||f1===expectedWater) &&
       (o0>=expectedWater||o1>=expectedWater))
        return side+": opposite corner reaches waterline (facing="+f0+","+f1+
            "; opposite="+o0+","+o1+"; water="+expectedWater+")";
    return null;
}
function waterfallSharedEdgeIssue(candidate, upperWater, lowerWater){
    var opposite={north:"south",south:"north",east:"west",west:"east"};
    var upperIssue=waterfallBoundaryEdgeIssue(
        waterfallPlanSurface(candidate.a.x,candidate.a.y),
        opposite[candidate.edge],upperWater,"upper river");
    if(upperIssue)return upperIssue;
    return waterfallBoundaryEdgeIssue(
        waterfallPlanSurface(candidate.b.x,candidate.b.y),
        candidate.edge,lowerWater,"lower river");
}

function waterfallPlan() {
    waterfallBuildPlan = null;
    var out = ["RIVER & WATERFALL BUILDER v"+PLUGIN_VERSION,
        "SINGULAR WATERFALL - READ-ONLY CONSTRUCTION PLAN",
        "No terrain, water or scenery changes are performed.", ""];
    if (waterfallLinePoints.length < 2) {
        waterfallPlanReport = out.concat(["Select a waterfall guide line first."]).join("\n");
        statusText = "Draw a waterfall guide before planning.";
        refreshWindow(); return;
    }
    var minX=map.size.x,minY=map.size.y,maxX=0,maxY=0;
    for(var i=0;i<waterfallLinePoints.length;i++){
        var p=waterfallLinePoints[i];
        minX=Math.min(minX,p.x);maxX=Math.max(maxX,p.x);
        minY=Math.min(minY,p.y);maxY=Math.max(maxY,p.y);
    }
    var radius=12,left=Math.max(0,minX-radius),right=Math.min(map.size.x-1,maxX+radius);
    var top=Math.max(0,minY-radius),bottom=Math.min(map.size.y-1,maxY+radius);
    var waters={},heights={},waterCount=0;
    for(var y=top;y<=bottom;y++)for(var x=left;x<=right;x++){
        var s=waterfallPlanSurface(x,y);
        if(!s || !(s.waterHeight>0))continue;
        waters[x+","+y]={x:x,y:y,h:s.waterHeight,terrain:s.baseHeight,baseZ:s.baseZ};
        heights[s.waterHeight]=true;waterCount++;
    }
    var levels=Object.keys(heights).map(Number).sort(function(a,b){return b-a;});
    out.push("Guide bounds: ("+minX+","+minY+") to ("+maxX+","+maxY+")");
    out.push("Selection grid: "+waterfallBrushSize+" x "+waterfallBrushSize+" (guide centerline retained)");
    out.push("Search bounds: ("+left+","+top+") to ("+right+","+bottom+")");
    out.push("Water tiles: "+waterCount);
    out.push("Distinct water elevations: "+levels.join(", "));
    if(levels.length!==2) {
        out.push("WARNING: Expected exactly two water levels for this first test.");
    }
    if(levels.length<2){
        out.push("Cannot identify an upper/lower river pair.");
        waterfallPlanReport=out.join("\n");statusText="Plan incomplete; copy report.";refreshWindow();return;
    }
    var upper=levels[0],lower=levels[levels.length-1];
    out.push("Upper water height: "+upper+"; lower water height: "+lower);
    out.push("Total drop: "+(upper-lower)+" internal Z units");
    // Each pair is two edge-adjacent water tiles at different elevations.
    // The wall is proposed on the high-side tile, facing the low-side tile.
    var dirs=[{dx:0,dy:-1,name:"north"},{dx:1,dy:0,name:"east"},
              {dx:0,dy:1,name:"south"},{dx:-1,dy:0,name:"west"}];
    var pairs=[];
    for(var key in waters)if(Object.prototype.hasOwnProperty.call(waters,key)){
        var a=waters[key];
        if(a.h!==upper)continue;
        for(var d=0;d<dirs.length;d++){
            var dd=dirs[d],b=waters[(a.x+dd.dx)+","+(a.y+dd.dy)];
            if(b&&b.h===lower){
                var near=false;
                for(var j=0;j<waterfallLinePoints.length;j++){
                    var gp=waterfallLinePoints[j];
                    if(Math.abs(gp.x-a.x)+Math.abs(gp.y-a.y)<=3 ||
                       Math.abs(gp.x-b.x)+Math.abs(gp.y-b.y)<=3){near=true;break;}
                }
                if(near)pairs.push({a:a,b:b,edge:dd.name,dir:d});
            }
        }
    }
    pairs.sort(function(a,b){return a.a.y-b.a.y||a.a.x-b.a.x||a.dir-b.dir;});
    out.push("");
    out.push("TRUE FACING WATER EDGES (upper -> lower): "+pairs.length);
    for(var n=0;n<pairs.length;n++){
        var q=pairs[n];
        out.push("  "+(n+1)+": upper ("+q.a.x+","+q.a.y+") -> lower ("+
            q.b.x+","+q.b.y+"), facing "+q.edge);
    }
    if(pairs.length===0)out.push("WARNING: No directly adjacent upper/lower water tiles detected.");
    // Join water-boundary edges by their geometric tile-corner endpoints.
    // Unlike v0.63, turning a corner does not break a connected waterfall.
    function boundaryEndpoints(q) {
        var x=q.a.x,y=q.a.y;
        if(q.edge==="north")return [x+","+y,(x+1)+","+y];
        if(q.edge==="east")return [(x+1)+","+y,(x+1)+","+(y+1)];
        if(q.edge==="south")return [x+","+(y+1),(x+1)+","+(y+1)];
        return [x+","+y,x+","+(y+1)]; // west
    }
    var groups=[],used={};
    for(var n=0;n<pairs.length;n++){
        if(used[n])continue;
        var queue=[n],group=[];used[n]=true;
        while(queue.length){
            var idx=queue.shift(),q=pairs[idx],endpoints=boundaryEndpoints(q);
            group.push(q);
            for(var k=0;k<pairs.length;k++){
                if(used[k])continue;
                var other=boundaryEndpoints(pairs[k]);
                if(endpoints[0]===other[0]||endpoints[0]===other[1]||
                   endpoints[1]===other[0]||endpoints[1]===other[1]){
                    used[k]=true;queue.push(k);
                }
            }
        }
        groups.push(group);
    }
    groups.sort(function(a,b){return b.length-a.length;});
    out.push("Connected boundary groups (including corners): "+groups.length);
    if(groups.length){
        var selected=groups[0],endpointCounts={},directions={};
        for(var i=0;i<selected.length;i++){
            var q=selected[i],ends=boundaryEndpoints(q);
            endpointCounts[ends[0]]=(endpointCounts[ends[0]]||0)+1;
            endpointCounts[ends[1]]=(endpointCounts[ends[1]]||0)+1;
            directions[q.edge]=(directions[q.edge]||0)+1;
        }
        var freeEnds=[],branches=[];
        for(var ep in endpointCounts){
            if(endpointCounts[ep]===1)freeEnds.push(ep);
            if(endpointCounts[ep]>2)branches.push(ep+" ("+endpointCounts[ep]+" edges)");
        }
        out.push("Selected boundary: "+selected.length+" segments; directions="+JSON.stringify(directions));
        out.push("Open endpoints: "+freeEnds.length+(freeEnds.length?" ["+freeEnds.join("; ")+"]":""));
        out.push("Branching corners: "+branches.length+(branches.length?" ["+branches.join("; ")+"]":""));
        var ready=selected.length>0 && groups.length===1 && levels.length===2 &&
            (upper-lower)===64 && branches.length===0 &&
            (freeEnds.length===2 || freeEnds.length===0);
        if(ready){
            waterfallBuildPlan={pairs:selected,upper:upper,lower:lower,
                guideBounds:"("+minX+","+minY+") to ("+maxX+","+maxY+")"};
            out.push("CONSTRUCTION STATUS: READY ("+selected.length+" mixed-direction segments)");
        }else{
            out.push("CONSTRUCTION STATUS: NOT READY: requires one connected, non-branching boundary, two water levels and 64 Z-unit drop.");
        }
        out.push("");
        out.push("PROPOSED WATERFALL FOOTPRINT: "+selected.length+" wall segments");
        for(var i=0;i<selected.length;i++){
            var q=selected[i];
            out.push("  upper ("+q.a.x+","+q.a.y+") -> lower ("+
                q.b.x+","+q.b.y+"), facing "+q.edge+
                "; wall tile ("+q.b.x+","+q.b.y+")");
        }
        out.push("Scenery object: dynamically resolved at placement (colorable preferred)");
        out.push("Stacking: 32-world-Z increments; proposed Z levels "+lower+", "+(lower+32));
        out.push("Expected placement jobs: "+(selected.length*2));
    }
    out.push("");
    out.push("PLACEMENT: Use Place Waterfall (Test) after reviewing this plan.");
    waterfallPlanReport=out.join("\n");
    statusText="Facing-edge plan generated. Use View / Copy Plan.";
    log("Waterfall v0.65 plan: "+pairs.length+" facing edges, "+groups.length+" groups.");
    refreshWindow();
}

// v0.65: read-only, terrain-independent stepped-waterfall geometry survey.
// No map actions. Existing v0.64 direct-edge placement remains unchanged.

// v0.73: analysis diagnostics. These functions do not alter park data.
function waterfallAnalysisCheckpoint(message) {
    try { log("WATERFALL ANALYZE: " + message); }
    catch (loggingError) {
        try { console.log("[RWB] WATERFALL ANALYZE: " + message); } catch (ignored) {}
    }
}
// v0.76 workflow: null=pending, true=passed, false=failed.
var waterfallSelectionResult = null;
var waterfallValidationResult = null;
var waterfallConstructionResult = null;
function waterfallWorkflowMark(result) { return result===true ? "✓" : (result===false ? "X" : " "); }
function waterfallValidateSelection(){
    if(waterfallLinePoints.length<2)return;
    waterfallValidationResult=null;
    waterfallConstructionResult=null;
    refreshWindow();
    waterfallAnalyzeWithDiagnostics();
    waterfallValidationResult=!!(steppedConfiguration && steppedConfiguration.current);
    waterfallAnalysisReport=waterfallPlanReport;
    refreshWindow();
}
function waterfallBuildWindow(){
    if(waterfallValidationResult!==true || !steppedConfiguration)return;
    waterfallConfigureStepped();
}
function waterfallAnalyzeWithDiagnostics() {
    // Update status before invoking the planner so silent failures are visible.
    statusText = "Analyzing waterfall...";
    waterfallAnalysisCheckpoint("Button handler entered; guide points=" + waterfallLinePoints.length);
    try { refreshWindow(); }
    catch (refreshError) { waterfallAnalysisCheckpoint("Initial status refresh failed: " + String(refreshError)); }
    try {
        waterfallSteppedPlan();
        waterfallAnalysisCheckpoint("Planner returned; status=" + statusText);
    } catch (error) {
        var detail = String(error) + (error && error.stack ? "\n" + String(error.stack) : "");
        waterfallAnalysisCheckpoint("EXCEPTION: " + detail);
        waterfallPlanReport = "WATERFALL ANALYSIS ERROR (v" + PLUGIN_VERSION + ")\n" +
            "Guide points: " + waterfallLinePoints.length + "\n" + detail +
            "\n\nNo park modifications were made by this read-only planner.";
        statusText = "Analysis failed; open Diagnostic Report for details.";
    }
    try { refreshWindow(); }
    catch (refreshError2) { waterfallAnalysisCheckpoint("Final status refresh failed: " + String(refreshError2)); }
}

function waterfallSteppedPlan(){
    waterfallAnalysisCheckpoint("Planner entered");
    steppedPreviewMode="guide";steppedPreviewTiles={drops:[],pools:[]};
    steppedConfiguration=null;
    waterfallBuildPlan=null; // never allow a stale direct-edge plan to be placed
    var out=["RIVER & WATERFALL BUILDER v"+PLUGIN_VERSION,
        "WATERFALL - READ-ONLY GEOMETRY PLANNER",
        "No terrain, water, or scenery changes are performed.",""];
    if(waterfallLinePoints.length<2){
        waterfallPlanReport=out.concat(["Draw a guide across the gap between rivers first."]).join("\n");
        statusText="Select Area first, then drag between rivers.";refreshWindow();return;
    }
    var minX=map.size.x,minY=map.size.y,maxX=0,maxY=0;
    for(var i=0;i<waterfallLinePoints.length;i++){
        var pt=waterfallLinePoints[i];
        minX=Math.min(minX,pt.x);maxX=Math.max(maxX,pt.x);
        minY=Math.min(minY,pt.y);maxY=Math.max(maxY,pt.y);
    }
    var pad=12,L=Math.max(0,minX-pad),R=Math.min(map.size.x-1,maxX+pad);
    var T=Math.max(0,minY-pad),B=Math.min(map.size.y-1,maxY+pad);
    var water={},heights={},count=0,dirs=[[1,0],[-1,0],[0,1],[0,-1]];
    function key(x,y){return x+","+y;}
    function distanceToGuide(x,y){
        var best=Infinity;
        for(var k=0;k<waterfallLinePoints.length;k++){
            var q=waterfallLinePoints[k],v=Math.abs(x-q.x)+Math.abs(y-q.y);
            if(v<best)best=v;
        }
        return best;
    }
    for(var y=T;y<=B;y++)for(var x=L;x<=R;x++){
        var sf=waterfallPlanSurface(x,y);
        if(sf && sf.waterHeight>0){
            water[key(x,y)]={x:x,y:y,h:sf.waterHeight};
            heights[sf.waterHeight]=true;count++;
        }
    }
    waterfallAnalysisCheckpoint("Water survey complete: "+count+" tiles");
    var levels=Object.keys(heights).map(Number).sort(function(a,b){return b-a;});
    out.push("Guide bounds: ("+minX+","+minY+") to ("+maxX+","+maxY+")");
    out.push("Selection grid: "+waterfallBrushSize+" x "+waterfallBrushSize+" (guide centerline retained)");
    out.push("Survey bounds: ("+L+","+T+") to ("+R+","+B+")");
    out.push("Water tiles surveyed: "+count+"; elevations: "+levels.join(", "));
    if(levels.length<2){
        out.push("STATUS: Need two different river water elevations near the guide endpoints.");
        waterfallPlanReport=out.join("\n");statusText="Not enough water elevations.";refreshWindow();return;
    }
    // Do not assume the two river levels are the highest/lowest in the survey.
    // Determine connected water bodies first, then select distinct bodies nearest
    // opposite guide endpoints (either drawing direction is accepted).
    // Flood-fill distinct connected bodies, independently at each elevation.
    var seen={},components=[];
    for(var wkey in water){
        if(seen[wkey])continue;
        var start=water[wkey],queue=[start],tiles=[],head=0;seen[wkey]=true;
        while(head<queue.length){
            var q=queue[head++];tiles.push(q);
            for(var d=0;d<4;d++){
                var nx=q.x+dirs[d][0],ny=q.y+dirs[d][1],nk=key(nx,ny),v=water[nk];
                if(v&&v.h===start.h&&!seen[nk]){seen[nk]=true;queue.push(v);}
            }
        }
        var closest=tiles[0],best=Infinity;
        for(var j=0;j<tiles.length;j++){
            var dd=distanceToGuide(tiles[j].x,tiles[j].y);
            if(dd<best){best=dd;closest=tiles[j];}
        }
        components.push({h:start.h,tiles:tiles,closest:closest,distance:best});
    }
    var startPoint=waterfallLinePoints[0],endPoint=waterfallLinePoints[waterfallLinePoints.length-1];
    function endpointDistance(comp,pt){
        var best=Infinity;
        for(var i=0;i<comp.tiles.length;i++){
            var t=comp.tiles[i],d=Math.abs(t.x-pt.x)+Math.abs(t.y-pt.y);
            if(d<best)best=d;
        }
        return best;
    }
    waterfallAnalysisCheckpoint("Connected water bodies: "+components.length);
    var candidates=[];
    for(var i=0;i<components.length;i++)for(var j=0;j<components.length;j++){
        if(i===j||components[i].h===components[j].h)continue;
        var first=components[i],second=components[j];
        var d1=endpointDistance(first,startPoint),d2=endpointDistance(second,endPoint);
        candidates.push({first:first,second:second,d1:d1,d2:d2,score:d1+d2});
    }
    // Guides mark an approximate construction corridor, not necessarily the
    // water tiles themselves. Score pairs by proximity to BOTH guide ends and
    // the entire guide, without imposing the old arbitrary 6-tile cutoff.
    // A pair must still contain two distinct water levels.
    waterfallAnalysisCheckpoint("Endpoint pairs: "+candidates.length);
    candidates.sort(function(x,y){
        return x.score-y.score || Math.max(x.d1,x.d2)-Math.max(y.d1,y.d2);
    });
    if(!candidates.length){
        out.push("STATUS: No two distinct connected water bodies found within survey.");
        waterfallPlanReport=out.join("\n");statusText="Cannot find two river elevations. See Diagnostic Log.";refreshWindow();return;
    }
    var chosen=candidates[0],a=chosen.first,b=chosen.second;
    out.push("Nearest candidate distances: "+chosen.d1+" and "+chosen.d2+" tiles.");
    if(Math.max(chosen.d1,chosen.d2)>12){
        out.push("WARNING: One guide endpoint is more than 12 tiles from its nearest river. Verify the proposed mouths.");
    }
    if(a.h<b.h){var swap=a;a=b;b=swap;}
    var upper=a.h,lower=b.h,drop=upper-lower;
    out.push("Selected endpoint water elevations: "+chosen.first.h+" -> "+chosen.second.h+" (drawing order)");
    out.push("Upper elevation: "+upper+"; lower elevation: "+lower+"; drop: "+drop+" world-Z");
    out.push("Detected water bodies: "+components.length+"; unrelated bodies ignored: "+(components.length-2));
    out.push("Endpoint distances: start="+chosen.d1+", end="+chosen.d2+" tiles");
    if(candidates.length>1&&candidates[1].score===chosen.score)
        out.push("WARNING: Multiple equally close river pairs; verify selected elevations.");
    out.push("Upper candidate: "+a.tiles.length+" water tiles");
    out.push("Lower candidate: "+b.tiles.length+" water tiles");
    // Flow direction is derived from the two river mouths near opposite
    // ends of the user guide, NOT from the shortest gap in the cliffs.
    function nearestWater(comp,pt){
        var best=null,dist=Infinity;
        for(var i=0;i<comp.tiles.length;i++){
            var t=comp.tiles[i],d=Math.abs(t.x-pt.x)+Math.abs(t.y-pt.y);
            if(d<dist){dist=d;best=t;}
        }
        return best;
    }
    var upperGuide=(chosen.first===a)?startPoint:endPoint;
    var lowerGuide=(chosen.first===b)?startPoint:endPoint;
    var upperMouth=nearestWater(a,upperGuide),lowerMouth=nearestWater(b,lowerGuide);
    var flowX=lowerMouth.x-upperMouth.x,flowY=lowerMouth.y-upperMouth.y;
    var flowLength=Math.sqrt(flowX*flowX+flowY*flowY);
    if(flowLength<1){
        out.push("STATUS: River mouths overlap; cannot establish a flow direction.");
        waterfallPlanReport=out.join("\n");statusText="Flow direction ambiguous.";refreshWindow();return;
    }
    var ux=flowX/flowLength,uy=flowY/flowLength;
    var acrossUnitX=-uy,acrossUnitY=ux;
    out.push("Flow: upper mouth ("+upperMouth.x+","+upperMouth.y+") -> lower mouth ("+lowerMouth.x+","+lowerMouth.y+")");
    out.push("Flow vector: ("+ux.toFixed(2)+", "+uy.toFixed(2)+") world-map tile axes");
    out.push("Lateral river-mouth offset: dx="+flowX+", dy="+flowY);
    // Centerline interpolates between the two mouths; do not let an arbitrary
    // raised ridge or closest-pair crossing choose the waterfall's orientation.
    var route=[],routeSeen={};
    var steps=Math.max(1,Math.ceil(flowLength*3));
    for(var n=0;n<=steps;n++){
        var t=n/steps,x=Math.round(upperMouth.x+flowX*t),y=Math.round(upperMouth.y+flowY*t),k=key(x,y);
        if(!routeSeen[k]){routeSeen[k]=true;route.push({x:x,y:y});}
    }
    var dryRoute=[];
    for(var i=0;i<route.length;i++)if(!water[key(route[i].x,route[i].y)])dryRoute.push(route[i]);
    if(!dryRoute.length){
        // Direct-adjacent rivers are valid: offer a one-drop connection.
        out.push("Direct water-to-water boundary: no dry corridor required for a single drop.");
    }
    route=dryRoute;
    out.push("Flow-axis intervening dry tiles: "+route.length);
    out.push("Flow-axis route: "+route.map(function(t){return "("+t.x+","+t.y+")";}).join(" -> "));
    // v0.71: candidate-based connected-region planner.  All waterfall designs
    // share one model: N drops and N-1 pools (including N=1).
    // A drop is a FACE between water regions; its wall tile can be part of
    // the downstream pool. This is intentional, not a conflicting footprint.
    var horizontal=Math.abs(flowX)>=Math.abs(flowY);
    var direction=horizontal?(flowX>=0?1:-1):(flowY>=0?1:-1);
    function longitudinal(p){return horizontal?p.x:p.y;}
    function transverse(p){return horizontal?p.y:p.x;}
    function at(long,trans){return horizontal?{x:long,y:trans}:{x:trans,y:long};}
    var upperLong=longitudinal(upperMouth),lowerLong=longitudinal(lowerMouth);
    var span=Math.abs(lowerLong-upperLong);
    // The longitudinal mouth separation, not dry-centerline length, is the
    // available sequence of drop faces. A one-tile pool may share its first
    // tile with its upstream waterfall face.
    var maxDrops=dryRoute.length===0?1:Math.max(1,Math.min(8,span));
    // Directly abutting water bodies: verify each facing edge against both
    // connected water-body sets, then build on the LOWER tile, as validated
    // by the v0.63-v0.64 four-direction scenery tests. Do not use the guide
    // endpoints to infer wall orientation.
    if(dryRoute.length===0){
        var upperSet={}, lowerSet={},boundaryPairs=[];
        for(var bi=0;bi<a.tiles.length;bi++)upperSet[key(a.tiles[bi].x,a.tiles[bi].y)]=true;
        for(var bj=0;bj<b.tiles.length;bj++)lowerSet[key(b.tiles[bj].x,b.tiles[bj].y)]=true;
        var edgeDirs=[{dx:0,dy:-1,name:"north"},{dx:1,dy:0,name:"east"},
                      {dx:0,dy:1,name:"south"},{dx:-1,dy:0,name:"west"}];
        for(var bj=0;bj<b.tiles.length;bj++){
            var lowTile=b.tiles[bj];
            for(var di=0;di<edgeDirs.length;di++){
                var d=edgeDirs[di],hx=lowTile.x-d.dx,hy=lowTile.y-d.dy;
                if(!upperSet[key(hx,hy)])continue;
                // Require actual surveyed water on both sides at the expected heights.
                var highWater=water[key(hx,hy)],lowWater=water[key(lowTile.x,lowTile.y)];
                if(!highWater||!lowWater||highWater.h!==upper||lowWater.h!==lower)continue;
                boundaryPairs.push({a:{x:hx,y:hy},b:{x:lowTile.x,y:lowTile.y},edge:d.name});
            }
        }
        if(!boundaryPairs.length){
            out.push("VALIDATION FAILED: No shared upper/lower water edges verified.");
            waterfallPlanReport=out.join("\n");statusText="No constructible shared boundary.";refreshWindow();return;
        }
        // A boundary is a connected chain of tile-corner edges. Reject
        // disjoint/branching edges instead of building an unrelated cliff.
        function ends(q){
            var x=q.b.x,y=q.b.y;
            if(q.edge==="north")return [x+","+y,(x+1)+","+y];
            if(q.edge==="south")return [x+","+(y+1),(x+1)+","+(y+1)];
            if(q.edge==="east")return [(x+1)+","+y,(x+1)+","+(y+1)];
            return [x+","+y,x+","+(y+1)];
        }
        var groups=[],visited={};
        for(var bi=0;bi<boundaryPairs.length;bi++){
            if(visited[bi])continue;
            var queue=[bi],group=[];visited[bi]=true;
            while(queue.length){
                var ix=queue.shift(),q=boundaryPairs[ix],ep=ends(q);group.push(q);
                for(var other=0;other<boundaryPairs.length;other++){
                    if(visited[other])continue;
                    var oe=ends(boundaryPairs[other]);
                    if(ep[0]===oe[0]||ep[0]===oe[1]||ep[1]===oe[0]||ep[1]===oe[1]){
                        visited[other]=true;queue.push(other);
                    }
                }
            }
            groups.push(group);
        }
        groups.sort(function(x,y){return y.length-x.length;});
        var chosenBoundary=groups[0],degrees={};
        for(var bi=0;bi<chosenBoundary.length;bi++){
            var ep=ends(chosenBoundary[bi]);
            degrees[ep[0]]=(degrees[ep[0]]||0)+1;
            degrees[ep[1]]=(degrees[ep[1]]||0)+1;
        }
        var tips=0,branch=false;
        for(var ep in degrees){if(degrees[ep]===1)tips++;if(degrees[ep]>2)branch=true;}
        if(branch||(tips!==0&&tips!==2)){
            out.push("VALIDATION FAILED: Shared boundary branches or has invalid endpoints.");
            waterfallPlanReport=out.join("\n");statusText="Shared boundary is not a simple edge chain.";refreshWindow();return;
        }
        // If several distinct boundaries exist, choose only the chain closest
        // to the guide, not a distant region of the same two rivers.
        function chainDistance(group){
            var best=Infinity;
            for(var i=0;i<group.length;i++){
                var q=group[i];
                best=Math.min(best,distanceToGuide(q.b.x,q.b.y));
            }
            return best;
        }
        groups.sort(function(x,y){return chainDistance(x)-chainDistance(y)||y.length-x.length;});
        chosenBoundary=groups[0];
        // Validate the selected chain too (the closest group may differ).
        degrees={};for(var bi=0;bi<chosenBoundary.length;bi++){
            var ep=ends(chosenBoundary[bi]);degrees[ep[0]]=(degrees[ep[0]]||0)+1;
            degrees[ep[1]]=(degrees[ep[1]]||0)+1;
        }
        tips=0;branch=false;for(var ep in degrees){if(degrees[ep]===1)tips++;if(degrees[ep]>2)branch=true;}
        if(branch||(tips!==0&&tips!==2)){
            out.push("VALIDATION FAILED: Guide-nearest boundary is branching.");
            waterfallPlanReport=out.join("\n");statusText="Boundary edge verification failed.";refreshWindow();return;
        }
        out.push("Verified shared boundary: "+chosenBoundary.length+" facing edges; "+groups.length+" chain(s) detected.");
        // Check both sides of every shared edge, including interior gaps.
        // Exclude obstructed edges; never terraform the existing riverbanks.
        var eligibleEdges=[],blockedEdges=[];
        for(var ri=0;ri<chosenBoundary.length;ri++){
            var candidate=chosenBoundary[ri];
            var reason=waterfallSharedEdgeIssue(candidate,upper,lower);
            if(reason)blockedEdges.push({edge:candidate,reason:reason});
            else eligibleEdges.push(candidate);
        }
        out.push("Shared boundary eligibility: "+eligibleEdges.length+" eligible edges; "+
            blockedEdges.length+" excluded by upper/lower terrain geometry.");
        for(var ri=0;ri<blockedEdges.length;ri++){
            var excluded=blockedEdges[ri];
            out.push("  Excluded upper ("+excluded.edge.a.x+","+excluded.edge.a.y+") / lower ("+
                excluded.edge.b.x+","+excluded.edge.b.y+") "+excluded.edge.edge+
                ": "+excluded.reason);
        }
        if(!eligibleEdges.length){
            out.push("VALIDATION FAILED: All shared boundary edges are obstructed by land.");
            waterfallPlanReport=out.join("\n");statusText="No unobstructed receiving water edges.";refreshWindow();return;
        }
        // The remaining eligible edges need not be contiguous; a sloped bank
        // may interrupt an otherwise valid zigzag waterfall boundary.
        var directFace={number:1,upper:upper,lower:lower,width:eligibleEdges.length};
        var directCandidate={name:"Abutting rivers - 1 drop",drops:1,pools:0,
            faces:[directFace],poolRegions:[],sections:[],levels:[upper,lower],
            directEdges:eligibleEdges,
            preview:function(){return {drops:eligibleEdges.map(function(q){return {x:q.b.x,y:q.b.y};}),pools:[]};}};
        steppedConfiguration={candidates:[directCandidate],selected:0,current:directCandidate,
            upper:upper,lower:lower,upperMouth:upperMouth,lowerMouth:lowerMouth,
            upperWidth:eligibleEdges.length,lowerWidth:eligibleEdges.length};
        waterfallUpdateCandidate();
        out.push("CONSTRUCTION READY: one drop on verified shared boundary; no pool terraforming.");
        out.push("Wall edges are individually oriented. Obstructed edges are skipped; no existing river terrain or water is modified.");
        waterfallPlanReport=out.join("\n");
        statusText="Selection valid: abutting-river waterfall. Choose Build Waterfall.";
        refreshWindow();return;
    }
    // Width of the contiguous water cross-section at the detected mouth.
    // This helper was accidentally omitted from v0.71-v0.73, causing the
    // planner to throw immediately after finding candidate endpoint pairs.
    function mouthWidth(component, mouth) {
        var longPos=longitudinal(mouth), across=transverse(mouth);
        var occupied={};
        for(var mi=0;mi<component.tiles.length;mi++) {
            var tile=component.tiles[mi];
            if(longitudinal(tile)===longPos)occupied[transverse(tile)]=true;
        }
        var low=across,high=across;
        while(occupied[low-1])low--;
        while(occupied[high+1])high++;
        return high-low+1;
    }
    var upperWidth=mouthWidth(a,upperMouth),lowerWidth=mouthWidth(b,lowerMouth);
    waterfallAnalysisCheckpoint("Mouths resolved: upper ("+upperMouth.x+","+upperMouth.y+") width="+upperWidth+
        "; lower ("+lowerMouth.x+","+lowerMouth.y+") width="+lowerWidth+"; span="+span);
    function crossCenter(component,near){
        var c=transverse(near),l=longitudinal(near),lo=c,hi=c,lookup={};
        for(var k=0;k<component.tiles.length;k++){
            var t=component.tiles[k];if(longitudinal(t)===l)lookup[transverse(t)]=true;
        }
        while(lookup[lo-1])lo--;while(lookup[hi+1])hi++;
        return (lo+hi)/2;
    }
    var upperCenter=crossCenter(a,upperMouth),lowerCenter=crossCenter(b,lowerMouth);
    function makeCandidate(count,style){
        var levels=[upper],heights=[];
        var unit=drop%16===0?16:(drop%8===0?8:1);
        var total=drop/unit,each=Math.floor(total/count),rem=total%count;
        for(var j=0;j<count;j++){
            var units=each+(j<rem?1:0);
            if(style==="Varied"&&count>1){
                // Bias the final drop taller, preserving the total height.
                var shift=Math.min(Math.floor(each/4),Math.max(0,units-1));
                if(j===0){units-=shift;}
                if(j===count-1){units+=shift;}
            }
            heights.push(units*unit);levels.push(levels[j]-units*unit);
        }
        // Correct any rounding drift (or a deliberately uneven allocation).
        levels[count]=lower;
        var faces=[],pools=[],sections=[],dropTiles={},poolTiles={};
        var previous=upperLong;
        for(var i=0;i<count;i++){
            var frac=(i+1)/count;
            var offset=Math.max(1,Math.round(frac*span));
            var faceLong=upperLong+direction*offset;
            // Strictly increasing positions whenever longitudinal space allows.
            if(i>0 && direction*(faceLong-previous)<1)faceLong=previous+direction;
            if(i===count-1)faceLong=lowerLong;
            var midTrans=upperCenter+(lowerCenter-upperCenter)*frac;
            var targetWidth=Math.max(1,Math.round(upperWidth+(lowerWidth-upperWidth)*frac));
            if(style==="Varied")targetWidth=Math.max(1,Math.round(targetWidth*(i===count-1?0.75:0.55)));
            if(style==="More drops")targetWidth=Math.max(1,Math.round(targetWidth*0.65));
            var face={long:faceLong,center:midTrans,width:targetWidth,
                upper:levels[i],lower:levels[i+1],number:i+1};
            faces.push(face);
            sections.push({kind:"Drop",number:i+1,width:targetWidth,maximum:Math.max(upperWidth,lowerWidth),face:face});
            previous=faceLong;
        }
        for(var i=0;i<count-1;i++){
            var left=faces[i],right=faces[i+1],start=left.long,end=right.long-direction;
            var pool={start:start,end:end,center:(left.center+right.center)/2,
                width:Math.max(left.width,right.width,Math.round((left.width+right.width)/2)),
                z:levels[i+1],number:i+1};
            if(style==="Larger pools")pool.width=Math.max(pool.width,Math.max(upperWidth,lowerWidth));
            pools.push(pool);
            sections.push({kind:"Pool",number:i+1,width:pool.width,
                maximum:Math.max(upperWidth,lowerWidth),pool:pool});
        }
        function raster(){
            dropTiles={};poolTiles={};
            function fill(set,long,center,width){
                var first=Math.round(center-(width-1)/2);
                for(var j=0;j<width;j++){
                    var p=at(long,first+j);
                    if(isInsideMap(p.x,p.y))set[key(p.x,p.y)]=p;
                }
            }
            for(var i=0;i<faces.length;i++)fill(dropTiles,faces[i].long,faces[i].center,faces[i].width);
            for(var i=0;i<pools.length;i++){
                var p=pools[i];
                for(var l=p.start;direction*(p.end-l)>=0;l+=direction)
                    fill(poolTiles,l,p.center,p.width);
            }
            return {drops:Object.keys(dropTiles).map(function(k){return dropTiles[k];}),
                pools:Object.keys(poolTiles).map(function(k){return poolTiles[k];})};
        }
        var candidate={name:style+" - "+count+" drop"+(count===1?"":"s"),
            drops:count,pools:count-1,faces:faces,poolRegions:pools,
            sections:sections,levels:levels,preview:raster};
        candidate.tiles=raster();
        return candidate;
    }
    var candidatesPlan=[];
    // Offer single drop as a universal alternative, plus other arrangements
    // where there is sufficient longitudinal separation for pool regions.
    candidatesPlan.push(makeCandidate(1,"Single drop"));
    if(maxDrops>=2)candidatesPlan.push(makeCandidate(2,"Larger pools"));
    if(maxDrops>=3)candidatesPlan.push(makeCandidate(Math.min(3,maxDrops),"Varied"));
    if(maxDrops>=4)candidatesPlan.push(makeCandidate(maxDrops,"More drops"));
    waterfallAnalysisCheckpoint("Generated design alternatives: "+candidatesPlan.length);
    steppedConfiguration={candidates:candidatesPlan,selected:Math.min(2,candidatesPlan.length-1),
        upper:upper,lower:lower,span:span,flow:{x:ux,y:uy},
        upperMouth:upperMouth,lowerMouth:lowerMouth,
        upperWidth:upperWidth,lowerWidth:lowerWidth};
    waterfallUpdateCandidate();
    out.push("UNIFIED WATERFALL GEOMETRY PLANNER - v"+PLUGIN_VERSION);
    out.push("River mouths: upper ("+upperMouth.x+","+upperMouth.y+") at "+upper+
        "; lower ("+lowerMouth.x+","+lowerMouth.y+") at "+lower);
    out.push("Axis: "+(horizontal?"X":"Y")+", longitudinal separation="+span+
        ", lateral shift="+(lowerCenter-upperCenter).toFixed(1)+" tiles");
    out.push("Mouth widths: upper="+upperWidth+", lower="+lowerWidth);
    out.push("Alternatives generated: "+candidatesPlan.length);
    for(var ci=0;ci<candidatesPlan.length;ci++){
        var cp=candidatesPlan[ci];
        out.push("  "+(ci+1)+". "+cp.name+"; "+cp.pools+" pool(s); levels="+cp.levels.join(" -> "));
        for(var fi=0;fi<cp.faces.length;fi++){
            var face=cp.faces[fi];
            out.push("     Drop "+(fi+1)+": "+face.upper+" -> "+face.lower+
                ", face-axis="+face.long+", width="+face.width);
        }
        for(var pi=0;pi<cp.poolRegions.length;pi++){
            var pool=cp.poolRegions[pi];
            out.push("     Pool "+(pi+1)+": axis "+pool.start+".."+pool.end+
                ", width="+pool.width+", water="+pool.z);
        }
    }
    out.push("SELECTED: "+(steppedConfiguration.selected+1)+". "+steppedConfiguration.current.name);
    out.push("Preview shows proposed drop positions or intermediate pools.");
    out.push("This is a proposed candidate; construction is experimental. Back up the test park before building.");
    out.push("No terrain, water, or scenery changes are performed.");
    waterfallPlanReport=out.join("\n");
    statusText="Selection valid. Choose Build Waterfall.";
    log("Waterfall planner: "+candidatesPlan.length+" alternatives; selected "+steppedConfiguration.current.name);
    refreshWindow();
}
// Keep each intermediate pool under the full width of BOTH adjoining drops.
// Comparing widths alone is insufficient when consecutive drops are offset.
function waterfallAlignPools(candidate){
    if(!candidate || !candidate.poolRegions)return;
    for(var i=0;i<candidate.poolRegions.length;i++){
        var pool=candidate.poolRegions[i],incoming=candidate.faces[i],outgoing=candidate.faces[i+1];
        function first(face){return Math.round(face.center-(face.width-1)/2);}
        var left=Math.min(first(incoming),first(outgoing));
        var right=Math.max(first(incoming)+incoming.width-1,first(outgoing)+outgoing.width-1);
        var needed=right-left+1;
        pool.width=Math.max(pool.width,needed);
        // Position the entire pool cross-section to contain both faces.
        // Extra width is distributed around their combined footprint.
        var start=left-Math.floor((pool.width-needed)/2);
        pool.center=start+(pool.width-1)/2;
        for(var j=0;j<candidate.sections.length;j++){
            var sec=candidate.sections[j];
            if(sec.pool===pool){sec.width=pool.width;sec.maximum=Math.max(sec.maximum,pool.width);}
        }
    }
}
function waterfallUpdateCandidate(){
    if(!steppedConfiguration)return;
    var c=steppedConfiguration.candidates[steppedConfiguration.selected];
    steppedConfiguration.current=c;
    waterfallAlignPools(c);
    steppedPreviewTiles=c.preview();
    applyWaterfallHighlight();
}

function waterfallConfigureStepped(){
    if(!steppedConfiguration){statusText="Analyze waterfall geometry first.";refreshWindow();return;}
    var config=steppedConfiguration;
    function show(){
        var existing=ui.getWindow("rwb-stepped-config");
        var oldX=existing?existing.x:null,oldY=existing?existing.y:null;
        if(existing)existing.close();
        var c=config.current;
        waterfallAlignPools(c);
        var widgets=[
            {type:"label",x:12,y:20,width:340,height:32,
                text:"Choose a design and widths. Changes apply immediately to the preview."},
            {type:"label",x:16,y:60,width:105,height:20,text:"Proposed design:"},
            {type:"dropdown",x:123,y:58,width:220,height:24,
                items:config.candidates.map(function(x){return x.name;}),
                selectedIndex:config.selected,onChange:function(index){
                    config.selected=index;waterfallUpdateCandidate();show();
                }},
            {type:"label",x:16,y:91,width:330,height:42,
                text:c.drops+" drop(s), "+c.pools+" intermediate pool(s).\nWater levels: "+c.levels.join(" -> ")}
        ];
        for(var i=0;i<c.sections.length;i++)(function(index){
            var sec=c.sections[index],y=137+index*31,items=[];
            var minimum=1;
            if(sec.pool){
                var a=c.faces[sec.number-1],b=c.faces[sec.number];
                var a0=Math.round(a.center-(a.width-1)/2),b0=Math.round(b.center-(b.width-1)/2);
                minimum=Math.max(a0+a.width-1,b0+b.width-1)-Math.min(a0,b0)+1;
                sec.maximum=Math.max(sec.maximum,minimum);
            }
            for(var v=minimum;v<=sec.maximum;v++)items.push(v+" tile"+(v===1?"":"s"));
            widgets.push({type:"label",x:16,y:y+2,width:145,height:22,
                text:sec.kind+" "+sec.number+" width:"});
            widgets.push({type:"dropdown",x:165,y:y,width:175,height:24,
                items:items,selectedIndex:Math.max(0,Math.min(items.length-1,sec.width-minimum)),
                onChange:function(selected){
                    sec.width=selected+minimum;
                    if(sec.pool){
                        var feeder=c.faces[sec.number-1],outgoing=c.faces[sec.number];
                        sec.width=Math.max(sec.width,feeder.width,outgoing.width);
                    }
                    if(sec.face)sec.face.width=sec.width;
                    if(sec.pool)sec.pool.width=sec.width;
                    // A receiving pool must contain the complete upstream drop.
                    var widened=false;
                    for(var pi=0;pi<c.poolRegions.length;pi++){
                        var pool=c.poolRegions[pi],feeding=c.faces[pi],outgoing=c.faces[pi+1];
                        var required=Math.max(feeding.width,outgoing.width);
                        if(pool.width<required){pool.width=required;widened=true;}
                        for(var si=0;si<c.sections.length;si++)
                            if(c.sections[si].pool===pool)c.sections[si].width=pool.width;
                    }
                    waterfallUpdateCandidate();
                    // Recreate only when the selected width has been corrected.
                    if(widened || sec.width!==selected+minimum || sec.face)show();
                }});
        })(i);
        var bottom=149+c.sections.length*31;
        widgets.push({type:"button",x:18,y:bottom,width:322,height:26,
            text:WATERFALL_UI.build,onClick:function(){
                waterfallBuildSelected();
            }});
        var windowArgs={classification:"rwb-stepped-config",title:WATERFALL_UI.title,
            width:358,height:Math.min(720,bottom+65),widgets:widgets};
        if(oldX!==null && oldY!==null){windowArgs.x=oldX;windowArgs.y=oldY;}
        ui.openWindow(windowArgs);
    }
    show();
}

// v0.75 first construction experiment. Strict preflight before touching the park.
// This intentionally requires a saved test park and a single-player session.
function waterfallBuildSelected(){
    if(waterfallTerrainFaultLocked){statusText='Waterfall construction locked after a terrain fault. Reload original park.';refreshWindow();return;}
    if(waterfallBuildBusy || generationInProgress){statusText="Another generation operation is in progress.";refreshWindow();return;}
    if(!steppedConfiguration || !steppedConfiguration.current){statusText="Analyze and select a waterfall first.";refreshWindow();return;}
    if(typeof network!=="undefined" && network.mode!=="none"){
        statusText="Waterfall building is single-player only.";refreshWindow();return;
    }
    // Verified OpenRCT2 scripting API: cheats.disableClearanceChecks.
    // Never change the user's cheat setting automatically.
    if(typeof cheats==="undefined" || cheats.disableClearanceChecks!==true){
        waterfallConstructionResult=false;
        statusText="Enable Disable Clearance Checks in OpenRCT2 Cheats before building.";
        waterfallConstructionReport="BUILD BLOCKED (no changes): Disable Clearance Checks must be enabled.";
        addDiagnostic("WATERFALL BUILD BLOCKED: Enable Disable Clearance Checks first.",true);
        refreshWindow();return;
    }
    var c=steppedConfiguration.current, cfg=steppedConfiguration;
    waterfallAlignPools(c);
    var horizontal=Math.abs(cfg.lowerMouth.x-cfg.upperMouth.x)>=Math.abs(cfg.lowerMouth.y-cfg.upperMouth.y);
    var dir=horizontal?(cfg.lowerMouth.x>=cfg.upperMouth.x?1:-1):(cfg.lowerMouth.y>=cfg.upperMouth.y?1:-1);
    function pos(l,t){return horizontal?{x:l,y:t}:{x:t,y:l};}
    function k(x,y){return x+","+y;}
    var changes={},jobs=[],errors=[],object=waterfallResolveObject();
    waterfallConstructionResult=null;
    waterfallConstructionReport="Construction preflight started: "+c.name+" (v"+PLUGIN_VERSION+")";
    refreshWindow();
    for(var pi=0;pi<c.poolRegions.length;pi++){
        if(c.poolRegions[pi].width<Math.max(c.faces[pi].width,c.faces[pi+1].width))
            errors.push("Pool "+(pi+1)+" width must be at least both Drop "+(pi+1)+" and Drop "+(pi+2)+" widths.");
    }
    if(object.error)errors.push(object.error);
    // Recheck BOTH banks before any construction changes. No shoreline edits.
    if(c.directEdges){
        for(var ei=0;ei<c.directEdges.length;ei++){
            var ed=c.directEdges[ei];
            var issue=waterfallSharedEdgeIssue(ed,c.faces[0].upper,c.faces[0].lower);
            if(issue)errors.push("Shared edge upper ("+ed.a.x+","+ed.a.y+") / lower ("+
                ed.b.x+","+ed.b.y+") changed or obstructed: "+issue+". Validate again.");
        }
    }

    // Pools are the only tiles terraformed in this initial construction pass.
    // Existing river water is never changed. Conflicting pool elevations abort.
    for(var i=0;i<c.poolRegions.length;i++){
        var pool=c.poolRegions[i];
        var first=Math.round(pool.center-(pool.width-1)/2);
        for(var l=pool.start;dir*(pool.end-l)>=0;l+=dir){
            for(var t=first;t<first+pool.width;t++){
                var pt=pos(l,t),id=k(pt.x,pt.y);
                if(!isInsideMap(pt.x,pt.y)){errors.push("Pool outside map: "+id);continue;}
                if(changes[id] && changes[id].water!==pool.z){errors.push("Overlapping pools at "+id);continue;}
                changes[id]={x:pt.x,y:pt.y,water:pool.z};
            }
        }
    }
    var keys=Object.keys(changes),snapshots=[];
    if(!keys.length && c.drops>1)errors.push("No intermediate pool tiles planned.");
    for(var j=0;j<keys.length;j++){
        var ch=changes[keys[j]],tile=map.getTile(ch.x,ch.y);
        if(!tile || tile.numElements!==1){errors.push("Tile occupied or invalid at "+keys[j]);continue;}
        var surf=tile.getElement(0);
        if(!surf || surf.type!=="surface"){errors.push("No surface at "+keys[j]);continue;}
        if(surf.waterHeight>0){errors.push("Existing river/water would be overwritten at "+keys[j]);continue;}
        if(!isValidWaterWorldZ(ch.water)){errors.push("Pool elevation not on 16-Z water grid: "+ch.water);continue;}
        snapshots.push({x:ch.x,y:ch.y,surface:surf,baseHeight:surf.baseHeight,
            slope:surf.slope,waterHeight:surf.waterHeight,
            targetBase:worldZToBaseHeight(ch.water-WATER_SURFACE_STEP_Z),targetWater:ch.water});
    }
    // A drop is placed on the downstream side of its tile. The wall is
    // vertically stacked with the final piece allowed to overlap the others.
    var edge=horizontal?(dir>0?0:2):(dir>0?3:1);
    for(var fi=0;fi<c.faces.length;fi++){
        var face=c.faces[fi],begin=c.directEdges?0:Math.round(face.center-(face.width-1)/2);
        var faceCount=c.directEdges?c.directEdges.length:face.width;
        for(var tt=begin;tt<begin+faceCount;tt++){
            var boundary=c.directEdges?c.directEdges[tt]:null;
            var point=boundary?boundary.b:pos(face.long,tt);
            var jobEdge=boundary?({north:1,east:0,south:3,west:2})[boundary.edge]:edge;
            if(typeof jobEdge!=="number"){errors.push("Unknown shared boundary edge");continue;}
            if(!isInsideMap(point.x,point.y)){errors.push("Drop outside map");continue;}
            // Build complete visible coverage from the receiving waterline to
            // the feeding waterline. A wall sprite is 32 world-Z high.
            // Place full-height pieces upward, then overlap the final piece
            // at (upper - 32) only when the drop height is not a multiple
            // of 32. Crucially, do NOT lower the topmost piece blindly:
            // doing so leaves a 16-Z gap for exact 32-Z multiples (64-Z
            // drops), as seen in v0.81. The 80-Z first drop already had
            // the correct effective levels [lower, lower+32, upper-32].
            var wallLevels=[];
            for(var z=face.lower;z+WATERFALL_SCENERY_HEIGHT<=face.upper;z+=WATERFALL_SCENERY_HEIGHT)
                wallLevels.push(z);
            if(!wallLevels.length || wallLevels[wallLevels.length-1]+WATERFALL_SCENERY_HEIGHT<face.upper)
                wallLevels.push(face.upper-WATERFALL_SCENERY_HEIGHT);
            var seenWallLevels={};
            for(var zi=0;zi<wallLevels.length;zi++){
                var wallZ=wallLevels[zi];
                if(seenWallLevels[wallZ])continue;
                seenWallLevels[wallZ]=true;
                jobs.push({x:point.x,y:point.y,z:wallZ,edge:jobEdge,drop:fi+1});
            }
        }
    }
    for(var wi=0;wi<c.faces.length;wi++){
        var f=c.faces[wi];
        addDiagnostic("WATERFALL COVERAGE: Drop "+(wi+1)+" water="+f.upper+" to "+f.lower+
            "; bottom wall Z="+f.lower+
            "; top wall Z="+(f.upper-WATERFALL_SCENERY_HEIGHT)+"; width="+f.width,false);
    }
    // Wall placement on tiles with existing upper-level water may require
    // a different boundary orientation; do not risk modifying existing rivers.
    if(errors.length){
        waterfallConstructionResult=false;
        statusText="Construction preflight failed; see Diagnostic Report.";
        waterfallConstructionReport="BUILD PREFLIGHT FAILED (no changes made):\n"+errors.join("\n");
        addDiagnostic("WATERFALL BUILD: "+errors.slice(0,10).join("; "),true);
        refreshWindow();return;
    }
    waterfallBuildReport="v"+PLUGIN_VERSION+" waterfall construction; "+c.name+
        "; pool tiles="+snapshots.length+"; excluded shoreline terrain edits=0"+
        "; wall jobs="+jobs.length;
    // Terrain/water changes are applied only after the entire preflight succeeds.
    // Roll back the pool edits if any direct setter fails.
    waterfallBuildBusy=true;
    var changed=[];
    try{
        for(var si=0;si<snapshots.length;si++){
            var ss=snapshots[si];changed.push(ss);
            ss.surface.waterHeight=0;
            ss.surface.slope=0;
            ss.surface.baseHeight=ss.targetBase;
            ss.surface.waterHeight=ss.targetWater;
            if(ss.surface.baseHeight!==ss.targetBase || ss.surface.waterHeight!==ss.targetWater)
                throw new Error("Surface write did not persist at "+ss.x+","+ss.y);
        }
    }catch(e){
        // No unverified rollback: v0.837 showed that a failed setter may
        // corrupt a second tile when reused during restoration.
        waterfallTerrainFaultLocked=true;
        waterfallBuildBusy=false;waterfallConstructionResult=false;
        statusText="Terrain/water construction failed; build locked. Reload original park.";
        waterfallConstructionReport="Pool construction stopped; NO rollback attempted: "+String(e);
        addDiagnostic("WATERFALL BUILD ERROR: "+e,true);refreshWindow();return;
    }
    var placed=0,skipped=0,failed=0;
    function next(n){
        if(n>=jobs.length){
            waterfallBuildBusy=false;
            waterfallConstructionResult=(failed===0);
            waterfallBuildReport+="; walls placed="+placed+", existing="+skipped+", failed="+failed;
            statusText="Build finished: "+snapshots.length+" pool tiles; "+placed+" walls; "+failed+" failed. Inspect park.";
            waterfallConstructionReport=waterfallBuildReport;
            addDiagnostic("WATERFALL BUILD: "+waterfallBuildReport,failed>0);
            if(failed===0){
                statusText="Waterfall built successfully: "+snapshots.length+" pool tiles, "+placed+" scenery objects.";
                var configWindow=ui.getWindow("rwb-stepped-config");
                if(configWindow)configWindow.close();
            }else{
                statusText="Waterfall partially built: "+failed+" scenery placements failed. See Construction Report.";
            }
            refreshWindow();return;
        }
        var job=jobs[n];
        if(waterfallWallExists(job.x,job.y,job.z,job.edge,object.index)){
            skipped++;next(n+1);return;
        }
        var args={x:job.x*32,y:job.y*32,z:job.z,object:object.index,
            edge:job.edge,primaryColour:26,secondaryColour:18,tertiaryColour:0};
        try{
            context.queryAction("wallplace",args,function(q){
                if(!waterfallActionOK(q)){
                    failed++;waterfallBuildReport+="\nDrop "+job.drop+" wall query failed "+job.x+","+job.y+" z="+job.z+": "+JSON.stringify(q);
                    next(n+1);return;
                }
                context.executeAction("wallplace",args,function(r){
                    if(waterfallActionOK(r))placed++;
                    else{failed++;waterfallBuildReport+="\nDrop "+job.drop+" wall failed "+job.x+","+job.y+" z="+job.z+": "+JSON.stringify(r);}
                    next(n+1);
                });
            });
        }catch(e){failed++;waterfallBuildReport+="\nWall exception: "+e;next(n+1);}
    }
    statusText="Building waterfall: "+snapshots.length+" pool tiles and "+jobs.length+" wall placements.";
    refreshWindow();next(0);
}

function copyWaterfallPlan(){
    showDiagnosticText("Waterfall Analysis Report", waterfallAnalysisReport);
}

// First integrated scenery-only experiment. Never modify terrain or water.
function waterfallBuildLog(msg) {
    waterfallBuildReport += "\n" + msg;
    log("WATERFALL PLACE: " + msg);
}
function waterfallActionOK(r) { return !!r && (r.error === 0 || r.error === undefined); }
// Resolve stable object identifiers into this park's wall object slots.
function waterfallResolveObject() {
    var preferred="fidwell.v1.scenery_wall.wallwf32";
    var fallback="rct2.scenery_wall.wallwf32";
    var objects;
    try { objects=objectManager.getAllObjects("wall"); }
    catch(e) { return {error:"Cannot enumerate wall objects: "+e}; }
    if(!objects || typeof objects.length!=="number")
        return {error:"Object Manager returned no wall-object list."};
    var custom=null,standard=null;
    for(var i=0;i<objects.length;i++){
        var o=objects[i];if(!o)continue;
        var id;
        try{id=o.identifier;}catch(e){continue;}
        if(id===preferred) custom={index:typeof o.index==="number"?o.index:i,identifier:id,colorable:true};
        if(id===fallback) standard={index:typeof o.index==="number"?o.index:i,identifier:id,colorable:false};
    }
    return custom||standard||{error:"Neither supported waterfall wall object is loaded ("+preferred+" / "+fallback+")."};
}
function waterfallWallExists(x,y,z,edge,objectIndex) {
    var t=map.getTile(x,y);
    if (!t) return false;
    for(var i=0;i<t.numElements;i++){
        var e=t.getElement(i);
        if(e.type === "wall" && e.object === objectIndex && e.baseZ === z && e.direction === edge) return true;
    }
    return false;
}
function waterfallPlaceTest() {
    waterfallBuildReport="RIVER & WATERFALL BUILDER v" + PLUGIN_VERSION + "\nSCENERY-ONLY PLACEMENT TEST";
    waterfallBuildLog("Placement button clicked. Reanalyzing current guide.");
    if(waterfallBuildBusy) {
        waterfallBuildLog("ABORT: A waterfall placement is already in progress.");return;
    }
    if(typeof network !== "undefined" && network.mode !== "none") {
        waterfallBuildLog("ABORT: Single-player mode required.");
        statusText="Waterfall placement requires single-player mode.";refreshWindow();return;
    }
    waterfallPlan(); // Always recompute from the currently selected guide.
    if(!waterfallBuildPlan) {
        waterfallBuildLog("ABORT: Current guide has no supported construction plan. See View / Copy Plan.");
        statusText="No supported waterfall boundary; inspect placement log and plan.";
        refreshWindow();return;
    }
    var plan=waterfallBuildPlan;
    waterfallBuildLog("Guide bounds: "+plan.guideBounds);
    waterfallBuildLog("Fresh plan: "+plan.pairs.length+" facing edges; upper="+plan.upper+", lower="+plan.lower);
    var selected=waterfallResolveObject();
    if(selected.error){
        waterfallBuildReport="RIVER & WATERFALL BUILDER v" + PLUGIN_VERSION + "\nOBJECT RESOLUTION FAILED\n"+selected.error;
        statusText="Waterfall object not found; see placement log.";refreshWindow();return;
    }
    // Four in-game validated direction mappings from v0.63.
    // Each segment is oriented independently, including corner turns.
    var edgeByDirection={north:1,east:0,south:3,west:2};
    var levels=[plan.lower,plan.lower+32],jobs=[];
    for(var l=0;l<levels.length;l++)for(var i=0;i<plan.pairs.length;i++){
        var q=plan.pairs[i],x=q.b.x,y=q.b.y,z=levels[l];
        var edge=edgeByDirection[q.edge];
        if(typeof edge!=="number"){
            waterfallBuildLog("ABORT: Unsupported segment direction "+q.edge);
            statusText="Unsupported waterfall direction.";refreshWindow();return;
        }
        var surf=waterfallPlanSurface(x,y);
        if(!surf || z < surf.baseZ){
            waterfallBuildLog("ABORT: Proposed wall below terrain at ("+x+","+y+") z="+z);
            statusText="Placement preflight failed: proposed wall below terrain.";refreshWindow();return;
        }
        jobs.push({x:x,y:y,z:z,edge:edge,direction:q.edge});
    }
    waterfallBuildLog("Selected waterfall: "+selected.identifier+"; park index="+selected.index+
        "; custom colorable="+selected.colorable);
    waterfallBuildLog("Colours: primary=26, secondary=18, tertiary=0 (unchanged until color calibration).");
    waterfallBuildLog("Plan: "+plan.pairs.length+" facing edges, water heights "+plan.upper+" -> "+plan.lower);
    waterfallBuildLog("Mixed-direction boundary; each segment uses its own validated edge mapping.");
    for(var j=0;j<plan.pairs.length;j++){
        var seg=plan.pairs[j];
        waterfallBuildLog("  segment "+(j+1)+": upper ("+seg.a.x+","+seg.a.y+
            ") -> lower ("+seg.b.x+","+seg.b.y+"), "+seg.edge+
            ", edge="+edgeByDirection[seg.edge]);
    }
    waterfallBuildLog("Z levels: "+levels.join(","));
    waterfallBuildLog("No terrain or water actions will run. Jobs: "+jobs.length);
    waterfallBuildBusy=true;
    statusText="Placing waterfall scenery; inspect View Placement Log afterward.";refreshWindow();
    var successes=0,skips=0,failures=0;
    function next(n){
        if(n>=jobs.length){
            waterfallBuildBusy=false;
            waterfallBuildLog("FINISHED: placed="+successes+", already present="+skips+", failed="+failures);
            statusText="Placement complete: "+successes+" placed, "+skips+" skipped, "+failures+" failed. Inspect waterfall and copy log.";
            refreshWindow();return;
        }
        var job=jobs[n],x=job.x,y=job.y,z=job.z;
        if(waterfallWallExists(x,y,z,job.edge,selected.index)){
            skips++;waterfallBuildLog("SKIP existing wall at ("+x+","+y+") z="+z);next(n+1);return;
        }
        var args={x:x*32,y:y*32,z:z,object:selected.index,edge:job.edge,
            primaryColour:26,secondaryColour:18,tertiaryColour:0};
        waterfallBuildLog("QUERY "+(n+1)+"/"+jobs.length+" "+JSON.stringify(args));
        try {
            context.queryAction("wallplace",args,function(q){
                if(!waterfallActionOK(q)){
                    failures++;waterfallBuildLog("QUERY FAILED "+JSON.stringify(q));next(n+1);return;
                }
                try {
                    context.executeAction("wallplace",args,function(r){
                        if(waterfallActionOK(r)){
                            successes++;waterfallBuildLog("PLACED ("+x+","+y+") z="+z+" result="+JSON.stringify(r));
                        }else{
                            failures++;waterfallBuildLog("EXECUTE FAILED "+JSON.stringify(r));
                        }
                        next(n+1);
                    });
                }catch(e){failures++;waterfallBuildLog("EXECUTE EXCEPTION "+e);next(n+1);}
            });
        }catch(e){failures++;waterfallBuildLog("QUERY EXCEPTION "+e);next(n+1);}
    }
    next(0);
}
function waterfallShowPlacementLog(){
    showDiagnosticText("Waterfall Placement Log",waterfallBuildReport);
}

function clearWaterfallSelection() {
    cancelWaterfallSelectionTool();
    waterfallLinePoints = [];
    waterfallBuildPlan = null;
    restoreOriginalTileSelection();
    statusText = "Waterfall guide cleared. No map changes were made.";
    refreshWindow();
}

function switchTab(tab) {
    if (tab !== "river" && tab !== "waterfall" && tab !== "info") return;
    if (tab === activeTab) return;
    var win = ui.getWindow(WINDOW_CLASS);
    if (win) {
        // Recreate the window to rebuild its page widgets, but keep the user's
        // chosen screen position instead of snapping back to the default.
        pendingWindowPosition = { x: win.x, y: win.y };
    }
    if (ui.tool && ui.tool.id === TOOL_ID) cancelDrawingTool();
    if (ui.tool && ui.tool.id === WATERFALL_TOOL_ID) {
        cancelWaterfallSelectionTool();
        waterfallLinePoints = []; // Discard an unfinished drag; completed guides remain intact.
    }
    restoreOriginalTileSelection();
    activeTab = tab;
    if (win) win.close();
    // Reopen on the next tick; the close monitor runs much less frequently.
    // This keeps tab changes from being treated as a user closing the window.
    context.setTimeout(function () {
        openMainWindow();
        if (activeTab === "river" && riverPoints.length > 0) applyPathHighlight();
        if (activeTab === "waterfall" && waterfallLinePoints.length > 0) applyWaterfallHighlight();
    }, 1);
}

function undoPoint() {
    cancelDrawingTool();
    if (riverStrokeStarts.length) riverPoints.length = riverStrokeStarts.pop();
    else if (riverPoints.length > 0) riverPoints.pop();
    riverHighlightCache=null;riverHighlightCachedStrokes=0;
    invalidateRiverAnalysis();
    if (riverPoints.length > 0) refreshPathPreview();
    else restoreOriginalTileSelection();
    statusText = riverPoints.length + " path point(s) remain.";
    refreshWindow();
}

function clearPath() {
    cancelDrawingTool();
    riverActiveTestName="";
    waterfallTestCaseProfile=[];
    waterfallTestCaseActive=false;
    riverPoints = [];
    riverStrokeStarts = [];
    riverHighlightCache=null;riverHighlightCachedStrokes=0;
    invalidateRiverAnalysis();
    restoreOriginalTileSelection();
    statusText = "Path cleared.";
    refreshWindow();
}

// v0.833: Persistent, pre-construction selection fixture (one reusable slot).
// This intentionally saves route input, not generated terrain or highlight output.
var RIVER_SELECTION_STORAGE_KEY="OpenAI.RiverWaterfallBuilder.TestSelection.v1";
// Named fixtures live in shared storage, independent of terrain and park save files.
var RIVER_NAMED_TESTS_KEY="OpenAI.RiverWaterfallBuilder.NamedTestData.v1";
var riverActiveTestName="";
var riverTestDataWindowClass="rwb-test-data-load";
function getNamedRiverTestData(){
    var data=context.sharedStorage.get(RIVER_NAMED_TESTS_KEY);
    if(!data||!Array.isArray(data.names)||!data.cases)data={names:[],cases:{}};
    // Preserve the original one-slot fixture without requiring the user to back up anything.
    var legacy=context.sharedStorage.get(RIVER_SELECTION_STORAGE_KEY);
    if(legacy&&legacy.format===1&&!data.names.length){
        var legacyName="Original Test Case";
        data.names.push(legacyName);data.cases[legacyName]=legacy;
        context.sharedStorage.set(RIVER_NAMED_TESTS_KEY,data);
        log('NAMED TEST DATA: imported existing saved test case as "'+legacyName+'".');
    }
    return data;
}
function captureRiverTestFixture(){
        var points=[];
        for(var i=0;i<riverPoints.length;i++)points.push([riverPoints[i].x,riverPoints[i].y]);
        var fixture={format:1,mapWidth:map.size.x,mapHeight:map.size.y,
            points:points,strokeStarts:riverStrokeStarts.slice(),
            riverWidth:riverWidth,riverDepth:riverDepth,waterLevel:waterLevel,
            generateWater:generateWater,selectedBankType:selectedBankType,
            landscapingOptions:JSON.parse(JSON.stringify(landscapingOptions)),
            waterfallSettings:waterfallCaptureTestSettings()};
        // If the waterfall wizard is no longer active, retain the current
        // test-run settings from the last detected candidates.
        if(!fixture.waterfallSettings.length&&waterfallTestCaseActive)
            fixture.waterfallSettings=JSON.parse(JSON.stringify(waterfallTestCaseProfile));
        return fixture;
}
function saveNamedRiverTestData(name){
    name=String(name||'').trim();
    if(!name){statusText='Enter a name for the test data.';refreshWindow();return;}
    try{
        var fixture=captureRiverTestFixture(),data=getNamedRiverTestData();
        if(!Object.prototype.hasOwnProperty.call(data.cases,name))data.names.push(name);
        data.cases[name]=fixture;
        context.sharedStorage.set(RIVER_NAMED_TESTS_KEY,data);
        riverActiveTestName=name;
        waterfallTestCaseProfile=JSON.parse(JSON.stringify(fixture.waterfallSettings));
        waterfallTestCaseActive=fixture.waterfallSettings.length>0;
        statusText='Saved "'+name+'": '+fixture.points.length+' points, '+fixture.waterfallSettings.length+' waterfall settings.';
        log('NAMED TEST DATA SAVED: '+name+'; '+fixture.points.length+' points, '+fixture.waterfallSettings.length+' waterfall settings.');
    }catch(err){statusText='Could not save test data: '+String(err);addDiagnostic(statusText,true);}
    refreshWindow();
}
function saveRiverTestSelection(){
    if(generationInProgress||waterfallWizardBusy){statusText='Wait until construction finishes before saving.';refreshWindow();return;}
    if(dragActive||riverStrokeActiveStart>=0){statusText='Finish the current drag before saving.';refreshWindow();return;}
    if(!riverPoints.length||!riverStrokeStarts.length){statusText='Draw a river selection before saving.';refreshWindow();return;}
    // Ensure the legacy selection is imported before any new case is created.
    var data=getNamedRiverTestData();
    if(typeof ui.showTextInput==='function'){
        ui.showTextInput({title:'Save Test Data',description:'Enter a name (existing names are overwritten):',
            initialValue:riverActiveTestName||'New Test Case',maxLength:64,
            callback:function(value){if(value!==null&&value!==undefined)saveNamedRiverTestData(value);}});
    }else{
        // Older OpenRCT2 builds: a standard text input dialog is unavailable.
        statusText='This OpenRCT2 build does not support the text entry dialog.';refreshWindow();
    }
}
function showLoadRiverTestData(){
    if(generationInProgress||waterfallWizardBusy){statusText='Wait until construction finishes before loading.';refreshWindow();return;}
    var data=getNamedRiverTestData(),names=data.names.filter(function(n){return !!data.cases[n];});
    if(!names.length){statusText='No saved test data found.';refreshWindow();return;}
    var previous=ui.getWindow(riverTestDataWindowClass),x=previous?previous.x:null,y=previous?previous.y:null;
    if(previous)previous.close();
    var selected=Math.max(0,names.indexOf(riverActiveTestName));
    var args={classification:riverTestDataWindowClass,title:'Load Test Data',width:360,height:140,colours:[7,7,7],widgets:[
        {type:'groupbox',x:12,y:20,width:336,height:72,text:'Saved test data'},
        {type:'label',x:24,y:43,width:95,height:18,text:'Test case:'},
        {type:'dropdown',name:'savedTestCaseDropdown',x:115,y:40,width:220,height:24,items:names,selectedIndex:selected,onChange:function(i){selected=i;}},
        {type:'button',x:32,y:101,width:135,height:24,text:'Load Selected',onClick:function(){
            var w=ui.getWindow(riverTestDataWindowClass);
            // Read the live widget value rather than relying solely on its
            // onChange event; OpenRCT2 versions can differ in event timing.
            if(w){
                var picker=w.findWidget('savedTestCaseDropdown');
                if(picker&&typeof picker.selectedIndex==='number'&&
                    picker.selectedIndex>=0&&picker.selectedIndex<names.length)
                    selected=picker.selectedIndex;
                w.close();
            }
            var chosenName=names[selected];
            if(!chosenName||!data.cases[chosenName]){
                statusText='No valid saved test case selected.';
                addDiagnostic(statusText,true);refreshWindow();return;
            }
            log('NAMED TEST DATA LOAD REQUEST: "'+chosenName+'" (choice '+selected+'/'+names.length+').');
            loadRiverTestSelection(data.cases[chosenName],chosenName);
        }},
        {type:'button',x:191,y:101,width:135,height:24,text:'Cancel',onClick:function(){var w=ui.getWindow(riverTestDataWindowClass);if(w)w.close();}}
    ]};
    if(x!==null&&y!==null){args.x=x;args.y=y;}
    ui.openWindow(args);
}
function loadRiverTestSelection(fixture,loadedName){
    if(generationInProgress){statusText="Wait until construction finishes before loading.";refreshWindow();return;}
    try{
        if(!fixture || fixture.format!==1 || !Array.isArray(fixture.points) || !Array.isArray(fixture.strokeStarts)){
            statusText="No compatible saved selection found.";refreshWindow();return;
        }
        if(fixture.mapWidth!==map.size.x || fixture.mapHeight!==map.size.y){
            statusText="Saved selection uses a different map size ("+fixture.mapWidth+"x"+fixture.mapHeight+").";refreshWindow();return;
        }
        var points=[],starts=fixture.strokeStarts;
        if(!fixture.points.length || fixture.points.length>MAX_PATH_POINTS || !starts.length || starts[0]!==0){
            throw new Error("Saved selection has invalid point/stroke counts.");
        }
        for(var i=0;i<fixture.points.length;i++){
            var pair=fixture.points[i];
            if(!Array.isArray(pair)||pair.length!==2||!Number.isInteger(pair[0])||!Number.isInteger(pair[1])||!isInsideMap(pair[0],pair[1]))
                throw new Error("Invalid saved point "+i);
            points.push({x:pair[0],y:pair[1]});
        }
        var previous=-1;
        for(var j=0;j<starts.length;j++){
            if(!Number.isInteger(starts[j])||starts[j]<=previous||starts[j]>=points.length)throw new Error("Invalid saved stroke boundary "+j);
            previous=starts[j];
        }
        if([1,2,3,4,5,6,8,10].indexOf(fixture.riverWidth)<0 || [1,2,3,4,5,6,8].indexOf(fixture.riverDepth)<0 ||
            !Number.isInteger(fixture.waterLevel)||fixture.waterLevel<1||fixture.waterLevel>fixture.riverDepth)
            throw new Error("Invalid saved river settings.");
        waterfallTestCaseProfile=Array.isArray(fixture.waterfallSettings)?fixture.waterfallSettings.filter(function(item){
            return item&&typeof item.id==='string'&&Number.isInteger(item.steps)&&
                item.steps>=0&&Number.isInteger(item.poolExtra)&&item.poolExtra>=0&&item.poolExtra<=2;
        }):[];
        waterfallTestCaseActive=waterfallTestCaseProfile.length>0;
        riverActiveTestName=loadedName||"";
        cancelDrawingTool();
        riverPoints=points;
        riverStrokeStarts=starts.slice();
        riverStrokeActiveStart=-1;
        riverWidth=fixture.riverWidth;riverDepth=fixture.riverDepth;waterLevel=fixture.waterLevel;
        generateWater=true; // Legacy fixtures cannot disable river water.
        if(BANK_TYPES.indexOf(fixture.selectedBankType)>=0)selectedBankType=fixture.selectedBankType;
        if(fixture.landscapingOptions){for(var name in landscapingOptions){
            if(Object.prototype.hasOwnProperty.call(fixture.landscapingOptions,name))landscapingOptions[name]=!!fixture.landscapingOptions[name];
        }}
        riverHighlightCache=null;riverHighlightKeySet={};riverHighlightCachedStrokes=0;riverHighlightWidthSignature="";
        invalidateRiverAnalysis();
        restoreOriginalTileSelection();
        captureOriginalTileSelection();
        refreshPathPreview();
        // Both storage and route input can be valid even if the rendered
        // footprint contains no owned tiles. Report that situation explicitly.
        var highlighted=riverHighlightCache?riverHighlightCache.length:0;
        var ownedPathCount=0;
        for(var ownedIdx=0;ownedIdx<points.length;ownedIdx++)
            if(riverIsOwnedTile(points[ownedIdx].x,points[ownedIdx].y))ownedPathCount++;
        statusText="Loaded "+(loadedName||"test case")+": "+points.length+" points, "+starts.length+" strokes, "+
            highlighted+" highlighted tiles, "+waterfallTestCaseProfile.length+" waterfall settings.";
        if(!highlighted)
            statusText+=' No owned tiles are highlighted on this map; inspect park ownership and the Diagnostic Log.';
        else statusText+=' Click Build River to analyze and build.';
        log('NAMED TEST DATA LOADED: "'+(loadedName||'unnamed')+'"; '+points.length+
            ' points; '+starts.length+' strokes; '+highlighted+' highlighted tiles; '+
            ownedPathCount+'/'+points.length+' path points owned; '+waterfallTestCaseProfile.length+
            ' waterfall settings; no terrain changes.');
    }catch(err){statusText="Could not load selection: "+String(err);addDiagnostic(statusText,true);}
    refreshWindow();
}

function catmullRom(p0, p1, p2, p3, t) {
    var t2 = t * t;
    var t3 = t2 * t;
    return {
        x: 0.5 * ((2 * p1.x) + (-p0.x + p2.x) * t +
            (2 * p0.x - 5 * p1.x + 4 * p2.x - p3.x) * t2 +
            (-p0.x + 3 * p1.x - 3 * p2.x + p3.x) * t3),
        y: 0.5 * ((2 * p1.y) + (-p0.y + p2.y) * t +
            (2 * p0.y - 5 * p1.y + 4 * p2.y - p3.y) * t2 +
            (-p0.y + 3 * p1.y - 3 * p2.y + p3.y) * t3)
    };
}

function buildCentreline() {
    var result = [];
    if (riverPoints.length < 2) return result;
    for (var i = 0; i < riverPoints.length - 1; i++) {
        var p0 = i > 0 ? riverPoints[i - 1] : riverPoints[i];
        var p1 = riverPoints[i];
        var p2 = riverPoints[i + 1];
        var p3 = i + 2 < riverPoints.length ? riverPoints[i + 2] : p2;
        var steps = Math.max(3, Math.ceil(distance(p1, p2) * 2));
        for (var s = 0; s < steps; s++) {
            var point = catmullRom(p0, p1, p2, p3, s / steps);
            result.push({ x: point.x + 0.5, y: point.y + 0.5 });
        }
    }
    var last = riverPoints[riverPoints.length - 1];
    result.push({ x: last.x + 0.5, y: last.y + 0.5 });
    return result;
}

function distancePointToSegment(px, py, ax, ay, bx, by) {
    var dx = bx - ax;
    var dy = by - ay;
    var lengthSquared = dx * dx + dy * dy;
    if (lengthSquared === 0) {
        var qx = px - ax;
        var qy = py - ay;
        return Math.sqrt(qx * qx + qy * qy);
    }
    var t = clamp(((px - ax) * dx + (py - ay) * dy) / lengthSquared, 0, 1);
    var cx = ax + t * dx;
    var cy = ay + t * dy;
    var ex = px - cx;
    var ey = py - cy;
    return Math.sqrt(ex * ex + ey * ey);
}

function buildWorkingCentreline(widthOverride) {
    var line = buildCentreline();
    var effectiveWidth = widthOverride === undefined ? riverWidth : widthOverride;
    if (line.length < 2 || effectiveWidth % 2 !== 0) return line;

    // An even number of tile rows cannot be centred on a line through tile centres.
    // Shift the working centreline half a tile to the left of its direction so the
    // requested even width occupies exactly that many rows on straight sections.
    var shifted = [];
    for (var i = 0; i < line.length; i++) {
        var before = line[i > 0 ? i - 1 : i];
        var after = line[i + 1 < line.length ? i + 1 : i];
        var dx = after.x - before.x;
        var dy = after.y - before.y;
        var length = Math.sqrt(dx * dx + dy * dy) || 1;
        var nx = -dy / length;
        var ny = dx / length;
        shifted.push({ x: line[i].x + nx * 0.5, y: line[i].y + ny * 0.5 });
    }
    return shifted;
}

// Only tiles near each segment can satisfy the original distance predicate.
// The geometry mask contains no map state; ownership/slope are read live in
// the original row-major order. A conservative extra tile beyond the radius
// keeps floating-point boundary cases inside the exact legacy predicate.
function rwbRasterGeometryV09033(line,width){
    var size=getMapSize(),radius=width/2,minX=size.x,minY=size.y,maxX=0,maxY=0;
    for(var i=0;i<line.length;i++){
        minX=Math.min(minX,Math.floor(line[i].x-radius-1));
        minY=Math.min(minY,Math.floor(line[i].y-radius-1));
        maxX=Math.max(maxX,Math.ceil(line[i].x+radius+1));
        maxY=Math.max(maxY,Math.ceil(line[i].y+radius+1));
    }
    minX=clamp(minX,MAP_EDGE_MARGIN,size.x-MAP_EDGE_MARGIN-1);
    minY=clamp(minY,MAP_EDGE_MARGIN,size.y-MAP_EDGE_MARGIN-1);
    maxX=clamp(maxX,MAP_EDGE_MARGIN,size.x-MAP_EDGE_MARGIN-1);
    maxY=clamp(maxY,MAP_EDGE_MARGIN,size.y-MAP_EDGE_MARGIN-1);
    return {line:line,radius:radius,minX:minX,minY:minY,maxX:maxX,maxY:maxY,rows:[],next:1};
}
function rwbRasterSegmentV09033(g){
    var a=g.line[g.next-1],b=g.line[g.next++],r=g.radius+0.0001;
    var loX=Math.max(g.minX,Math.floor(Math.min(a.x,b.x)-r-1));
    var hiX=Math.min(g.maxX,Math.ceil(Math.max(a.x,b.x)+r+1));
    var loY=Math.max(g.minY,Math.floor(Math.min(a.y,b.y)-r-1));
    var hiY=Math.min(g.maxY,Math.ceil(Math.max(a.y,b.y)+r+1));
    for(var y=loY;y<=hiY;y++){
        var row=g.rows[y];
        for(var x=loX;x<=hiX;x++){
            if(row&&row[x])continue;
            if(distancePointToSegment(x+0.5,y+0.5,a.x,a.y,b.x,b.y)<r){
                if(!row)row=g.rows[y]=[];
                row[x]=true;
            }
        }
    }
}
function buildRiverTileList(widthOverride, includeSlopes) {
    var effectiveWidth=widthOverride===undefined?riverWidth:widthOverride;
    var line=buildWorkingCentreline(effectiveWidth),result=[];
    if(line.length<2)return result;
    var g=rwbRasterGeometryV09033(line,effectiveWidth);
    while(g.next<line.length)rwbRasterSegmentV09033(g);
    for(var y=g.minY;y<=g.maxY;y++){
        var row=g.rows[y];if(!row)continue;
        for(var x=g.minX;x<=g.maxX;x++){
            if(!row[x])continue;
            var surface=getSurface(x,y);
            if(riverIsOwnedSurface(surface)&&(includeSlopes||surface.slope===0))result.push({x:x,y:y});
        }
    }
    return result;
}

function executeAction(name, args, callback) {
    context.executeAction(name, args, function (result) {
        callback(result || {});
    });
}

// Apply water to the selected cross-section in one synchronous map pass where
// direct map mutation is permitted. The SurfaceElement setter invalidates its
// tile. Tiles with other elements/litter use the original GameAction so its
// clearance, track, ownership, and cleanup behavior is retained.
function applyWaterBatch(op, callback) {
    var directCount = 0;
    var fallbackTiles = [];
    var canMutateDirectly = typeof network !== "undefined" && network.mode === "none";

    for (var i = 0; i < op.waterTiles.length; i++) {
        var point = op.waterTiles[i];
        var tile = null;
        var surface = null;
        var safeForDirect = canMutateDirectly;

        try {
            tile = map.getTile(point.x, point.y);
            if (!tile || !tile.elements || tile.elements.length !== 1 || tile.elements[0].type !== "surface") {
                safeForDirect = false;
            } else {
                surface = tile.elements[0];
            }

            // Litter is an entity rather than a tile element. Preserve the
            // WaterSetHeightAction cleanup path on tiles containing litter.
            if (safeForDirect) {
                if (typeof map.getAllEntitiesOnTile !== "function") {
                    safeForDirect = false;
                } else {
                    var litter = map.getAllEntitiesOnTile("litter", { x: point.x, y: point.y });
                    if (litter && litter.length > 0) safeForDirect = false;
                }
            }

            if (safeForDirect && surface &&
                !isValidWaterWorldZ(riverWaterActionHeightToWorldZ(op.waterHeight))) {
                safeForDirect = false;
            }
            if (safeForDirect && surface) {
                // Match WaterSetHeightAction::Execute units and semantics:
                // action height is in 8-unit steps; the element stores world Z.
                surface.waterHeight = op.waterHeight > surface.baseHeight
                    ? riverWaterActionHeightToWorldZ(op.waterHeight) : 0;
                directCount++;
            } else {
                fallbackTiles.push(point);
            }
        } catch (err) {
            // If the direct setter is unavailable on this tile, use the
            // validated GameAction path instead.
            fallbackTiles.push(point);
        }
    }

    var fallbackCount = 0;
    function runFallback(index) {
        if (index >= fallbackTiles.length) {
            callback({ success: true, directCount: directCount, fallbackCount: fallbackCount });
            return;
        }
        var point = fallbackTiles[index];
        var completed = false;
        var timeout = context.setTimeout(function () {
            if (completed) return;
            completed = true;
            callback({ success: false, directCount: directCount, fallbackCount: fallbackCount,
                tile: point, error: "OpenRCT2 did not respond while setting fallback water." });
        }, 10000);
        try {
            executeAction("watersetheight", {
                x: point.x * TILE_SIZE + 16,
                y: point.y * TILE_SIZE + 16,
                height: op.waterHeight
            }, function (result) {
                if (completed) return;
                completed = true;
                context.clearTimeout(timeout);
                if (!isActionSuccessful(result)) {
                    callback({ success: false, directCount: directCount, fallbackCount: fallbackCount,
                        tile: point, error: result.errorMessage || "WaterSetHeightAction was rejected." });
                    return;
                }
                fallbackCount++;
                runFallback(index + 1);
            });
        } catch (err) {
            if (completed) return;
            completed = true;
            context.clearTimeout(timeout);
            callback({ success: false, directCount: directCount, fallbackCount: fallbackCount,
                tile: point, error: String(err) });
        }
    }
    runFallback(0);
}

function getNearestLineInfo(px, py, line) {
    var best = { distance: 999999, tangentX: 1, tangentY: 0, side: 0 };
    for (var i = 1; i < line.length; i++) {
        var a = line[i - 1];
        var b = line[i];
        var dx = b.x - a.x;
        var dy = b.y - a.y;
        var lengthSquared = dx * dx + dy * dy;
        if (lengthSquared === 0) continue;
        var rawT = ((px - a.x) * dx + (py - a.y) * dy) / lengthSquared;
        var t = clamp(rawT, 0, 1);
        var qx = a.x + t * dx;
        var qy = a.y + t * dy;
        var ex = px - qx;
        var ey = py - qy;
        var dist = Math.sqrt(ex * ex + ey * ey);
        if (dist < best.distance) {
            best = {
                distance: dist, tangentX: dx, tangentY: dy, offsetX: ex, offsetY: ey,
                side: dx * ey - dy * ex,
                // At the open ends, the outward direction is along the river
                // rather than sideways across it. This gives the end caps slopes too.
                endX: (rawT < 0 || rawT > 1) ? ex : 0,
                endY: (rawT < 0 || rawT > 1) ? ey : 0
            };
        }
    }
    return best;
}

function getSlopeEdgeFromInwardVector(nx, ny) {
    // nx/ny point from the bank tile toward the river centreline.
    // This is the edge-index mapping used by v0.15 and confirmed by the
    // in-game diagnostic: edge 0 lowers Left+Top, 1 Top+Right,
    // 2 Right+Bottom, and 3 Bottom+Left in the user's isometric view.
    if (Math.abs(ny) >= Math.abs(nx)) {
        return ny < 0 ? 1 : 3;
    }
    return nx > 0 ? 2 : 0;
}

function getSlopeActionFromInwardVector(nx, ny) {
    // A direction near a map diagonal points toward one tile corner. Use a
    // single-corner action there instead of forcing a two-corner edge slope.
    // Directions nearer a map axis continue to use the tested edge actions.
    var ax = Math.abs(nx);
    var ay = Math.abs(ny);
    var largest = Math.max(ax, ay) || 1;
    if (Math.min(ax, ay) / largest >= 0.70) {
        // Map corner selection: 0=N, 1=E, 2=S, 3=W. In the tested
        // isometric view these appear as Left, Top, Right, Bottom respectively.
        var corner;
        if (nx < 0 && ny < 0) corner = 0;
        else if (nx > 0 && ny < 0) corner = 1;
        else if (nx > 0 && ny > 0) corner = 2;
        else corner = 3;
        return { selectionType: corner, kind: "corner" };
    }
    return { selectionType: 11 + getSlopeEdgeFromInwardVector(nx, ny), kind: "edge" };
}

function getInwardDirectionFromCentreline(info) {
    // getNearestLineInfo stores the vector from the closest point on the
    // continuous centreline to this tile as the difference (ex, ey).
    // Negating it points back toward the river centreline. This avoids snapping
    // the bank direction to whichever sampled path tile happens to be nearest.
    var nx = -(info.offsetX || 0);
    var ny = -(info.offsetY || 0);
    var length = Math.sqrt(nx * nx + ny * ny);
    if (length < 0.0001) {
        var tangentLength = Math.sqrt(info.tangentX * info.tangentX + info.tangentY * info.tangentY) || 1;
        nx = info.tangentY / tangentLength;
        ny = -info.tangentX / tangentLength;
        if (info.side < 0) { nx = -nx; ny = -ny; }
        length = Math.sqrt(nx * nx + ny * ny) || 1;
    }
    return { x: nx / length, y: ny / length };
}

function getBankRaiseActionFromOriginalPath(tile) {
    // Use the original tiles captured during mouse dragging as the reference.
    // Do not use the smoothed centreline or newly-created bank tiles here.
    var nearest = null;
    var nearestDistance = 999999;
    for (var i = 0; i < riverPoints.length; i++) {
        var point = riverPoints[i];
        var dx = point.x - tile.x;
        var dy = point.y - tile.y;
        var distanceSquared = dx * dx + dy * dy;
        if (distanceSquared < nearestDistance) {
            nearestDistance = distanceSquared;
            nearest = { dx: dx, dy: dy };
        }
    }

    if (!nearest) return null;
    var dx = nearest.dx;
    var dy = nearest.dy;

    // If a captured path point falls in this tile, fall back to the nearest
    // continuous centreline direction so the bank still has an outward side.
    if (dx === 0 && dy === 0) {
        var info = getNearestLineInfo(tile.x + 0.5, tile.y + 0.5, buildWorkingCentreline());
        dx = -(info.offsetX || 0);
        dy = -(info.offsetY || 0);
    }

    if (dx !== 0 && dy !== 0) {
        // Diagonal relationship: raise only the one corner furthest from the path.
        var corner;
        if (dx > 0 && dy > 0) corner = 0;       // path southeast -> raise northwest
        else if (dx < 0 && dy > 0) corner = 1;  // path southwest -> raise northeast
        else if (dx < 0 && dy < 0) corner = 2;  // path northwest -> raise southeast
        else corner = 3;                        // path northeast -> raise southwest
        return { selectionType: corner, kind: "corner" };
    }

    // Horizontal/vertical relationship: raise the two corners on the far edge.
    // Edge mapping is based on the user's in-game diagnostic results.
    if (Math.abs(dx) >= Math.abs(dy)) {
        return { selectionType: dx > 0 ? 14 : 12, kind: "edge" };
    }
    return { selectionType: dy > 0 ? 11 : 13, kind: "edge" };
}

function buildRiverTerrainPlan(tiles, paintedBedExclusions, options) {
    var allowSpillover=!!(options&&options.allowSpillover);
    var line = buildWorkingCentreline();
    var riverLookup = {};
    var bankLookup = {};
    var banks = [];
    var plan = [];
    var directions = [
        [-1, -1], [0, -1], [1, -1], [-1, 0],
        [1, 0], [-1, 1], [0, 1], [1, 1]
    ];

    for (var i = 0; i < tiles.length; i++) {
        riverLookup[tiles[i].x + "," + tiles[i].y] = true;
    }
    var referenceBedSurface=getSurface(tiles[0].x,tiles[0].y);
    var requiredBase=referenceBedSurface?referenceBedSurface.baseHeight:null;
    for (var j = 0; j < tiles.length; j++) {
        for (var d = 0; d < directions.length; d++) {
            var bx = tiles[j].x + directions[d][0];
            var by = tiles[j].y + directions[d][1];
            var key = bx + "," + by;
            if (riverLookup[key] || bankLookup[key] || (rwbThreeWayEndMask&&rwbThreeWayEndMask[key]) || (paintedBedExclusions && paintedBedExclusions[key])) continue;
            var bankSurface = getSurface(bx, by);
            // Sloped terrain marks the edge of this river's construction area.
            // Do not modify it and do not use it as a route into terrain beyond it.
            if (!riverIsOwnedSurface(bankSurface) || bankSurface.waterHeight>0 || bankSurface.slope !== 0 ||
                (paintedBedExclusions && bankSurface.baseHeight !== requiredBase)) continue;
            bankLookup[key] = true;
            banks.push({ x: bx, y: by });
        }
    }

    var referenceHeight = null;
    var initialTiles = tiles.concat(banks);
    for (var a = 0; a < initialTiles.length; a++) {
        var surface = getSurface(initialTiles[a].x, initialTiles[a].y);
        if (!surface) continue;
        if (surface.slope !== 0) {
            return { error: "The first riverbed version requires completely flat, unsloped terrain across the river and its surrounding banks. Please test on a flat area." };
        }
        if (referenceHeight === null) referenceHeight = surface.baseHeight;
        if (surface.baseHeight !== referenceHeight) {
            return { error: "The first riverbed version requires the river and its surrounding banks to be at exactly the same elevation. Uneven terrain is reserved for a later version." };
        }
    }
    if (referenceHeight === null) return { error: "Could not determine the starting terrain height." };

    var bottomBaseHeight = referenceHeight - riverDepth * 2;
    if (bottomBaseHeight < 2) {
        return { error: "The selected River Depth would lower the bottom below the game's minimum land height. Choose a shallower river or a higher starting area." };
    }

    // River Bed Width describes only the flat lowered channel. Keep every
    // selected bed tile flat and create the complete slope outside it.
    var slopeBands = 0;
    var radius = riverWidth / 2;
    var extraBankRings = riverDepth;

    // Add one outward bank ring per depth level. The first ring is adjacent
    // to the bed; later rings continue the slope until it reaches original
    // ground. Bank starting elevations are calculated from their final corner
    // targets later, then lowered in grouped batches before corner shaping.
    if (extraBankRings > 0) {
        var frontier = banks.slice();
        var allBanks = [];
        var allBankLookup = {};
        for (var existingBank = 0; existingBank < banks.length; existingBank++) {
            allBankLookup[banks[existingBank].x + "," + banks[existingBank].y] = true;
        }
        allBanks = banks.slice();
        if (allBanks.length === 0 && !allowSpillover) {
            return { error: "There is not enough playable map space around the selected river to create the required bank slope. Move the river away from the map edge." };
        }
        for (var extraRing = 2; extraRing <= extraBankRings; extraRing++) {
            var nextFrontier = [];
            for (var fi = 0; fi < frontier.length; fi++) {
                for (var fd = 0; fd < directions.length; fd++) {
                    var nx = frontier[fi].x + directions[fd][0];
                    var ny = frontier[fi].y + directions[fd][1];
                    var nkey = nx + "," + ny;
                    if (riverLookup[nkey] || allBankLookup[nkey] ||
                        (rwbThreeWayEndMask&&rwbThreeWayEndMask[nkey]) || (paintedBedExclusions && paintedBedExclusions[nkey])) continue;
                    var outerSurface = getSurface(nx, ny);
                    if (!riverIsOwnedSurface(outerSurface) || outerSurface.waterHeight>0) continue;
                    // Stop this bank branch at a slope. Never cross a slope
                    // to reach a separate flat terrace beyond it.
                    if (outerSurface.slope !== 0) continue;
                    if (paintedBedExclusions && outerSurface.baseHeight !== referenceHeight) continue;
                    if (outerSurface.baseHeight !== referenceHeight) {
                        if(allowSpillover && outerSurface.baseHeight < referenceHeight)continue;
                        return { error: "The extended bank reaches flat tile " + nx + "," + ny + " at a different elevation without a sloped boundary. Keep the river and its surrounding bank area level, or separate terraces with a slope." };
                    }
                    allBankLookup[nkey] = true;
                    var outerTile = { x: nx, y: ny };
                    nextFrontier.push(outerTile);
                    allBanks.push(outerTile);
                }
            }
            if (nextFrontier.length === 0) {
                if(allowSpillover)break; // Leave exposed drop edges unbanked.
                return { error: "There is not enough playable map space to extend the bank through ring " + (slopeBands + extraRing) + ". Move the river farther from the map edge." };
            }
            frontier = nextFrontier;
        }
        banks = allBanks;
    }

    for (var k = 0; k < tiles.length; k++) {
        var tile = tiles[k];
        var info = getNearestLineInfo(tile.x + 0.5, tile.y + 0.5, line);
        var band = Math.floor(radius - info.distance + 0.0001) + 1;
        if (band <= slopeBands) {
            var raiseAction = getBankRaiseActionFromOriginalPath(tile);
            if (!raiseAction) {
                return { error: "Could not determine the original selected path direction for a bank tile." };
            }
            plan.push({
                x: tile.x, y: tile.y, kind: "slope", band: band,
                selectionType: raiseAction.selectionType,
                slopeKind: raiseAction.kind
            });
        } else {
            plan.push({ x: tile.x, y: tile.y, kind: "bottom", band: 0 });
        }
    }
    // Tiles outside the selected bed width form the complete bank slope.
    // Their exact lowering depth is calculated after shared corner targets
    // have been propagated through the bank rings.
    for (var eb = 0; eb < banks.length; eb++) {
        plan.push({ x: banks[eb].x, y: banks[eb].y, kind: "slope", band: slopeBands + 1 });
    }

    return {
        plan: plan,
        banks: banks,
        referenceHeight: referenceHeight,
        bottomBaseHeight: bottomBaseHeight,
        waterHeight: bottomBaseHeight + 2,
        slopeBands: slopeBands
    };
}

function buildRectGroups(items, groupKey) {
    var grouped = {};
    for (var i = 0; i < items.length; i++) {
        var item = items[i];
        var key = groupKey(item);
        if (!grouped[key]) grouped[key] = { meta: item, rows: {} };
        if (!grouped[key].rows[item.y]) grouped[key].rows[item.y] = [];
        grouped[key].rows[item.y].push(item.x);
    }

    var result = [];
    for (var keyName in grouped) {
        if (!grouped.hasOwnProperty(keyName)) continue;
        var group = grouped[keyName];
        var ys = Object.keys(group.rows).map(Number).sort(function (a, b) { return a - b; });
        var active = {};
        var completed = [];
        for (var yi = 0; yi < ys.length; yi++) {
            var y = ys[yi];
            var xs = group.rows[y].sort(function (a, b) { return a - b; });
            var intervals = [];
            var startX = xs[0];
            var endX = xs[0];
            for (var xi = 1; xi < xs.length; xi++) {
                if (xs[xi] === endX + 1) endX = xs[xi];
                else { intervals.push([startX, endX]); startX = endX = xs[xi]; }
            }
            intervals.push([startX, endX]);
            var nextActive = {};
            for (var ii = 0; ii < intervals.length; ii++) {
                var intervalKey = intervals[ii][0] + ":" + intervals[ii][1];
                if (active[intervalKey] && active[intervalKey].y2 === y - 1) {
                    active[intervalKey].y2 = y;
                    nextActive[intervalKey] = active[intervalKey];
                } else {
                    // A matching X interval can reappear after a missing row.
                    // It is NOT contiguous with the old rectangle: finalize
                    // the earlier rectangle before reusing the same key.
                    // Otherwise nextActive[intervalKey] silently replaces
                    // active[intervalKey], dropping its earlier corner actions.
                    if (active[intervalKey]) completed.push(active[intervalKey]);
                    nextActive[intervalKey] = { x1: intervals[ii][0], x2: intervals[ii][1], y1: y, y2: y };
                }
            }
            for (var oldKey in active) {
                if (active.hasOwnProperty(oldKey) && !nextActive[oldKey]) completed.push(active[oldKey]);
            }
            active = nextActive;
        }
        for (var finalKey in active) {
            if (active.hasOwnProperty(finalKey)) completed.push(active[finalKey]);
        }
        for (var ci = 0; ci < completed.length; ci++) {
            var rect = completed[ci];
            result.push({ x1: rect.x1, y1: rect.y1, x2: rect.x2, y2: rect.y2, meta: group.meta });
        }
    }
    return result;
}

function getTileCornerVertexKey(tile, corner) {
    // OpenRCT2 corner actions are ordered North, East, South, West.
    // Map tile coordinates project isometrically: the four physical vertices
    // are N=(x,y), E=(x,y+1), S=(x+1,y+1), W=(x+1,y).
    // This makes N/E share the x- edge, E/S share y+, S/W share x+,
    // and W/N share y-. Keep each physical vertex under one shared key.
    if (corner === 0) return tile.x + "," + tile.y;
    if (corner === 1) return tile.x + "," + (tile.y + 1);
    if (corner === 2) return (tile.x + 1) + "," + (tile.y + 1);
    return (tile.x + 1) + "," + tile.y;
}

function hasProcessedNeighbour(tile, processed, directions) {
    for (var i = 0; i < directions.length; i++) {
        var key = (tile.x + directions[i][0]) + "," + (tile.y + directions[i][1]);
        if (processed[key]) return true;
    }
    return false;
}

// v0.9023: A fast, transactional counterpart to the legacy GameAction
// sequence. The old bank-ring algorithm still owns ALL geometry decisions.
// We only encode its final shared vertex heights as legal RCT2 surfaces.
// No approximate slopes, extrapolation, or changes to water/lake tiles.
function rwbRiverFastProfileFromCornersV09023(heights){
    var lo=Math.min.apply(null,heights),hi=Math.max.apply(null,heights);
    if(!isFinite(lo)||lo<2||lo%2||hi-lo>4)return null;
    var offsets=[],mask=0,i;
    for(i=0;i<4;i++){
        var diff=heights[i]-lo;
        if(diff<0||diff%2||diff>4)return null;
        offsets.push(diff/2);
        if(diff>=2)mask|=1<<i;
    }
    var base=lo,physical=0;
    if(hi===lo){physical=0;}
    else if(hi===lo+2){
        if(mask===5||mask===10)return null; // invalid saddle
        if(mask===15){base=lo+2;physical=0;}
        else physical=mask;
    }else{
        var top=-1,count=0;
        for(i=0;i<4;i++)if(offsets[i]===2){top=i;count++;}
        if(count!==1)return null;
        for(i=0;i<4;i++){
            var expected=i===top?2:(i===(top+2)%4?0:1);
            if(offsets[i]!==expected)return null;
        }
        physical=16 | (15^(1<<((top+2)%4)));
    }
    var slope=rwbWJRotateSlope(physical);
    for(i=0;i<4;i++)if(rwbWJCorner(base,slope,i)!==heights[i])return null;
    return {base:base,slope:slope};
}
function rwbRiverFastPrepareV09023(terrain,operations){
    if(typeof network==='undefined'||network.mode!=='none')return {reason:'multiplayer'};
    if(!terrain||!terrain.plan||!operations||!operations.fastVertexHeights)return {reason:'missing corner plan'};
    var heights=operations.fastVertexHeights,profiles=[],seen={};
    for(var i=0;i<terrain.plan.length;i++){
        var t=terrain.plan[i],k=t.x+','+t.y;
        if(seen[k])return {reason:'overlapping planned tiles'};
        seen[k]=true;
        var mapTile=map.getTile(t.x,t.y);
        if(!mapTile||!mapTile.elements||mapTile.elements.length!==1||mapTile.elements[0].type!=='surface'){
            return {reason:'occupied/complex tile at '+k};
        }
        // Entity litter is not a map element; changing the terrain directly
        // would bypass the GameAction's normal litter handling. Match the
        // safety preflight used by the existing direct-water batch.
        if(typeof map.getAllEntitiesOnTile!=='function')return {reason:'entity inspection unavailable'};
        var litter;
        try{litter=map.getAllEntitiesOnTile('litter',{x:t.x,y:t.y});}
        catch(entityErr){return {reason:'entity inspection failed at '+k};}
        if(litter&&litter.length)return {reason:'litter at '+k};
        var surf=mapTile.elements[0];
        if(!riverIsOwnedSurface(surf)||surf.waterHeight>0||surf.slope!==0||surf.baseHeight!==terrain.referenceHeight){
            return {reason:'nonflat/unowned/wet terrain at '+k};
        }
        var corners=[];
        for(var j=0;j<4;j++){
            var v=heights[getTileCornerVertexKey(t,j)];
            if(v===undefined)return {reason:'missing vertex at '+k};
            corners.push(v);
        }
        var shape=rwbRiverFastProfileFromCornersV09023(corners);
        if(!shape)return {reason:'unsupported legal slope at '+k+': '+corners.join(',')};
        if(shape.base>terrain.referenceHeight||Math.max.apply(null,corners)>terrain.referenceHeight){
            return {reason:'would raise original terrain at '+k};
        }
        profiles.push({x:t.x,y:t.y,base:shape.base,slope:shape.slope});
    }
    return {profiles:profiles,originalBase:terrain.referenceHeight,avoidedActions:operations.length};
}
// Apply in UI-friendly slices. Full rollback on failed write/readback, then
// the calling generator can run the untouched legacy GameAction plan.
function rwbRiverFastApplyV09023(plan,done){
    var edited=[],index=0,chunk=128,finished=false;
    function rollback(err){
        var incomplete=0;
        for(var r=edited.length-1;r>=0;r--){
            var u=edited[r],s=getSurface(u.x,u.y);
            if(!s){incomplete++;continue;}
            try{
                s.baseHeight=u.base;s.slope=u.slope;
                if(s.baseHeight!==u.base||s.slope!==u.slope)incomplete++;
            }catch(ignored){incomplete++;}
        }
        done(false,0,err,incomplete>0);
    }
    function step(){
        try{
            var end=Math.min(index+chunk,plan.profiles.length);
            for(;index<end;index++){
                var p=plan.profiles[index],tile=map.getTile(p.x,p.y);
                if(!tile||!tile.elements||tile.elements.length!==1||tile.elements[0].type!=='surface')throw Error('Terrain changed during fast commit at '+p.x+','+p.y);
                var s=tile.elements[0];
                if(s.waterHeight>0||s.baseHeight!==plan.originalBase||s.slope!==0)
                    throw Error('Terrain changed during commit at '+p.x+','+p.y);
                if(s.baseHeight===p.base&&s.slope===p.slope)continue;
                edited.push({x:p.x,y:p.y,base:s.baseHeight,slope:s.slope});
                s.baseHeight=p.base;
                s.slope=p.slope;
                if(s.baseHeight!==p.base||s.slope!==p.slope)throw Error('Surface readback mismatch at '+p.x+','+p.y);
            }
            if(index<plan.profiles.length){
                riverWorkUpdate('Building river','Fast terrain shaping: '+index+'/'+plan.profiles.length+' tiles');
                context.setTimeout(step,1);
            }else{if(!finished){finished=true;done(true,edited.length,null);}}
        }catch(e){if(!finished){finished=true;rollback(String(e));}}
    }
    context.setTimeout(step,1);
}

function buildTerrainOperations(terrain) {
    var plan = terrain.plan;
    var operations = [];

    // First calculate the final bank corner targets. Lowering is assembled
    // afterward so each bank tile starts at its own final minimum corner height.
    var bankLowerItems = [];

    // Grow the bank outward from all flat-bottom tiles. A map vertex
    // is stored only once, so every tile that touches it inherits the same
    // height automatically. This is the key to avoiding cracks at bends.
    var processed = {};
    var remaining = [];
    var vertexHeights = {};
    var cardinalDirections = [[-1, 0], [1, 0], [0, -1], [0, 1]];
    var diagonalDirections = [[-1, -1], [1, -1], [-1, 1], [1, 1]];

    for (var i = 0; i < plan.length; i++) {
        var item = plan[i];
        var tileKey = item.x + "," + item.y;
        if (item.kind === "bottom") {
            processed[tileKey] = true;
            for (var c = 0; c < 4; c++) {
                vertexHeights[getTileCornerVertexKey(item, c)] = terrain.bottomBaseHeight;
            }
        } else {
            remaining.push(item);
        }
    }

    var cornerActionTileCount = 0;
    var cornerActionGroupCount = 0;

    function processRingTiles(ringTiles, ringNumber, passName) {
        var passCornerOperations = [];
        for (var r = 0; r < ringTiles.length; r++) {
            var tile = ringTiles[r];
            var tileOperations = [];
            var knownCorners = [];
            var cornerKeys = [];
            for (var c = 0; c < 4; c++) {
                var vertexKey = getTileCornerVertexKey(tile, c);
                cornerKeys.push(vertexKey);
                if (Object.prototype.hasOwnProperty.call(vertexHeights, vertexKey)) {
                    knownCorners.push({ corner: c, vertex: vertexKey, height: vertexHeights[vertexKey] });
                }
            }

            // Give each outward ring a consistent target elevation rather
            // than allowing tile processing order to make a straight bank
            // climb progressively. Each ring rises one terrain increment,
            // capped at the original surrounding-ground height.
            var ringTargetHeight = Math.min(terrain.referenceHeight, terrain.bottomBaseHeight + (ringNumber * 2));
            var cornerTargets = [null, null, null, null];
            for (var knownIndex = 0; knownIndex < 4; knownIndex++) {
                var knownKey = cornerKeys[knownIndex];
                if (Object.prototype.hasOwnProperty.call(vertexHeights, knownKey)) {
                    cornerTargets[knownIndex] = vertexHeights[knownKey];
                } else {
                    cornerTargets[knownIndex] = ringTargetHeight;
                }
            }

            var targetHeights = [];
            var minTarget = null;
            for (var corner = 0; corner < 4; corner++) {
                var key = cornerKeys[corner];
                if (!Object.prototype.hasOwnProperty.call(vertexHeights, key)) {
                    vertexHeights[key] = cornerTargets[corner];
                }
                var targetHeight = vertexHeights[key];
                targetHeights.push(targetHeight);
                if (minTarget === null || targetHeight < minTarget) minTarget = targetHeight;
            }

            // OpenRCT2 does not treat repeated corner raises as independent.
            // A second raise of one corner creates a steep shape and raises
            // its two adjacent corners automatically. Build that known shape
            // explicitly instead of issuing repeated raises to all corners.
            var offsets = [];
            for (var oi = 0; oi < 4; oi++) {
                var offsetUnits = Math.round((targetHeights[oi] - minTarget) / 2);
                if (offsetUnits < 0 || offsetUnits > 2 || Math.abs((targetHeights[oi] - minTarget) - offsetUnits * 2) > 0.01) {
                    var knownSummary = knownCorners.map(function (entry) {
                        return "C" + entry.corner + "@" + entry.vertex + "=" + entry.height;
                    }).join("; ");
                    operations.error = "Unsupported corner-height difference at tile " + tile.x + "," + tile.y +
                        " (ring " + ringNumber + ", " + passName + "). Known corners: [" + (knownSummary || "none") +
                        "]. Target heights C0-C3: [" + targetHeights.join(",") +
                        "]. Offsets: [" + offsets.join(",") +
                        "]. No terrain changes have been made. This diagnostic stops before generation.";
                    return;
                }
                offsets.push(offsetUnits);
            }

            // The bank tile will be lowered directly to minTarget before any
            // corner shaping. This replaces the old full-depth lowering plus
            // per-tile uniform raises with grouped, target-specific lowering.
            var lowerSteps = Math.round((terrain.referenceHeight - minTarget) / 2);
            if (lowerSteps < 0 || Math.abs((terrain.referenceHeight - minTarget) - lowerSteps * 2) > 0.01) {
                operations.error = "Invalid bank base-height target at tile " + tile.x + "," + tile.y +
                    ": original height=" + terrain.referenceHeight + ", minimum target=" + minTarget +
                    ". No terrain changes have been made.";
                return;
            }
            if (lowerSteps > 0) bankLowerItems.push({ x: tile.x, y: tile.y, lowerSteps: lowerSteps });

            var maxOffset = Math.max(offsets[0], offsets[1], offsets[2], offsets[3]);
            if (maxOffset === 1) {
                var countRaised = 0;
                for (var nr = 0; nr < 4; nr++) {
                    if (offsets[nr] === 1) {
                        tileOperations.push({
                            group: { x1: tile.x, y1: tile.y, x2: tile.x, y2: tile.y },
                            // The v0.28 test showed the resulting slope 180 degrees
                            // opposite the target. Apply the opposite corner action.
                            selectionType: (nr + 2) % 4,
                            action: "landraise",
                            label: "Shaping reversed normal bank slope"
                        });
                        countRaised++;
                    }
                }
                if (countRaised === 4) {
                    tileOperations.splice(tileOperations.length - 4, 4, {
                        group: { x1: tile.x, y1: tile.y, x2: tile.x, y2: tile.y },
                        selectionType: 4,
                        action: "landraise",
                        label: "Raising bank tile uniformly"
                    });
                }
            } else if (maxOffset === 2) {
                var highCorner = -1;
                for (var hc = 0; hc < 4; hc++) if (offsets[hc] === 2) highCorner = hc;
                var validSteep = highCorner >= 0;
                for (var vc = 0; vc < 4; vc++) {
                    var expected = (vc === highCorner) ? 2 : (vc === (highCorner + 2) % 4 ? 0 : 1);
                    if (offsets[vc] !== expected) validSteep = false;
                }
                if (validSteep) {
                    // This is the exact steep pattern confirmed in-game:
                    // raise the high corner twice; OpenRCT2 raises its two
                    // adjacent corners automatically on the second action.
                    tileOperations.push({
                        group: { x1: tile.x, y1: tile.y, x2: tile.x, y2: tile.y },
                        selectionType: (highCorner + 2) % 4,
                        action: "landraise",
                        label: "Shaping reversed steep bank slope"
                    });
                    tileOperations.push({
                        group: { x1: tile.x, y1: tile.y, x2: tile.x, y2: tile.y },
                        selectionType: (highCorner + 2) % 4,
                        action: "landraise",
                        label: "Shaping reversed steep bank slope"
                    });
                } else {
                    // Some shared-corner combinations are not the single
                    // canonical steep pattern above. Do not reject the entire
                    // river before it starts. Apply the required corner raises
                    // in descending target-height order and let OpenRCT2
                    // normalize each intermediate shape. This is deliberately
                    // an experimental fallback: in-game results will tell us
                    // which additional transition patterns need explicit rules.
                    var cornerOrder = [0, 1, 2, 3];
                    cornerOrder.sort(function (a, b) {
                        return offsets[b] - offsets[a];
                    });
                    for (var co = 0; co < cornerOrder.length; co++) {
                        var actionCorner = cornerOrder[co];
                        for (var repeat = 0; repeat < offsets[actionCorner]; repeat++) {
                            tileOperations.push({
                                group: { x1: tile.x, y1: tile.y, x2: tile.x, y2: tile.y },
                                selectionType: (actionCorner + 2) % 4,
                                action: "landraise",
                                label: "Resolving reversed mixed bank corner shape"
                            });
                        }
                    }
                }
            }
            processed[tile.x + "," + tile.y] = true;
            for (var tagged = 0; tagged < tileOperations.length; tagged++) {
                // buildRectGroups() consumes item.x/item.y. Keep those
                // canonical grouping coordinates alongside tileX/tileY,
                // which are retained for diagnostics and coverage reporting.
                tileOperations[tagged].x = tile.x;
                tileOperations[tagged].y = tile.y;
                tileOperations[tagged].ring = ringNumber;
                tileOperations[tagged].pass = passName;
                tileOperations[tagged].tileX = tile.x;
                tileOperations[tagged].tileY = tile.y;
                tileOperations[tagged].actionStep = tagged;
                tileOperations[tagged].category = tileOperations[tagged].label.indexOf("steep") >= 0
                    ? "steep-corner-shaping"
                    : (tileOperations[tagged].label.indexOf("mixed") >= 0
                        ? "mixed-corner-shaping" : "normal-corner-shaping");
                passCornerOperations.push(tileOperations[tagged]);
                cornerActionTileCount++;
            }
        }

        // Group only within one ring and one adjacency pass. The action-step
        // key preserves each tile's own sequence (step 0 before step 1, etc.).
        // Rectangles contain only tiles requesting the same action at the same
        // step; no target-height or corner-selection calculations are changed.
        var groupedCornerRects = buildRectGroups(passCornerOperations, function (op) {
            return [op.actionStep, op.selectionType, op.action, op.category, op.label].join("|");
        });
        // All tiles must complete step N before any tile advances to step N+1.
        // This is essential for tiles whose shape requires repeated raises.
        groupedCornerRects.sort(function (a, b) {
            return a.meta.actionStep - b.meta.actionStep;
        });
        for (var groupedIndex = 0; groupedIndex < groupedCornerRects.length; groupedIndex++) {
            var groupedRect = groupedCornerRects[groupedIndex];
            operations.push({
                group: groupedRect,
                selectionType: groupedRect.meta.selectionType,
                action: groupedRect.meta.action,
                label: groupedRect.meta.label,
                category: groupedRect.meta.category,
                ring: ringNumber,
                pass: passName,
                groupedTileCount: (groupedRect.x2 - groupedRect.x1 + 1) *
                    (groupedRect.y2 - groupedRect.y1 + 1)
            });
            cornerActionGroupCount++;
        }
    }

    // Each outward ring has two passes. First process tiles sharing an edge
    // with the already-built area. Then process diagonal-only tiles, allowing
    // them to inherit heights from the edge tiles completed in the first pass.
    var ringNumber = 1;
    while (remaining.length > 0) {
        var edgeTiles = [];
        var diagonalTiles = [];
        var nextRemaining = [];

        for (var j = 0; j < remaining.length; j++) {
            var candidate = remaining[j];
            if (hasProcessedNeighbour(candidate, processed, cardinalDirections)) {
                edgeTiles.push(candidate);
            } else if (hasProcessedNeighbour(candidate, processed, diagonalDirections)) {
                diagonalTiles.push(candidate);
            } else {
                nextRemaining.push(candidate);
            }
        }

        if (edgeTiles.length === 0 && diagonalTiles.length === 0) {
            // A drawn river does not have to be a closed loop or a single
            // perfectly connected tile component. If the selected footprint
            // contains a separate component (for example around a tight bend
            // or an imperfectly joined path segment), seed its first tile at
            // the flat-bed height and continue growing that component outward.
            // This avoids rejecting open-ended and multi-segment rivers.
            var seed = nextRemaining.shift();
            for (var sc = 0; sc < 4; sc++) {
                var seedKey = getTileCornerVertexKey(seed, sc);
                if (!Object.prototype.hasOwnProperty.call(vertexHeights, seedKey)) {
                    vertexHeights[seedKey] = terrain.bottomBaseHeight;
                }
            }
            edgeTiles.push(seed);
        }

        processRingTiles(edgeTiles, ringNumber, "edge-adjacent");
        if (operations.error) return operations;
        processRingTiles(diagonalTiles, ringNumber, "diagonal-only");
        if (operations.error) return operations;

        // Continue until every planned bank tile has been assigned a ring.
        remaining = nextRemaining;
        ringNumber++;
    }

    // Lower every tile by the exact number of increments it needs, but group
    // by pass threshold instead of exact final depth. On pass 1, include every
    // tile needing at least one lowering step; on pass 2, include every tile
    // needing at least two, and so on. This lets adjacent bed/bank tiles with
    // different total depths share the same rectangular GameAction while
    // still receiving precisely their required number of lowering actions.
    // All lowering passes finish before any corner shaping begins.
    var initialOperations = [];
    var lowerItems = [];
    var bedTiles = plan.filter(function (item) { return item.kind === "bottom"; });
    for (var bedIndex = 0; bedIndex < bedTiles.length; bedIndex++) {
        lowerItems.push({ x: bedTiles[bedIndex].x, y: bedTiles[bedIndex].y,
            lowerSteps: riverDepth, terrainPart: "riverbed" });
    }
    for (var bankIndex = 0; bankIndex < bankLowerItems.length; bankIndex++) {
        lowerItems.push({ x: bankLowerItems[bankIndex].x, y: bankLowerItems[bankIndex].y,
            lowerSteps: bankLowerItems[bankIndex].lowerSteps, terrainPart: "bank" });
    }

    var maxLowerSteps = 0;
    for (var lowerIndex = 0; lowerIndex < lowerItems.length; lowerIndex++) {
        if (lowerItems[lowerIndex].lowerSteps > maxLowerSteps) maxLowerSteps = lowerItems[lowerIndex].lowerSteps;
    }
    var loweringTileCoverage = 0;
    var loweringBatchCount = 0;
    for (var loweringStep = 0; loweringStep < maxLowerSteps; loweringStep++) {
        var eligibleLowerItems = lowerItems.filter(function (item) {
            return item.lowerSteps > loweringStep;
        });
        var loweringGroups = buildRectGroups(eligibleLowerItems, function () {
            return "lowering-pass-" + loweringStep;
        });
        for (var loweringGroupIndex = 0; loweringGroupIndex < loweringGroups.length; loweringGroupIndex++) {
            var loweringGroup = loweringGroups[loweringGroupIndex];
            var groupedCount = (loweringGroup.x2 - loweringGroup.x1 + 1) *
                (loweringGroup.y2 - loweringGroup.y1 + 1);
            initialOperations.push({ group: loweringGroup, selectionType: 4, action: "landlower",
                category: "terrain-prelowering", label: "Lowering terrain to target base",
                loweringPass: loweringStep + 1, groupedTileCount: groupedCount });
            loweringTileCoverage += groupedCount;
            loweringBatchCount++;
        }
    }

    var combinedOperations = initialOperations.concat(operations);
    combinedOperations.cornerActionTileCount = cornerActionTileCount;
    combinedOperations.cornerActionGroupCount = cornerActionGroupCount;
    combinedOperations.loweringTileCoverage = loweringTileCoverage;
    combinedOperations.loweringBatchCount = loweringBatchCount;
    combinedOperations.loweringPassCount = maxLowerSteps;
    combinedOperations.fastVertexHeights = vertexHeights;
    return combinedOperations;
}

function makeLandActionArgs(group, selectionType) {
    return {
        x: group.x1 * TILE_SIZE + 16,
        y: group.y1 * TILE_SIZE + 16,
        x1: group.x1 * TILE_SIZE,
        y1: group.y1 * TILE_SIZE,
        x2: group.x2 * TILE_SIZE + 31,
        y2: group.y2 * TILE_SIZE + 31,
        selectionType: selectionType
    };
}

function isActionSuccessful(result) {
    return !result || result.error === undefined || result.error === 0;
}

function generateRiver(overrideTiles, completedCallback, constructionOptions) {
    if (generationInProgress) return;
    var planningStartedAt = Date.now();
    if (generateWater && (waterLevel < 1 || waterLevel > riverDepth)) {
        ui.showError(PLUGIN_NAME, "Water Level must be less than or equal to River Depth.");
        statusText = "Invalid Water Level: choose a level no greater than River Depth.";
        refreshWindow();
        if(completedCallback)completedCallback(false);else riverWorkClose();
        return;
    }
    if (riverPoints.length < 2) {
        ui.showError(PLUGIN_NAME, "Please draw a river path by dragging across the map first.");
        if(completedCallback)completedCallback(false);else riverWorkClose();
        return;
    }
    cancelDrawingTool();
    var tiles = overrideTiles || buildRiverTileList();
    if (tiles.length === 0) {
        ui.showError(PLUGIN_NAME, "No valid river tiles were found. Please redraw the path within the playable map area.");
        if(completedCallback)completedCallback(false);else riverWorkClose();
        return;
    }
    if (tiles.length > 2000) {
        ui.showError(PLUGIN_NAME, "This test build supports up to 2,000 river tiles per generation. Shorten the river or reduce its width.");
        if(completedCallback)completedCallback(false);else riverWorkClose();
        return;
    }
    var terrain = buildRiverTerrainPlan(tiles, terrainBuildQueue ? riverPaintedBedExclusions : null, constructionOptions);
    if (terrain.error) {
        addDiagnostic(terrain.error, true);
        ui.showError(PLUGIN_NAME, terrain.error);
        statusText = "Generation not started: the test area does not meet the flat-terrain requirement.";
        refreshWindow();
        if(completedCallback)completedCallback(false);else riverWorkClose();
        return;
    }
    var operations = buildTerrainOperations(terrain);
    var fastRiverCandidate=null;
    if(!operations.error){
        fastRiverCandidate=rwbRiverFastPrepareV09023(terrain,operations);
        if(fastRiverCandidate&&!fastRiverCandidate.profiles)
            addDiagnostic('FAST ORDINARY RIVER: legacy GameActions retained ('+fastRiverCandidate.reason+').',false);
    }
    if (operations.error) {
        addDiagnostic(operations.error, true);
        ui.showError(PLUGIN_NAME, operations.error);
        statusText = "Generation not started: bank tiles could not be arranged into connected rings.";
        refreshWindow();
        if(completedCallback)completedCallback(false);else riverWorkClose();
        return;
    }

    addDiagnostic("LOWERING BATCHING: " + (operations.loweringTileCoverage || 0) +
        " tile-lowering increments covered by " + (operations.loweringBatchCount || 0) +
        " rectangular GameAction calls across " + (operations.loweringPassCount || 0) +
        " threshold passes. Each tile receives exactly its planned lowering depth.", false);
    addDiagnostic("CORNER BATCHING: " + (operations.cornerActionTileCount || 0) +
        " logical per-tile corner actions grouped into " + (operations.cornerActionGroupCount || 0) +
        " rectangular GameAction calls. Ring/pass boundaries and per-tile action-step order retained.", false);

    var waterHeight = terrain.bottomBaseHeight + (waterLevel * 2);
    var waterBatchOperationCount = 0;
    var waterTileCount = 0;
    var waterDirectTileCount = 0;
    var waterFallbackActionCount = 0;
    var waterStartedAt = null;
    var waterCompletedAt = null;
    var bankTiles = terrain.banks || [];
    if (generateWater) {
        // Keep the complete river cross-section together as one batch. Direct
        // SurfaceElement mutation avoids one GameAction per ordinary tile.
        var waterTiles = tiles.concat(bankTiles);
        waterTileCount = waterTiles.length;
        operations.push({
            action: "waterbatch",
            waterTiles: waterTiles,
            waterHeight: waterHeight,
            category: "water-batch",
            label: "Setting river water"
        });
        waterBatchOperationCount = 1;
    }
    var totalWidth = getCalculatedTotalWidth();
    addDiagnostic("Generation plan: river bed width=" + riverWidth + " tiles; depth=" + riverDepth +
        " levels; calculated total width=" + totalWidth + " tiles; bank tiles=" + bankTiles.length +
        "; terrain and batch steps=" + operations.length + "; water batches=" + waterBatchOperationCount +
        "; water tiles=" + waterTileCount +
        (generateWater ? " at water level " + waterLevel + "." : "; water generation disabled."), false);


    generationInProgress = true;
    statusText = "Generating riverbed and complete banks: 0 of " + operations.length +
        " steps. Total River Width: " + totalWidth + " tiles.";
    refreshWindow();

    var planningCompletedAt = Date.now();
    var planningSeconds = Math.max(0, (planningCompletedAt - planningStartedAt) / 1000);
    var index = 0;
    var generationStartedAt = Date.now();
    var fastTerrainDirectCount=0,fastTerrainAvoidedActions=0;
    var terrainActionCount = operations.length - waterBatchOperationCount;
    var terrainCompletedAt = terrainActionCount === 0 ? generationStartedAt : null;
    function getPerformanceSummary(completedActions) {
        var now = Date.now();
        var totalExecutionSeconds = Math.max(0, (now - generationStartedAt) / 1000);
        var terrainEnd = terrainCompletedAt === null ? now : terrainCompletedAt;
        var terrainExecutionSeconds = Math.max(0, (terrainEnd - generationStartedAt) / 1000);
        var averageActionMs = terrainActionCount > 0 && completedActions > 0
            ? (terrainExecutionSeconds * 1000 / Math.min(completedActions, terrainActionCount)) : 0;
        var totalTerrainTiles = tiles.length + bankTiles.length;
        var categoryCounts = {};
        var groupedCornerTileCoverage = 0;
        for (var countIndex = 0; countIndex < operations.length; countIndex++) {
            if (operations[countIndex].action === "waterbatch") continue;
            var category = operations[countIndex].category || (operations[countIndex].action === "watersetheight" ? "water-placement" : "other-terrain");
            categoryCounts[category] = (categoryCounts[category] || 0) + 1;
            if (category.indexOf("corner-shaping") >= 0) groupedCornerTileCoverage += operations[countIndex].groupedTileCount || 1;
        }
        var categorySummary = [];
        for (var categoryName in categoryCounts) {
            if (categoryCounts.hasOwnProperty(categoryName)) categorySummary.push(categoryName + "=" + categoryCounts[categoryName]);
        }
        var waterExecutionSeconds = waterStartedAt === null ? 0 :
            Math.max(0, ((waterCompletedAt === null ? now : waterCompletedAt) - waterStartedAt) / 1000);
        return "PERFORMANCE SUMMARY: " + totalTerrainTiles + " terrain tiles terraformed (" +
            tiles.length + " riverbed + " + bankTiles.length + " bank); " +
            terrainActionCount + " terrain actions [" + categorySummary.join(", ") + "]; " +
            "fast direct terrain tiles="+fastTerrainDirectCount+"; avoided terrain GameActions="+fastTerrainAvoidedActions+"; " +
            "corner tile-action coverage=" + groupedCornerTileCoverage + "; " +
            "water batches=" + waterBatchOperationCount + "; water tiles=" + waterTileCount +
            " (direct=" + waterDirectTileCount + ", fallback GameActions=" + waterFallbackActionCount + "); " +
            "planning=" + planningSeconds.toFixed(2) + "s; terrain execution=" +
            terrainExecutionSeconds.toFixed(2) + "s; water execution=" + waterExecutionSeconds.toFixed(2) +
            "s; total execution=" + totalExecutionSeconds.toFixed(2) +
            "s; average completed terrain action=" + averageActionMs.toFixed(2) + "ms.";
    }
    function runNextAction() {
        if (index >= operations.length) {
            generationInProgress = false;
            // A flat/ordinary river has finished: discard its map overlay.
            // In multi-section construction wait until the LAST section,
            // since the waterfall-candidate workflow needs its route data.
            if (!terrainBuildQueue) dismissCompletedRiverPreview();
            statusText = generateWater
                ? "River, banks, and water generated successfully. Water Level: " + waterLevel + ". Total River Width: " + totalWidth + " tiles."
                : "Riverbed and all bank rings generated successfully. Total River Width: " + totalWidth + " tiles.";
            addDiagnostic("GENERATION COMPLETE: " + terrainActionCount + " terrain actions and " + waterBatchOperationCount +
                " water batch steps completed; all bank rings reach the original surrounding-ground height." +
                (generateWater ? " Water processed on " + waterTileCount + " river cross-section tiles at height " + waterHeight +
                    " (direct updates=" + waterDirectTileCount + ", fallback GameActions=" + waterFallbackActionCount + ")." : " No water was generated."), false);
            addDiagnostic(getPerformanceSummary(operations.length), false);
            refreshWindow();
            riverWorkUpdate("Building river","Section terrain and water complete; preparing connections");
            if (completedCallback) context.setTimeout(function(){completedCallback(true);}, 1);
            return;
        }

        if(index===0||index===1||index===10||index===50||index===100){

        }
        var op = operations[index];
        var tileChanged = (op.tileX !== undefined && op.tileY !== undefined);
        if (op.action === "waterbatch") {
            statusText = "Setting water across the complete river cross-section: " + op.waterTiles.length + " tiles.";
            riverWorkUpdate("Building river","Setting water: "+op.waterTiles.length+" tiles");
            if (index === 0 || index % 10 === 0) refreshWindow();
            waterStartedAt = Date.now();
            applyWaterBatch(op, function (result) {
                waterCompletedAt = Date.now();
                waterDirectTileCount = result.directCount || 0;
                waterFallbackActionCount = result.fallbackCount || 0;
                if (!result.success) {
                    generationInProgress = false;
                    statusText = "Generation stopped while setting water" +
                        (result.tile ? " at tile " + result.tile.x + "," + result.tile.y : "") +
                        (result.error ? ": " + result.error : ".");
                    addDiagnostic(statusText + " Completed generation steps: " + index + "/" + operations.length, true);
                    addDiagnostic(getPerformanceSummary(index), true);
                    refreshWindow();
                    if(completedCallback)completedCallback(false);else riverWorkClose();
                    return;
                }
                index++;
                context.setTimeout(runNextAction, 1);
            });
            return;
        }
        if (op.ring && tileChanged) {
            statusText = "Generating bank ring " + op.ring + ": tile " + op.tileX + "," + op.tileY +
                " | action " + (index + 1) + " of " + operations.length + ".";
        } else if (!op.ring) {
            statusText = "Lowering riverbed: action " + (index + 1) + " of " + operations.length + ".";
        }
        if(index===0||index%10===0)riverWorkUpdate("Building river","Terrain actions: "+index+" / "+operations.length);
        // Redraw the window periodically, not on every tile transition.
        if (index === 0 || index % 10 === 0) refreshWindow();

        var completed = false;
        var timeout = context.setTimeout(function () {
            if (completed) return;
            completed = true;
            generationInProgress = false;
            var location = op.action === "watersetheight"
                ? (" while setting water at tile " + op.tileX + "," + op.tileY)
                : (op.ring ? (" at ring " + op.ring + " tile " + op.tileX + "," + op.tileY) : " in the riverbed");
            statusText = "Generation stopped: OpenRCT2 did not respond" + location + ". Inspect the partially changed terrain.";
            addDiagnostic(statusText + " Completed actions: " + index + "/" + operations.length, true);
            addDiagnostic(getPerformanceSummary(index), true);
            refreshWindow();
            if(completedCallback)completedCallback(false);else riverWorkClose();
        }, 10000);

        try {
            var actionArgs = op.action === "watersetheight"
                ? { x: op.tileX * TILE_SIZE + 16, y: op.tileY * TILE_SIZE + 16, height: op.waterHeight }
                : makeLandActionArgs(op.group, op.selectionType);
            executeAction(op.action || "landlower", actionArgs, function (result) {
                if (completed) return;
                completed = true;
                context.clearTimeout(timeout);
                if (!isActionSuccessful(result || {})) {
                    generationInProgress = false;
                    var where = op.action === "watersetheight"
                        ? ("water tile " + op.tileX + "," + op.tileY)
                        : (op.ring ? ("ring " + op.ring + " tile " + op.tileX + "," + op.tileY) :
                            ("riverbed tile group " + op.group.x1 + "," + op.group.y1));
                    statusText = "Generation stopped at " + where +
                        (result.errorMessage ? ": " + result.errorMessage : ".");
                    addDiagnostic(statusText + " Action=" + (op.action || "landlower") +
                        ", selectionType=" + op.selectionType + ", completed actions=" + index + "/" + operations.length, true);
                    addDiagnostic(getPerformanceSummary(index), true);
                    refreshWindow();
                    if(completedCallback)completedCallback(false);else riverWorkClose();
                    return;
                }
                if(index===0||index===1||index===10){

                }
                index++;
                if (index === terrainActionCount) terrainCompletedAt = Date.now();
                context.setTimeout(runNextAction, 1);
            });
        } catch (err) {
            if (completed) return;
            completed = true;
            context.clearTimeout(timeout);
            generationInProgress = false;
            statusText = "Generation stopped: " + String(err);
            addDiagnostic(statusText + " Completed actions: " + index + "/" + operations.length, true);
            addDiagnostic(getPerformanceSummary(index), true);
            refreshWindow();
            if(completedCallback)completedCallback(false);else riverWorkClose();
        }
    }

    // The original operations and fallback remain intact until every surface
    // write has been committed and read back. Never mix partial direct writes
    // with GameActions if an error occurs.
    if(fastRiverCandidate&&fastRiverCandidate.profiles&&fastRiverCandidate.profiles.length){
        riverWorkUpdate('Building river','Applying accelerated shared-corner terrain profiles');
        rwbRiverFastApplyV09023(fastRiverCandidate,function(ok,changed,error,rollbackIncomplete){
            if(!ok){
                if(rollbackIncomplete){
                    generationInProgress=false;
                    statusText='Fast terrain operation stopped: rollback could not be verified. '+error;
                    addDiagnostic(statusText,true);refreshWindow();
                    if(completedCallback)completedCallback(false);else riverWorkClose();
                    return;
                }
                addDiagnostic('FAST ORDINARY RIVER: direct-write rollback verified; legacy GameActions resumed. '+error,true);
                runNextAction();return;
            }
            fastTerrainDirectCount=changed;
            fastTerrainAvoidedActions=terrainActionCount;
            operations=operations.filter(function(op){return op.action==='waterbatch';});
            terrainActionCount=0;
            terrainCompletedAt=Date.now();
            addDiagnostic('FAST ORDINARY RIVER v0.9023: '+fastRiverCandidate.profiles.length+
                ' selected tiles processed (changed='+changed+'); '+fastTerrainAvoidedActions+
                ' terrain GameActions avoided; equivalent shared-corner profiles verified. '+
                'Water uses the existing safe batch.',false);
            runNextAction();
        });
    }else runNextAction();
}

function openMainWindow() {
    var existing = ui.getWindow(WINDOW_CLASS);
    if (existing) {
        windowWasOpen = true;
        existing.bringToFront();
        refreshWindow();
        return;
    }

    var position = pendingWindowPosition;
    pendingWindowPosition = null;
    ui.openWindow({
        classification: WINDOW_CLASS,
        x: position ? position.x : undefined,
        y: position ? position.y : undefined,
        title: PLUGIN_NAME,
        width: 390,
        height: activeTab === "waterfall" ? 575 : (activeTab === "info" ? 314 : 791),
        // Palette 7 is the classic blue used by Scenery Manager.
        colours: [7, 7, 7],
        widgets: [
            // Draw the content frame first so the tab buttons sit visually on top
            // of its upper border, like tabs attached to a conventional tab panel.
            { type: "groupbox", x: 10, y: 52, width: 370,
                height: activeTab === "river" ? 672 : (activeTab === "waterfall" ? 470 : 201), text: "" },
            { type: "button", x: 18, y: 28, width: 114, height: 24,
                text: "River", isPressed: activeTab === "river", onClick: function () { switchTab("river"); } },
            { type: "button", x: 139, y: 28, width: 114, height: 24,
                text: "Waterfall", isPressed: activeTab === "waterfall", onClick: function () { switchTab("waterfall"); } },
            { type: "button", x: 260, y: 28, width: 110, height: 24,
                text: "Info", isPressed: activeTab === "info", onClick: function () { switchTab("info"); } }
        ].concat(activeTab === "river" ? [
            { type:"groupbox",x:16,y:65,width:358,height:120,text:"River/Waterfall Properties" },
            { type:"label",x:22,y:88,width:90,height:16,text:"Bed Width:" },
            { type:"dropdown",x:108,y:85,width:84,height:20,
                items:["1 tile","2 tiles","3 tiles","4 tiles","5 tiles","6 tiles","8 tiles","10 tiles"],
                selectedIndex:[1,2,3,4,5,6,8,10].indexOf(riverWidth),
                onChange:function(i){riverWidth=[1,2,3,4,5,6,8,10][i]||4;riverHighlightCache=null;invalidateRiverAnalysis();refreshPathPreview();refreshWindow();} },
            { type:"label",x:206,y:88,width:52,height:16,text:"Depth:" },
            { type:"dropdown",x:258,y:85,width:105,height:20,
                items:["1 level","2 levels","3 levels","4 levels","5 levels","6 levels","8 levels"],
                selectedIndex:[1,2,3,4,5,6,8].indexOf(riverDepth),
                onChange:function(i){riverDepth=[1,2,3,4,5,6,8][i]||2;if(waterLevel>riverDepth)waterLevel=riverDepth;riverHighlightCache=null;invalidateRiverAnalysis();refreshPathPreview();refreshWindow();} },
            { type:"label",x:22,y:117,width:83,height:16,text:"Water Level:" },
            { type:"dropdown",name:"waterLevelDropdown",x:108,y:114,width:84,height:20,
                items:getWaterLevelItems(),selectedIndex:Math.max(0,waterLevel-1),isDisabled:false,
                onChange:function(i){waterLevel=Math.min(riverDepth,i+1);refreshWindow();} },
            { type:"label",x:22,y:146,width:341,height:17,
                text:"Total River Width: "+getCalculatedTotalWidth()+" tiles" },
            { type:"checkbox",name:"waterfallChurnOption",x:22,y:164,width:290,height:18,
                text:"Add waterfall churn",isChecked:waterfallChurnEnabled,
                onChange:function(checked){
                    waterfallChurnEnabled=!!checked;
                    log("Waterfall churn "+(checked?"enabled":"disabled")+".");
                } },


            { type:"groupbox",x:16,y:186,width:358,height:159,text:"River Creation" },
            { type:"button",x:46,y:206,width:180,height:28,text:"Select River Path",onClick:startDrawingTool },
            { type:"button",x:233,y:206,width:62,height:28,text:"Undo Last",onClick:undoPoint },
            { type:"button",x:301,y:206,width:64,height:28,text:"Clear All",onClick:clearPath },
            { type:"button",name:"generateButton",x:46,y:250,width:180,height:28,
                text:"Build River",isDisabled:riverPoints.length<2,
                onClick:riverBuildWithFeedback },
            { type:"button",x:233,y:250,width:132,height:28,text:"Analysis Report",
                onClick:function(){showDiagnosticText("River Terrain Analysis",riverAnalysisReport);} },
            { type:"button",x:233,y:294,width:132,height:28,text:"Construction Report",
                onClick:showRiverConstructionReport },
            { type:"button",x:46,y:324,width:152,height:18,text:"Save Test Data",onClick:saveRiverTestSelection },
            { type:"button",x:205,y:324,width:160,height:18,text:"Load Test Data",onClick:showLoadRiverTestData },

            { type:"groupbox",x:16,y:354,width:175,height:116,text:"River Bank Type" },
            { type:"checkbox",name:"gentleSlopeOption",x:22,y:374,width:158,height:16,
                text:"Gentle Slope",isChecked:selectedBankType==="gentle_slope",
                onChange:function(c){if(c)selectBankType("gentle_slope");else refreshWindow();} },
            { type:"checkbox",name:"riverwalkOption",x:22,y:397,width:158,height:16,
                text:"Riverwalk",isChecked:selectedBankType==="riverwalk",
                onChange:function(c){if(c)selectBankType("riverwalk");else refreshWindow();} },
            { type:"checkbox",name:"bankCliffsOption",x:22,y:420,width:158,height:16,
                text:"Cliffs",isChecked:selectedBankType==="cliffs",
                onChange:function(c){if(c)selectBankType("cliffs");else refreshWindow();} },
            { type:"checkbox",name:"beachOption",x:22,y:443,width:158,height:16,
                text:"Beach",isChecked:selectedBankType==="beach",
                onChange:function(c){if(c)selectBankType("beach");else refreshWindow();} },
            { type:"groupbox",x:199,y:354,width:175,height:133,text:"Landscaping" },
            { type:"checkbox",name:"lushVegetationOption",x:207,y:374,width:158,height:16,
                text:"Lush Vegetation",isChecked:landscapingOptions.lushVegetation,
                onChange:function(c){setLandscapingOption("lushVegetation",c);} },
            { type:"checkbox",name:"rockyShoreOption",x:207,y:397,width:158,height:16,
                text:"Rocky Shore",isChecked:landscapingOptions.rockyShore,
                onChange:function(c){setLandscapingOption("rockyShore",c);} },
            { type:"checkbox",name:"pathwaysWallsOption",x:207,y:420,width:158,height:16,
                text:"Pathways and Walls",isChecked:landscapingOptions.pathwaysWalls,
                onChange:function(c){setLandscapingOption("pathwaysWalls",c);} },
            { type:"checkbox",name:"sandyShoreOption",x:207,y:443,width:158,height:16,
                text:"Sandy Shore",isChecked:landscapingOptions.sandyShore,
                onChange:function(c){setLandscapingOption("sandyShore",c);} },
            { type:"checkbox",name:"cliffsOption",x:207,y:466,width:158,height:16,
                text:"Cliffs",isChecked:landscapingOptions.cliffs,
                onChange:function(c){setLandscapingOption("cliffs",c);} },
            { type:"groupbox",x:16,y:500,width:358,height:70,text:"Status" },
            { type:"label",name:"statusLabel",x:22,y:523,width:342,height:40,text:statusText },
            { type:"groupbox",x:16,y:579,width:358,height:130,text:"Diagnostics" },
            { type:"label",name:"diagnosticLogLabel",x:22,y:601,width:342,height:43,
                text:"No diagnostic entries yet." },
            { type:"button",x:22,y:650,width:82,height:25,text:"View Log",
                onClick:function(){riverLogPage=0;riverShowLogPage();} },
            { type:"button",x:109,y:650,width:82,height:25,text:"Save Log",
                onClick:riverSaveLogSnapshot },
            { type:"button",x:196,y:650,width:82,height:25,text:"Error",
                onClick:function(){showDiagnosticText("Last Diagnostic Error",lastDiagnosticError);} },
            { type:"button",x:283,y:650,width:82,height:25,text:"Clear Log",onClick:clearDiagnosticLog },
            { type:"button",x:22,y:678,width:168,height:23,text:"Previous Log Page",onClick:riverPreviousLogPage },
            { type:"button",x:197,y:678,width:168,height:23,text:"Next Log Page",onClick:riverNextLogPage }
            ] : activeTab === "waterfall" ? [

            { type: "groupbox", x: 16, y: 78, width: 358, height: 156, text: "Waterfall" },
            { type: "label", name: "wfStep1", x: 22, y: 109, width: 20, height: 20,
                text: waterfallWorkflowMark(waterfallSelectionResult) },
            { type: "button", x: 46, y: 102, width: 180, height: 28,
                text: WATERFALL_UI.select, onClick: startWaterfallSelectionTool },
            { type: "label", x: 232, y: 88, width: 130, height: 15, text: "Selection Grid" },
            { type: "dropdown", x: 232, y: 106, width: 130, height: 24,
                items: ["1 x 1", "2 x 2", "3 x 3"],
                selectedIndex: waterfallBrushSize - 1,
                onChange: function(index) {
                    waterfallBrushSize=index+1;
                    if(waterfallLinePoints.length)applyWaterfallHighlight();
                    refreshWindow();
                } },
            { type: "label", name: "wfStep2", x: 22, y: 154, width: 20, height: 20,
                text: waterfallWorkflowMark(waterfallValidationResult) },
            { type: "button", name: "wfValidateButton", x: 46, y: 147, width: 180, height: 28,
                isDisabled: waterfallLinePoints.length<2, text: WATERFALL_UI.validate, onClick: waterfallValidateSelection },
            { type: "label", name: "wfStep3", x: 22, y: 199, width: 20, height: 20,
                text: waterfallWorkflowMark(waterfallConstructionResult) },
            { type: "button", name: "wfBuildButton", x: 46, y: 192, width: 180, height: 28,
                isDisabled: waterfallValidationResult!==true, text: WATERFALL_UI.build, onClick: waterfallBuildWindow },

            { type: "groupbox", x: 16, y: 249, width: 358, height: 79, text: "Status" },
            { type: "label", name: "waterfallStatusLabel", x: 22, y: 270,
                width: 344, height: 49, text: statusText },

            { type: "groupbox", x: 16, y: 337, width: 358, height: 132, text: "Preview and Diagnostics" },
            { type: "label", x: 22, y: 361, width: 78, height: 20, text: "Preview:" },
            { type: "dropdown", x: 101, y: 358, width: 265, height: 23,
                items: ["Original guide", "Proposed drops", "Proposed pools"],
                selectedIndex: steppedPreviewMode==="drops"?1:(steppedPreviewMode==="pools"?2:0),
                onChange: function(index){
                    steppedPreviewMode=["guide","drops","pools"][index];
                    applyWaterfallHighlight();refreshWindow();
                } },
            { type: "button", x: 22, y: 392, width: 166, height: 26,
                text: "Analysis Report", onClick: copyWaterfallPlan },
            { type: "button", x: 198, y: 424, width: 168, height: 26,
                text: "Construction Report", onClick: waterfallShowConstructionReport },
            { type: "button", x: 22, y: 428, width: 166, height: 26,
                text: "Copy Full Log", onClick: function(){waterfallLogPage=0;waterfallShowLogPage();} },
            { type: "button", x: 198, y: 460, width: 80, height: 26,
                text: "Prev Page", onClick: waterfallPreviousLogPage },
            { type: "button", x: 284, y: 460, width: 82, height: 26,
                text: "Next Page", onClick: waterfallNextLogPage }

            ] : [

            { type: "groupbox", x: 16, y: 66, width: 358, height: 76, text: "Plugin Information" },
            { type: "label", x: 20, y: 88, width: 350, height: 18, text: PLUGIN_NAME },
            { type: "label", x: 20, y: 108, width: 350, height: 22, text: "Version: " + PLUGIN_VERSION },
            { type: "groupbox", x: 16, y: 152, width: 358, height: 94, text: "Release Notes" },
            { type: "label", x: 20, y: 174, width: 350, height: 62,
                text: "v" + PLUGIN_VERSION + ": Smooth short dry bank tongues at lower river-to-waterway junctions with a coordinated graded shoreline and no changes to original lake water. Preserves approved multi-drop waterfall pool geometry and the single-drop fix.\nv0.9042: Automatic hybrid construction without the confirmation popup. Restores eight lower-mouth water cells. Hilly-waterfall drop-count planning favors supported banks and protects the single-drop upper approach.\nv0.9030: Physical-corner-aware overlap finishing reconciles prior-river terrain and adjacent dry banks together, with approval for any outside-highlight edits. Corrects the 180-degree diagnostic mismatch and checks true shared-edge orientations before commits. Water levels and cliff waterfall faces remain protected.\nv0.9029: Approved bridge/shoreline edits and independent final audit.\nv0.9028: Same-level overlapping rivers may offer a small, previewed water bridge beyond the selection; explicit user approval required. An approved connected bank-and-riverbed mesh regrades the full junction together; cliff edges protected. Existing water levels and cliff waterfall faces protected.\nv0.9025: Direct wet-to-wet sheer cliffs now create scenery-only waterfall candidates even when no painted slopes exist. Does not alter river terrain, water levels or fast-path behavior.\nv0.9024: Completed river selections clear after building; path/test-case data remains.\nv0.9023: Accelerated ordinary river terrain: validated surface-only sections use direct shared-corner profiles with atomic rollback/fallback. Waterfalls, lake joins and legacy action path unchanged.\nv0.9022: The final waterfall result is displayed briefly in the Working window, then closes automatically. No extra completion dialog or Close button; construction geometry unchanged.\nv0.9021: Cooperative enclosed-terrain preparation with short redraw-friendly slices.\nv0.9020: Working, spillover and waterfall dialogs open beside (not over) the main Builder window, using available screen space; manually moved wizard positions are retained. Terrain/construction unchanged.\nv0.9019: Stable dialog placement: Working, spillover decisions, and waterfall wizard use the main Builder window as their position anchor. Transient child windows can no longer move later status windows to the upper-left; terrain and construction behavior unchanged.\nv0.9018: Construction now acknowledges waterfall build clicks immediately with a Working window, live stage updates, and redraw yields during slope checks and terrain actions; terrain/water/scenery geometry unchanged.\nv0.9017: Shore-anchored waterfalls use even terrain base heights only; matched to the standard 16-Z land grid. Waterline tips stay submerged; original lake levels, waterfall placement, and selected-footprint safeguards preserved.\nv0.9016: Coordinated, strictly guarded final underwater/shoreline corner alignment. Applied after all waterfall lowering; legal slopes only; no worse non-waterfall shared edges; existing lake water and selected footprint preserved.\nv0.9015: Guarded wet waterline-tip repair at waterfall lip; no lake water edits, no dry-bank expansion.\nv0.9014: River joins stop at a narrow actual-lake shoreline lip, not a stale saved waterfall zone. Shore-anchored singular falls use the real lake elevations and require complete source-fed wet connections; downstream crests remain submerged. No changes outside the selected corridor; other waterfall styles preserved. Offline checks pass; OpenRCT2 visual test still required.\nv0.9005: RJTC03 bank batching corner-action fix (confirmed).\nv0.9004: Experimental waterway union.\nv0.9000: Working-status phase updates and timing diagnostics; terrain algorithms unchanged from v0.899.\nv0.899: Experimental bounded coordinated dry shoreline patches; rollback v0.867. Bounded lake-mouth dry shoulder repair: prefiltered 48-tile limit, 1500ms budget, checkpoints and exception isolation; v0.890 fallback. preserve original water and riverbeds.\nv0.889: Diagnostic-only full shoreline and bank topology trace. Terrain identical to v0.887; no v0.888 seam edits.\nv0.887: Narrow mouth blend protecting constructed river and wet lake interiors.\nv0.885: Diagnostic trace of tile (49,64).\nv0.884: Expanded dry-bank shoreline transition with guarded wet/dry mesh solver.\nv0.882: Coordinated lake-mouth patches and shallow dry bank-lip alignment; preserve lake water levels.\nv0.881: Joint lake-bank terrain solver and edge audits.\nv0.878: Blend lake-to-river bank shoulders with paired dry/wet slopes, complete missed painted shoreline tiles; protect existing water levels and waterfall divides.\nv0.867: Plan connected underwater pool terrain across each complete same-water component.\nv0.863: Include enclosed bump cells just outside painted brush in riverbed construction, without extending into open hillsides.\nv0.862: Diagnostic bump trace and post-build audit.\nv0.861: Correct underwater slope orientation for all four neighbor directions; preserve connected-row planning.\nv0.859: Initial isolated middle-tile slope planning.\nv0.858: Mandatory water and conservative underwater seam adjustments.\nv0.853: Routed waterfall wavefronts support locally oriented faces at corners, perpendicular connections and zigzags; riverbanks can stop safely at sloped boundaries.\nv0.853: Preserve raised waterfall-source peninsulas during iterative bump planning; blend newly built underwater waterfall beds with same-level river mouths.\nv0.852: Correct script ownership check to restore river selection highlights.\nv0.851: Named test-load dropdown selection and diagnostic audit.\nv0.850: Post-plan iterative enclosed-bump preflight and ownership filtering for riverbed/banks.\nv0.849: Separates water corridor from outer bank, trims straight plans rather than rejecting edge overshoot; reports skipped-plan reasons.\nv0.848: Hard painted-footprint construction boundary, preflight and diagnostics; no automatic widening. Compact V-shaped slope lips use edge topology.\nv0.847: Full-mouth topology discovery for V/corner/offset connections; every tile-edge drop oriented independently; supplemental painted-path candidate detection; remove number labels.\nv0.846: Preserve full mouth width at bends; reject pinched routed outlets; prefer stable straight planner for aligned mouths.\nv0.843: Named saved test data.\nv0.842: Pool-edge placement refinement.\nv0.841: First drop anchored at upper river mouth; prefer two-tile intermediate pools; persistent waterfall test-case settings with editable overrides.\nv0.840: Source-fed waterfall face validation.\nv0.839: Height-unit audit and correction: 8-Z terrain steps vs. 16-Z water increments; safe waterfall construction preflight; Save Settings at bottom of main window.\nv0.838: Terrain-action height correction and failure lockout.\nv0.831: Accept painted slope components touching an upper and lower river.\nv0.830: On-demand diagnostic log snapshot, paged copy, reduced working-window trace; river geometry unchanged.\nv0.827: Simple persistent construction status and selection-processing notice; River Dimensions above River Creation.\nv0.823: Painted-bed enclosed landform detection and staged preparation progress.\nv0.822: Working status window; report dialogs on demand.\nv0.821: 2D painted riverbed regions; painted bed priority; bank clipping at elevation boundaries; footprint audit retained.\nv0.819: Merge connected same-elevation riverbeds across strokes before bank planning; preserve incremental highlighting and enclosed-landform normalization.\nv0.813: Exclude obstructed abutting edges without terrain edits; 3x3 default; diagnostics layout; clearance prerequisite.\nv0.81: Align intermediate pool footprints with both offset drops.\nv0.79: Verified abutting edges, pool width constraints, lower-drop base extension.\nv0.78: Experimental top-row waterfall scenery shift (-2 height units).\nv0.77: Construction reports, width options, scenery coverage, and UI cleanup.\nv0.76: Guided Waterfall UI, pool-width validation, direct-edge planning, top-anchored scenery.\nv0.73: Analysis-handler checkpoints and exception reporting.\nv0.72: Endpoint detection and Waterfall UI cleanup.\nv0.54\nRiver footprints now stop at sloped terrain instead of rejecting it.\nSloped tiles are excluded from riverbed and bank operations.\nBank expansion stops at slopes and cannot cross to another terrace.\nFlat terrain must still be level within each river area.\nv0.53: Tab layout polish and window-position preservation." }
        
            ]).concat([
                {type:"button",name:"saveUserSettingsButton",x:123,
                    y:activeTab==="river"?753:(activeTab==="waterfall"?567:274),
                    width:144,height:27,text:"Save Settings",onClick:saveUserSettings}
            ]),

    });
    windowWasOpen = true;
}

function monitorWindowClose() {
    if (!windowWasOpen) return;
    if (ui.getWindow(WINDOW_CLASS)) return;

    // The native window API does not expose a close callback in this plugin
    // interface, so detect closure and clean up on the next short interval.
    windowWasOpen = false;
    riverPoints = [];
    waterfallLinePoints = [];
    isDrawing = false;
    dragActive = false;
    isSelectingWaterfall = false;
    waterfallDragActive = false;
    lastValidDragMapCoords = null;
    lastWaterfallDragCoords = null;

    if (ui.tool && (ui.tool.id === TOOL_ID || ui.tool.id === WATERFALL_TOOL_ID)) {
        try { ui.tool.cancel(); } catch (err) { log("Could not cancel active map tool after window close: " + err); }
    }
    isSelectingWaterfall = false;
    waterfallDragActive = false;
    restoreOriginalTileSelection();
    // v0.9040: Experimental skipped-waterfall previews were deliberately left
    // on screen after construction for inspection. Once the main window is
    // closed they belong to the plugin, not to the user's map selection.
    // Remove ONLY the matching preview, never an unrelated user selection.
    if(rwbTC05PartialSessionV09036){
        try{
            var currentTiles=ui.tileSelection.tiles||[],previewSet={},same=true;
            for(var q=0;q<rwbTC05BlockedHighlightV09036.length;q++){
                var a=rwbTC05BlockedHighlightV09036[q];previewSet[(a.x*TILE_SIZE)+','+(a.y*TILE_SIZE)]=true;
            }
            if(!currentTiles.length)same=false;
            for(q=0;q<currentTiles.length&&same;q++){
                if(!previewSet[currentTiles[q].x+','+currentTiles[q].y])same=false;
            }
            if(same){ui.tileSelection.range=null;ui.tileSelection.tiles=[];
                log('WATERFALL PREVIEW CLEANUP: removed skipped-waterfall highlight on plugin close.');}
        }catch(e){log('WATERFALL PREVIEW CLEANUP: '+String(e));}
        rwbTC05BlockedHighlightV09036=[];
        rwbTC05PartialSessionV09036=false;
    }
}

registerPlugin({
    name: PLUGIN_NAME,
    version: PLUGIN_VERSION,
    authors: ["OpenAI"],
    type: "local",
    licence: "MIT",
    targetApiVersion: 114,
    main: function () {
        if (typeof ui === "undefined") return;
        loadUserSettings();
        ui.registerMenuItem(PLUGIN_NAME, function () {
            openMainWindow();
        });
        context.setInterval(monitorWindowClose, 250);
        log("Loaded v" + PLUGIN_VERSION + ". Open it from the Map menu.");
    }
});
