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
 * River & Waterfall Builder (development build v0.867)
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
var PLUGIN_VERSION = "0.867";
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
var riverWorkWindowClass="rwb-working";
var riverWorkActive=false,riverWorkPhase="";
function riverWorkShow(phase){
    riverWorkActive=true;riverWorkPhase=phase;
    var existing=ui.getWindow(riverWorkWindowClass);
    if(existing)existing.close();
    ui.openWindow({classification:riverWorkWindowClass,title:"River & Waterfall Builder — Working",
        width:350,height:104,colours:[7,7,7],
        onClose:function(){
            if(riverWorkActive) addDiagnostic("Working window closed before operation finished (phase: "+riverWorkPhase+")",true);
        },
        widgets:[
            {type:"label",name:"workTitle",x:14,y:28,width:320,height:17,text:phase},
            {type:"label",name:"workDetail",x:14,y:51,width:320,height:17,text:"Preparing..."}
        ]});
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
    var w=ui.getWindow(riverWorkWindowClass);if(w)w.close();
}
// Existing construction code calls these milestone helpers. They update
// the two existing labels without timers, extra windows or recreation.
function riverWorkAddLine(line){riverWorkUpdate(null,line);}
function riverWorkBeginStages(total,description){riverWorkUpdate(null,description);}
function riverWorkAdvance(description){riverWorkUpdate(null,description);}
function riverAnalyzeWithFeedback(){
    if(riverWorkActive)return;
    riverWorkShow("Analyzing terrain...");
    context.setTimeout(function(){
        try{riverWorkUpdate("Analyzing terrain...","Reading terrain and path elevations");analyzeRiverTerrain();}
        catch(e){statusText="Terrain analysis failed: "+String(e);addDiagnostic(statusText,true);refreshWindow();}
        finally{riverWorkClose();}
    },30);
}
function riverBuildWithFeedback(){
    if(riverWorkActive||generationInProgress||terrainBuildQueue||riverSpillWizardBusy)return;
    if(riverPoints.length<2){statusText="Select a river path before building.";refreshWindow();return;}
    riverWorkShow("Step 1: Analyzing terrain...");
    context.setTimeout(function(){
        try{
            riverWorkUpdate("Step 1: Analyzing terrain...","Reading terrain and path elevations");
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
        riverWorkUpdate("Step 2: Building river...","Detecting enclosed terrain...");
        riverWorkBeginStages(5,"Detecting enclosed terrain...");
        context.setTimeout(function(){
            var bumps;
            try{bumps=findEnclosedRiverBumps();riverWorkAdvance("Checking painted riverbed for raised terrain...");}
            catch(e){riverWorkFail(e);return;}
            context.setTimeout(function(){
                try{bumps=bumps.concat(findPaintedEnclosedRiverBumps(bumps));riverWorkAdvance("Normalizing enclosed terrain...");}
                catch(e){riverWorkFail(e);return;}
                context.setTimeout(function(){try{riverBuildFromWorkflow(bumps);}catch(e){riverWorkFail(e);}},30);
            },30);
        },100);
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
        if(riverIsOwnedSurface(s)&&s.slope===0)eligible[key]={x:t.x,y:t.y,z:s.baseHeight};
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
    log('BRANCH PREFLIGHT: '+painted.length+' painted bed tiles; '+groups.length+
        ' connected flat-elevation bed regions. Painted bed takes priority over banks.');
    // Planning uses the complete painted-bed exclusion mask, so a bank can
    // never overwrite a tile selected as riverbed (even across elevations).
    var accepted=[];
    for(i=0;i<groups.length;i++){
        var g=groups[i];
        if(g.tiles.length<2){skipped.push('region '+(i+1)+': isolated single flat tile');continue;}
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
function detectRiverWaterfallCandidates(sections){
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
        if(!preview.length)guide.forEach(function(pt){if(!constructed[k(pt.x,pt.y)])preview.push(pt);});
        var c={tiles:preview,guideTiles:guide,upper:upper,lower:lower,
            upperContact:upperContact,lowerContact:lowerContact,geometry:geometry,
            source:origin};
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
    function build(shift){
        var zone={},byZone=[],byZoneFaces=[],byZoneNonFaces=[];
        for(var i=1;i<=steps;i++){byZone[i]=[];byZoneFaces[i]=[];byZoneNonFaces[i]=[];}
        channelCells.forEach(function(pt){
            var id=key(pt.x,pt.y),fraction=dU[id]/(dU[id]+dL[id]);
            var stage=steps===1?1:Math.min(steps,1+Math.floor(Math.max(0,Math.min(0.999999,fraction+shift))*steps));
            // Hard mouth constraints: ALL upper boundary tiles must fall at
            // the first lip; ALL lower boundary tiles must reach lower water.
            // The first water tile is never the stopping condition.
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
    var result=null,errors=[];
    [0,-0.08,0.08,-0.15,0.15].forEach(function(shift){
        if(result)return;
        var proposed=build(shift);
        if(proposed.error)errors.push(proposed.error);else result=proposed;
    });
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
                    plan.topologyWater[prior]+offset===upperZ:
                    (st.index===1&&actual&&actual.waterHeight===upperZ);
                if(!fed){plan.valid=false;plan.warnings.push('Missing topological water source at '+
                    pt.x+','+pt.y+' edge '+pt.edges[d]+' drop '+st.index);return;}
                edges++;
            }
        }
    }
    if(!checked||!edges){plan.valid=false;plan.warnings.push('Topology contains no valid falling-water edges.');return;}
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
    var c=riverWaterfallCandidates[waterfallWizardIndex],p=waterfallPlanCandidate(c);
    if(p&&!p.valid){
        var directlyAdjacent=waterfallPlanWetEdgeCandidate(c);
        if(directlyAdjacent)p=directlyAdjacent;
    }
    // v0.857: A cliff already carrying upper and lower river water needs
    // falling-water scenery, not an excavated side channel. The older routed
    // proposal can cover a large dry peninsula for just one face. Prefer the
    // real wet boundary only when it provides at least as many falling edges
    // as the excavation proposal; otherwise retain the original proposal.
    if(p&&p.valid&&!p.directWet&&p.routed&&p.allTiles.length){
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
    var waterOffset=(waterLevel-riverDepth)*16;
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
        var source=waterfallPreviewMode==='drops'?p.dropTiles:waterfallPreviewMode==='pools'?p.poolTiles:p.allTiles;
        for(var j=0;j<source.length;j++)tiles.push({x:source[j].x*TILE_SIZE,y:source[j].y*TILE_SIZE});
    }
    ui.tileSelection.range=null;ui.tileSelection.tiles=tiles;
}
function waterfallWizardSetSteps(delta){
    var st=waterfallWizardSelections[waterfallWizardIndex],p=waterfallWizardPlan();
    st.steps=Math.max(1,Math.min(p.maxSteps,(st.steps||p.steps)+delta));
    waterfallPreviewOpen();
}
function waterfallWizardLog(){
    var c=riverWaterfallCandidates[waterfallWizardIndex],p=waterfallWizardPlan();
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
    if(waterfallWizardBusy)return;
    waterfallWizardSelections[waterfallWizardIndex].state=state;
    waterfallTestCaseActive=true;
    if(state==='skipped'){var sc=riverWaterfallCandidates[waterfallWizardIndex],sp=sc&&sc.stepPlan;
        log('WATERFALL SKIP DETAIL #'+(waterfallWizardIndex+1)+': '+(sp&&!sp.valid?sp.warnings.join(' | '):'User chose Skip on valid layout'));}
    log('WATERFALL '+(waterfallWizardIndex+1)+' '+state.toUpperCase());
    waterfallWizardIndex++;
    waterfallPreviewOpen();
}
function waterfallPreviewOpen(){
    var existing=ui.getWindow(waterfallPreviewWindowClass);
    var oldX=existing?existing.x:null,oldY=existing?existing.y:null;
    if(existing)existing.close();
    if(waterfallWizardIndex>=riverWaterfallCandidates.length){
        ui.tileSelection.range=null;ui.tileSelection.tiles=[];
        var count=waterfallWizardSelections.filter(function(s){return s.state==='built';}).length;
        var skipped=waterfallWizardSelections.filter(function(s){return s.state==='skipped';}).length;
        var finalArgs={classification:waterfallPreviewWindowClass,title:'Waterfall Construction Complete',width:385,height:129,colours:[7,7,7],widgets:[
            {type:'label',x:15,y:25,width:355,height:20,text:count+' built, '+skipped+' skipped; '+riverWaterfallCandidates.length+' total.'},
            {type:'label',x:15,y:51,width:355,height:20,text:'Construction details are in the diagnostic log.'},
            {type:'button',x:125,y:82,width:132,height:25,text:'Close',onClick:function(){var w=ui.getWindow(waterfallPreviewWindowClass);if(w)w.close();}}
        ]};
        if(oldX!==null&&oldY!==null){finalArgs.x=oldX;finalArgs.y=oldY;}
        ui.openWindow(finalArgs);return;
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
            {type:'button',x:24,y:132,width:100,height:24,text:'Fewer drops',isDisabled:waterfallWizardBusy||p.steps<=1,onClick:function(){waterfallWizardSetSteps(-1);}},
            {type:'button',x:135,y:132,width:103,height:24,text:'More drops',isDisabled:waterfallWizardBusy||p.steps>=p.maxSteps,onClick:function(){waterfallWizardSetSteps(1);}},
            {type:'button',x:250,y:132,width:119,height:24,text:'Auto / max',isDisabled:waterfallWizardBusy,onClick:function(){st.steps=0;waterfallPreviewOpen();}},
            {type:'label',x:24,y:169,width:105,height:17,text:'Pool width:'},
            {type:'dropdown',x:137,y:164,width:231,height:24,items:['Natural','Wider (+1 tile/side)','Wider (+2 tiles/side)'],selectedIndex:st.poolExtra,isDisabled:waterfallWizardBusy,
                onChange:function(index){st.poolExtra=index;waterfallPreviewOpen();}},
            {type:'label',x:14,y:215,width:375,height:18,text:p.valid?'Highlight: All = entire channel; Drops = falling faces; Pools = still water':'Cannot build: '+(p.warnings[0]||'invalid geometry')},
            {type:'button',x:24,y:236,width:105,height:24,text:'All',isPressed:waterfallPreviewMode==='all',onClick:function(){waterfallPreviewMode='all';waterfallPreviewOpen();}},
            {type:'button',x:144,y:236,width:105,height:24,text:'Drops',isPressed:waterfallPreviewMode==='drops',onClick:function(){waterfallPreviewMode='drops';waterfallPreviewOpen();}},
            {type:'button',x:264,y:236,width:105,height:24,text:'Pools',isPressed:waterfallPreviewMode==='pools',onClick:function(){waterfallPreviewMode='pools';waterfallPreviewOpen();}},
            {type:'button',x:24,y:267,width:344,height:22,text:'Save waterfall settings to test case',onClick:function(){
                if(generationInProgress||waterfallWizardBusy)return;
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
            {type:'button',x:15,y:266,width:119,height:24,text:'Skip this one',isDisabled:waterfallWizardBusy,onClick:function(){waterfallWizardNext('skipped');}},
            {type:'button',x:150,y:266,width:224,height:24,text:waterfallWizardBusy?'Building...':(waterfallTerrainFaultLocked?'Build locked':'Build waterfall & next'),isDisabled:waterfallWizardBusy||waterfallTerrainFaultLocked||!p.valid,onClick:waterfallWizardBuild}
        ]};
    // Add the controls below without resetting user-moved position.
    uiArgs.height=359;
    uiArgs.widgets[uiArgs.widgets.length-2].y=321;
    uiArgs.widgets[uiArgs.widgets.length-1].y=321;
    if(oldX!==null&&oldY!==null){uiArgs.x=oldX;uiArgs.y=oldY;}
    ui.openWindow(uiArgs);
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
function waterfallPlanPoolCornerTransitions(changed, authorized) {
    // v0.867: Solve one complete same-water pool domain at a time. No
    // special 16/15/14 seed and no patch radius. Dry land, drops, and the
    // existing unmodified river are fixed; only already-approved terrain
    // construction cells may be changed. Plan before landsetheight executes.
    var t0=Date.now(),dirs=[[-1,0],[1,0],[0,-1],[0,1]];
    // Corner indices follow the OpenRCT2 slope bits 2,4,8,1.
    var bits=[2,4,8,1];
    var edges=[{a:[0,3],b:[1,2]}, {a:[1,2],b:[0,3]},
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
            if(flat>=2&&flat<wetBase&&flat<=254)
                out.push({base:flat,slope:0,penalty:5.5+mouthPenalty});
        }
        for(var delta=-2;delta<=1;delta++){
            var base=h+delta;
            if(base<2||base>254||base>=wetBase)continue;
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

function waterfallWizardBuild(){
    if(waterfallTerrainFaultLocked){
        statusText='Waterfall construction LOCKED after a terrain fault. Reload the original park and plugin.';
        log('WATERFALL BUILD BLOCKED: prior terrain fault. Reload original park and plugin.');refreshWindow();return;
    }
    if(waterfallWizardBusy||waterfallBuildBusy||generationInProgress)return;
    var c=riverWaterfallCandidates[waterfallWizardIndex],p=waterfallWizardPlan();
    waterfallWizardLog();
    if(p&&p.directWet)log('WATERFALL DIRECT SPILLOVER: existing wet cliff edge, scenery only; no terrain or water modifications planned.');
    if(!p||!p.valid){statusText='Waterfall layout invalid; no changes made.';refreshWindow();return;}
    if(p.directWet&&p.rows.length){statusText='Unsafe wet-edge plan; no changes made.';refreshWindow();return;}
    
    if(typeof network!=='undefined'&&network.mode!=='none'){
        statusText='Waterfall build requires single-player mode.';refreshWindow();return;
    }
    if(typeof cheats==='undefined'||cheats.disableClearanceChecks!==true){
        statusText='Enable Disable Clearance Checks in OpenRCT2 Cheats first.';
        log('WATERFALL BUILD BLOCKED: Disable Clearance Checks is required.');refreshWindow();return;
    }
    var obj=waterfallResolveObject();if(obj.error){statusText=obj.error;log('WATERFALL BUILD BLOCKED: '+obj.error);refreshWindow();return;}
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
        waterfallPlanPoolCornerTransitions(changed,authorized);
    }
    // Recheck against live water immediately before any terrain action.
    // A plan validated at preview time is not permission to build if the
    // river was subsequently edited.
    var feed=waterfallWizardPlan();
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
        waterfallTerrainFaultLocked=true;
        waterfallWizardBusy=false;waterfallBuildBusy=false;
        log('WATERFALL TERRAIN ERROR #'+(waterfallWizardIndex+1)+': '+message);
        log('WATERFALL SAFETY LOCK: '+terrainApplied.length+' terrain tiles may have changed. NO AUTOMATIC ROLLBACK: previous rollback caused additional damage. Reload original park and plugin before another construction test.');
        statusText='Waterfall stopped safely. Reload original park and plugin before retrying.';
        refreshWindow();waterfallPreviewOpen();
    }
    function terrainNext(n){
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
                    terrainNext(n+1);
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
                    waterfallWizardBusy=false;waterfallBuildBusy=false;
                    log('WATERFALL CORNER PREFLIGHT BLOCKED at '+candidate.x+','+candidate.y+
                        ': expected base='+candidate.newBase+' style=0x'+
                        candidate.newSlope.toString(16)+'; result='+JSON.stringify(result)+
                        '. No terrain changed.');
                    statusText='Waterfall slope preflight failed; no terrain changed. See log.';
                    refreshWindow();waterfallPreviewOpen();return;
                }
                cornerPreflightNext(index+1);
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
    // Reuse the proven wall placement path, one action at a time.
    var placed=0,already=0,failed=0;
    log('WATERFALL BUILD START #'+(waterfallWizardIndex+1)+': '+changed.length+' new water/terrain tiles, '+
        waterfallFaceCount+' face tiles, '+jobs.length+' wall jobs.');
    statusText='Building waterfall '+(waterfallWizardIndex+1)+' of '+riverWaterfallCandidates.length+'...';refreshWindow();
    function finish(){
        waterfallWizardBusy=false;waterfallBuildBusy=false;
        var msg='WATERFALL BUILD END #'+(waterfallWizardIndex+1)+': terrain/water='+changed.length+
            ', walls='+placed+', existing='+already+', failed='+failed;
        log(msg);
        waterfallConstructionReport=msg;
        if(failed>0){
            statusText='Waterfall partially built: '+failed+' scenery failures. See diagnostic log.';
            refreshWindow();waterfallPreviewOpen();return;
        }
        waterfallWizardNext('built');
        statusText='Waterfall constructed; choose the next waterfall.';refreshWindow();
    }
    function next(n){
        if(n>=jobs.length){finish();return;}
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
        if(win){internalClose=true;win.close();internalClose=false;}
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
        ui.openWindow({classification:riverSpillWizardWindowClass,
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
        });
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
function riverBuildFromWorkflow(precomputedBumps){
    if(generationInProgress||terrainBuildQueue)return;
    if(!riverAnalysisReady||riverAnalysisSignature!==riverPathSignature()){
        statusText='Analyze the current path before building.';refreshWindow();return;
    }
    if(riverAnalysisFlat){riverWorkUpdate("Building river...","Preparing flat river section");generateRiver(null,function(){riverWorkClose();});return;}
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
    riverWorkAdvance("4/5: Grouping painted riverbeds (may take time)");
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
    riverWorkAdvance("5/5: Reviewing cliff-edge bank exceptions");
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
    if(!riverWorkActive)riverWorkShow("Step 2: Building river...");
    riverWorkAdvance("5/5: Auditing the construction plan");
    context.setTimeout(function(){
    riverAuditStart(plan,changedBumps);
    riverWorkAdvance("Preparation complete; constructing river");
    riverWorkUpdate("Building river...","Preparing terrain actions");
    log('ENCLOSED LANDFORM PREFLIGHT: '+(bumps.length+extraBumps)+' enclosed elevated tiles; '+changedBumps.length+' normalized for river construction. External hillsides remain untouched.');
    log('FLAT SECTION PREFLIGHT: '+plan.sections.length+' eligible; '+plan.skipped.length+' skipped. '+plan.skipped.join(' | '));
    if(!plan.sections.length){riverEnclosedBumpBedSupplement=[];statusText='No safe flat sections found. No terrain changed. See diagnostic log.';refreshWindow();riverWorkClose();return;}
    terrainBuildOriginalPath=riverPoints;
    terrainBuildQueue=plan.sections.slice();
    function next(){
        if(!terrainBuildQueue||!terrainBuildQueue.length){
            riverWorkAddLine("All river sections completed");
            riverBumpPostBuildAudit(changedBumps,restoredBumpDetails,constructedBed,bumpTracePainted);
            riverPoints=terrainBuildOriginalPath;
            terrainBuildQueue=null;terrainBuildOriginalPath=null;riverPaintedBedExclusions=null;riverEnclosedBumpBedSupplement=[];
            // Show only valid waterfall candidates after all river sections finish.
            detectRiverWaterfallCandidates(plan.sections);
            waterfallWizardOrder();
            showRiverWaterfallCandidateHighlight();
            context.setTimeout(function(){waterfallPreviewOpen();},100);
            invalidateRiverAnalysis();
            statusText='River complete; '+riverWaterfallCandidates.length+' waterfall candidate area(s) highlighted for inspection.';
            refreshWindow();riverWorkClose();return;
        }
        var section=terrainBuildQueue.shift();
        riverWorkUpdate("Building river...","Section "+(plan.sections.length-terrainBuildQueue.length)+" of "+plan.sections.length+" (Z="+(section.z*8)+")");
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
    if (!riverPoints.length) return;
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

function refreshPathPreview() {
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

function buildRiverTileList(widthOverride, includeSlopes) {
    var effectiveWidth = widthOverride === undefined ? riverWidth : widthOverride;
    var line = buildWorkingCentreline(effectiveWidth);
    var found = {};
    var result = [];
    if (line.length < 2) return result;
    var radius = effectiveWidth / 2;
    var minX = getMapSize().x;
    var minY = getMapSize().y;
    var maxX = 0;
    var maxY = 0;
    for (var i = 0; i < line.length; i++) {
        minX = Math.min(minX, Math.floor(line[i].x - radius - 1));
        minY = Math.min(minY, Math.floor(line[i].y - radius - 1));
        maxX = Math.max(maxX, Math.ceil(line[i].x + radius + 1));
        maxY = Math.max(maxY, Math.ceil(line[i].y + radius + 1));
    }
    minX = clamp(minX, MAP_EDGE_MARGIN, getMapSize().x - MAP_EDGE_MARGIN - 1);
    minY = clamp(minY, MAP_EDGE_MARGIN, getMapSize().y - MAP_EDGE_MARGIN - 1);
    maxX = clamp(maxX, MAP_EDGE_MARGIN, getMapSize().x - MAP_EDGE_MARGIN - 1);
    maxY = clamp(maxY, MAP_EDGE_MARGIN, getMapSize().y - MAP_EDGE_MARGIN - 1);
    for (var y = minY; y <= maxY; y++) {
        for (var x = minX; x <= maxX; x++) {
            var px = x + 0.5;
            var py = y + 0.5;
            var nearest = 999999;
            for (var j = 1; j < line.length; j++) {
                nearest = Math.min(nearest, distancePointToSegment(px, py,
                    line[j - 1].x, line[j - 1].y, line[j].x, line[j].y));
            }
            if (nearest < radius + 0.0001) {
                var key = x + "," + y;
                var surface = getSurface(x, y);
                // Sloped tiles are a hard boundary: they are never included in
                // the riverbed footprint or highlighted as river tiles.
                if (!found[key] && riverIsOwnedSurface(surface) && (includeSlopes || surface.slope === 0)) {
                    found[key] = true;
                    result.push({ x: x, y: y });
                }
            }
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
            if (riverLookup[key] || bankLookup[key] || (paintedBedExclusions && paintedBedExclusions[key])) continue;
            var bankSurface = getSurface(bx, by);
            // Sloped terrain marks the edge of this river's construction area.
            // Do not modify it and do not use it as a route into terrain beyond it.
            if (!riverIsOwnedSurface(bankSurface) || bankSurface.slope !== 0 ||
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
                        (paintedBedExclusions && paintedBedExclusions[nkey])) continue;
                    var outerSurface = getSurface(nx, ny);
                    if (!riverIsOwnedSurface(outerSurface)) continue;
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
                groupedTileCount: passCornerOperations.filter(function (op) {
                    return op.actionStep === groupedRect.meta.actionStep &&
                        op.selectionType === groupedRect.meta.selectionType &&
                        op.action === groupedRect.meta.action &&
                        op.category === groupedRect.meta.category &&
                        op.label === groupedRect.meta.label &&
                        op.tileX >= groupedRect.x1 && op.tileX <= groupedRect.x2 &&
                        op.tileY >= groupedRect.y1 && op.tileY <= groupedRect.y2;
                }).length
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
    var terrainActionCount = operations.length - waterBatchOperationCount;
    var terrainCompletedAt = terrainActionCount === 0 ? generationStartedAt : null;
    function getPerformanceSummary(completedActions) {
        var now = Date.now();
        var totalExecutionSeconds = Math.max(0, (now - generationStartedAt) / 1000);
        var terrainEnd = terrainCompletedAt === null ? now : terrainCompletedAt;
        var terrainExecutionSeconds = Math.max(0, (terrainEnd - generationStartedAt) / 1000);
        var averageActionMs = completedActions > 0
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
            if (!terrainBuildQueue) restoreOriginalTileSelection();
            statusText = generateWater
                ? "River, banks, and water generated successfully. Water Level: " + waterLevel + ". Total River Width: " + totalWidth + " tiles."
                : "Riverbed and all bank rings generated successfully. Total River Width: " + totalWidth + " tiles.";
            addDiagnostic("GENERATION COMPLETE: " + terrainActionCount + " terrain actions and " + waterBatchOperationCount +
                " water batch steps completed; all bank rings reach the original surrounding-ground height." +
                (generateWater ? " Water processed on " + waterTileCount + " river cross-section tiles at height " + waterHeight +
                    " (direct updates=" + waterDirectTileCount + ", fallback GameActions=" + waterFallbackActionCount + ")." : " No water was generated."), false);
            addDiagnostic(getPerformanceSummary(operations.length), false);
            refreshWindow();
            riverWorkAddLine("Section terrain and water complete");
            if (completedCallback) context.setTimeout(function(){completedCallback(true);}, 1);
            return;
        }

        if(index===0||index===1||index===10||index===50||index===100){

        }
        var op = operations[index];
        var tileChanged = (op.tileX !== undefined && op.tileY !== undefined);
        if (op.action === "waterbatch") {
            statusText = "Setting water across the complete river cross-section: " + op.waterTiles.length + " tiles.";
            riverWorkUpdate("Building river...","Setting water: "+op.waterTiles.length+" tiles");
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
        if(index===0||index%10===0)riverWorkUpdate("Building river...","Terrain actions: "+index+" / "+operations.length);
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

    runNextAction();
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
            { type:"groupbox",x:16,y:65,width:358,height:110,text:"River Dimensions" },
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
            { type: "button", x: 198, y: 392, width: 168, height: 26,
                text: "Construction Report", onClick: waterfallShowConstructionReport },
            { type: "button", x: 22, y: 428, width: 166, height: 26,
                text: "Copy Full Log", onClick: function(){waterfallLogPage=0;waterfallShowLogPage();} },
            { type: "button", x: 198, y: 428, width: 80, height: 26,
                text: "Prev Page", onClick: waterfallPreviousLogPage },
            { type: "button", x: 284, y: 428, width: 82, height: 26,
                text: "Next Page", onClick: waterfallNextLogPage }

            ] : [

            { type: "groupbox", x: 16, y: 66, width: 358, height: 76, text: "Plugin Information" },
            { type: "label", x: 20, y: 88, width: 350, height: 18, text: PLUGIN_NAME },
            { type: "label", x: 20, y: 108, width: 350, height: 22, text: "Version: " + PLUGIN_VERSION },
            { type: "groupbox", x: 16, y: 152, width: 358, height: 94, text: "Release Notes" },
            { type: "label", x: 20, y: 174, width: 350, height: 62,
                text: "v" + PLUGIN_VERSION + ": Plan connected underwater pool terrain across each complete same-water component, replacing isolated patches.\nv0.863: Include enclosed bump cells just outside painted brush in riverbed construction, without extending into open hillsides.\nv0.862: Diagnostic bump trace and post-build audit.\nv0.861: Correct underwater slope orientation for all four neighbor directions; preserve connected-row planning.\nv0.859: Initial isolated middle-tile slope planning.\nv0.858: Mandatory water and conservative underwater seam adjustments.\nv0.853: Routed waterfall wavefronts support locally oriented faces at corners, perpendicular connections and zigzags; riverbanks can stop safely at sloped boundaries.\nv0.853: Preserve raised waterfall-source peninsulas during iterative bump planning; blend newly built underwater waterfall beds with same-level river mouths.\nv0.852: Correct script ownership check to restore river selection highlights.\nv0.851: Named test-load dropdown selection and diagnostic audit.\nv0.850: Post-plan iterative enclosed-bump preflight and ownership filtering for riverbed/banks.\nv0.849: Separates water corridor from outer bank, trims straight plans rather than rejecting edge overshoot; reports skipped-plan reasons.\nv0.848: Hard painted-footprint construction boundary, preflight and diagnostics; no automatic widening. Compact V-shaped slope lips use edge topology.\nv0.847: Full-mouth topology discovery for V/corner/offset connections; every tile-edge drop oriented independently; supplemental painted-path candidate detection; remove number labels.\nv0.846: Preserve full mouth width at bends; reject pinched routed outlets; prefer stable straight planner for aligned mouths.\nv0.843: Named saved test data.\nv0.842: Pool-edge placement refinement.\nv0.841: First drop anchored at upper river mouth; prefer two-tile intermediate pools; persistent waterfall test-case settings with editable overrides.\nv0.840: Source-fed waterfall face validation.\nv0.839: Height-unit audit and correction: 8-Z terrain steps vs. 16-Z water increments; safe waterfall construction preflight; Save Settings at bottom of main window.\nv0.838: Terrain-action height correction and failure lockout.\nv0.831: Accept painted slope components touching an upper and lower river.\nv0.830: On-demand diagnostic log snapshot, paged copy, reduced working-window trace; river geometry unchanged.\nv0.827: Simple persistent construction status and selection-processing notice; River Dimensions above River Creation.\nv0.823: Painted-bed enclosed landform detection and staged preparation progress.\nv0.822: Working status window; report dialogs on demand.\nv0.821: 2D painted riverbed regions; painted bed priority; bank clipping at elevation boundaries; footprint audit retained.\nv0.819: Merge connected same-elevation riverbeds across strokes before bank planning; preserve incremental highlighting and enclosed-landform normalization.\nv0.813: Exclude obstructed abutting edges without terrain edits; 3x3 default; diagnostics layout; clearance prerequisite.\nv0.81: Align intermediate pool footprints with both offset drops.\nv0.79: Verified abutting edges, pool width constraints, lower-drop base extension.\nv0.78: Experimental top-row waterfall scenery shift (-2 height units).\nv0.77: Construction reports, width options, scenery coverage, and UI cleanup.\nv0.76: Guided Waterfall UI, pool-width validation, direct-edge planning, top-anchored scenery.\nv0.73: Analysis-handler checkpoints and exception reporting.\nv0.72: Endpoint detection and Waterfall UI cleanup.\nv0.54\nRiver footprints now stop at sloped terrain instead of rejecting it.\nSloped tiles are excluded from riverbed and bank operations.\nBank expansion stops at slopes and cannot cross to another terrace.\nFlat terrain must still be level within each river area.\nv0.53: Tab layout polish and window-position preservation." }
        
            ]).concat([
                {type:"button",name:"saveUserSettingsButton",x:123,
                    y:activeTab==="river"?753:(activeTab==="waterfall"?535:274),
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
