// Water Wizard — experimental v0.9148 (Multi-River Undo Picker: freeze footprints before undo).

var PLUGIN_NAME = "Water Wizard";
var PLUGIN_VERSION = "0.9148";
var WATERFALL_SCENERY_HEIGHT = 32;
// OpenRCT2 colour index for recolorable waterfall walls (7 = Light blue).
var WATERFALL_WALL_DEFAULT_COLOUR = 7;
var WATERFALL_WALL_PRIMARY_COLOUR = WATERFALL_WALL_DEFAULT_COLOUR;
var WATERFALL_WALL_SECONDARY_COLOUR = WATERFALL_WALL_DEFAULT_COLOUR;
// Shared concurrency guard for integrated waterfall construction.
var waterfallBuildBusy = false;
var WINDOW_CLASS = "river-waterfall-builder";
var TOOL_ID = "river-waterfall-builder-draw";
var MAIN_WINDOW_WIDTH = 340;
var MAIN_WINDOW_RIVER_HEIGHT = 442;
var MAIN_WINDOW_RIVERWALK_EXTRA_HEIGHT = 128;
var MAIN_WINDOW_TROPICAL_EXTRA_HEIGHT = 32;
var MAIN_WINDOW_INFO_HEIGHT = 293;
var SWATCH_BTN_WIDTH = 47;
var SWATCH_BTN_HEIGHT = 68;
var SWATCH_CANVAS_W = 43;
var SWATCH_CANVAS_H = 64;
var PICKER_CELL_WIDTH = 66;
var PICKER_CELL_HEIGHT = 78;
var PICKER_CANVAS_W = 62;
var PICKER_CANVAS_H = 74;
function getActiveTreeStyleModeV09141() {
    if (selectedBankType === "riverwalk" || !!(landscapingOptions && landscapingOptions.pathwaysWalls)) {
        return null;
    }
    if (landscapingOptions && landscapingOptions.sandyShore) return "tropical";
    if (landscapingOptions && landscapingOptions.lushVegetation) return "forest";
    return null;
}
function getTreeStyleMetaV09141(mode) {
    if (mode === "forest") {
        return {
            mode: "forest",
            pickerTitle: "Forest Trees",
            slotPrefix: "Forest tree",
            logPrefix: "Forest",
            diagPrefix: "FOREST TREES",
            noTreesTitle: "No Forest Trees Selected",
            noTreesStatus: "No forest trees selected; forest shore built without trees.",
            noTreesBody: "Forest shore was built without trees. Click a tree slot under River Style to choose 1-5 trees."
        };
    }
    return {
        mode: "tropical",
        pickerTitle: "Tropical Beach Trees",
        slotPrefix: "Beach tree",
        logPrefix: "Tropical Beach",
        diagPrefix: "TROPICAL BEACH PALMS",
        noTreesTitle: "No Beach Trees Selected",
        noTreesStatus: "No beach trees selected; sandy shore built without trees.",
        noTreesBody: "Sandy shore was built without trees. Click a tree slot under River Style to choose 1-5 trees."
    };
}
function getRiverStyleExtraHeightV09140() {
    if (selectedBankType === "riverwalk" || !!(landscapingOptions && landscapingOptions.pathwaysWalls)) {
        return MAIN_WINDOW_RIVERWALK_EXTRA_HEIGHT;
    }
    if (getActiveTreeStyleModeV09141()) {
        return MAIN_WINDOW_TROPICAL_EXTRA_HEIGHT;
    }
    return 0;
}
function getRiverTabWindowHeight() {
    return MAIN_WINDOW_RIVER_HEIGHT + getRiverStyleExtraHeightV09140();
}
var VISUAL_PICKER_WINDOW_CLASS = "rwb-visual-object-picker";
var activeTab = "river";
var lastWindowPosition = null;
var TILE_SIZE = 32;
var TERRAIN_BASE_STEP_Z = 8;
var WATER_SURFACE_STEP_Z = 16;
function worldZToBaseHeight(z){return z / TERRAIN_BASE_STEP_Z;}
function isValidWaterWorldZ(z){return Number.isInteger(z) && z>=WATER_SURFACE_STEP_Z && z%WATER_SURFACE_STEP_Z===0;}
function riverWaterActionHeightToWorldZ(height){return height * TERRAIN_BASE_STEP_Z;}
// Authoritative shared tile/corner geometry helpers (Tier 3 deduplication).
var RWB_EDGE_PAIRS_2 = [[[3,0],[2,1]],[[1,0],[2,3]]];
var RWB_EDGE_PAIRS_4 = [[[3,0],[2,1]],[[0,3],[1,2]],[[1,0],[2,3]],[[0,1],[3,2]]];
function rwbWJKey(x,y){return x+','+y;}
function rwbIsPlainSurfaceTile(x,y){
    var t=map.getTile(x,y);
    return !!(t&&t.numElements===1&&t.elements&&t.elements[0].type==='surface');
}
function rwbPhysicalCorners(base,slope){
    return [rwbWJCorner(base,slope,0),rwbWJCorner(base,slope,1),rwbWJCorner(base,slope,2),rwbWJCorner(base,slope,3)];
}
function rwbRawCorners(base,slope,includeSteep){
    var out=[base+((slope&1)?2:0),base+((slope&2)?2:0),base+((slope&4)?2:0),base+((slope&8)?2:0)];
    if(includeSteep&&(slope&16)){
        var missing=-1;
        for(var q=0;q<4;q++)if(!(slope&(1<<q)))missing=q;
        if(missing>=0)out[(missing+2)%4]+=2;
    }
    return out;
}
function rwbCornersEdgeMaxGap(ha,hb,pairs){
    return Math.max(Math.abs(ha[pairs[0][0]]-hb[pairs[0][1]]),Math.abs(ha[pairs[1][0]]-hb[pairs[1][1]]));
}
function rwbPhysicalEdgeMaxGap(a,b,pairs){
    return Math.max(
        Math.abs(rwbWJCorner(a.b,a.m,pairs[0][0])-rwbWJCorner(b.b,b.m,pairs[0][1])),
        Math.abs(rwbWJCorner(a.b,a.m,pairs[1][0])-rwbWJCorner(b.b,b.m,pairs[1][1]))
    );
}

var MAP_EDGE_MARGIN = 1;
var MAX_PATH_POINTS = 2000;
var SAMPLE_SPACING = 0.45;

var riverPoints = [];
var riverStrokeStarts = [];
var riverStrokeActiveStart = -1;
var terrainBuildQueue = null;
var terrainBuildOriginalPath = null;
var riverHighlightCache = null;
var riverHighlightKeySet = {};
var riverHighlightCachedStrokes = 0;
var riverHighlightWidthSignature = "";
var riverPreviewDismissedAfterBuild = false;
var riverLastBuiltFixtureV09134 = null;
var riverAnalysisReady = false;
var riverAnalysisFlat = false;
var riverAnalysisSignature = "";
var riverWidth = 4;
var riverDepth = 2;
// Additional decorative tiles outside the structural river cross section.
var landscapingWidth = 3;
var LANDSCAPING_WIDTHS = [0,1,2,3,4,5,6,7,8,9,10,12,16,20];
var LANDSCAPING_DENSITIES = ["low", "medium", "high"];
var LANDSCAPING_DENSITY_TILES_PER_TREE = { low: 15, medium: 10, high: 5 };
var FOREST_DENSITY_TILES_PER_TREE_V09141 = { low: 8, medium: 4, high: 2 };
function riverGetTilesPerTreeV09141(density, mode) {
    if (mode === "forest") {
        return FOREST_DENSITY_TILES_PER_TREE_V09141[density] || 4;
    }
    return LANDSCAPING_DENSITY_TILES_PER_TREE[density] || 10;
}
function formatDensityTooltipV09141() {
    if (landscapingOptions && landscapingOptions.lushVegetation) {
        return "Tree density inside Edge (Low: 1/8, Medium: 1/4, High: 1/2 tiles)";
    }
    return "Scenery density inside Edge (Low: 1/15, Medium: 1/10, High: 1/5 tiles)";
}
var landscapingDensity = "medium";
var selectedCanalWallEdgeId = "";
var selectedRiverwalkPathSurfaceId = "";
var selectedRiverwalkFenceId = "";
var RIVERWALK_FURNITURE_FREQUENCIES = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10];
var selectedRiverwalkBinId = "";
var selectedRiverwalkLightId = "";
var selectedRiverwalkBenchId = "";
var riverwalkBinFrequency = 5;
var riverwalkLightFrequency = 4;
var riverwalkBenchFrequency = 5;
var TROPICAL_TREE_MAX_SLOTS = 5;
var TROPICAL_TREE_DEFAULT_PRIMARY = 13;   // Moss Green
var TROPICAL_TREE_DEFAULT_SECONDARY = 24; // Dark Brown
var TROPICAL_TREE_DEFAULT_TERTIARY = 16;  // Dark Olive Green
var selectedTropicalTrees = [];
var selectedForestTrees = [];
function sanitizeSelectedTreesV09141(list) {
    var cleanTrees = [], seenTreeIds = {};
    if (!Array.isArray(list)) return cleanTrees;
    for (var ti = 0; ti < list.length && cleanTrees.length < TROPICAL_TREE_MAX_SLOTS; ti++) {
        var te = list[ti];
        if (!te || typeof te.id !== "string" || !te.id) continue;
        var tl = te.id.toLowerCase();
        if (seenTreeIds[tl]) continue;
        seenTreeIds[tl] = true;
        cleanTrees.push({
            id: te.id,
            primaryColour: isValidWaterfallColour(te.primaryColour) ? te.primaryColour : TROPICAL_TREE_DEFAULT_PRIMARY,
            secondaryColour: isValidWaterfallColour(te.secondaryColour) ? te.secondaryColour : TROPICAL_TREE_DEFAULT_SECONDARY,
            tertiaryColour: isValidWaterfallColour(te.tertiaryColour) ? te.tertiaryColour : TROPICAL_TREE_DEFAULT_TERTIARY
        });
    }
    return cleanTrees;
}
var RIVERWALK_FENCE_DEFAULT_PRIMARY = 24;   // Dark Brown
var RIVERWALK_FENCE_DEFAULT_SECONDARY = 2;  // White
var RIVERWALK_FENCE_DEFAULT_TERTIARY = 0;   // Black
var riverwalkFencePrimaryColour = RIVERWALK_FENCE_DEFAULT_PRIMARY;
var riverwalkFenceSecondaryColour = RIVERWALK_FENCE_DEFAULT_SECONDARY;
var riverwalkFenceTertiaryColour = RIVERWALK_FENCE_DEFAULT_TERTIARY;
var waterLevel = 1; // Number of water increments above the flat riverbed.
var generateWater = true;
var selectedBankType = "gentle_slope";
var BANK_TYPES = ["gentle_slope", "riverwalk", "cliffs", "beach"];
var RIVERWALK_STRAIGHTEN_MODES = ["strong", "medium", "low", "off"];
var riverwalkStraightenMode = "medium";
var WATERFALL_NATURALIZE_MODES = ["off", "low", "high"];
var waterfallNaturalizeMode = "off";
var WATERFALL_POOL_WIDTH_LABELS = ["Natural", "Wider (+1 tile/side)", "Wider (+2 tiles/side)"];
var waterfallDefaultPoolExtra = 0;
var landscapingOptions = {
    lushVegetation: false,
    rockyShore: false,
    pathwaysWalls: false,
    sandyShore: false,
    cliffs: false
};
var USER_SETTINGS_KEY="OpenAI.RiverWaterfallBuilder.UserPreferences.v1";
var autoSaveSettings = true;
function isValidWaterfallColour(colour){
    return typeof colour==="number"&&Number.isInteger(colour)&&colour>=0&&colour<=55;
}
function isWaterfallColorable(){
    var resolved=waterfallResolveObject();
    return !!(resolved&&!resolved.error&&resolved.colorable);
}
function buildUserSettingsPayload(){
    return {format:1,riverWidth:riverWidth,riverDepth:riverDepth,
        waterLevel:waterLevel,generateWater:true,
        selectedBankType:selectedBankType,landscapingWidth:landscapingWidth,
        riverwalkStraightenMode:riverwalkStraightenMode,
        landscapingDensity:landscapingDensity,
        canalWallEdgeId:selectedCanalWallEdgeId,
        riverwalkPathSurfaceId:selectedRiverwalkPathSurfaceId,
        riverwalkFenceId:selectedRiverwalkFenceId,
        riverwalkFencePrimaryColour:riverwalkFencePrimaryColour,
        riverwalkFenceSecondaryColour:riverwalkFenceSecondaryColour,
        riverwalkFenceTertiaryColour:riverwalkFenceTertiaryColour,
        riverwalkBinId:selectedRiverwalkBinId,
        riverwalkLightId:selectedRiverwalkLightId,
        riverwalkBenchId:selectedRiverwalkBenchId,
        riverwalkBinFrequency:riverwalkBinFrequency,
        riverwalkLightFrequency:riverwalkLightFrequency,
        riverwalkBenchFrequency:riverwalkBenchFrequency,
        selectedTropicalTrees:JSON.parse(JSON.stringify(selectedTropicalTrees)),
        selectedForestTrees:JSON.parse(JSON.stringify(selectedForestTrees)),
        landscapingOptions:JSON.parse(JSON.stringify(landscapingOptions)),
        waterfallChurnEnabled:!!waterfallChurnEnabled,
        waterfallNaturalizeMode:waterfallNaturalizeMode,
        waterfallDefaultPoolExtra:waterfallDefaultPoolExtra,
        waterfallColour:WATERFALL_WALL_PRIMARY_COLOUR,
        autoSaveSettings:!!autoSaveSettings};
}
function saveUserSettings(isAuto){
    if(generationInProgress||waterfallBuildBusy||waterfallWizardBusy){
        if(!isAuto){statusText="Finish current construction before saving settings.";refreshWindow();}
        return;
    }
    try{
        var prefs=buildUserSettingsPayload();
        context.sharedStorage.set(USER_SETTINGS_KEY,prefs);
        if(!isAuto){
            statusText="Settings saved as defaults.";
            log("USER SETTINGS SAVED: width="+riverWidth+", depth="+riverDepth+", water level="+waterLevel+
                ", waterfall colour="+WATERFALL_WALL_PRIMARY_COLOUR+", auto-save="+(autoSaveSettings?"on":"off"));
        }
    }catch(e){
        if(!isAuto){
            statusText="Could not save settings: "+String(e);
            riverNotifyErrorV09145(PLUGIN_NAME,statusText);
        }
        addDiagnostic("Could not save settings: "+String(e),true);
    }
    if(!isAuto)refreshWindow();
}
function maybeAutoSaveUserSettings(){
    if(autoSaveSettings)saveUserSettings(true);
}
function setAutoSaveSettings(enabled){
    autoSaveSettings=!!enabled;
    try{
        if(autoSaveSettings){
            saveUserSettings(true);
            statusText="Auto-save enabled; current settings saved.";
        }else{
            var existing=context.sharedStorage.get(USER_SETTINGS_KEY);
            var payload=(existing&&existing.format===1)
                ? JSON.parse(JSON.stringify(existing))
                : buildUserSettingsPayload();
            payload.autoSaveSettings=false;
            context.sharedStorage.set(USER_SETTINGS_KEY,payload);
            statusText="Auto-save off. Click Save Now to save defaults.";
        }
        log("USER AUTO-SAVE SETTING: "+(autoSaveSettings?"enabled":"disabled")+".");
    }catch(e){
        addDiagnostic("Could not update auto-save setting: "+String(e),true);
    }
    refreshWindow();
}
function setWaterfallWallColour(colour){
    if(!isValidWaterfallColour(colour))return;
    WATERFALL_WALL_PRIMARY_COLOUR=colour;
    WATERFALL_WALL_SECONDARY_COLOUR=colour;
    log("Waterfall wall colour set to palette index "+colour+".");
    maybeAutoSaveUserSettings();
    refreshWindow();
}
function setRiverwalkFenceColour(slot, colour){
    if(!isValidWaterfallColour(colour))return;
    if(slot===1)riverwalkFencePrimaryColour=colour;
    else if(slot===2)riverwalkFenceSecondaryColour=colour;
    else if(slot===3)riverwalkFenceTertiaryColour=colour;
    else return;
    log("Fence colour slot "+slot+" set to palette index "+colour+".");
    maybeAutoSaveUserSettings();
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
        if(LANDSCAPING_WIDTHS.indexOf(p.landscapingWidth)>=0)
            landscapingWidth=p.landscapingWidth;
        if(LANDSCAPING_DENSITIES.indexOf(p.landscapingDensity)>=0)
            landscapingDensity=p.landscapingDensity;
        if(typeof p.canalWallEdgeId==="string")
            selectedCanalWallEdgeId=p.canalWallEdgeId;
        if(typeof p.riverwalkPathSurfaceId==="string")
            selectedRiverwalkPathSurfaceId=p.riverwalkPathSurfaceId;
        if(typeof p.riverwalkFenceId==="string")
            selectedRiverwalkFenceId=p.riverwalkFenceId;
        if(isValidWaterfallColour(p.riverwalkFencePrimaryColour))
            riverwalkFencePrimaryColour=p.riverwalkFencePrimaryColour;
        if(isValidWaterfallColour(p.riverwalkFenceSecondaryColour))
            riverwalkFenceSecondaryColour=p.riverwalkFenceSecondaryColour;
        if(isValidWaterfallColour(p.riverwalkFenceTertiaryColour))
            riverwalkFenceTertiaryColour=p.riverwalkFenceTertiaryColour;
        if(typeof p.riverwalkBinId==="string")
            selectedRiverwalkBinId=p.riverwalkBinId;
        if(typeof p.riverwalkLightId==="string")
            selectedRiverwalkLightId=p.riverwalkLightId;
        if(typeof p.riverwalkBenchId==="string")
            selectedRiverwalkBenchId=p.riverwalkBenchId;
        if(RIVERWALK_FURNITURE_FREQUENCIES.indexOf(p.riverwalkBinFrequency)>=0)
            riverwalkBinFrequency=p.riverwalkBinFrequency;
        if(RIVERWALK_FURNITURE_FREQUENCIES.indexOf(p.riverwalkLightFrequency)>=0)
            riverwalkLightFrequency=p.riverwalkLightFrequency;
        if(RIVERWALK_FURNITURE_FREQUENCIES.indexOf(p.riverwalkBenchFrequency)>=0)
            riverwalkBenchFrequency=p.riverwalkBenchFrequency;
        if(Array.isArray(p.selectedTropicalTrees)){
            selectedTropicalTrees=sanitizeSelectedTreesV09141(p.selectedTropicalTrees);
        }
        if(Array.isArray(p.selectedForestTrees)){
            selectedForestTrees=sanitizeSelectedTreesV09141(p.selectedForestTrees);
        }
        if(BANK_TYPES.indexOf(p.selectedBankType)>=0)selectedBankType=p.selectedBankType;
        if(RIVERWALK_STRAIGHTEN_MODES.indexOf(p.riverwalkStraightenMode)>=0)
            riverwalkStraightenMode=p.riverwalkStraightenMode;
        if(p.landscapingOptions&&typeof p.landscapingOptions==="object"){
            for(var k in landscapingOptions)if(Object.prototype.hasOwnProperty.call(landscapingOptions,k)&&
                typeof p.landscapingOptions[k]==="boolean")landscapingOptions[k]=p.landscapingOptions[k];
            // Older saved preferences could contain multiple checked boxes.
            // Keep one choice, preferring Forest or Sandy Shore when both
            // were previously enabled, rather than silently enabling more.
            var persistedChoice="";
            var preferenceOrder=["lushVegetation","sandyShore","rockyShore","pathwaysWalls","cliffs"];
            for(var pc=0;pc<preferenceOrder.length;pc++){
                if(landscapingOptions[preferenceOrder[pc]]){persistedChoice=preferenceOrder[pc];break;}
            }
            for(k in landscapingOptions)if(Object.prototype.hasOwnProperty.call(landscapingOptions,k))
                landscapingOptions[k]=(k===persistedChoice);
        }
        // Keep unified Style (bank shape + landscaping) consistent for older saved preferences.
        if(selectedBankType==="riverwalk"||landscapingOptions.pathwaysWalls){
            selectedBankType="riverwalk";
            for(var rk in landscapingOptions)if(Object.prototype.hasOwnProperty.call(landscapingOptions,rk))
                landscapingOptions[rk]=(rk==="pathwaysWalls");
        }else if(selectedBankType==="cliffs"||landscapingOptions.cliffs){
            selectedBankType="cliffs";
            for(var ck in landscapingOptions)if(Object.prototype.hasOwnProperty.call(landscapingOptions,ck))
                landscapingOptions[ck]=(ck==="cliffs");
        }else{
            selectedBankType="gentle_slope";
        }
        if(typeof p.waterfallChurnEnabled==="boolean")waterfallChurnEnabled=p.waterfallChurnEnabled;
        if(WATERFALL_NATURALIZE_MODES.indexOf(p.waterfallNaturalizeMode)>=0)
            waterfallNaturalizeMode=p.waterfallNaturalizeMode;
        if(Number.isInteger(p.waterfallDefaultPoolExtra)&&p.waterfallDefaultPoolExtra>=0&&p.waterfallDefaultPoolExtra<=2)
            waterfallDefaultPoolExtra=p.waterfallDefaultPoolExtra;
        if(isValidWaterfallColour(p.waterfallColour)){
            WATERFALL_WALL_PRIMARY_COLOUR=p.waterfallColour;
            WATERFALL_WALL_SECONDARY_COLOUR=p.waterfallColour;
        }
        if(typeof p.autoSaveSettings==="boolean")autoSaveSettings=p.autoSaveSettings;
        log("USER SETTINGS LOADED: width="+riverWidth+", depth="+riverDepth+", water level="+waterLevel+
            ", waterfall colour="+WATERFALL_WALL_PRIMARY_COLOUR+", auto-save="+(autoSaveSettings?"on":"off"));
    }catch(e){addDiagnostic("Saved settings could not be loaded; defaults retained: "+String(e),true);}
}
var isDrawing = false;
var dragActive = false;
var statusText = "Click Select River Path, then drag on the map.";
function riverNotifyErrorV09145(title, message) {
    if (typeof ui !== "undefined" && ui && typeof ui.showError === "function") {
        ui.showError(title || PLUGIN_NAME, String(message || "An error occurred."));
    }
}
var generationInProgress = false;
var savedTileSelection = null;
var selectionOverlayWarningShown = false;
var windowWasOpen = false;
var lastValidDragMapCoords = null;
// Keep a bounded in-memory diagnostic history for Save Log, but not the removed log viewer.
var diagnosticEntries = [];
var MAX_DIAGNOSTIC_ENTRIES = 4000;
function addDiagnostic(message,isError){
    var stamp='['+new Date().toISOString()+'] ';
    var entry=stamp+(isError?'ERROR: ':'INFO: ')+String(message);
    diagnosticEntries.push(entry);
    if(diagnosticEntries.length>MAX_DIAGNOSTIC_ENTRIES)diagnosticEntries.shift();
    console.log('['+PLUGIN_NAME+'] '+entry);
}
function log(message){addDiagnostic(message,false);}
function riverSaveLogSnapshot(){
    try{
        var snapshot='WATER WIZARD v'+PLUGIN_VERSION+'\nExported: '+new Date().toISOString()+'\n\n'+diagnosticEntries.join('\n');
        context.sharedStorage.set('OpenAI.RiverWaterfallBuilder.DiagnosticLog',snapshot);
        log('Diagnostic snapshot saved to plugin.store.json ('+snapshot.length+' characters).');
        // Save Log intentionally writes to JSON without opening a popup.
        return {ok:true,entries:diagnosticEntries.length,characters:snapshot.length,
            message:'Saved Water Wizard log ('+diagnosticEntries.length+' entries, '+snapshot.length+' chars).'};
    }catch(err){
        addDiagnostic('Could not save diagnostic snapshot: '+err,true);
        ui.showError(PLUGIN_NAME,'Could not save diagnostic log; see OpenRCT2 console.');
        return {ok:false,error:'Could not save diagnostic snapshot: '+String(err)};
    }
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
    if (typeof selectedBankType !== "undefined" && selectedBankType === "riverwalk") {
        return riverWidth;
    }
    return riverWidth + (riverDepth * 2);
}
// Preview/decorative width ONLY; structural construction remains unchanged.
function getCalculatedTotalLandscapingWidth(){
    var active=(typeof landscapingOptions==='undefined')||
        !!(landscapingOptions.lushVegetation||landscapingOptions.rockyShore||
           landscapingOptions.pathwaysWalls||landscapingOptions.sandyShore||
           landscapingOptions.cliffs);
    return getCalculatedTotalWidth()+2*(active?landscapingWidth:0);
}

function getWaterLevelItems() {
    var items = [];
    for (var level = 1; level <= riverDepth; level++) {
        items.push(level + (level === 1 ? " level" : " levels"));
    }
    return items;
}

function riverPathSignature() {
    var bank = typeof selectedBankType !== "undefined" ? selectedBankType : "gentle_slope";
    return riverWidth + "/" + riverDepth + "/" + bank + "/" + riverPoints.map(function(p){return p.x+","+p.y;}).join(";");
}
function invalidateRiverAnalysis() {
    riverAnalysisReady = false;
    riverAnalysisFlat = false;
    riverAnalysisSignature = "";
}
function riverSurfaceSample(x,y) {
    var s=getSurface(x,y);
    if(!s)return null;
    var b=s.baseHeight*8, sl=s.slope||0;
    var heights=[b+((sl&2)?16:0),b+((sl&4)?16:0),b+((sl&8)?16:0),b+((sl&1)?16:0)];
    return {x:x,y:y,base:b,slope:sl,water:s.waterHeight||0,
        low:Math.min.apply(null,heights),high:Math.max.apply(null,heights),
        complex:!!(sl&16)};
}
var riverWorkflowPositionV09006=null;
function riverWorkflowMainAnchorV09019(){
    var win=ui.getWindow(WINDOW_CLASS);
    return (win && typeof win.x==='number' && isFinite(win.x) &&
        typeof win.y==='number' && isFinite(win.y)) ?
        {x:win.x,y:win.y,width:typeof win.width==='number'?win.width:390,
         height:typeof win.height==='number'?win.height:396} : null;
}
function riverWorkflowRememberV09006(win){
    var main=riverWorkflowMainAnchorV09019();
    if(main){riverWorkflowPositionV09006=main;return;}
    if(!riverWorkflowPositionV09006&&win&&typeof win.x==='number'&&isFinite(win.x)&&
        typeof win.y==='number'&&isFinite(win.y))
        riverWorkflowPositionV09006={x:win.x,y:win.y,width:390,height:396};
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
    ui.openWindow(riverWorkflowPlaceV09006({classification:riverWorkWindowClass,title:"Water Wizard — Working",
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
function riverWorkAddLine(line){riverWorkUpdate(null,line);}
function riverWorkBeginStages(total,description){riverWorkUpdate(null,description);}
function riverWorkAdvance(description){riverWorkUpdate(null,description);}
function riverShowBuildFailureV09090(message){
    // Only a genuine construction failure interrupts the user.
    // Technical details always remain in the main Diagnostic Log.
    var classification='rwb-build-failed';
    if(ui.getWindow(classification))return;
    ui.openWindow(riverWorkflowPlaceV09006({
        classification:classification,title:'River construction stopped',
        width:370,height:112,colours:[7,7,7],widgets:[
            {type:'label',x:14,y:28,width:342,height:18,
                text:message||'The river could not be constructed safely.'},
            {type:'label',x:14,y:48,width:342,height:18,
                text:'See Diagnostic Log for details.'},
            {type:'button',x:133,y:76,width:104,height:23,text:'OK',
                onClick:function(){var w=ui.getWindow(classification);if(w)w.close();}}
        ]
    }));
}
function riverBuildWithFeedback(){
    if(typeof riverCloseConfirmDialogV09147==='function')riverCloseConfirmDialogV09147();
    if(typeof riverCloseUndoPickerV09147==='function')riverCloseUndoPickerV09147(false);
    if(riverWorkActive||generationInProgress||terrainBuildQueue||riverSpillWizardBusy)return;
    if(typeof boardwalkWizardCloseV09138==='function')boardwalkWizardCloseV09138(false);
    if(typeof riverResetPendingTropicalEdgeV09123==='function')riverResetPendingTropicalEdgeV09123();
    if(typeof riverResetPendingForestEdgeV09141==='function')riverResetPendingForestEdgeV09141();
    if(typeof riverResetPendingPathwaysV09127==='function')riverResetPendingPathwaysV09127();
    if(riverPoints.length<2){statusText="Select a river path before building.";riverNotifyErrorV09145(PLUGIN_NAME,statusText);refreshWindow();return;}
    if(typeof riverBeginBuildUndoSessionV09146==='function')riverBeginBuildUndoSessionV09146();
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
    riverNotifyErrorV09145(PLUGIN_NAME,statusText);
}
var riverSelectionWorkClass="rwb-selection-working";
function riverSelectionWorkShow(){
    var old=ui.getWindow(riverSelectionWorkClass);if(old)old.close();
    ui.openWindow({classification:riverSelectionWorkClass,title:"Water Wizard",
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
    var samples=[],cross={},complex=0;
    var isRiverwalk = typeof selectedBankType !== "undefined" && selectedBankType === "riverwalk";
    if (isRiverwalk) {
        var rwBed = getPaintedRiverbedTiles();
        for (i = 0; i < rwBed.length; i++) {
            var rwp = rwBed[i], rwk = rwp.x + "," + rwp.y, rwv = riverSurfaceSample(rwp.x, rwp.y);
            if (!rwv) continue;
            samples.push(rwv);
            if (rwv.complex) complex++;
            cross[rwk] = rwv;
        }
    } else {
        for(i=0;i<path.length;i++){
            var pt=path[i],v=riverSurfaceSample(pt.x,pt.y);
            if(!v)continue;
            samples.push(v);if(v.complex)complex++;
            var prev=path[Math.max(0,i-1)],next=path[Math.min(path.length-1,i+1)];
            var dx=next.x-prev.x,dy=next.y-prev.y,len=Math.sqrt(dx*dx+dy*dy)||1;
            var nx=-dy/len,ny=dx/len;
            for(var w=-(riverWidth-1)/2;w<=(riverWidth-1)/2+0.001;w+=1){
                var xx=Math.round(pt.x+nx*w),yy=Math.round(pt.y+ny*w),k=xx+","+yy;
                if(!cross[k]){var cv=riverSurfaceSample(xx,yy);if(cv)cross[k]=cv;}
            }
        }
    }
    if(!samples.length){statusText="No valid terrain samples found.";invalidateRiverAnalysis();refreshWindow();return;}
    var crossList=Object.keys(cross).map(function(k){return cross[k];});
    var bases=samples.map(function(p){return p.base;});
    var lo=Math.min.apply(null,bases),hi=Math.max.apply(null,bases);
    var crossLow=crossList.length?Math.min.apply(null,crossList.map(function(p){return p.low;})):lo;
    var crossHigh=crossList.length?Math.max.apply(null,crossList.map(function(p){return p.high;})):hi;
    var changes=0;
    for(i=1;i<samples.length;i++)if(samples[i].base!==samples[i-1].base)changes++;
    riverAnalysisSignature=riverPathSignature();riverAnalysisReady=true;
    riverAnalysisFlat=(lo===hi&&crossLow===crossHigh&&complex===0&&
        crossList.every(function(p){return p.slope===0&&p.base===lo&&(!isRiverwalk||p.water===0);}));
    statusText="Analyzed "+samples.length+" path tiles, "+changes+" elevation changes.";
    log("RIVER ANALYSIS: "+samples.length+" centerline samples, "+crossList.length+
        " cross-section tiles; Z="+lo+".."+hi+"; changes="+changes);
    refreshWindow();
}
// Conservative first construction experiment: only contiguous flat centerline runs.
function getPaintedRiverbedTiles() {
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
    var original=riverPoints, painted=getPaintedRiverbedTiles(), paintedSet={}, eligible={},seen={},groups=[],skipped=[],spillCandidates=[];
    if(riverEnclosedBumpBedSupplement.length)painted=painted.concat(riverEnclosedBumpBedSupplement);
    for(var i=0;i<painted.length;i++){
        var t=painted[i],key=t.x+","+t.y,s=getSurface(t.x,t.y);
        paintedSet[key]=true;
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
        accepted.push({tiles:g.tiles,z:g.z,points:original,runCount:1,banks:terrain.banks||[],spill:allowed});
    }
    riverPoints=original;
    return {sections:accepted,skipped:skipped,spillCandidates:spillCandidates};
}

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
        if(tiles.length>=2 && (seed.h-offset)%8===0)
            groups.push({tiles:tiles,z:(seed.h-offset)/8,banks:[],lake:true,waterZ:seed.h});
    });
    log('LAKE PREFLIGHT v0.868: '+groups.length+' selected existing-water mouth region(s); '+
        groups.map(function(g){return g.tiles.length+' tiles at water Z='+g.waterZ;}).join(' | ')+
        '; existing lake terrain/water protected.');
    return groups;
}


var riverSeamTraceBaselineV0889=null;
function riverSeamTraceCaptureV0889(lakeSections,constructedSections){
    riverSeamTraceBaselineV0889=null;
    if(!lakeSections||!lakeSections.length||!constructedSections||!constructedSections.length)return;
    var selected=buildRiverTileList(getCalculatedTotalWidth(),true),full={},region={},originalLakes={},builtBeds={},builtBanks={},painted={},snapshots={};
    var i,j,dx,dy,p,k,s,minX=999999,minY=999999,maxX=-1,maxY=-1,key=rwbWJKey;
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
        minX:minX,maxX:maxX,minY:minY,maxY:maxY};
}
function riverCaptureMouthSnapshot(){
    var tr=riverSeamTraceBaselineV0889;if(!tr)return null;
    var starts=tr.start,now={},ids=Object.keys(starts);
    for(var i=0;i<ids.length;i++){
        var k=ids[i],o=starts[k],s=getSurface(o.x,o.y);
        if(s)now[k]={x:o.x,y:o.y,b:s.baseHeight,m:s.slope,w:s.waterHeight};
    }
    return now;
}

function riverShallowMouthRampsV0890(){
    var tr=riverSeamTraceBaselineV0889;
    if(!tr||!tr.beforeMouth||!tr.afterMouth){log('LAKE SHALLOW RAMPS v0.890: no diagnostic baseline; skipped.');return;}
    var ids=Object.keys(tr.afterMouth),grid={},eligible=[],changes=[],protectedCount=0,key=rwbWJKey;
    function corner(a,i){return a.b+((a.m&(1<<i))?2:0);}
    var steps=[[1,0],[0,1]],pairs=RWB_EDGE_PAIRS_2;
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




function riverRebuildJunctionFieldV09006(lakeSections,constructedSections){
    var trace=riverSeamTraceBaselineV0889,started=Date.now();
    function say(msg){log('WATERWAY VERTEX UNION v0.9006: '+msg);}
    if(!generateWater||!trace||!trace.start||!lakeSections||!lakeSections.length){say('No selected original waterway; skipped');return;}
    if(typeof network!=='undefined'&&network.mode!=='none'){say('Single-player terrain transaction only; skipped');return;}
    var key=rwbWJKey,plain=rwbIsPlainSurfaceTile;
    function vtx(x,y,c){return c===0?[x,y]:(c===1?[x,y+1]:(c===2?[x+1,y+1]:[x+1,y]));}
    function heights(t){return rwbRawCorners(t.b,t.m,false);}
    function vector(m){return [((m&4)?1:0)+((m&8)?1:0)-((m&1)?1:0)-((m&2)?1:0),
        ((m&2)?1:0)+((m&4)?1:0)-((m&1)?1:0)-((m&8)?1:0)];}
    function validMask(mask){return mask===0||mask===1||mask===2||mask===4||mask===8||mask===3||mask===6||mask===12||mask===9||mask===7||mask===11||mask===13||mask===14;}
    function read(x,y){var s=getSurface(x,y);return s?{x:x,y:y,b:s.baseHeight,m:s.slope,w:s.waterHeight}:null;}
    var grid={},allIds=Object.keys(trace.start),i,j,k,t;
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
            if((trace.builtBeds[k]||trace.originalLakes[k]===z)&&t.m===0){reject('fixed-bed-anchor');continue;}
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
        var seenSource={},seenBoundary={};
        function addSource(x,y,h){var id=key(x,y)+':'+h;if(!seenSource[id]){seenSource[id]=true;seeds.push({x:x,y:y,h:h});}}
        for(k in region){if(!region.hasOwnProperty(k)||eligible[k])continue;
            t=grid[k];if(!t||t.m&16)continue;
            if((trace.builtBeds[k]||trace.originalLakes[k]===z)&&t.m===0){
                var tc=heights(t);for(j=0;j<4;j++){var v=vtx(t.x,t.y,j);addSource(v[0],v[1],tc[j]);}
            }
        }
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
            if(t.w>0&&(b>=t.w/8||max>t.w/8)){reject('would-displace-existing-water');continue;}
            var ov=vector(t.m),nv=vector(m);
            if(t.m!==0&&m!==0&&ov[0]*nv[0]+ov[1]*nv[1]<=0){reject('rotate-or-reverse-bank-direction');continue;}
            proposals[k]={x:t.x,y:t.y,b:b,m:m,w:t.w,oldBase:t.b,oldSlope:t.m};
        }
        var initially=Object.keys(proposals).length,spanBase={},pruned=0;
        function baseSpan(v){var vk=key(v[0],v[1]);if(!(vk in spanBase))spanBase[vk]=span(v,{});return spanBase[vk];}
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

var riverJointBlueprintV09008=null;
function riverPlanCombinedJunctionV09008(lakeSections,constructedSections){
    riverJointBlueprintV09008=[];
    var tr=riverSeamTraceBaselineV0889;
    if(!generateWater||!tr||!tr.start||!lakeSections||!constructedSections)return;
    var key=rwbWJKey;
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
    var tr=riverSeamTraceBaselineV0889,plans=riverJointBlueprintV09008||[],modified=0,connected=0,rebuiltIds={},rebuiltChanges=[],rebuiltWaters=[];
    function say(s){log('JOINT TERRAIN v0.9008: '+s);}
    if(!tr||!tr.start||!plans.length){say('No compatible original-water-to-new-bed plan');return false;}
    if(typeof network!=='undefined'&&network.mode!=='none'){say('Only enabled in single-player');return false;}
    var key=rwbWJKey,plain=rwbIsPlainSurfaceTile,rotateCornerBits=rwbWJRotateSlope;
    function dist(a,b){return Math.max(Math.abs(a.x-b.x),Math.abs(a.y-b.y));}
    function near(p,arr,r){for(var i=0;i<arr.length;i++)if(dist(p,arr[i])<=r)return true;return false;}
    function vertices(x,y){return [[x,y],[x,y+1],[x+1,y+1],[x+1,y]];}
    function rawHeights(t){return rwbRawCorners(t.b,rotateCornerBits(t.m),false);}
    function read(x,y){var s=getSurface(x,y);return s?{x:x,y:y,b:s.baseHeight,m:s.slope,w:s.waterHeight}:null;}
    // All 15 non-trivial 4-bit corner masks (0..14), including opposite-corner saddles (5, 10), are native OpenRCT2 slopes.
    function representable(m){return m>=0&&m<=14;}
    var pairs=RWB_EDGE_PAIRS_2,allIds=Object.keys(tr.start);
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
            if(tr.builtBeds[k]){hold('new-bed-fixed');continue;}
            patch[k]=current;
        }
        var ids=Object.keys(patch);
        if(ids.length<4||ids.length>650){say('Mouth '+bp.number+': editable region '+ids.length+' outside 4..650 cap; skipped');continue;}
        var bValues={},boundary={},vSet={},boundPts=[],vertexCache={},vIds=[];
        for(var expandPass=0;expandPass<3;expandPass++){
            ids=Object.keys(patch);
            bValues={};boundary={};vSet={};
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
            boundPts=Object.keys(boundary).map(function(id){return boundary[id];});
            vertexCache={};vIds=Object.keys(vSet);
            var addedBorder=0;
            for(i=0;i<vIds.length;i++){
                k=vIds[i];vv=vSet[k];var ub=9999,lb=2;
                for(j=0;j<bp.seeds.length;j++){
                    var a=bp.seeds[j],d=Math.max(Math.abs(vv[0]-a.x),Math.abs(vv[1]-a.y));
                    ub=Math.min(ub,a.h+2*d);
                }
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
                // If an interior riverbed sits too close to an exterior bank boundary
                // vertex for a single gentle slope step, admit adjacent plain owned tiles
                // so the shared-corner mesh can taper smoothly with zero cliff seams.
                if(expandPass<2&&boundary[k]&&vertexCache[k]!==boundary[k].h&&Object.keys(patch).length<650){
                    var bCells=[[vv[0],vv[1]],[vv[0],vv[1]-1],[vv[0]-1,vv[1]-1],[vv[0]-1,vv[1]]];
                    for(var bc=0;bc<4;bc++){
                        var bx=bCells[bc][0],by=bCells[bc][1],bk=key(bx,by);
                        if(patch[bk]||tr.builtBeds[bk])continue;
                        var bsf=getSurface(bx,by);
                        if(!bsf||!riverIsOwnedSurface(bsf)||!plain(bx,by))continue;
                        var bcur=read(bx,by);
                        if(!bcur||(bcur.m&16)||(bcur.w>0&&bcur.w!==z))continue;
                        if(!near(bcur,bp.mouth,9)||!near(bcur,bp.bed,12))continue;
                        patch[bk]=bcur;addedBorder++;
                    }
                }
            }
            if(!addedBorder)break;
        }
        ids=Object.keys(patch);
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
            var encodedMask=rotateCornerBits(mask);
            if(lo===t.b&&encodedMask===t.m){nope('already-correct');continue;}
            // A sloped shoreline tile with lo < w/8 and hi === w/8 remains flooded;
            // only reject if the base reaches/exceeds water level or top rises above it.
            if(t.w>0&&(lo>=t.w/8||hi>t.w/8)){nope('would-dry-flooded-tile');continue;}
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
            return rwbCornersEdgeMaxGap(h1,h2,pp);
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
        for(i=0;i<changes.length;i++){
            var ch=changes[i],ck=key(ch.x,ch.y);
            rebuiltIds[ck]=z;
            rebuiltChanges.push({x:ch.x,y:ch.y,oldWater:tr.start[ck]?tr.start[ck].w:ch.w});
        }
        for(i=0;i<changes.length;i+=16){
            say('Mouth '+bp.number+' EDITS '+(i+1)+'-'+Math.min(i+16,changes.length)+': '+changes.slice(i,i+16).map(function(s){
                return s.x+','+s.y+':'+s.oldBase+'/0x'+s.oldSlope.toString(16)+'>'+s.b+'/0x'+s.m.toString(16);
            }).join(' | '));
        }
    }
    if(!connected){say('COMPLETE: no accepted joint meshes, legacy shoreline steps remain available.');return false;}
    var newWater=0,dirs4=[[1,0],[-1,0],[0,1],[0,-1]];
    var fillPool={},fpIds=[];
    for(var ai=0;ai<allIds.length;ai++)if(tr.painted[allIds[ai]])fillPool[allIds[ai]]=true;
    var rKeys=Object.keys(rebuiltIds);
    for(ai=0;ai<rKeys.length;ai++)fillPool[rKeys[ai]]=true;
    fpIds=Object.keys(fillPool);
    for(var iter=0;iter<6;iter++){
        var fills=[];
        for(var xi=0;xi<fpIds.length;xi++){
            var id=fpIds[xi];
            var xy=id.split(','),x=+xy[0],y=+xy[1],sf=getSurface(x,y);
            if(!sf||sf.waterHeight||!riverIsOwnedSurface(sf)||!plain(x,y))continue;
            var nearZ={},levels=[];
            for(var d4=0;d4<4;d4++){
                var ns=getSurface(x+dirs4[d4][0],y+dirs4[d4][1]);
                if(ns&&ns.waterHeight>0)nearZ[ns.waterHeight]=true;
            }
            levels=Object.keys(nearZ).map(Number);
            if(levels.length!==1)continue;
            var dest=levels[0],approved=rebuiltIds[id]===dest;
            if(!approved){
                for(var ap=0;ap<plans.length;ap++)if(plans[ap].z===dest&&near({x:x,y:y},plans[ap].bed,4)&&near({x:x,y:y},plans[ap].mouth,5))approved=true;
            }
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
                if(waterSf.waterHeight===fill.z){
                    newWater++;
                    var fk=key(fill.x,fill.y);
                    rebuiltWaters.push({x:fill.x,y:fill.y,oldWater:tr.start[fk]?tr.start[fk].w:0});
                }
            }
        }
    }
    if(rebuiltChanges.length||rebuiltWaters.length)
        riverLogJoinedSandV09101(riverPaintNewJoinTilesV09101(rebuiltChanges,rebuiltWaters),'joint terrain');
    say('COMPLETE: '+connected+'/'+plans.length+' combined mouth(s), '+modified+' terrain tiles rebuilt, '+newWater+
        ' originally dry selected river-mouth tiles connected with water; original water levels unchanged.');
    return connected===plans.length;
}

function riverJoinSameLevelLakeMouths(lakeSections,constructedSections) {
    if(!generateWater||!lakeSections.length)return;
    var painted=getPaintedRiverbedTiles(),mask={},targets={},levels={},dirs=[[1,0],[-1,0],[0,1],[0,-1]];
    for(var j=0;j<painted.length;j++)mask[painted[j].x+','+painted[j].y]=true;
    for(j=0;j<lakeSections.length;j++)levels[lakeSections[j].waterZ]=true;
    var possible=Object.keys(levels).map(Number);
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
    var wetGraded=0,wetHeld=0,wetSamples=[];
    for(j=0;j<painted.length;j++){
        var wp=painted[j],w=getSurface(wp.x,wp.y);
        if(!w||w.waterHeight<=0||!matching[w.waterHeight]||
           !riverIsOwnedSurface(w)||!nearMatchingChannel(wp.x,wp.y,w.waterHeight,2))continue;
        var floor=worldZToBaseHeight(w.waterHeight-waterLevel*16);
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
    var rounded=0,roundHeld=0,roundExamples=[],roundReasons={height:0,edge:0,land:0,occupied:0};
    var edgeSlopeBits=[3,12,9,6]; // +X,-X,+Y,-Y, high land-facing corners: NE, SW, NW, ES (OpenRCT2 N=1,E=2,S=4,W=8)
    var oppositeNeighbor=[[ -1,0 ],[1,0],[0,-1],[0,1]];
    var waterDirections=[[1,0],[-1,0],[0,1],[0,-1]];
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
        var shoreBase=worldZToBaseHeight(waterLevelZ);
        if(bs.baseHeight!==shoreBase+2){roundReasons.height++;continue;}
        var raised=15;
        for(wd=0;wd<4;wd++){
            var wa=getSurface(bx+waterDirections[wd][0],by+waterDirections[wd][1]);
            if(wa&&wa.waterHeight===waterLevelZ)raised&=edgeSlopeBits[wd];
        }
        if(!raised){roundReasons.edge++;continue;}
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
    var landMasks=[3,12,9,6];
    function nearSeed(x,y,set,r){
        if(!set)return false;
        for(var dx=-r;dx<=r;dx++)for(var dy=-r;dy<=r;dy++)
            if(set[(x+dx)+','+(y+dy)])return true;
        return false;
    }
    var plainTile=rwbIsPlainSurfaceTile;
    var shoulder={};
    for(i=0;i<painted.length;i++){
        var pt=painted[i];
        for(var dx=-1;dx<=1;dx++)for(var dy=-1;dy<=1;dy++){
            var k=(pt.x+dx)+','+(pt.y+dy);
            if(full[k])shoulder[k]=true;
        }
    }
    var opened=0,graded=0,oriented=0,held=0,openExamples=[],gradeExamples=[],slopeExamples=[];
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
            if(zKeys.length!==1)continue;
            var z=Number(zKeys[0]);
            if(!channelByLevel[z])continue;
            var edge=cardinal[z]||0,diag=diagonal[z]||0;
            if(edge<1)continue;
            var inBed=!!core[key];
            if(!inBed && (pass>0 || !(edge>=2 || (edge===1&&diag>=2))))continue;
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
    for(i=0;i<painted.length;i++){
        var w=painted[i],wid=w.x+','+w.y,ws=getSurface(w.x,w.y),oldZ=originalWet[wid];
        if(!oldZ||!channelByLevel[oldZ]||!ws||ws.waterHeight!==oldZ||!ws.slope)continue;
        if(!nearSeed(w.x,w.y,channelByLevel[oldZ],9)||!plainTile(w.x,w.y))continue;
        var wetFloor=worldZToBaseHeight(oldZ-waterLevel*16);
        if(wetFloor<2||ws.baseHeight>wetFloor+4)continue;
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

function riverBlendLakeBankSeamsV0877(lakeSections,constructedSections){
    if(!generateWater||!lakeSections||!constructedSections||!lakeSections.length||!constructedSections.length)return;
    var start=Date.now(), i,j,d;
    var fullTiles=buildRiverTileList(getCalculatedTotalWidth(),true),full={};
    for(i=0;i<fullTiles.length;i++)full[fullTiles[i].x+','+fullTiles[i].y]=true;
    var lakes={},channels={},key=rwbWJKey,plain=rwbIsPlainSurfaceTile;
    function near(x,y,dict,r){
        if(!dict)return false;
        for(var dx=-r;dx<=r;dx++)for(var dy=-r;dy<=r;dy++)
            if(dict[key(x+dx,y+dy)])return true;
        return false;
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
    var dirs=[[1,0],[-1,0],[0,1],[0,-1]];
    var edges=RWB_EDGE_PAIRS_4;
    var masks=[0,1,2,3,4,6,7,8,9,11,12,13,14];
    function corners(t){return rwbRawCorners(t.base,t.slope,true);}
    var total=0,changed=0,blocked=0,changedSample=[],result=[];
    var allMismatchBefore=0,allMismatchAfter=0,levels=Object.keys(channels).map(Number);
    for(var zi=0;zi<levels.length;zi++){
        var waterZ=levels[zi],waterBase=worldZToBaseHeight(waterZ),lakeSet=lakes[waterZ],riverSet=channels[waterZ];
        var originals={},states={},candidates=[],id;
        for(i=0;i<fullTiles.length;i++){
            var t=fullTiles[i],x=t.x,y=t.y,s=getSurface(x,y);
            if(!s||!riverIsOwnedSurface(s)||s.waterHeight!==0||!plain(x,y)||(s.slope&16))continue;
            if(!near(x,y,lakeSet,2)||!near(x,y,riverSet,7))continue;
            if(s.baseHeight<waterBase-6||s.baseHeight>waterBase+6)continue;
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
                    if(low<Math.min(baseMin,waterBase))continue;
                    seen[signature]=true;result.push(o);
                }
            }
            return result;
        }
        var choices={};
        for(i=0;i<candidates.length;i++)choices[key(candidates[i].x,candidates[i].y)]=options(candidates[i]);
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
        var before=mismatchSum(originals),after=mismatchSum(states);
        allMismatchBefore+=before.error;allMismatchAfter+=after.error;
        var edits=[];
        for(i=0;i<candidates.length;i++){
            var item=candidates[i],k=key(item.x,item.y),target=states[k];
            if(item.base!==target.base||item.slope!==target.slope)edits.push({x:item.x,y:item.y,old:item,target:target});
        }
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

function riverCompletePaintedLakeMouthsV0878(lakeSections,constructedSections){
    if(!generateWater||!lakeSections||!constructedSections||!lakeSections.length||!constructedSections.length)return;
    var painted=getPaintedRiverbedTiles(),originalLakes={},channels={},originalWet={},
        dirs=[[1,0],[-1,0],[0,1],[0,-1]], diagonals=[[1,1],[1,-1],[-1,1],[-1,-1]],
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
            var foreign=false;
            for(d=0;d<4;d++){
                var dn=getSurface(a.x+diagonals[d][0],a.y+diagonals[d][1]);
                if(dn&&dn.waterHeight>0&&dn.waterHeight!==z){foreign=true;break;}
            }
            if(foreign){limits.foreign++;continue;}
            if(!nearby(a.x,a.y,originalLakes[z],12)||
               !nearby(a.x,a.y,channels[z],16)){limits.far++;continue;}
            var waterBase=worldZToBaseHeight(z);
            if(s.baseHeight<waterBase-4||s.baseHeight>waterBase+2){limits.height++;continue;}
            var base=Math.min(s.baseHeight,waterBase-2),slope=base<waterBase-2?0:mask;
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


function riverBlendLakeSharedEdgesV0884(lakeSections,constructedSections){
    if(!generateWater||!lakeSections||!constructedSections||!lakeSections.length||!constructedSections.length)return;
    var started=Date.now(),foot=buildRiverTileList(getCalculatedTotalWidth(),true),full={},lakes={},channels={};
    var i,j,dirs=[[1,0],[-1,0],[0,1],[0,-1]],diags=[[1,1],[1,-1],[-1,1],[-1,-1]];
    var edgePairs=RWB_EDGE_PAIRS_4;
    var diagPairs=[[2,0],[3,1],[1,3],[0,2]];
    var masks=[0,1,2,3,4,6,7,8,9,11,12,13,14];
    var altered=0,held=0,totalEligible=0,changedWater=0,results=[],samples=[],maxTiles=260;
    var dryCandidates=0,dryChanged=0,wetChanged=0,dryElevated=0;
    var protectedDryLips=0,admittedDryLips=0;
    var protectedConstructedWet=0,protectedLakeInterior=0,protectedOutsideMouth=0;
    var key=rwbWJKey,tilePlain=rwbIsPlainSurfaceTile;
    function near(x,y,set,r){
        if(!set)return false;
        for(var a=-r;a<=r;a++)for(var b=-r;b<=r;b++)if(set[key(x+a,y+b)])return true;
        return false;
    }
    function corners(t){return rwbRawCorners(t.base,t.slope,false);}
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
        for(i=0;i<foot.length;i++){
            var p=foot[i],k=key(p.x,p.y),surf=getSurface(p.x,p.y);
            if(!surf||!riverIsOwnedSurface(surf)||!tilePlain(p.x,p.y)||(surf.slope&16))continue;
            if(surf.waterHeight!==z&&surf.waterHeight!==0)continue;
            if(!near(p.x,p.y,lakes[z],4)||!near(p.x,p.y,channels[z],4)){
                protectedOutsideMouth++;continue;
            }
            var foreign=false;
            for(var fx=-2;fx<=2&&!foreign;fx++)for(var fy=-2;fy<=2;fy++){
                var fs=getSurface(p.x+fx,p.y+fy);
                if(fs&&(fs.waterHeight>0&&fs.waterHeight!==z||(fs.slope&16))){foreign=true;break;}
            }
            if(foreign)continue;
            if(surf.waterHeight===z){
                if(!lakes[z][k]){protectedConstructedWet++;continue;}
                var onRim=false;
                for(var wd=0;wd<4;wd++){
                    var wn=getSurface(p.x+dirs[wd][0],p.y+dirs[wd][1]);
                    if(wn&&wn.waterHeight===0){onRim=true;break;}
                }
                if(!onRim){protectedLakeInterior++;continue;}
                if(surf.baseHeight<shoreBase-6||surf.baseHeight>shoreBase-2)continue;
            }else if(surf.baseHeight===shoreBase-2){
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
                if(Math.abs(dx)+Math.abs(dy)>3)continue;
                var nk=key(t.x+dx,t.y+dy);
                if(allowed[nk])candidateSet[nk]=true;
            }
        });
        Object.keys(candidateSet).forEach(function(k){candidates.push(allowed[k]);});
        candidates.sort(function(a,b){return a.x-b.x||a.y-b.y;});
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
        var shapeGain=baseline.shape-planned.shape,newSevere=false;
        Object.keys(planned.severeEdges).forEach(function(p){
            if(!baseline.severeEdges[p])newSevere=true;
        });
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


function findEnclosedRiverBumps() {
    var full=buildRiverTileList(getCalculatedTotalWidth(),true),inside={},i;
    for(i=0;i<full.length;i++)inside[full[i].x+","+full[i].y]=true;
    var visited={},results=[],groups=0;
    for(i=0;i<riverPoints.length;i++){
        var seed=riverPoints[i],ss=getSurface(seed.x,seed.y);
        if(!riverIsOwnedSurface(ss))continue;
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
            while(g.next<line.length&&budget-->0){
                rwbRasterSegmentV09033(g);
                if(Date.now()-started>=9)break;
            }
            if(g.next<line.length){riverEnclosedScheduleV09021(step);return;}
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

var riverPaintedBedExclusions = null;
// Shared with the river planner's painted-footprint and bump protection.
function riverAuditSet(tiles){
    var out={};
    for(var i=0;i<tiles.length;i++)out[tiles[i].x+","+tiles[i].y]=true;
    return out;
}
var riverWaterfallCandidates=[];
var riverWaterfallCandidateTiles=[];
function waterfallMouthOpening(footprint,contact,axis,awaySign){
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
    var hintStrong=!!flowHint&&Math.max(Math.abs(flowHint.x),Math.abs(flowHint.y))>0.15;
    var axis=hintStrong
        ?(Math.abs(flowHint.x)>=Math.abs(flowHint.y)?'x':'y')
        :(Math.abs(dx)>=Math.abs(dy)?'x':'y');
    var upperAlong=axis==='x'?ua.x:ua.y;
    var lowerAlong=axis==='x'?la.x:la.y;
    if(Math.abs(lowerAlong-upperAlong)<0.5&&!hintStrong){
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
            if(!surface||surface.waterHeight>0)continue;
            seen[key]=true;output.push({x:x,y:y});
        }
    }
    return {tiles:output,axis:axis,upperMouth:top,lowerMouth:bottom,
        offset:bottom.center-top.center,span:maxSpan};
}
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
function waterfallClipStraightPlan(candidate,plan,preserveWidePools){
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
    // Prune planned tiles whose water surface would sit higher than an immediately adjacent
    // existing water tile (which would otherwise create an unwalled vertical water cliff).
    var cliffPruned=0;
    var cliffDirs=[[-1,0],[1,0],[0,-1],[0,1]];
    plan.rows.forEach(function(row){
        var rowZ=row.type==='drop'?row.toZ:row.waterZ;
        if(rowZ===undefined)return;
        var safeTiles=row.tiles.filter(function(pt){
            for(var cd=0;cd<4;cd++){
                var nsf=getSurface(pt.x+cliffDirs[cd][0],pt.y+cliffDirs[cd][1]);
                if(nsf&&nsf.waterHeight>0&&nsf.waterHeight<rowZ)return false;
            }
            return true;
        });
        if(safeTiles.length>0&&safeTiles.length<row.tiles.length){
            cliffPruned+=row.tiles.length-safeTiles.length;
            row.tiles=safeTiles;
            var cAcross=row.tiles.map(function(pt){return candidate.geometry.axis==='x'?pt.y:pt.x;});
            row.left=Math.min.apply(null,cAcross);
            row.right=Math.max.apply(null,cAcross);
        }
    });
    // Prune outer widening pool tiles (not present in the row upstream) that spill past an
    // immediately adjacent lower dry bank corner without any protective wall or downstream drop.
    var uncontainedPruned=0;
    if(!preserveWidePools){
        var flankDirs=[[1,0],[-1,0],[0,1],[0,-1]];
        var flankCorners=[[0,1],[3,2],[0,3],[1,2]];
        var uAxis=candidate.geometry.axis;
        var uCross=function(pt){return uAxis==='x'?pt.y:pt.x;};
        var passRemoved=true;
        while(passRemoved){
            passRemoved=false;
            var plannedMask={};
            plan.rows.forEach(function(r){r.tiles.forEach(function(t){plannedMask[t.x+','+t.y]=true;});});
            for(var ui=1;ui<plan.rows.length;ui++){
                var uRow=plan.rows[ui];
                if(uRow.type!=='pool'||uRow.waterZ===undefined)continue;
                var prevCross={};
                plan.rows[ui-1].tiles.forEach(function(t){prevCross[uCross(t)]=true;});
                var keptU=uRow.tiles.filter(function(pt){
                    if(prevCross[uCross(pt)])return true;
                    for(var fd=0;fd<4;fd++){
                        var nx=pt.x+flankDirs[fd][0],ny=pt.y+flankDirs[fd][1];
                        if(plannedMask[nx+','+ny])continue;
                        var nsf=getSurface(nx,ny);
                        if(!nsf||nsf.waterHeight>0)continue;
                        var hA=rwbWJCorner(nsf.baseHeight,nsf.slope,flankCorners[fd][0])*TERRAIN_BASE_STEP_Z;
                        var hB=rwbWJCorner(nsf.baseHeight,nsf.slope,flankCorners[fd][1])*TERRAIN_BASE_STEP_Z;
                        if(Math.min(hA,hB)<uRow.waterZ)return false;
                    }
                    return true;
                });
                if(keptU.length>0&&keptU.length<uRow.tiles.length){
                    uncontainedPruned+=uRow.tiles.length-keptU.length;
                    uRow.tiles=keptU;
                    var uAcross=uRow.tiles.map(uCross);
                    uRow.left=Math.min.apply(null,uAcross);
                    uRow.right=Math.max.apply(null,uAcross);
                    passRemoved=true;
                }
            }
        }
    }
    var overhangTrimmed=0;
    if(cliffPruned>0||uncontainedPruned>0){
        var fAxis=candidate.geometry.axis;
        var fCross=function(pt){return fAxis==='x'?pt.y:pt.x;};
        for(var fi=1;fi<plan.rows.length;fi++){
            var fRow=plan.rows[fi];
            if(fRow.type!=='drop')continue;
            var upSet={};
            plan.rows[fi-1].tiles.forEach(function(pt){upSet[fCross(pt)]=true;});
            var keptF=fRow.tiles.filter(function(pt){return !!upSet[fCross(pt)];});
            if(keptF.length>0&&keptF.length<fRow.tiles.length){
                overhangTrimmed+=fRow.tiles.length-keptF.length;
                fRow.tiles=keptF;
                var fAcross=fRow.tiles.map(fCross);
                fRow.left=Math.min.apply(null,fAcross);
                fRow.right=Math.max.apply(null,fAcross);
            }
        }
    }
    // Trim dead-end outer overhang tiles on drop/approach rows and abrupt same-basin dead-end
    // corner shelves (>= 2 tiles wider than the next row of the same pool/runout basin) without
    // cascading across drop transitions or squeezing diagonal bank shifts (Issue #73).
    if(candidate&&candidate.geometry&&candidate.geometry.lowerMouth){
        var oAxis=candidate.geometry.axis;
        var oLowerLong=candidate.geometry.lowerMouth.long;
        var oLowerLeft=candidate.geometry.lowerMouth.left;
        var oLowerRight=candidate.geometry.lowerMouth.right;
        var oSign=(candidate.geometry.upperMouth&&oLowerLong<candidate.geometry.upperMouth.long)?-1:1;
        var oLowerScan=Math.max(0,Math.ceil(candidate.geometry.lowerMouth.offset||0));
        var oCross=function(pt){return oAxis==='x'?pt.y:pt.x;};
        for(var oi=plan.rows.length-1;oi>=0;oi--){
            var oRow=plan.rows[oi];
            var keptDown=null;
            if((oRow.type==='pool'||oRow.type==='runout')&&!(oRow.type==='pool'&&preserveWidePools)&&oi+1<plan.rows.length){
                var nextBasin=plan.rows[oi+1];
                if(nextBasin.type===oRow.type&&nextBasin.stageIndex===oRow.stageIndex){
                    var trimLeft=(nextBasin.left-oRow.left>=2)?nextBasin.left:-Infinity;
                    var trimRight=(oRow.right-nextBasin.right>=2)?nextBasin.right:Infinity;
                    if(trimLeft>-Infinity||trimRight<Infinity){
                        keptDown=oRow.tiles.filter(function(pt){
                            var c=oCross(pt);
                            return c>=trimLeft&&c<=trimRight;
                        });
                    }
                }
            }else if(oRow.type==='drop'||oRow.type==='approach'){
                var downSet={};
                if(oi+1<plan.rows.length){
                    var nextRow=plan.rows[oi+1];
                    for(var nj=0;nj<nextRow.tiles.length;nj++)downSet[oCross(nextRow.tiles[nj])]=true;
                }else{
                    var targetLowZ=oRow.type==='drop'?oRow.toZ:oRow.waterZ;
                    for(var lj=0;lj<oRow.tiles.length;lj++){
                        var lc=oCross(oRow.tiles[lj]);
                        for(var sd=0;sd<=oLowerScan;sd++){
                            var scanLong=oLowerLong+oSign*sd;
                            var lx=oAxis==='x'?scanLong:lc,ly=oAxis==='x'?lc:scanLong;
                            if(!isInsideMap(lx,ly))break;
                            var lsf=getSurface(lx,ly);
                            if(lsf&&lsf.waterHeight>0&&(targetLowZ===undefined||lsf.waterHeight===targetLowZ)){
                                downSet[lc]=true;
                                break;
                            }
                            if(lc<oLowerLeft||lc>oLowerRight||!allowed[lx+','+ly])break;
                        }
                    }
                }
                keptDown=oRow.tiles.filter(function(pt){return !!downSet[oCross(pt)];});
            }
            if(keptDown&&keptDown.length>0&&keptDown.length<oRow.tiles.length){
                overhangTrimmed+=oRow.tiles.length-keptDown.length;
                oRow.tiles=keptDown;
                var oAcross=oRow.tiles.map(oCross);
                oRow.left=Math.min.apply(null,oAcross);
                oRow.right=Math.max.apply(null,oAcross);
            }
        }
    }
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
    if(cliffPruned)plan.warnings.push('Pruned '+cliffPruned+
        ' elevated waterfall tile(s) adjacent to lower existing water.');
    if(uncontainedPruned)plan.warnings.push('Pruned '+uncontainedPruned+
        ' uncontained outer widening pool tile(s) over lower dry bank.');
    if(overhangTrimmed)plan.warnings.push('Trimmed '+overhangTrimmed+
        ' dead-end waterfall overhang tile(s) facing dry hillside.');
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
// A completed painted slope is one physical waterfall guide. Nearby-mouth
// recovery is only for guides that could not otherwise connect a waterfall.
function waterfallHasAcceptedSlopeGuideV09088(candidates,guide){
    return candidates.some(function(c){
        return c.source==='painted slope'&&c.guideTiles===guide;
    });
}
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
        var compactBentLip=guide.length<=18&&geometry.span<=9&&guideLipVariation>=2&&
            Math.abs(geometry.offset)<=4;
        geometry.irregular=(upperSpread>=2||lowerSpread>=2||guideOutside>=2||
            Math.abs(geometry.offset)>=6||compactBentLip);
        geometry.guideLipVariation=guideLipVariation;
        geometry.compactBentLip=compactBentLip;
        geometry.mouthSpread={upper:upperSpread,lower:lowerSpread,uncoveredGuide:guideOutside};
        var preview=geometry.tiles.slice();
        if(geometry.irregular){
            guide.forEach(function(pt){var id=k(pt.x,pt.y),sf=getSurface(pt.x,pt.y);
                if(!listed[id]&&!constructed[id]&&sf&&sf.waterHeight===0){
                    listed[id]=true;preview.push({x:pt.x,y:pt.y});
                }
            });
        }
        if(!preview.length&&origin==='direct wet cliff'){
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
        var candidates=[];
        for(var a=0;a<ids.length;a++)for(var b=a+1;b<ids.length;b++){
            var aa=touch[ids[a]],bb=touch[ids[b]];
            if(aa.z===bb.z)continue;
            var upper=aa.z>bb.z?aa:bb,lower=aa.z>bb.z?bb:aa;
            var intermediate=ids.some(function(mid){return touch[mid].z<upper.z&&touch[mid].z>lower.z;});
            if(intermediate)continue;
            candidates.push({upper:upper,lower:lower,first:touchTiles[upper.region],last:touchTiles[lower.region]});
        }
        candidates.sort(function(a,b){return (a.upper.z-a.lower.z)-(b.upper.z-b.lower.z);});
        for(var c=0;c<candidates.length;c++)addCandidate(candidates[c].upper,candidates[c].lower,
            candidates[c].first,candidates[c].last,component,'painted slope');
    });
    componentInfo.forEach(function(guide,componentIndex){
        // A slope component already connected by an accepted painted-slope
        // waterfall is not a new independent waterfall. Reusing that SAME
        // guide to add every nearby pair of elevation regions produced four
        // overlapping extra drops in Flatland_terrain Test Case 04.
        // Other slope components without an accepted connection still use
        // nearby-mouth recovery (necessary for bent/offset river mouths).
        if(waterfallHasAcceptedSlopeGuideV09088(riverWaterfallCandidates,guide)){
            log('WATERFALL SUPPLEMENTARY SKIP: slope component '+(componentIndex+1)+
                ' already connects a waterfall; no duplicate nearby-mouth falls.');
            return;
        }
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
var waterfallPreviewStepOverride=0; // 0 = automatic, per waterfall
var waterfallWizardIndex=0;
var waterfallWizardSelections=[];
var waterfallWizardBatchActive=false;
var waterfallWizardBatchQueue=[];
var waterfallWizardDone=false;
var waterfallWizardRefreshClosing=false;
var waterfallWizardLastPosition=null;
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

var waterfallWizardBusy=false;
var waterfallWizardStarting=false;
var waterfallWizardUndoing=false;
var waterfallTerrainFaultLocked=false; // A failed/mismatched terrain action requires reloading the original park and plugin.
var waterfallPreviewWindowClass='rwb-waterfall-layout-preview';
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
    var g=candidate.geometry;
    var fullWidth=Math.max(1,Math.min(12,g.upperMouth.width,g.lowerMouth.width));
    var ribbon={},mask=[];
    for(var i=0;i<path.length;i++){
        var point=path[i],dir=dirs[point.dir],left=[-dir[1],dir[0]];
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
    // The selected footprint is an authorization boundary, not an excavation
    // request. Only shortest-path cells and their immediate alternatives may
    // be carved; broad distance slack previously excavated entire hillsides.
    var slack=1,channel={},channelCells=[];
    cells.forEach(function(pt){var id=key(pt.x,pt.y);
        if(dU[id]===undefined||dL[id]===undefined)return;
        if(dU[id]+dL[id]-1>shortest+slack)return;
        channel[id]=pt;channelCells.push(pt);
    });
    // A valid waterfall must remain a corridor, not a basin spanning the
    // selection. Reject broad plans before generating any terrain actions.
    var corridorWidth=Math.max(3,Math.min(12,g.upperMouth.width,g.lowerMouth.width));
    var excavationBudget=(shortest+1)*(corridorWidth+2);
    if(channelCells.length>excavationBudget)return invalid('Crossing corridor would excavate '+
        channelCells.length+' tiles (limit '+excavationBudget+'). No terrain changed.');
    var mouthsU={},mouthsL={};
    channelCells.forEach(function(pt){var id=key(pt.x,pt.y);
        Object.keys(upperTouch[id]||{}).forEach(function(a){mouthsU[a]=true;});
        Object.keys(lowerTouch[id]||{}).forEach(function(a){mouthsL[a]=true;});
    });
    var countU=Object.keys(mouthsU).length,countL=Object.keys(mouthsL).length;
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
    // A waterfall face must be one continuous, straight bank-to-bank lip.
    // The topological graph can otherwise produce an L-shaped lip with
    // multiple falling edges per tile, yielding overlapping waterfall walls.
    // v0.9076: The falling face is a single connected edge-path, not
    // necessarily a straight row/column. An offset river can legitimately
    // turn one corner (TC02 Z=304 -> 288). A connected dry/wet edge path
    // allows that without reopening fragmented/branching/closed-loop faces.
    function coherentSingleDropFaceV09070(faces){
        if(!faces||!faces.length)return false;
        var adjacent={},edgesSeen={},tilesSeen={},edgeCount=0,vertexCount=0;
        function vertex(x,y){
            var id=x+','+y;
            if(!adjacent[id]){adjacent[id]=[];vertexCount++;}
            return id;
        }
        function addEdge(a,b){
            var id=a<b?a+'|'+b:b+'|'+a;
            if(edgesSeen[id])return false;
            edgesSeen[id]=true;edgeCount++;
            adjacent[a].push(b);adjacent[b].push(a);
            return adjacent[a].length<=2&&adjacent[b].length<=2;
        }
        for(var i=0;i<faces.length;i++){
            var face=faces[i],tileId=key(face.x,face.y),used={};
            if(tilesSeen[tileId]||!face.edges||face.edges.length<1||face.edges.length>2)
                return false;
            tilesSeen[tileId]=true;
            for(var j=0;j<face.edges.length;j++){
                var side=face.edges[j],a,b;
                if(!Number.isInteger(side)||side<0||side>3||used[side])return false;
                used[side]=true;
                // 0=west, 1=south, 2=east, 3=north (OpenRCT2 wall direction).
                if(side===0){a=vertex(face.x,face.y);b=vertex(face.x,face.y+1);}
                else if(side===1){a=vertex(face.x,face.y+1);b=vertex(face.x+1,face.y+1);}
                else if(side===2){a=vertex(face.x+1,face.y);b=vertex(face.x+1,face.y+1);}
                else {a=vertex(face.x,face.y);b=vertex(face.x+1,face.y);}
                if(!addEdge(a,b))return false;
            }
            // Opposite falling faces on one tile form two separate water sheets.
            if((used[0]&&used[2])||(used[1]&&used[3]))return false;
        }
        var vertices=Object.keys(adjacent),endpoints=[];
        for(i=0;i<vertices.length;i++){
            var degree=adjacent[vertices[i]].length;
            if(degree===1)endpoints.push(vertices[i]);
            else if(degree!==2)return false;
        }
        // Two distinct ends and one component: no isolated fragments,
        // intersecting/T-shaped lips, or closed faces encircling a pool.
        if(endpoints.length!==2||edgeCount!==vertexCount-1)return false;
        var visited={},queue=[endpoints[0]],head=0;
        visited[endpoints[0]]=true;
        while(head<queue.length){
            var current=queue[head++],neighbors=adjacent[current];
            for(j=0;j<neighbors.length;j++){
                var n=neighbors[j];
                if(!visited[n]){visited[n]=true;queue.push(n);}
            }
        }
        return queue.length===vertexCount;
    }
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
        if(!coherentSingleDropFaceV09070(faces))return {error:'Lower-shore waterfall face is fragmented, bent or has multiple falling edges; refusing malformed terrain.'};
        for(i=0;i<approach.length;i++){
            pt=approach[i];
            for(d=0;d<4;d++){
                s=getSurface(pt.x+dirs[d][0],pt.y+dirs[d][1]);
                if(s&&s.waterHeight===lowerWet)
                    return {error:'High approach bypasses the drop and touches low lake.'};
            }
        }
        var faceMap={};for(i=0;i<faces.length;i++)faceMap[key(faces[i].x,faces[i].y)]=true;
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
    function topologyBankExposureV09042(zone,wetByZone,useFacingLowCorner){
        var risk=0,edgesFound=0,max=0;
        for(var ei=0;ei<channelCells.length;ei++){
            var pt=channelCells[ei],id=key(pt.x,pt.y),z=wetByZone[zone[id]];
            for(var dir=0;dir<4;dir++){
                var nx=pt.x+dirs[dir][0],ny=pt.y+dirs[dir][1],nid=key(nx,ny);
                if(zone[nid]!==undefined)continue;
                var sf=getSurface(nx,ny);
                if(!sf)continue;
                var edgeZ;
                if(useFacingLowCorner){
                    var pair=RWB_EDGE_PAIRS_4[dir];
                    edgeZ=Math.min(
                        rwbWJCorner(sf.baseHeight,sf.slope,pair[0][1]),
                        rwbWJCorner(sf.baseHeight,sf.slope,pair[1][1])
                    )*TERRAIN_BASE_STEP_Z;
                }else{
                    edgeZ=sf.baseHeight*TERRAIN_BASE_STEP_Z+
                        ((sf.slope&15)?TERRAIN_BASE_STEP_Z:0)+
                        ((sf.slope&16)?TERRAIN_BASE_STEP_Z:0);
                }
                var gap=z-Math.max(sf.waterHeight||0,edgeZ);
                if(gap>0){risk+=gap*gap;edgesFound++;max=Math.max(max,gap);}
            }
        }
        return {risk:risk,count:edgesFound,max:max};
    }
    function buildBalancedSingleV09042(allowZeroApproach){
        var allCandidates=[],fromBase=worldZToBaseHeight(upperWet-waterLevel*WATER_SURFACE_STEP_Z);
        var toBase=worldZToBaseHeight(lowerWet-waterLevel*WATER_SURFACE_STEP_Z);
        var farthest=0;
        channelCells.forEach(function(pt){farthest=Math.max(farthest,dU[key(pt.x,pt.y)]);});
        var minCutoff=allowZeroApproach?0:1;
        for(var cutoff=minCutoff;cutoff<=farthest;cutoff++){
            var zone={},approach=[],lowerCells=[],face=[],runout=[],lowTouch=false,valid=true;
            for(var i=0;i<channelCells.length;i++){
                var pt=channelCells[i],id=key(pt.x,pt.y),upperSide=cutoff>0&&dU[id]<=cutoff&&!lowerTouch[id];
                var sf=getSurface(pt.x,pt.y),target=upperSide?fromBase:toBase;
                if((cutoff>0&&upperTouch[id]&&!upperSide)||lowerTouch[id]&&upperSide||!sf||Math.abs(sf.baseHeight-target)>40||
                   (upperSide&&target>sf.baseHeight+2)){valid=false;break;}
                zone[id]=upperSide?0:1;
                if(upperSide)approach.push(pt);else lowerCells.push(pt);
            }
            if(!valid||(!allowZeroApproach&&!approach.length)||!lowerCells.length)continue;
            var q=[],lowFed={},head=0;
            lowerCells.forEach(function(pt){if(lowerTouch[key(pt.x,pt.y)]){
                var id=key(pt.x,pt.y);if(!lowFed[id]){lowFed[id]=true;q.push(pt);}
            }});
            while(head<q.length){var p=q[head++];for(var di=0;di<4;di++){
                var nx=p.x+dirs[di][0],ny=p.y+dirs[di][1],nid=key(nx,ny);
                if(zone[nid]===1&&!lowFed[nid]){lowFed[nid]=true;q.push(channel[nid]);}
            }}
            if(q.length!==lowerCells.length)continue;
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
            if(!face.length||walls<2||!coherentSingleDropFaceV09070(face))continue;
            for(i=0;i<approach.length;i++)for(var di=0;di<4;di++){
                var pt=approach[i],nx=pt.x+dirs[di][0],ny=pt.y+dirs[di][1];
                var sf=getSurface(nx,ny);
                if(sf&&sf.waterHeight===lowerWet){valid=false;break;}
            }
            if(!valid)continue;
            var score=topologyBankExposureV09042(zone,[upperWet,lowerWet],!!allowZeroApproach);
            allCandidates.push({zone:zone,approach:approach,face:face,runout:runout,
                exposure:score,walls:walls,cutoff:cutoff});
        }
        if(!allCandidates.length)return null;
        allCandidates.sort(function(a,b){return a.exposure.risk-b.exposure.risk ||
            a.exposure.count-b.exposure.count || a.walls-b.walls || a.cutoff-b.cutoff;});
        var best=allCandidates[0],rows=[];
        if(best.approach.length)rows.push({index:rows.length,type:'approach',stageIndex:0,tiles:best.approach,waterZ:upperWet});
        rows.push({index:rows.length,type:'drop',stageIndex:0,tiles:best.face,fromZ:upperWet,toZ:lowerWet});
        if(best.runout.length)rows.push({index:rows.length,type:'runout',stageIndex:0,tiles:best.runout,waterZ:lowerWet});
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
        if(typeof selectedBankType!=='undefined'&&selectedBankType==='riverwalk'&&!c.waterJoinShoreline){
            var rwBalanced=buildBalancedSingleV09042(true);
            if(rwBalanced)return rwBalanced;
        }
        if(largeHybridTopoV09042&&!c.waterJoinShoreline){
            var balanced=buildBalancedSingleV09042();
            if(balanced)return balanced;
            return invalid('No safe single-drop handoff keeps the tall upper water supported and its lower runout connected. No terrain changed.');
        }
        var nearLake=buildLowerShoreSingle();
        if(nearLake.error){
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
            // Crossing channels can legitimately require excavation on both sides
            // of a single falling face. The lower-shore planner has already
            // verified upper-source reachability, lower-runout drainage and
            // absence of a high-water bypass. Keep its geometry if its banks
            // remain supported, instead of rejecting solely on row counts.
            var crossingExposure=topologyBankExposureV09042(nearLake.topologyZone,
                [upperWet,lowerWet]);
            var bankAllowance=heightLevels*TERRAIN_BASE_STEP_Z;
            if(crossingExposure.max<=bankAllowance && nearLake.topologyEdges>=2){
                log('WATERFALL SINGLE-DROP CROSSING FALLBACK: source-fed approach and '+
                    'draining runout verified; exposed bank edges='+crossingExposure.count+
                    ', maximum gap='+crossingExposure.max+' Z; allowing connected lower-shore split.');
                nearLake.warnings.push('Crossing-waterway handoff: verify both shorelines after construction.');
                return nearLake;
            }
            return invalid('Single-drop lower-shore split has no supported alternative; '+
                'bank exposure='+crossingExposure.max+' Z exceeds '+bankAllowance+
                ' Z or falling-face support is insufficient. No terrain changed.');
        }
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

function waterfallPlanWetEdgeCandidate(candidate){
    var c=candidate,offset=(waterLevel-riverDepth)*16;
    var high=c.upper.z+offset,low=c.lower.z+offset;
    if(!isValidWaterWorldZ(high)||!isValidWaterWorldZ(low)||high<=low)return null;
    var uc=c.upperContact||[],lc=c.lowerContact||[],guide=c.guideTiles||[];
    if(!uc.length||!lc.length)return null;
    var authorized=waterfallGetWaterCorridor(),dirs=[[1,0],[-1,0],[0,1],[0,-1]];
    var edgeDir=[2,0,1,3],all={},faceList=[];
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
    if(!candidate.routeCache)candidate.routeCache={route:waterfallFindRoutedCentreline(candidate)};
    var route=candidate.routeCache.route;
    if(route){
        var g0=candidate.geometry,orthogonal=0;
        for(var ri=0;ri<route.path.length;ri++){
            var direction=route.path[ri].dir;
            if((g0.axis==='x'&&direction>=2)||(g0.axis==='y'&&direction<2))orthogonal++;
        }
        var perpendicular=orthogonal>=Math.max(3,route.path.length*0.6);
        var strongCorner=Math.abs(g0.offset)>=8;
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
    var waterHeightSteps=totalHeightWorldZ/WATER_SURFACE_STEP_Z;
    var waterHeightsValid=isValidWaterWorldZ(candidate.upper.z)&&
        isValidWaterWorldZ(candidate.lower.z)&&Number.isInteger(waterHeightSteps)&&waterHeightSteps>0;
    var innerRows=Math.max(0,span-1);
    var maximum=Math.max(1,Math.min(waterHeightsValid?waterHeightSteps:1,Math.floor((innerRows+1)/2),8));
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
        if(steps===1)dropRows=[customDropRows?customDropRows[0]:1];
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
        for(r=1;r<=innerRows;r++){
            var faceIndex=dropRows.indexOf(r),kind,stageIndex;
            if(faceIndex!==-1){kind='drop';stageIndex=faceIndex;}
            else if(r<firstDrop){kind='approach';stageIndex=0;}
            else if(r>lastDrop){kind='runout';stageIndex=steps;}
            else{
                kind='pool';stageIndex=0;
                while(stageIndex<dropRows.length&&dropRows[stageIndex]<r)stageIndex++;
                stageIndex=Math.max(0,stageIndex-1);
            }
            var fraction=r/span,b=boundsAt(fraction);
            if(steps===1){
                if(kind==='drop'){
                    if(overlapWidth>0){b={left:overlapLeft,right:overlapRight};}
                    else{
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
                var fprev=dropRows[stageIndex]/span,fnext=dropRows[stageIndex+1]/span;
                var prev=boundsAt(fprev),next=boundsAt(fnext);
                // Taper each intermediate pool between its bounding drop faces.
                // Taking the union of both faces made the full pool as wide as
                // their widest combined extent, producing protruding edge tiles
                // when the waterfall bends or the mouths are laterally offset.
                var poolFraction=(r-dropRows[stageIndex])/(dropRows[stageIndex+1]-dropRows[stageIndex]);
                b={left:prev.left+(next.left-prev.left)*poolFraction,
                    right:prev.right+(next.right-prev.right)*poolFraction};
            }
            var crossMin=Math.ceil(b.left-0.00001),crossMax=Math.floor(b.right+0.00001);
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
                if(surface.waterHeight>=waterZ)continue;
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
        // Every drop, including the first, may need to move downstream.
        // Evaluate complete sequences rather than freezing the first at row 1.
        var variants=[],seen={};
        function add(rows){
            if(rows[0]<1||rows[rows.length-1]>innerRows)return;
            for(var k=1;k<rows.length;k++)if(rows[k]<=rows[k-1]+1)return;
            var key=rows.join(',');if(seen[key])return;
            seen[key]=true;variants.push(rows);
        }
        for(var shift=0;shift<=Math.min(innerRows-positions[positions.length-1],8);shift++)
            add(positions.map(function(p){return p+shift;}));
        for(var k=0;k<positions.length;k++)for(var delta=-3;delta<=3;delta++){
            if(!delta)continue;
            var copy=positions.slice();copy[k]+=delta;add(copy);
        }
        // On longer stepped reaches, search coordinated drop positions.
        // A single-face shift cannot optimize four consecutive drops.
        // Keep 3 full pool rows between candidates and cap exploration at 100.
        if(steps>2){
            var minimumGap=4;
            function extend(current,next){
                if(variants.length>=100)return;
                if(current.length===steps){add(current.slice());return;}
                var remaining=steps-current.length-1;
                for(var at=next;at+remaining*minimumGap<=innerRows;at++){
                    current.push(at);
                    extend(current,at+minimumGap);
                    current.pop();
                    if(variants.length>=100)return;
                }
            }
            extend([],1);
        }else if(steps===2){
            // TC08: shifting one falling face at a time can leave the upper
            // face on unsupported bank even when a safe two-face arrangement
            // exists. Enumerate both positions together while preserving
            // at least three interior pool rows and limiting extra work.
            // Do not change the already accepted three/four-drop search.
            var minPoolGap=4;
            for(var first=1;first<=innerRows-minPoolGap&&variants.length<100;first++){
                for(var second=first+minPoolGap;second<=innerRows&&variants.length<100;second++)
                    add([first,second]);
            }
        }
        return variants;
    }
    // Score exposed lateral edges at the falling face, not just pool rows.
    // Evaluate actual low corners at the face and its downstream bank seam.
    // Using the highest corner falsely treats a sloping, exposed bank as a wall.
    function dropBankExposure(plan){
        var risk=0;
        plan.rows.forEach(function(row){
            if(row.type!=='drop')return;
            var stage=plan.stages.filter(function(st){return st.type==='drop'&&st.index===row.stageIndex+1;})[0];
            if(!stage)return;
            var waterZ=stage.fromZ+waterOffsetForEdges;
            // Use the final authorized cross-section, not the wider pre-clip
            // footprint. Otherwise a candidate can score well and then lose
            // bank-edge cells during waterfallClipStraightPlan().
            var allowed=waterfallGetWaterCorridor(),cross=[];
            row.tiles.forEach(function(pt){
                if(allowed[pt.x+','+pt.y]&&riverIsOwnedTile(pt.x,pt.y))
                    cross.push(axis==='x'?pt.y:pt.x);
            });
            if(!cross.length){risk+=1000;return;}
            var left=Math.min.apply(null,cross),right=Math.max.apply(null,cross);
            if(cross.length!==right-left+1)risk+=1000;
            for(var side=-1;side<=1;side+=2){
                var across=side<0?left-1:right+1;
                for(var alongOffset=0;alongOffset<=1;alongOffset++){
                    var along=row.along+sign*alongOffset;
                    var x=axis==='x'?along:across,y=axis==='x'?across:along;
                    var surface=getSurface(x,y);
                    if(!surface){risk+=100;continue;}
                    if(surface.waterHeight>=waterZ)continue;
                    // Inspect the two corners on the edge facing the water,
                    // rather than the tile's lowest corner (which may be on
                    // the far side of a perfectly adequate sloping bank).
                    var edgeBits=axis==='x'?(side<0?[4,8]:[1,2]):
                        (side<0?[2,4]:[1,8]);
                    var slope=surface.slope||0,base=surface.baseHeight*TERRAIN_BASE_STEP_Z;
                    var a=base+((slope&edgeBits[0])?2*TERRAIN_BASE_STEP_Z:0);
                    var b=base+((slope&edgeBits[1])?2*TERRAIN_BASE_STEP_Z:0);
                    var edgeZ=Math.min(a,b);
                    if(edgeZ<waterZ)risk+=1+(waterZ-edgeZ)/WATER_SURFACE_STEP_Z;
                }
            }
        });
        return risk;
    }
    var result=null;
    for(var n=requested;n>=1;n--){
        result=makePlan(n);
        if(result&&n===1){
            var initialDropRisk=dropBankExposure(result),bestDropRisk=initialDropRisk;
            var bestDropRow=1;
            for(var faceRow=2;faceRow<=innerRows;faceRow++){
                var shifted=makePlan(1,[faceRow]);
                if(!shifted)continue;
                var shiftedRisk=dropBankExposure(shifted);
                if(shiftedRisk<bestDropRisk-0.01 ||
                    (Math.abs(shiftedRisk-bestDropRisk)<0.01&&faceRow>bestDropRow)){
                    result=shifted;bestDropRisk=shiftedRisk;bestDropRow=faceRow;
                }
            }
            if(bestDropRow!==1)result.warnings.push('BANK-CONSTRAINED DROP: moved singular waterfall face to row '+bestDropRow+
                ' (bank exposure '+initialDropRisk.toFixed(1)+' -> '+bestDropRisk.toFixed(1)+').');
            if(bestDropRisk>0)result.warnings.push('No fully bank-contained singular drop row found (minimum exposure '+bestDropRisk.toFixed(1)+'); waterfall placement requires bank correction.');
        }
        if(result&&n>1){
            // Never optimize pools in isolation: a lower pool-edge score can
            // move the falling face into an exposed bank. Evaluate both.
            var initialPoolRisk=poolEdgeExposure(result).risk;
            var initialFaceRisk=dropBankExposure(result);
            var bestPoolRisk=initialPoolRisk,bestFaceRisk=initialFaceRisk;
            // The baseline layout's intermediate pool depth is part of the
            // user's intended waterfall geometry, not expendable spacing.
            // TC04's accepted two-row pool was incorrectly collapsed to one
            // row when the bank-exposure optimizer moved the second drop.
            // Never make an already viable pool shallower while optimizing
            // banks. Single-row pools remain valid when initially necessary.
            var baselinePoolMin=Infinity;
            result.stages.forEach(function(stage){
                if(stage.type==='pool')baselinePoolMin=Math.min(baselinePoolMin,stage.rows);
            });
            var alternatives=candidateDropRows(n);
            for(var ai=0;ai<alternatives.length;ai++){
                var alternate=makePlan(n,alternatives[ai]);
                if(!alternate)continue;
                var alternatePoolMin=Infinity;
                alternate.stages.forEach(function(stage){
                    if(stage.type==='pool')alternatePoolMin=Math.min(alternatePoolMin,stage.rows);
                });
                // Never shorten an accepted two-row pool (TC04).
                // Larger four-row pools may shrink to three when doing
                // so permits safer, bank-supported waterfall placement.
                var minimumPool=Math.min(3,baselinePoolMin);
                if(alternatePoolMin<minimumPool)continue;
                var faceRisk=dropBankExposure(alternate);
                var poolRisk=poolEdgeExposure(alternate).risk;
                // Prefer fully bank-contained faces first; then minimize
                // remaining exposure. Favor downstream placement on ties.
                var score=faceRisk*100+poolRisk;
                var bestScore=bestFaceRisk*100+bestPoolRisk;
                var candidateFaces=alternate.rows.filter(function(r){return r.type==='drop';});
                var currentFaces=result.rows.filter(function(r){return r.type==='drop';});
                var later=candidateFaces[0].index>currentFaces[0].index;
                // With only two drops, avoid pushing both falls toward the
                // downstream end of a long river just because several faces
                // have identical bank exposure. Prefer the first safe face
                // closer to the upper mouth, then a longer intermediate pool.
                // The three/four-drop tie-breaking policy is unchanged.
                if(n===2)later=candidateFaces[0].index<currentFaces[0].index||
                    (candidateFaces[0].index===currentFaces[0].index&&
                     candidateFaces[1].index>currentFaces[1].index);
                if(score<bestScore-0.01||(Math.abs(score-bestScore)<0.01&&later)){
                    result=alternate;bestFaceRisk=faceRisk;bestPoolRisk=poolRisk;
                }
            }
            if(bestFaceRisk<initialFaceRisk-0.01||bestPoolRisk<initialPoolRisk-0.01){
                result.warnings.push('BANK-CONSTRAINED STEPPED DROPS: face exposure '+initialFaceRisk.toFixed(1)+
                    ' -> '+bestFaceRisk.toFixed(1)+', pool exposure '+initialPoolRisk.toFixed(1)+' -> '+bestPoolRisk.toFixed(1)+
                    '; drop positions='+result.rows.filter(function(r){return r.type==='drop';}).map(function(r){return r.index;}).join(','));
            }
            if(bestFaceRisk>0||bestPoolRisk>0)result.warnings.push('Waterfall bank containment incomplete: face risk '+bestFaceRisk.toFixed(1)+
                ', pool risk '+bestPoolRisk.toFixed(1)+'.');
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
function waterfallWizardOrder(){
    riverWaterfallCandidates.sort(function(a,b){
        return b.upper.z-a.upper.z || b.lower.z-a.lower.z ||
            a.geometry.upperMouth.long-b.geometry.upperMouth.long;
    });
    waterfallWizardIndex=0;waterfallWizardSelections=[];
    waterfallWizardBatchActive=false;waterfallWizardBatchQueue=[];
    waterfallWizardDone=false;waterfallWizardRefreshClosing=false;waterfallWizardLastPosition=null;
    for(var i=0;i<riverWaterfallCandidates.length;i++){
        var natSeed = Math.floor(Math.random() * 2147483646) + 1;
        waterfallWizardSelections.push({
            steps:0,
            poolExtra:waterfallDefaultPoolExtra,
            naturalizeMode:waterfallNaturalizeMode,
            churnEnabled:!!waterfallChurnEnabled,
            poolExtraCustom:false,
            naturalizeCustom:false,
            churnCustom:false,
            state:'pending',
            naturalizeSeed:natSeed
        });
    }
    waterfallRestoreTestSettings();
}

// Naturalizes straight waterfall drop lips by randomly indenting or protruding interior tiles
// (up to 1 tile on "low", up to 2 tiles on "high") independently per step while anchoring far ends.
// For 2-tile-wide waterfalls, 1 tile may adjust only if it does not protrude past the adjacent
// ground slope (zero exposed water edges). Never blocks a build: gracefully scales back or
// falls back to the straight plan if space or flanking ground is too tight.
function waterfallApplyNaturalizeV09136(candidate, plan, setting) {
    var natMode = (setting && typeof setting.naturalizeMode === 'string') ? setting.naturalizeMode : waterfallNaturalizeMode;
    if (natMode !== 'low' && natMode !== 'high') return plan;
    if (!plan || !plan.valid || plan.directWet || plan.shoreAnchored || plan.routed) return plan;
    if (!plan.rows || !plan.rows.length || !plan.stages || !plan.stages.length) return plan;
    var g = candidate && candidate.geometry;
    if (!g || !g.upperMouth || !g.lowerMouth) return plan;
    var axis = g.axis;
    var upperLong = g.upperMouth.long, lowerLong = g.lowerMouth.long;
    var sign = lowerLong >= upperLong ? 1 : -1;
    var innerRows = Math.abs(lowerLong - upperLong) - 1;
    if (innerRows < 2) return plan;

    var maxShift = natMode === 'high' ? 2 : 1;
    var steps = plan.steps;
    var waterOffset = (waterLevel - riverDepth) * 16;
    var dirs = [[1, 0], [-1, 0], [0, 1], [0, -1]];
    var edges = [2, 0, 1, 3];
    // Shared physical corners on the neighbor tile facing back toward (x, y) for each dirs[d]:
    // d=0 (+1,0): west edge [0,1]; d=1 (-1,0): east edge [3,2];
    // d=2 (0,+1): north edge [0,3]; d=3 (0,-1): south edge [1,2].
    var neighborSharedCorners = [[0, 1], [3, 2], [0, 3], [1, 2]];

    function key(x, y) { return x + ',' + y; }
    function toXY(r, c) {
        return axis === 'x' ? { x: upperLong + sign * r, y: c } : { x: c, y: upperLong + sign * r };
    }
    function toRC(pt) {
        return axis === 'x'
            ? { r: (pt.x - upperLong) * sign, c: pt.y }
            : { r: (pt.y - upperLong) * sign, c: pt.x };
    }

    var dropStages = [];
    var i, j, s, d;
    for (i = 0; i < plan.stages.length; i++) {
        if (plan.stages[i].type === 'drop') dropStages.push(plan.stages[i]);
    }
    if (dropStages.length !== steps) return plan;

    var stageWaterZ = [dropStages[0].fromZ];
    for (s = 0; s < steps; s++) stageWaterZ.push(dropStages[s].toZ);

    var tileSet = {}, grid = {}, origZone = {};
    var dropRow = new Array(steps + 1);
    var dropCols = new Array(steps + 1);
    for (s = 1; s <= steps; s++) dropCols[s] = [];

    for (i = 0; i < plan.rows.length; i++) {
        var row = plan.rows[i];
        var stageIdx = row.type === 'approach' ? 0
            : (row.type === 'runout' ? steps : (row.stageIndex + 1));
        for (j = 0; j < row.tiles.length; j++) {
            var pt = row.tiles[j];
            var rc = toRC(pt);
            if (rc.r < 1 || rc.r > innerRows) return plan;
            var id = key(pt.x, pt.y);
            tileSet[id] = { x: pt.x, y: pt.y, r: rc.r, c: rc.c, origStage: stageIdx };
            grid[rc.r + ',' + rc.c] = tileSet[id];
            origZone[id] = stageIdx;
            if (row.type === 'drop') {
                var ds = row.stageIndex + 1;
                if (dropRow[ds] === undefined) dropRow[ds] = rc.r;
                if (dropCols[ds].indexOf(rc.c) < 0) dropCols[ds].push(rc.c);
            }
        }
    }
    for (s = 1; s <= steps; s++) {
        if (dropRow[s] === undefined || !dropCols[s].length) return plan;
        dropCols[s].sort(function (a, b) { return a - b; });
    }

    function tileFlankContained(x, y, newWaterZ) {
        for (var fd = 0; fd < 4; fd++) {
            var nx = x + dirs[fd][0], ny = y + dirs[fd][1];
            if (tileSet[key(nx, ny)]) continue;
            var ns = getSurface(nx, ny);
            if (!ns) return false;
            if (ns.waterHeight > 0) {
                if (ns.waterHeight < newWaterZ) return false;
                continue;
            }
            var corners = neighborSharedCorners[fd];
            var hA = rwbWJCorner(ns.baseHeight, ns.slope, corners[0]) * TERRAIN_BASE_STEP_Z;
            var hB = rwbWJCorner(ns.baseHeight, ns.slope, corners[1]) * TERRAIN_BASE_STEP_Z;
            if (Math.min(hA, hB) < newWaterZ) return false;
        }
        return true;
    }

    // Deterministic per-candidate PRNG so preview, build, and pre-build recheck agree identically.
    var baseSeed = (setting && typeof setting.naturalizeSeed === 'number' && setting.naturalizeSeed > 0)
        ? setting.naturalizeSeed
        : ((((upperLong * 73856093) ^ (lowerLong * 19349663) ^ ((g.upperMouth.left || 0) * 83492791) ^ (candidate.upper.z * 2654435761)) >>> 0) || 1337);
    if (setting && !setting.naturalizeSeed) setting.naturalizeSeed = baseSeed;
    var rngState = (baseSeed ^ (steps * 1013904223) ^ (maxShift * 1664525)) >>> 0;
    if (rngState === 0) rngState = 1337;
    function nextRand() {
        rngState = (rngState ^ (rngState << 13)) >>> 0;
        rngState = (rngState ^ (rngState >>> 17)) >>> 0;
        rngState = (rngState ^ (rngState << 5)) >>> 0;
        return (rngState >>> 0) / 4294967296;
    }
    // Warm up xorshift state so small/consecutive seeds have uniform high bits.
    rngState = ((rngState ^ (rngState >>> 16)) * 2246822507) >>> 0;
    if (rngState === 0) rngState = 1337;
    nextRand(); nextRand(); nextRand(); nextRand();

    var chosenPos = new Array(steps + 1);
    var totalMoved = 0;
    var prevPosByCol = null;
    var tileKeys = Object.keys(origZone);
    var liveZone = {};
    for (i = 0; i < tileKeys.length; i++) liveZone[tileKeys[i]] = origZone[tileKeys[i]];

    function buildZoneWithStepShift(baseZone, sIdx, sCols, sR0, shiftArr) {
        var copy = {};
        for (var zi = 0; zi < tileKeys.length; zi++) copy[tileKeys[zi]] = baseZone[tileKeys[zi]];
        for (var sc = 0; sc < sCols.length; sc++) {
            var dVal = shiftArr[sc];
            if (dVal > 0) {
                for (var rUp = sR0; rUp < sR0 + dVal; rUp++) {
                    var gtUp = grid[rUp + ',' + sCols[sc]];
                    if (gtUp) copy[key(gtUp.x, gtUp.y)] = sIdx - 1;
                }
            } else if (dVal < 0) {
                for (var rDn = sR0 + dVal; rDn < sR0; rDn++) {
                    var gtDn = grid[rDn + ',' + sCols[sc]];
                    if (gtDn) copy[key(gtDn.x, gtDn.y)] = sIdx;
                }
            }
        }
        return copy;
    }

    function zonesKeepStagesConnected(testZone) {
        for (var st = 0; st <= steps; st++) {
            var stageKeys = [];
            var stageMap = {};
            for (var ki = 0; ki < tileKeys.length; ki++) {
                var tk0 = tileKeys[ki];
                if (testZone[tk0] === st) {
                    stageKeys.push(tk0);
                    stageMap[tk0] = true;
                }
            }
            if (!stageKeys.length) {
                if (st === 0) continue;
                return false;
            }
            var visited = {};
            var queue = [];
            for (var si = 0; si < stageKeys.length; si++) {
                var sk = stageKeys[si];
                var spt = tileSet[sk];
                var fed = false;
                for (var sd = 0; sd < 4; sd++) {
                    var nx = spt.x + dirs[sd][0], ny = spt.y + dirs[sd][1], nid = key(nx, ny);
                    var nStage = testZone[nid];
                    if (nStage !== undefined) {
                        if (st > 0 && nStage === st - 1) { fed = true; break; }
                    } else if (st <= 1) {
                        var nsf = getSurface(nx, ny);
                        if (nsf && nsf.waterHeight === stageWaterZ[0]) { fed = true; break; }
                    }
                }
                if (fed) {
                    visited[sk] = true;
                    queue.push(sk);
                }
            }
            for (var qi = 0; qi < queue.length; qi++) {
                var qpt = tileSet[queue[qi]];
                for (var qd = 0; qd < 4; qd++) {
                    var nqk = key(qpt.x + dirs[qd][0], qpt.y + dirs[qd][1]);
                    if (stageMap[nqk] && !visited[nqk]) {
                        visited[nqk] = true;
                        queue.push(nqk);
                    }
                }
            }
            if (queue.length !== stageKeys.length) return false;
        }
        return true;
    }

    for (s = 1; s <= steps; s++) {
        var cols = dropCols[s], W = cols.length, r0 = dropRow[s];
        var nextDropR = s < steps ? dropRow[s + 1] : (innerRows + 2);
        var validDeltas = new Array(W);
        var ci, col, delta;

        for (ci = 0; ci < W; ci++) {
            col = cols[ci];
            var list = [0];
            var allowMove = W >= 3 ? (ci > 0 && ci < W - 1) : (W === 2);
            if (allowMove) {
                for (delta = -maxShift; delta <= maxShift; delta++) {
                    if (delta === 0) continue;
                    var pos = r0 + delta;
                    if (pos < 1 || pos > innerRows) continue;
                    if (s < steps && pos > nextDropR - 2) continue;
                    if (prevPosByCol) {
                        var minPrev = -1;
                        if (prevPosByCol[col] !== undefined) minPrev = Math.max(minPrev, prevPosByCol[col] + 2);
                        if (prevPosByCol[col - 1] !== undefined) minPrev = Math.max(minPrev, prevPosByCol[col - 1] + 1);
                        if (prevPosByCol[col + 1] !== undefined) minPrev = Math.max(minPrev, prevPosByCol[col + 1] + 1);
                        if (minPrev >= 0 && pos < minPrev) continue;
                    }
                    if (!grid[pos + ',' + col]) continue;
                    var ok = true;
                    if (delta > 0) {
                        // Protruding forward raises tiles r0 .. pos-1 to upper water stageZ[s - 1].
                        for (var rp = r0; rp < pos; rp++) {
                            var gt = grid[rp + ',' + col];
                            if (!gt || !tileFlankContained(gt.x, gt.y, stageWaterZ[s - 1])) { ok = false; break; }
                        }
                    } else {
                        // Indenting backward drops tiles pos .. r0-1 to lower water stageZ[s].
                        for (var ri = pos; ri < r0; ri++) {
                            if (!grid[ri + ',' + col]) { ok = false; break; }
                        }
                        if (ok && pos === 1 && s === 1) {
                            var upXY = toXY(0, col), upSurf = getSurface(upXY.x, upXY.y);
                            if (!upSurf || upSurf.waterHeight !== stageWaterZ[0]) ok = false;
                        }
                    }
                    if (ok) list.push(delta);
                }
            }
            validDeltas[ci] = list;
        }

        var chosen = new Array(W);
        for (ci = 0; ci < W; ci++) chosen[ci] = 0;

        if (W === 2) {
            var eligibleTwo = [];
            for (ci = 0; ci < 2; ci++) {
                if (validDeltas[ci].length > 1) eligibleTwo.push(ci);
            }
            if (eligibleTwo.length) {
                var firstPick = eligibleTwo[Math.floor(nextRand() * eligibleTwo.length)];
                var twoOrder = [firstPick];
                for (ci = 0; ci < eligibleTwo.length; ci++) {
                    if (eligibleTwo[ci] !== firstPick) twoOrder.push(eligibleTwo[ci]);
                }
                for (var oi2 = 0; oi2 < twoOrder.length; oi2++) {
                    var pickIdx = twoOrder[oi2];
                    var twoOpts = validDeltas[pickIdx].filter(function (v) {
                        return v !== 0 && (maxShift === 1 ? Math.abs(v) === 1 : true);
                    });
                    // Prefer subtle 1-tile shifts even on High (70% +/-1, 30% +/-2 when both exist).
                    var twoOnes = twoOpts.filter(function (v) { return Math.abs(v) === 1; });
                    var twoTwos = twoOpts.filter(function (v) { return Math.abs(v) === 2; });
                    var orderedTwo = [];
                    if (twoOnes.length && twoTwos.length) {
                        var prefFirst = nextRand() < 0.7 ? twoOnes : twoTwos;
                        var prefSecond = prefFirst === twoOnes ? twoTwos : twoOnes;
                        orderedTwo = prefFirst.concat(prefSecond);
                    } else {
                        orderedTwo = twoOpts;
                    }
                    var foundTwo = false;
                    for (var ti = 0; ti < orderedTwo.length; ti++) {
                        var trialTwo = chosen.slice();
                        trialTwo[pickIdx] = orderedTwo[ti];
                        if (zonesKeepStagesConnected(buildZoneWithStepShift(liveZone, s, cols, r0, trialTwo))) {
                            chosen[pickIdx] = orderedTwo[ti];
                            foundTwo = true;
                            break;
                        }
                    }
                    if (foundTwo) break;
                }
            }
        } else if (W >= 3) {
            // Place sparse, contiguous groups of 1, 2, or 3 tiles at the same depth so offsets
            // read as natural rock ledges/coves instead of choppy single-tile teeth.
            var interiorCount = W - 2;
            var groupBudget = maxShift === 1
                ? Math.max(1, Math.floor(interiorCount / 5))
                : Math.max(1, Math.floor(interiorCount / 4));
            var minSingleGroup = interiorCount >= 5 ? 3 : (interiorCount >= 3 ? 2 : 1);
            var maxMoved = maxShift === 1
                ? Math.max(minSingleGroup, Math.min(interiorCount, Math.floor(interiorCount * 0.45)))
                : Math.max(minSingleGroup, Math.min(interiorCount, Math.floor(interiorCount * 0.55)));
            if (interiorCount >= 4 && maxMoved >= interiorCount) maxMoved = interiorCount - 1;
            var movedCount = 0;
            var placedGroups = 0;

            function pickDesiredGroupSize(remainingBudget) {
                var maxSz = Math.min(3, interiorCount, remainingBudget);
                if (interiorCount >= 4 && maxSz >= interiorCount) maxSz = Math.min(maxSz, interiorCount - 1);
                if (maxSz <= 1) return 1;
                var roll = nextRand();
                if (maxSz === 2) return roll < 0.40 ? 1 : 2;
                // maxSz === 3: groups of 1 (20%), 2 (45%), or 3 (35%)
                return roll < 0.20 ? 1 : (roll < 0.65 ? 2 : 3);
            }

            function findContiguousStarts(size, deltaVal) {
                var starts = [];
                for (var st = 1; st <= W - 1 - size; st++) {
                    // Require at least 1 baseline (0) separator tile from any already-placed group.
                    if (st > 1 && chosen[st - 1] !== 0) continue;
                    if (st + size < W - 1 && chosen[st + size] !== 0) continue;
                    var spanOk = true;
                    for (var k = 0; k < size; k++) {
                        if (chosen[st + k] !== 0 || validDeltas[st + k].indexOf(deltaVal) < 0) {
                            spanOk = false;
                            break;
                        }
                    }
                    if (spanOk) {
                        var trialCh = chosen.slice();
                        for (var tk2 = 0; tk2 < size; tk2++) trialCh[st + tk2] = deltaVal;
                        if (zonesKeepStagesConnected(buildZoneWithStepShift(liveZone, s, cols, r0, trialCh))) {
                            starts.push(st);
                        }
                    }
                }
                return starts;
            }

            function tryPlaceGroup(desiredSize, preferredMagnitudes) {
                for (var mi = 0; mi < preferredMagnitudes.length; mi++) {
                    var mag = preferredMagnitudes[mi];
                    var signs = nextRand() < 0.5 ? [mag, -mag] : [-mag, mag];
                    for (var sz = desiredSize; sz >= 1; sz--) {
                        for (var si = 0; si < signs.length; si++) {
                            var dv = signs[si];
                            var starts = findContiguousStarts(sz, dv);
                            if (starts.length) {
                                var pickStart = starts[Math.floor(nextRand() * starts.length)];
                                for (var k = 0; k < sz; k++) chosen[pickStart + k] = dv;
                                movedCount += sz;
                                placedGroups++;
                                return true;
                            }
                        }
                    }
                }
                return false;
            }

            for (var gi = 0; gi < groupBudget && movedCount < maxMoved; gi++) {
                var desiredSz = pickDesiredGroupSize(maxMoved - movedCount);
                var prefMags;
                if (maxShift >= 2 && placedGroups === 0) {
                    prefMags = [2, 1];
                } else if (maxShift >= 2) {
                    prefMags = nextRand() < 0.35 ? [2, 1] : [1, 2];
                } else {
                    prefMags = [1];
                }
                if (!tryPlaceGroup(desiredSz, prefMags)) break;
            }
        }

        var posMap = {};
        for (ci = 0; ci < W; ci++) {
            if (chosen[ci] !== 0) totalMoved++;
            posMap[cols[ci]] = r0 + chosen[ci];
        }
        chosenPos[s] = chosen;
        liveZone = buildZoneWithStepShift(liveZone, s, cols, r0, chosen);
        prevPosByCol = posMap;
    }

    if (totalMoved === 0) return plan;

    // Build updated zone assignment from the chosen per-step drop offsets.
    var zone = liveZone;
    if (!zonesKeepStagesConnected(zone)) return plan;

    // Re-verify bank containment on every tile whose water level rose above its straight-plan elevation.
    for (i = 0; i < tileKeys.length; i++) {
        var tk = tileKeys[i];
        var tRec = tileSet[tk];
        if (stageWaterZ[zone[tk]] > stageWaterZ[tRec.origStage]) {
            if (!tileFlankContained(tRec.x, tRec.y, stageWaterZ[zone[tk]])) return plan;
        }
    }

    // Reconstruct rows, stages, and exact multi-edge drop faces from the naturalized zone map.
    var byStage = new Array(steps + 1);
    var byStageFaces = new Array(steps + 1);
    var byStageRest = new Array(steps + 1);
    for (s = 0; s <= steps; s++) { byStage[s] = []; byStageFaces[s] = []; byStageRest[s] = []; }
    for (i = 0; i < tileKeys.length; i++) {
        var rec = tileSet[tileKeys[i]];
        byStage[zone[tileKeys[i]]].push({ x: rec.x, y: rec.y });
    }

    var totalEdges = 0;
    for (s = 1; s <= steps; s++) {
        for (j = 0; j < byStage[s].length; j++) {
            var cell = byStage[s][j], hit = [];
            for (d = 0; d < 4; d++) {
                var nx = cell.x + dirs[d][0], ny = cell.y + dirs[d][1], nid = key(nx, ny);
                if (zone[nid] !== undefined) {
                    var srcStage = zone[nid];
                    if (srcStage === s - 1) hit.push(edges[d]);
                    else if (srcStage < s - 1) return plan; // Stage jump -> safe fallback to straight
                } else if (s === 1) {
                    var sf = getSurface(nx, ny);
                    if (sf && sf.waterHeight === stageWaterZ[0]) hit.push(edges[d]);
                }
            }
            if (hit.length) {
                byStageFaces[s].push({ x: cell.x, y: cell.y, edges: hit, edge: hit[0] });
                totalEdges += hit.length;
            } else {
                byStageRest[s].push({ x: cell.x, y: cell.y });
            }
        }
        if (!byStageFaces[s].length) return plan;
        if (s < steps && !byStageRest[s].length) return plan;
    }

    // Ensure bottom stage still touches lower river water cleanly.
    var lowerTouchCount = 0;
    for (j = 0; j < byStage[steps].length; j++) {
        var bpt = byStage[steps][j];
        for (d = 0; d < 4; d++) {
            var lsf = getSurface(bpt.x + dirs[d][0], bpt.y + dirs[d][1]);
            if (lsf && lsf.waterHeight === stageWaterZ[steps]) { lowerTouchCount++; break; }
        }
    }
    if (!lowerTouchCount) return plan;

    var rows = [], stages = [], dropTiles = [], poolTiles = [], approachTiles = [], allTiles = [];
    if (byStage[0].length) {
        rows.push({ index: 0, type: 'approach', stageIndex: 0, tiles: byStage[0], waterZ: stageWaterZ[0] });
        for (j = 0; j < byStage[0].length; j++) {
            approachTiles.push(byStage[0][j]);
            allTiles.push(byStage[0][j]);
        }
    }
    for (s = 1; s <= steps; s++) {
        var fromZ = stageWaterZ[s - 1], toZ = stageWaterZ[s];
        var face = byStageFaces[s], rest = byStageRest[s];
        rows.push({ index: s, type: 'drop', stageIndex: s - 1, tiles: face, fromZ: fromZ, toZ: toZ });
        stages.push({
            type: 'drop', index: s, tiles: face, width: face.length,
            fromZ: fromZ, toZ: toZ, heightLevels: (fromZ - toZ) / TERRAIN_BASE_STEP_Z
        });
        for (j = 0; j < face.length; j++) { dropTiles.push(face[j]); allTiles.push(face[j]); }
        if (rest.length) {
            var kind = s === steps ? 'runout' : 'pool';
            rows.push({ index: s, type: kind, stageIndex: s - 1, tiles: rest, waterZ: toZ });
            if (kind === 'pool') {
                for (j = 0; j < rest.length; j++) poolTiles.push(rest[j]);
                stages.push({ type: 'pool', index: s, tiles: rest, rows: 1, waterZ: toZ });
            } else {
                for (j = 0; j < rest.length; j++) approachTiles.push(rest[j]);
            }
            for (j = 0; j < rest.length; j++) allTiles.push(rest[j]);
        }
    }

    var topologyWater = [];
    for (s = 0; s <= steps; s++) topologyWater.push(stageWaterZ[s] - waterOffset);

    var natPlan = {
        routed: true,
        topology: true,
        naturalized: true,
        naturalizeMode: natMode,
        naturalizeMovedCols: totalMoved,
        naturalizeSummary: 'WATERFALL NATURALIZE (' + natMode + '): adjusted ' +
            totalMoved + ' column(s) across ' + steps + ' drop step(s); falling edges=' + totalEdges + '.',
        steps: steps,
        maxSteps: plan.maxSteps,
        dropTiles: dropTiles,
        poolTiles: poolTiles,
        approachTiles: approachTiles,
        allTiles: allTiles,
        rows: rows,
        stages: stages,
        heightLevels: plan.heightLevels,
        span: plan.span,
        overlapWidth: plan.overlapWidth,
        topologyZone: zone,
        topologyWater: topologyWater,
        topologyEdges: totalEdges,
        valid: true,
        warnings: plan.warnings.slice()
    };

    waterfallValidateTopologyFaces(candidate, natPlan);
    if (!natPlan.valid) return plan;
    return natPlan;
}
function waterfallWizardPlan(){
    if(waterfallWizardIndex>=riverWaterfallCandidates.length)return null;
    var setting=waterfallWizardSelections[waterfallWizardIndex];
    // An accepted build changes the original dry footprint into water.
    // Re-planning that completed footprint is not a construction failure.
    // Preserve its successfully verified plan for previews/navigation.
    var completed=riverWaterfallCandidates[waterfallWizardIndex];
    if(setting&&setting.state==='built'&&completed&&completed.stepPlan)
        return completed.stepPlan;
    waterfallPreviewStepOverride=setting.steps;
    var c=riverWaterfallCandidates[waterfallWizardIndex];
    var p=c.directWetBoundary?waterfallPlanWetEdgeCandidate(c):waterfallPlanCandidate(c);
    if(c.directWetBoundary&&!p){
        p={valid:false,routed:true,directWet:true,steps:0,maxSteps:1,
            allTiles:[],dropTiles:[],poolTiles:[],approachTiles:[],rows:[],stages:[],
            heightLevels:(c.upper.z-c.lower.z)/TERRAIN_BASE_STEP_Z,span:0,overlapWidth:0,
            warnings:['Direct cliff source changed or lacks a connected, authorized wet-water edge; no terrain will be changed.']};
    }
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
    waterfallClipStraightPlan(c,p,extra>0);
    waterfallCheckAuthorizedPlan(c,p);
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
    var effNat=(setting&&typeof setting.naturalizeMode==='string')?setting.naturalizeMode:waterfallNaturalizeMode;
    if(p.valid&&!p.directWet&&!p.routed&&effNat!=='off'){
        p=waterfallApplyNaturalizeV09136(c,p,setting);
    }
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
    var st=waterfallWizardSelections[waterfallWizardIndex];
    if(st&&st.state==='built'){
        ui.tileSelection.range=null;ui.tileSelection.tiles=[];
        return;
    }
    var p=waterfallWizardPlan(),tiles=[];
    if(p){
        var candidate=riverWaterfallCandidates[waterfallWizardIndex];
        var source=(!p.valid&&candidate&&candidate.tiles&&candidate.tiles.length)?
            candidate.tiles:p.allTiles;
        for(var j=0;j<source.length;j++)tiles.push({x:source[j].x*TILE_SIZE,y:source[j].y*TILE_SIZE});
        if(!p.valid&&candidate)
            log('WATERFALL PLANNER DETAIL #'+(waterfallWizardIndex+1)+
                ': '+p.warnings.join(' | '));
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
    var c=riverWaterfallCandidates[waterfallWizardIndex],p=plan||waterfallWizardPlan();
    if(!p)return;
    log('WATERFALL WIZARD '+(waterfallWizardIndex+1)+': upper Z='+c.upper.z+' lower Z='+c.lower.z+
        '; drops='+p.steps+'; pool count='+(p.steps-1)+'; pool width extra='+waterfallWizardSelections[waterfallWizardIndex].poolExtra+
        '; footprint='+p.allTiles.length+' cells; valid='+p.valid);
    if(p.naturalizeSummary)log(p.naturalizeSummary);
    if(p.routed&&!p.naturalized){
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
// Navigation never alters the decision to build, defer or skip a waterfall.
function waterfallWizardNavigate(delta){
    if(waterfallWizardStarting||waterfallWizardBusy||waterfallBuildBusy||
       waterfallWizardBatchActive)return;
    if(typeof riverCloseConfirmDialogV09147==='function')riverCloseConfirmDialogV09147();
    var target=waterfallWizardIndex+delta;
    if(target<0||target>=riverWaterfallCandidates.length)return;
    waterfallWizardIndex=target;
    waterfallPreviewOpen();
}
function waterfallWizardFinish(){
    if(waterfallWizardStarting||waterfallWizardBusy||waterfallBuildBusy||
       waterfallWizardBatchActive)return;
    if(typeof riverCloseConfirmDialogV09147==='function')riverCloseConfirmDialogV09147();
    // Pending items deliberately remain unbuilt and retain their saved settings.
    waterfallWizardDone=true;
    waterfallWizardIndex=riverWaterfallCandidates.length;
    waterfallPreviewOpen();
}
function waterfallWizardNext(state){
    if(waterfallWizardStarting||waterfallWizardBusy)return;
    var index=waterfallWizardIndex,st=waterfallWizardSelections[index];
    if(!st)return;
    st.state=state;
    waterfallTestCaseActive=true;
    log('WATERFALL '+(index+1)+' '+state.toUpperCase());
    if(waterfallWizardBatchActive)return; // Batch dispatcher advances only after churn finishes.
    waterfallWizardIndex=index;
    waterfallPreviewOpen();
}
function waterfallWizardBatchStop(reason){
    if(!waterfallWizardBatchActive)return;
    log('WATERFALL BUILD ALL STOPPED: '+reason+'; remaining '+waterfallWizardBatchQueue.length+
        ' pending waterfall(s) preserved.');
    waterfallWizardBatchActive=false;
    waterfallWizardBatchQueue=[];
    if(!waterfallWizardBusy&&!waterfallBuildBusy&&!waterfallWizardStarting)
        waterfallPreviewOpen();
}
function waterfallWizardBatchContinue(){
    if(!waterfallWizardBatchActive)return;
    if(waterfallWizardStarting||waterfallWizardBusy||waterfallBuildBusy)return;
    while(waterfallWizardBatchQueue.length){
        var index=waterfallWizardBatchQueue.shift();
        if(!waterfallWizardSelections[index]||
           waterfallWizardSelections[index].state!=='pending')continue;
        waterfallWizardIndex=index;
        waterfallPreviewOpen();
        if(waterfallWizardIndex!==index ||
           waterfallWizardSelections[index].state!=='pending')continue;
        if(!riverWaterfallCandidates[index].stepPlan.valid){
            waterfallWizardBatchStop('invalid layout at waterfall '+(index+1));
            return;
        }
        // Yield to the game UI before dispatch; normal waterfall safety checks apply.
        context.setTimeout(function(){if(waterfallWizardBatchActive)waterfallWizardBuild();},1);
        return;
    }
    waterfallWizardBatchActive=false;
    // A completed Build All retains the wizard for review. Only Done ends it.
    waterfallPreviewOpen();
}
function waterfallWizardBuildAll(){
    if(waterfallWizardStarting||waterfallWizardBusy||waterfallBuildBusy||
       generationInProgress||waterfallTerrainFaultLocked||waterfallWizardBatchActive)return;
    if(typeof riverCloseConfirmDialogV09147==='function')riverCloseConfirmDialogV09147();
    waterfallWizardBatchQueue=[];
    // Start from the currently selected waterfall, then wrap to pending
    // earlier waterfalls so navigating past one never silently discards it.
    for(var n=0;n<riverWaterfallCandidates.length;n++){
        var index=(waterfallWizardIndex+n)%riverWaterfallCandidates.length;
        if(waterfallWizardSelections[index].state==='pending')
            waterfallWizardBatchQueue.push(index);
    }
    if(!waterfallWizardBatchQueue.length)return;
    waterfallWizardBatchActive=true;
    log('WATERFALL BUILD ALL: '+waterfallWizardBatchQueue.length+
        ' pending waterfall(s) queued; skipped and built waterfall(s) excluded.');
    waterfallWizardBatchContinue();
}
function waterfallUndoRecordSurfaceV09142(record,x,y,baseHeight,slope,waterHeight,surfaceStyle,edgeStyle){
    if(!record)return;
    if(!record.surfaces)record.surfaces={};
    if(!record.surfaceList)record.surfaceList=[];
    var key=x+','+y;
    if(record.surfaces[key])return;
    var sf=getSurface(x,y);
    if(baseHeight===undefined){
        if(!sf)return;
        baseHeight=sf.baseHeight;
        slope=sf.slope;
        waterHeight=sf.waterHeight;
    }
    if(surfaceStyle===undefined&&sf)surfaceStyle=sf.surfaceStyle;
    if(edgeStyle===undefined&&sf)edgeStyle=sf.edgeStyle;
    var snap={x:x,y:y,baseHeight:baseHeight,slope:slope||0,waterHeight:waterHeight||0,
        surfaceStyle:surfaceStyle,edgeStyle:edgeStyle};
    record.surfaces[key]=snap;
    record.surfaceList.push(snap);
}
function waterfallUndoCanUndoV09142(index){
    var c=riverWaterfallCandidates&&riverWaterfallCandidates[index];
    var st=waterfallWizardSelections&&waterfallWizardSelections[index];
    return !!(st&&st.state==='built'&&!st.churnPending&&c&&c.undoRecordV09142);
}
function waterfallUndoRideHasTracksV09142(rideId){
    if(typeof map==='undefined'||!map||!map.size||typeof map.getTile!=='function')return false;
    for(var tx=0;tx<map.size.x;tx++){
        for(var ty=0;ty<map.size.y;ty++){
            var tile=map.getTile(tx,ty);
            if(!tile)continue;
            var len=typeof tile.numElements==='number'?tile.numElements:(tile.elements?tile.elements.length:0);
            for(var i=0;i<len;i++){
                var el=typeof tile.getElement==='function'?tile.getElement(i):(tile.elements?tile.elements[i]:null);
                if(el&&el.type==='track'&&el.ride===rideId)return true;
            }
        }
    }
    return false;
}
function waterfallWizardUndo(){
    if(waterfallWizardStarting||waterfallWizardBusy||waterfallBuildBusy||
       waterfallWizardBatchActive||generationInProgress||waterfallWizardUndoing)return;
    var idx=waterfallWizardIndex,c=riverWaterfallCandidates[idx],st=waterfallWizardSelections[idx];
    if(!waterfallUndoCanUndoV09142(idx))return;
    if(typeof network!=='undefined'&&network.mode!=='none'){
        var mpUndoMsg='Waterfall undo requires single-player mode.';
        if(typeof statusText!=='undefined')statusText=mpUndoMsg;
        if(typeof refreshWindow==='function')refreshWindow();
        if(typeof riverNotifyErrorV09145==='function')riverNotifyErrorV09145('Single-Player Required',mpUndoMsg);
        return;
    }
    var undoRec=c.undoRecordV09142;
    waterfallWizardBusy=true;waterfallBuildBusy=true;waterfallWizardUndoing=true;
    if(typeof waterfallWizardSetControlsBusy==='function')waterfallWizardSetControlsBusy(true);
    if(typeof riverWorkShow==='function')riverWorkShow('Undoing waterfall '+(idx+1)+' of '+riverWaterfallCandidates.length);
    if(typeof waterfallWizardProgress==='function')waterfallWizardProgress('Undoing waterfall','Removing waterfall churn tracks');
    var churnList=(undoRec.churnTracks||[]).slice(),churnAt=0;
    var churnRemoved=0,churnSkipped=0,churnFailed=0,rideDemolished=false;
    var wallList=(undoRec.walls||[]).slice(),wallAt=wallList.length-1;
    var wallsRemoved=0,wallsSkipped=0,wallsFailed=0;
    var surfaceRestored=0,surfaceFailed=0;
    function finishUndo(){
        var surfList=undoRec.surfaceList||[];
        for(var si=surfList.length-1;si>=0;si--){
            var snap=surfList[si],sf=getSurface(snap.x,snap.y);
            if(!sf){surfaceFailed++;continue;}
            try{
                if(snap.waterHeight===0&&sf.waterHeight!==0)sf.waterHeight=0;
                sf.baseHeight=snap.baseHeight;
                sf.slope=snap.slope;
                if(sf.waterHeight!==snap.waterHeight)sf.waterHeight=snap.waterHeight;
                if(snap.surfaceStyle!==undefined&&sf.surfaceStyle!==snap.surfaceStyle)
                    sf.surfaceStyle=snap.surfaceStyle;
                if(snap.edgeStyle!==undefined&&sf.edgeStyle!==snap.edgeStyle)
                    sf.edgeStyle=snap.edgeStyle;
                if(sf.baseHeight===snap.baseHeight&&sf.slope===snap.slope&&sf.waterHeight===snap.waterHeight){
                    surfaceRestored++;
                }else{
                    surfaceFailed++;
                    log('UNDO SURFACE MISMATCH '+snap.x+','+snap.y+': expected base='+snap.baseHeight+
                        ' slope='+snap.slope+' water='+snap.waterHeight+', actual base='+sf.baseHeight+
                        ' slope='+sf.slope+' water='+sf.waterHeight);
                }
            }catch(e){
                surfaceFailed++;
                log('UNDO SURFACE EXCEPTION '+snap.x+','+snap.y+': '+e);
            }
        }
        st.state='pending';
        st.churnPending=false;
        c.builtTilesV09141=null;
        c.undoRecordV09142=null;
        c.stepPlan=null;
        c.invalidPlanLogged=false;
        for(var k=0;k<riverWaterfallCandidates.length;k++){
            if(waterfallWizardSelections[k]&&waterfallWizardSelections[k].state==='covered'&&
               !rwbWaterfallPreviouslyBuiltV09040(k)){
                waterfallWizardSelections[k].state='pending';
                if(riverWaterfallCandidates[k])riverWaterfallCandidates[k].invalidPlanLogged=false;
            }
        }
        waterfallWizardIndex=idx;
        waterfallWizardBusy=false;waterfallBuildBusy=false;waterfallWizardUndoing=false;
        if(typeof riverWorkClose==='function')riverWorkClose();
        log('WATERFALL '+(idx+1)+' UNDONE: surfaces='+surfaceRestored+'/'+surfList.length+
            ' (failed='+surfaceFailed+'), walls='+wallsRemoved+' (skipped='+wallsSkipped+
            ', failed='+wallsFailed+'), churn='+churnRemoved+' (skipped='+churnSkipped+
            ', failed='+churnFailed+'), rideDemolished='+rideDemolished);
        if(typeof statusText!=='undefined'){
            statusText=(surfaceFailed||wallsFailed||churnFailed)?
                'Waterfall undone with warnings; see diagnostic log.':
                'Waterfall '+(idx+1)+' undone; adjust settings and rebuild or skip.';
        }
        if(typeof refreshWindow==='function')refreshWindow();
        if((surfaceFailed||wallsFailed||churnFailed)&&typeof riverNotifyErrorV09145==='function'){
            riverNotifyErrorV09145('Waterfall Undo Warning','Waterfall undone with warnings; see diagnostic log.');
        }
        waterfallPreviewOpen();
    }
    function removeNextWall(){
        if(wallAt<0){
            if(typeof waterfallWizardProgress==='function')waterfallWizardProgress('Undoing waterfall','Restoring terrain and water');
            finishUndo();return;
        }
        var w=wallList[wallAt--];
        if(!waterfallWallExists(w.tx,w.ty,w.z,w.direction,w.object)){
            wallsSkipped++;
            if(((wallList.length-1-wallAt)%16)===0)context.setTimeout(removeNextWall,1);
            else removeNextWall();
            return;
        }
        var args={x:w.x,y:w.y,z:w.z,direction:w.direction};
        try{
            context.executeAction('wallremove',args,function(r){
                if(waterfallActionOK(r))wallsRemoved++;
                else{wallsFailed++;if(wallsFailed<=8)log('UNDO WALL REMOVE FAILED '+w.tx+','+w.ty+' z='+w.z+' dir='+w.direction+' '+JSON.stringify(r));}
                if(((wallList.length-1-wallAt)%16)===0)context.setTimeout(removeNextWall,1);
                else removeNextWall();
            });
        }catch(e){
            wallsFailed++;
            log('UNDO WALL EXCEPTION '+w.tx+','+w.ty+': '+e);
            removeNextWall();
        }
    }
    function startWallPhase(){
        if(typeof waterfallWizardProgress==='function')waterfallWizardProgress('Undoing waterfall','Removing waterfall scenery walls');
        removeNextWall();
    }
    function checkDemolishChurnRide(){
        var rideId=undoRec.churnRideId;
        var hasRide=(rideId!==null&&rideId!==undefined&&typeof map!=='undefined'&&map&&
            typeof map.getRide==='function'&&map.getRide(rideId));
        if(!hasRide||waterfallUndoRideHasTracksV09142(rideId)){
            startWallPhase();return;
        }
        try{
            context.executeAction('ridedemolish',{ride:rideId,modifyType:0},function(r){
                if(waterfallActionOK(r))rideDemolished=true;
                else log('UNDO CHURN RIDE DEMOLISH FAILED #'+rideId+' '+JSON.stringify(r));
                startWallPhase();
            });
        }catch(e){
            log('UNDO CHURN RIDE DEMOLISH EXCEPTION #'+rideId+': '+e);
            startWallPhase();
        }
    }
    function removeNextChurn(){
        if(churnAt>=churnList.length){checkDemolishChurnRide();return;}
        var tr=churnList[churnAt++],foundTrack=false;
        var tile=(typeof map!=='undefined'&&map&&typeof map.getTile==='function')?map.getTile(tr.tx,tr.ty):null;
        if(tile){
            var len=typeof tile.numElements==='number'?tile.numElements:(tile.elements?tile.elements.length:0);
            for(var ei=0;ei<len;ei++){
                var el=typeof tile.getElement==='function'?tile.getElement(ei):(tile.elements?tile.elements[ei]:null);
                if(el&&el.type==='track'&&el.ride===tr.rideId&&el.trackType===tr.trackType){
                    foundTrack=true;break;
                }
            }
        }
        if(!foundTrack){
            churnSkipped++;
            if((churnAt%16)===0)context.setTimeout(removeNextChurn,1);
            else removeNextChurn();
            return;
        }
        var args={x:tr.x,y:tr.y,z:tr.z,direction:tr.direction,trackType:tr.trackType,sequence:tr.sequence||0};
        try{
            context.executeAction('trackremove',args,function(r){
                if(waterfallActionOK(r))churnRemoved++;
                else{churnFailed++;if(churnFailed<=8)log('UNDO CHURN REMOVE FAILED '+tr.tx+','+tr.ty+' '+JSON.stringify(r));}
                if((churnAt%16)===0)context.setTimeout(removeNextChurn,1);
                else removeNextChurn();
            });
        }catch(e){
            churnFailed++;
            log('UNDO CHURN EXCEPTION '+tr.tx+','+tr.ty+': '+e);
            removeNextChurn();
        }
    }
    removeNextChurn();
}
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
    while(waterfallWizardIndex<riverWaterfallCandidates.length){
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
    if(waterfallWizardIndex>=riverWaterfallCandidates.length&&!waterfallWizardDone)
        waterfallWizardIndex=Math.max(0,riverWaterfallCandidates.length-1);
    var existing=ui.getWindow(waterfallPreviewWindowClass);
    var defaultPosition=existing?null:
        (waterfallWizardLastPosition||riverWorkflowChildPositionV09020(396,300));
    var oldX=existing?existing.x:(defaultPosition?defaultPosition.x:null),
        oldY=existing?existing.y:(defaultPosition?defaultPosition.y:null);
    if(existing){
        waterfallWizardLastPosition={x:existing.x,y:existing.y};
        riverWorkflowRememberV09006(existing);
        waterfallWizardRefreshClosing=true;
        try{existing.close();}finally{waterfallWizardRefreshClosing=false;}
    }
    if(waterfallWizardIndex>=riverWaterfallCandidates.length){
        ui.tileSelection.range=null;
        ui.tileSelection.tiles=rwbTC05PartialSessionV09036?
            rwbTC05BlockedHighlightV09036.map(function(p){return {x:p.x*TILE_SIZE,y:p.y*TILE_SIZE};}):[];
        if(rwbTC05PartialSessionV09036&&rwbTC05BlockedHighlightV09036.length)
            log('TC05 PARTIAL END: unbuildable waterfall highlighted in park; do not save this experimental result over your original park.');
        var builtCount=waterfallWizardSelections.filter(function(s){return s.state==='built';}).length;
        var leftCount=waterfallWizardSelections.filter(function(s){return s.state==='pending';}).length;
        log('WATERFALL WIZARD DONE: '+builtCount+' built, '+leftCount+
            ' left unbuilt, '+riverWaterfallCandidates.length+' candidates. No popup.');
        // A finished hybrid route can retain the TC05 review-session flag even
        // after the transaction has committed. Candidate completion, not that
        // stale flag, determines whether the fully built route is replay-safe.
        if(builtCount>0&&builtCount===riverWaterfallCandidates.length&&leftCount===0){
            if(rwbCaptureCompletedRouteV09093())
                log('TC06 REPLAY PROOF v0.9094: all waterfall candidates completed; hybrid review flag='+rwbTC05PartialSessionV09036+'.');
            else
                log('TC06 REPLAY PROOF v0.9094: full build completed, but selected terrain snapshot was unavailable.');
            rwbTC05PartialSessionV09036=false;
            rwbTC05PartialApprovedV09036=false;
        }
        // Done is a silent return to the main Water Wizard page, not an
        // extra work-progress or confirmation dialog.
        if(typeof selectedBankType!=='undefined'&&selectedBankType==='riverwalk'&&
            typeof riverPaintRiverwalkEdgesV09125==='function'&&builtCount>0){
            riverPaintRiverwalkEdgesV09125(getPaintedRiverbedTiles());
        }
        if(builtCount>0&&typeof riverPaintBuiltWaterfallsLandscapingV09141==='function'){
            riverPaintBuiltWaterfallsLandscapingV09141();
        }
        var postWfPalmRes='';
        var postWfForestRes='';
        if(typeof riverFlushTropicalPalmsV09123==='function')
            postWfPalmRes=riverFlushTropicalPalmsV09123('post-waterfall')||'';
        if(typeof riverFlushForestTreesV09141==='function')
            postWfForestRes=riverFlushForestTreesV09141('post-waterfall')||'';
        if(typeof riverFlushRiverwalkPathwaysV09127==='function')
            riverFlushRiverwalkPathwaysV09127('post-waterfall');
        riverClearCompletedSelectionV09134();
        riverWorkClose();
        statusText='';
        if(postWfPalmRes==='no_trees')statusText='No beach trees selected; sandy shore built without trees.';
        else if(postWfForestRes==='no_trees')statusText='No forest trees selected; forest shore built without trees.';
        refreshWindow();
        return;
    }
    waterfallPreviewRefresh();
    var c=riverWaterfallCandidates[waterfallWizardIndex],p=c.stepPlan,st=waterfallWizardSelections[waterfallWizardIndex];
    if(st.state!=='built'&&!p.valid&&!c.invalidPlanLogged){
        log('WATERFALL PLANNER UNBUILDABLE #'+(waterfallWizardIndex+1)+
            ': upper Z='+c.upper.z+' lower Z='+c.lower.z+
            '; '+p.warnings.join(' | '));
        c.invalidPlanLogged=true;
    }
    var locked=waterfallWizardBusy||waterfallWizardStarting||waterfallBuildBusy||
        waterfallWizardBatchActive;
    var state=st.state,terminal=state==='built'||state==='covered';
    var canUndo=!!(st&&st.state==='built'&&!st.churnPending&&c&&c.undoRecordV09142);
    var natModes=(typeof WATERFALL_NATURALIZE_MODES!=='undefined')?WATERFALL_NATURALIZE_MODES:['off','low','high'];
    var effNat=(st&&typeof st.naturalizeMode==='string')?st.naturalizeMode:
        (typeof waterfallNaturalizeMode!=='undefined'?waterfallNaturalizeMode:'off');
    var effChurn=(st&&typeof st.churnEnabled==='boolean')?st.churnEnabled:
        (typeof waterfallChurnEnabled!=='undefined'?!!waterfallChurnEnabled:true);
    var pendingCount=waterfallWizardSelections.filter(function(w){return w.state==='pending';}).length;
    // Standard OpenRCT2 native buttons; no unsupported per-button colour props.
    var uiArgs={classification:waterfallPreviewWindowClass,
        title:'Waterfall Construction ('+(waterfallWizardIndex+1)+' of '+riverWaterfallCandidates.length+')',
        width:396,height:300,colours:[7,7,7],widgets:[
            {type:'groupbox',x:12,y:19,width:372,height:215,
                text:'Build Waterfall '+(waterfallWizardIndex+1)+' of '+riverWaterfallCandidates.length},
            // Small framed panel: native groupbox border with centred prominent text.
            {type:'groupbox',name:'waterfallDropFrame',x:73,y:39,width:250,height:33,text:''},
            {type:'label',name:'waterfallDropCount',x:80,y:52,width:236,height:18,
                textAlign:'centred',
                text:'Create '+p.steps+' waterfall drop'+(p.steps===1?'':'s')},
            // Plain text symbols read clearly at all UI zoom levels; no
            // native arrow sprite graphics or per-button palette overrides.
            {type:'button',name:'waterfallFewerText',x:24,y:82,width:166,height:24,
                text:'- Fewer drops',
                isDisabled:locked||terminal||p.steps<=1,
                onClick:function(){waterfallWizardSetSteps(-1);}},
            {type:'button',name:'waterfallMoreText',x:202,y:82,width:166,height:24,
                text:'+ More drops',
                isDisabled:locked||terminal||p.steps>=p.maxSteps,
                onClick:function(){waterfallWizardSetSteps(1);}},
            {type:'label',x:24,y:115,width:105,height:17,text:'Pool width:'},
            {type:'dropdown',name:'waterfallPoolWidthPopupDropdown',x:137,y:110,width:231,height:24,
                items:['Natural','Wider (+1 tile/side)','Wider (+2 tiles/side)'],
                selectedIndex:st.poolExtra,isDisabled:locked||terminal,
                onChange:function(index){
                    if(waterfallWizardStarting||waterfallWizardBusy||waterfallWizardBatchActive||terminal)return;
                    st.poolExtra=index;st.poolExtraCustom=true;waterfallPreviewOpen();
                }},
            {type:'label',x:24,y:145,width:105,height:17,text:'Naturalize:'},
            {type:'dropdown',name:'waterfallNaturalizePopupDropdown',x:137,y:140,width:231,height:24,
                items:['Off','Low','High'],
                selectedIndex:Math.max(0,natModes.indexOf(effNat)),isDisabled:locked||terminal,
                onChange:function(index){
                    if(waterfallWizardStarting||waterfallWizardBusy||waterfallWizardBatchActive||terminal)return;
                    if(index>=0&&index<natModes.length){
                        st.naturalizeMode=natModes[index];st.naturalizeCustom=true;waterfallPreviewOpen();
                    }
                }},
            {type:'checkbox',name:'waterfallChurnPopupOption',x:24,y:172,width:200,height:16,
                text:'Waterfall churn',isChecked:effChurn,isDisabled:locked||terminal,
                onChange:function(checked){
                    if(waterfallWizardStarting||waterfallWizardBusy||waterfallWizardBatchActive||terminal)return;
                    st.churnEnabled=!!checked;st.churnCustom=true;
                }},
            // No diagnostics or status banners in the waterfall construction
            // popup. Planner information remains in the main Diagnostic Log.
            // Invalid layout simply disables Build. Real construction failures
            // use the existing safe-abort/error path.
            {type:'button',name:'waterfallUndoAction',x:24,y:200,width:105,height:24,
                text:'Undo',isDisabled:locked||!canUndo,
                onClick:function(){
                    if(typeof waterfallWizardUndoConfirmV09147==='function')waterfallWizardUndoConfirmV09147();
                    else waterfallWizardUndo();
                }},
            {type:'button',name:'waterfallBuildAction',x:144,y:200,width:105,height:24,
                text:waterfallWizardStarting||waterfallWizardBusy?'Building...':'Build',
                isDisabled:locked||terminal||state==='skipped'||waterfallTerrainFaultLocked||!p.valid,
                onClick:waterfallWizardBuild},
            {type:'button',name:'waterfallBuildAllAction',x:264,y:200,width:105,height:24,
                text:'Build All',
                isDisabled:locked||waterfallTerrainFaultLocked||!pendingCount,
                onClick:waterfallWizardBuildAll},
            {type:'button',name:'waterfallPreviousAction',x:24,y:251,width:105,height:24,
                text:'<< Previous',
                isDisabled:locked||waterfallWizardIndex===0,
                onClick:function(){waterfallWizardNavigate(-1);}},
            {type:'button',name:'waterfallNextAction',x:144,y:251,width:105,height:24,
                text:'Next >>',
                isDisabled:locked||waterfallWizardIndex===riverWaterfallCandidates.length-1,
                onClick:function(){waterfallWizardNavigate(1);}},
            {type:'button',name:'waterfallFinishAction',x:264,y:251,width:105,height:24,
                text:'Done',isDisabled:locked,
                onClick:waterfallWizardFinish}
        ],
        onUpdate:function(){
            var current=ui.getWindow(waterfallPreviewWindowClass);
            if(current)waterfallWizardLastPosition={x:current.x,y:current.y};
        },
        onClose:function(){
            if(waterfallWizardRefreshClosing||waterfallWizardDone)return;
            // The native title-bar X is not removable through WindowDesc.
            // Reopen after an accidental X; only Done finalizes the session.
            var closedIndex=waterfallWizardIndex;
            log('WATERFALL WIZARD: title-bar close intercepted; use Done to finish.');
            context.setTimeout(function(){
                if(!waterfallWizardDone&&waterfallWizardIndex===closedIndex&&
                   !ui.getWindow(waterfallPreviewWindowClass))
                    waterfallPreviewOpen();
            },1);
        }
    };
    if(oldX!==null&&oldY!==null){uiArgs.x=oldX;uiArgs.y=oldY;}
    if(oldX!==null&&oldY!==null)waterfallWizardLastPosition={x:oldX,y:oldY};
    ui.openWindow(uiArgs);
    riverWorkflowRememberV09006(ui.getWindow(waterfallPreviewWindowClass));
}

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
            var limit=Math.max(2,worldZToBaseHeight(tile.newWater)-12);
            if(existing.baseHeight<limit || existing.baseHeight>=worldZToBaseHeight(tile.newWater))continue;
            var target=Math.max(limit,existing.baseHeight+1);
            if(tile.newBase>target){tile.newBase=target;queue.push(tile);seedCount++;}
        }
    }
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
        var item=changed[i];
        if(item.newBase!==item.unblendedBase){
            adjusted++;maxDelta=Math.max(maxDelta,item.unblendedBase-item.newBase);
        }
    }
    log('WATERFALL UNDERWATER BLEND: '+adjusted+' new water tiles deepened; '+
        seedCount+' existing-mouth contacts; maximum lowering='+maxDelta+
        ' base units; no existing riverbed or water level modified.');
}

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
            for(var j=0;j<4;j++){
                var nx=x+dirs[j][0],ny=y+dirs[j][1],nkey=nx+','+ny;
                if(!authorized[nkey])continue;
                var nNew=newTiles[nkey],neighbor=nNew?null:getSurface(nx,ny);
                if(nNew&&nNew.newWater===source.newWater)target=Math.min(target,nNew.newBase+1);
                else if(neighbor&&neighbor.waterHeight===source.newWater&&neighbor.slope===0&&
                    riverIsOwnedSurface(neighbor))target=Math.min(target,neighbor.baseHeight+1);
            }
            target=Math.min(surface.baseHeight,Math.max(2,worldZToBaseHeight(source.newWater)-2,target));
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

function waterfallPlanPoolCornerTransitions(changed, authorized, usePhysicalCorners) {
    var t0=Date.now(),dirs=[[-1,0],[1,0],[0,-1],[0,1]];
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
        for(var fd=-1;fd<=1;fd+=2){
            var flat=h+fd;
            if(flat>=2&&flat<wetBase&&flat<=254 && (flat&1)===0)
                out.push({base:flat,slope:0,penalty:5.5+mouthPenalty});
        }
        for(var delta=-2;delta<=1;delta++){
            var base=h+delta;
            if(base<2||base>254||base>=wetBase||(base&1))continue;
            for(var mask=1;mask<15;mask++){
                if(mask===5||mask===10)continue; // avoid saddle shapes
                if(base+2>=wetBase||base+2>254)continue;
                var o={base:base,slope:mask},deviation=0;
                for(var k=0;k<4;k++){
                    var d=corner(o,k)-h;deviation+=d*d;
                }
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
                links[k].push({key:nk,dir:d,fixed:!cells[nk]?other:null});
            }
        }
        function localCost(k,o,state){
            var cost=o.penalty,L=links[k];
            for(var li=0;li<L.length;li++){
                var link=L[li],other=link.fixed||state[link.key];
                if(!other)continue;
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
                    if(!link.fixed && id>link.key)continue;
                    var m=mismatch(o,other,link.dir);
                    err+=m;val+=12*m;
                }
            }
            return {energy:val,mismatch:err};
        }
        var original=objective(states);
        var best=null,bestEnergy=original.energy;
        for(var pass=0;pass<4;pass++){
            var trial={};
            for(ci=0;ci<order.length;ci++){
                tile=order[ci];k=key(tile.x,tile.y);
                trial[k]=baseStates[k];
            }
            if(pass>0){
                for(ci=0;ci<order.length;ci++){
                    tile=order[ci];k=key(tile.x,tile.y);
                    var h0=tile.newBase,seedChoice=null;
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

function waterfallPlanDownstreamBedSubmergence(changed,plan,authorized){
    if(!plan||!plan.shoreAnchored)return {count:0};
    var stage=plan.stages&&plan.stages[0];
    if(!stage||!stage.tiles||!stage.tiles.length)return {error:'Missing singular waterfall stage.'};
    var low=stage.toZ,waterBase=worldZToBaseHeight(low);
    var bed=getPaintedRiverbedTiles(),scheduled={},candidates=[],dirs=[[-1,0],[1,0],[0,-1],[0,1]];
    var edgeCorners=[[[0,1],[3,2]],[[3,2],[0,1]],[[0,3],[1,2]],[[1,2],[0,3]]];
    var key=rwbWJKey,corner=rwbWJCorner;
    for(var i=0;i<changed.length;i++)scheduled[key(changed[i].x,changed[i].y)]=changed[i];
    function nearFall(pt){for(var j=0;j<stage.tiles.length;j++)
        if(Math.abs(pt.x-stage.tiles[j].x)+Math.abs(pt.y-stage.tiles[j].y)<=3)return true;
        return false;
    }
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

function waterfallPlanNearLipWaterlineTips(changed,plan,authorized){
    if(!plan||!plan.shoreAnchored||!plan.rows||!plan.rows.length)return {count:0};
    var key=rwbWJKey,corner=rwbWJCorner;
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
                    var safe=true;
                    for(var dir=0;dir<4&&safe;dir++){
                        var xx=nx+dirs[dir][0],yy=ny+dirs[dir][1],nk=key(xx,yy),ns=getSurface(xx,yy);
                        if(!ns||(staged[nk]?staged[nk].newWater:ns.waterHeight)>0)continue;
                        var e=edgeCorners[dir];
                        for(var v=0;v<2;v++){
                            var cv=corner(ns.baseHeight,ns.slope,e[1][v]);
                            var beforeGap=Math.abs(old[e[0][v]]-cv),afterGap=Math.abs(heights[e[0][v]]-cv);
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
    var unique={};
    for(i=0;i<nodes.length;i++)for(d=0;d<4;d++){
        var tile=nodes[i],nx=tile.x+dirs[d][0],ny=tile.y+dirs[d][1],other=snapshot(nx,ny);
        if(!other)continue;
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
        var index=waterfallWizardIndex,st=waterfallWizardSelections[index],
            locked=busy||waterfallWizardBusy||waterfallWizardStarting||
                waterfallBuildBusy||waterfallWizardBatchActive,
            terminal=!st||st.state==='built'||st.state==='covered',
            canUndo=typeof waterfallUndoCanUndoV09142==='function'?waterfallUndoCanUndoV09142(index):!!(st&&st.state==='built'&&!st.churnPending&&riverWaterfallCandidates[index]&&riverWaterfallCandidates[index].undoRecordV09142),
            pending=waterfallWizardSelections.some(function(x){return x.state==='pending';}),
            candidate=riverWaterfallCandidates[index],
            valid=!!(candidate&&candidate.stepPlan&&candidate.stepPlan.valid);
        var controls=[
            ['waterfallPoolWidthPopupDropdown',locked||terminal],
            ['waterfallNaturalizePopupDropdown',locked||terminal],
            ['waterfallChurnPopupOption',locked||terminal],
            ['waterfallBuildAction',locked||terminal||st.state==='skipped'||waterfallTerrainFaultLocked||!valid],
            ['waterfallBuildAllAction',locked||waterfallTerrainFaultLocked||!pending],
            ['waterfallUndoAction',locked||!canUndo],
            ['waterfallPreviousAction',locked||index<=0],
            ['waterfallNextAction',locked||index>=riverWaterfallCandidates.length-1],
            ['waterfallFinishAction',locked]
        ];
        for(var i=0;i<controls.length;i++){
            var button=w.findWidget(controls[i][0]);
            if(button)button.isDisabled=controls[i][1];
        }
        var undoing=(typeof waterfallWizardUndoing!=='undefined'&&waterfallWizardUndoing);
        var undoBtn=w.findWidget('waterfallUndoAction');
        if(undoBtn)undoBtn.text=busy&&undoing?'Undoing...':'Undo';
        var build=w.findWidget('waterfallBuildAction');
        if(build)build.text=(busy&&!undoing)?'Building...':'Build';
    }catch(e){log('WATERFALL UI feedback: '+String(e));}
}

var waterfallChurnEnabled=true;
// v0.9079: A new shore-anchored waterfall can encircle an originally dry
// tile with four equal-height pool cells. The late shoreline solver may shape
// that tile as a dry bank, but leaving it dry creates a one-tile island in the
// middle of otherwise connected water (RJTC05 original PARK: 57,67).
// Repair the omission IN THE PLAN, before landsetheight or water actions,
// without ever changing an existing water level or modifying an unselected tile.
// v0.9080: Restore one missing dry-bank crest at a shore-anchored fall terminal.
// This never floods the bank or changes original water, lip scenery, or a wet tile.
function waterfallPlanTerminalShoreCrestsV09080(changed,plan,authorized){
    if(!plan||!plan.shoreAnchored||!plan.dropTiles||!plan.dropTiles.length)
        return {count:0};
    var key=function(x,y){return x+','+y;};
    var dirs=[[1,0],[-1,0],[0,-1],[0,1]];
    var pairs=[[[3,2],[0,1]],[[0,1],[3,2]],[[0,3],[1,2]],[[1,2],[0,3]]];
    var legal=[0,1,2,4,8,3,6,9,12,7,11,13,14];
    var staged={},i,d;
    for(i=0;i<changed.length;i++)staged[key(changed[i].x,changed[i].y)]=changed[i];
    function state(x,y){
        var item=staged[key(x,y)];
        if(item)return {b:item.newBase,m:item.newSlope||0,w:item.newWater,item:item};
        var s=getSurface(x,y);
        return s?{b:s.baseHeight,m:s.slope||0,w:s.waterHeight,item:null}:null;
    }
    function c(t,corner){return rwbWJCorner(t.b,t.m,corner);}
    var visited={},fixes=[],outside=0;
    for(var li=0;li<plan.dropTiles.length;li++){
        var lip=plan.dropTiles[li];
        for(var dx=-2;dx<=2;dx++)for(var dy=-2;dy<=2;dy++){
            if(Math.abs(dx)+Math.abs(dy)>2)continue;
            var x=lip.x+dx,y=lip.y+dy,id=key(x,y);
            if(visited[id]||!isInsideMap(x,y))continue;
            visited[id]=true;
            var cur=state(x,y),sf=getSurface(x,y),tile=map.getTile(x,y);
            if(!cur||cur.w||!sf||!tile||tile.numElements!==1||
                !riverIsOwnedSurface(sf))continue;
            if(!authorized[id]&&outside>=1)continue;
            var adj=[],top=-1,bottom=Infinity,topDir=-1;
            for(d=0;d<4;d++){
                var n=state(x+dirs[d][0],y+dirs[d][1]);
                adj.push(n);
                if(n&&n.w>0){
                    if(n.w>top){top=n.w;topDir=d;}
                    if(n.w<bottom)bottom=n.w;
                }
            }
            if(!isValidWaterWorldZ(top)||!isValidWaterWorldZ(bottom)||
                top-bottom!==WATER_SURFACE_STEP_Z||topDir<0)continue;
            var pair=pairs[topDir][0],waterBase=worldZToBaseHeight(top);
            var h0=c(cur,pair[0]),h1=c(cur,pair[1]);
            if(Math.max(h0,h1)!==waterBase||Math.min(h0,h1)!==waterBase-2)continue;
            var choice=null;
            for(var k=0;k<legal.length;k++){
                var mask=legal[k],candidate={b:cur.b,m:mask},raises=0,valid=true;
                for(var corner=0;corner<4;corner++){
                    var old=c(cur,corner),next=c(candidate,corner);
                    var facing=corner===pair[0]||corner===pair[1];
                    if(facing){
                        if(next!==waterBase||next<old||next-old>2){valid=false;break;}
                    }else if(next!==old){valid=false;break;}
                    if(next>old)raises++;
                }
                if(!valid||raises!==1)continue;
                for(d=0;d<4&&valid;d++){
                    var neighbor=adj[d];
                    if(!neighbor){valid=false;break;}
                    if(!neighbor.w || neighbor.w===top){
                        var edge=pairs[d],before=0,after=0;
                        for(var v=0;v<2;v++){
                            var nc=c(neighbor,edge[1][v]);
                            before=Math.max(before,Math.abs(c(cur,edge[0][v])-nc));
                            after=Math.max(after,Math.abs(c(candidate,edge[0][v])-nc));
                        }
                        if(d!==topDir&&after>before)valid=false;
                        if(d===topDir&&after>Math.max(2,before))valid=false;
                    }
                }
                if(valid){choice=candidate;break;}
            }
            if(!choice)continue;
            var item=cur.item;
            if(!item){
                item={x:x,y:y,surface:sf,oldBase:sf.baseHeight,
                    oldSlope:sf.slope,oldWater:sf.waterHeight,
                    newBase:choice.b,newSlope:choice.m,newWater:0,
                    rowType:'waterfallTerminalDryCrest',cornerTransition:true};
                changed.push(item);staged[id]=item;
            }else{
                item.newSlope=choice.m;
                item.cornerTransition=true;
            }
            fixes.push(id+' '+cur.b+'/0x'+cur.m.toString(16)+
                ' -> '+choice.b+'/0x'+choice.m.toString(16));
            if(!authorized[id])outside++;
        }
    }
    log('WATERFALL TERMINAL SHORE CREST v0.9080: '+fixes.length+
        ' dry-bank lip(s) closed; water unchanged, no new water/face tiles; '+
        'exterior shoulders='+outside+'; '+fixes.join(' | '));
    return {count:fixes.length,exterior:outside};
}

function waterfallPlanEnclosedPoolWaterV09079(changed,plan,authorized){
    if(!plan||!plan.shoreAnchored||!plan.dropTiles||!plan.dropTiles.length)
        return {count:0};
    var byKey={},dirs=[[1,0],[-1,0],[0,-1],[0,1]];
    // OpenRCT2 native physical corner mapping for E,W,N,S shared edges.
    var edges=[[[3,2],[0,1]],[[0,1],[3,2]],[[0,3],[1,2]],[[1,2],[0,3]]];
    var legal=[0,1,2,4,8,3,6,9,12,7,11,13,14];
    var key=function(x,y){return x+','+y;};
    for(var ci=0;ci<changed.length;ci++)
        byKey[key(changed[ci].x,changed[ci].y)]=changed[ci];
    function state(x,y){
        var item=byKey[key(x,y)];
        if(item)return {b:item.newBase,m:item.newSlope||0,w:item.newWater,item:item};
        var surf=getSurface(x,y);
        return surf?{b:surf.baseHeight,m:surf.slope||0,w:surf.waterHeight,item:null}:null;
    }
    function corner(t,c){return rwbWJCorner(t.b,t.m,c);}
    var examined={},repaired=[],failed=[];
    for(var lipIndex=0;lipIndex<plan.dropTiles.length;lipIndex++){
        var lip=plan.dropTiles[lipIndex];
        for(var dx=-4;dx<=4;dx++)for(var dy=-4;dy<=4;dy++){
            if(Math.abs(dx)+Math.abs(dy)>4)continue;
            var x=lip.x+dx,y=lip.y+dy,id=key(x,y);
            if(examined[id]||!authorized[id]||!isInsideMap(x,y))continue;
            examined[id]=true;
            var current=state(x,y);
            if(!current||current.w>0)continue;
            var tile=map.getTile(x,y),surface=getSurface(x,y);
            if(!surface||!tile||tile.numElements!==1||!riverIsOwnedSurface(surface))continue;
            var next=[],level=0,valid=true;
            for(var d=0;d<4;d++){
                var nx=x+dirs[d][0],ny=y+dirs[d][1],n=state(nx,ny);
                if(!n||!n.w||(level&&level!==n.w)){valid=false;break;}
                level=n.w;next.push(n);
            }
            if(!valid||!level||!isValidWaterWorldZ(level))continue;
            var wetBase=worldZToBaseHeight(level),best=null,bestCost=Infinity;
            // Only lower existing planned terrain. A legal profile must be
            // entirely beneath the surface, including every raised corner.
            // No existing or other tile's water level may be changed.
            for(var base=current.b-4;base<=current.b;base+=2){
                if(base<2||base>254||(base&1))continue;
                for(var maskIndex=0;maskIndex<legal.length;maskIndex++){
                    var candidate={b:base,m:legal[maskIndex]};
                    var heights=[],raised=false;
                    for(var cr=0;cr<4;cr++){
                        var h=corner(candidate,cr),before=corner(current,cr);
                        if(h>=wetBase||h>before)raised=true;
                        heights.push(h);
                    }
                    if(raised)continue;
                    var score=0,safe=true,totalBefore=0,totalAfter=0;
                    for(d=0;d<4;d++){
                        var pair=edges[d],neighbor=next[d],beforeGap=0,afterGap=0;
                        for(var e=0;e<2;e++){
                            var c=pair[0][e],nc=pair[1][e],nh=corner(neighbor,nc);
                            beforeGap+=Math.pow(corner(current,c)-nh,2);
                            afterGap+=Math.pow(heights[c]-nh,2);
                        }
                        // A fully submerged water tile may redistribute an
                        // existing one-height underwater slope from one edge
                        // to another. Each edge is bounded to a single
                        // native step (two corner units), and the SUM of all
                        // edge discontinuities must not increase. This
                        // allows the real RJTC05 34/0xD -> 32/0xD repair:
                        // preflight 8+0+8+0 becomes 0+8+0+8.
                        if(afterGap>Math.max(8,beforeGap)){safe=false;break;}
                        totalBefore+=beforeGap;totalAfter+=afterGap;
                        score+=16*afterGap;
                    }
                    if(!safe||totalAfter>totalBefore)continue;
                    for(cr=0;cr<4;cr++)
                        score+=0.4*Math.pow(heights[cr]-corner(current,cr),2);
                    if(score<bestCost){bestCost=score;best=candidate;}
                }
            }
            if(!best){
                failed.push(id+' (no non-worsening submerged slope)');
                continue;
            }
            var entry=current.item;
            if(!entry){
                entry={x:x,y:y,surface:surface,oldBase:surface.baseHeight,
                    oldSlope:surface.slope,oldWater:surface.waterHeight,
                    newBase:best.b,newSlope:best.m,newWater:level,
                    rowType:'isolatedPoolRepair'};
                changed.push(entry);byKey[id]=entry;
            }else{
                entry.newBase=best.b;entry.newSlope=best.m;entry.newWater=level;
                entry.rowType='isolatedPoolRepair';
            }
            entry.cornerTransition=best.m!==0;
            repaired.push(id+' '+current.b+'/0x'+current.m.toString(16)+
                ' -> '+best.b+'/0x'+best.m.toString(16)+' water='+level);
            if(repaired.length>12)return {error:'Too many isolated water gaps in waterfall pool'};
        }
    }
    if(failed.length)return {error:'Unable to safely close isolated waterfall water pocket: '+
        failed.slice(0,5).join(' | ')};
    log('WATERFALL ENCLOSED POOL REPAIR v0.9079: '+repaired.length+
        ' fully enclosed dry pocket(s) filled before mutation; '+
        'no existing water changed, total shared-edge error not increased; '+repaired.join(' | '));
    return {count:repaired.length};
}

var RWB_CHURN_NAME="_waterfall_churn_river_rapids";
var RWB_CHURN_RIDE_TYPE=24, RWB_CHURN_TRACK_TYPE=113, RWB_CHURN_INVISIBLE=54;

// Churn is decorative: never leave River Rapids track on exposed shoreline.
// Only reshape an already-wet tile when doing so does not worsen any shared
// vertex discontinuity with the eight surrounding tiles.
// Churn shoreline correction: lower the wet tile and reconcile its immediate
// shared vertices with neighboring tiles. Never change water heights.
function waterfallChurnSubmergeTile(x,y,waterZ,undoRec){
    var center=getSurface(x,y);
    if(!center||waterZ<=0||center.waterHeight!==waterZ)return false;
    var waterBase=waterZ/8, before=[];
    for(var c=0;c<4;c++)before.push(rwbWJCorner(center.baseHeight,center.slope,c));
    if(Math.max.apply(null,before)<waterBase)return true;
    var base=Math.min(center.baseHeight,waterBase-2);
    if(base<2||base%2!==0)return false;
    var tiles=[],centerKey=x+","+y,seen={};
    for(var dx=-1;dx<=1;dx++)for(var dy=-1;dy<=1;dy++){
        var xx=x+dx,yy=y+dy,s=getSurface(xx,yy);
        if(!s)return false;
        var entry={x:xx,y:yy,s:s,oldBase:s.baseHeight,oldSlope:s.slope,
            water:s.waterHeight,profile:null};
        tiles.push(entry);seen[xx+","+yy]=entry;
    }
    var middle=seen[centerKey];
    middle.profile={base:base,slope:0};
    // Adjust a neighbor only when its existing shared vertex would differ
    // from the submerged center by more than one terrain step.
    for(var i=0;i<tiles.length;i++){
        var t=tiles[i];if(t===middle||!t.water)continue; // Do not reshape a previously sculpted dry waterfall bank for decorative churn.
        var original=[],shared=[],needed=false;
        for(c=0;c<4;c++){
            original[c]=rwbWJCorner(t.oldBase,t.oldSlope,c);
            var vertex=getTileCornerVertexKey(t,c);
            for(var cc=0;cc<4;cc++){
                if(vertex!==getTileCornerVertexKey(middle,cc))continue;
                shared.push(c);
                if(Math.abs(original[c]-base)>2)needed=true;
            }
        }
        if(!needed)continue;
        var best=null,bestScore=Infinity;
        // Search legal slopes near the original elevation. Non-shared
        // vertices must remain exactly unchanged, protecting outer banks.
        for(var candidateBase=Math.max(2,t.oldBase-4);candidateBase<=t.oldBase+2;candidateBase+=2){
            for(var mask=0;mask<32;mask++){
                var profile={base:candidateBase,slope:mask},score=0,valid=true;
                for(c=0;c<4;c++){
                    var height=rwbWJCorner(candidateBase,mask,c);
                    if(shared.indexOf(c)>=0){
                        if(Math.abs(height-base)>2){valid=false;break;}
                        score+=Math.abs(height-original[c])*2;
                    }else if(height!==original[c]){valid=false;break;}
                }
                if(!valid)continue;
                // Never expose a previously submerged neighboring tile.
                if(t.water>0&&t.water===waterZ&&Math.max.apply(null,original)<waterBase){
                    for(c=0;c<4;c++)if(rwbWJCorner(candidateBase,mask,c)>=waterBase){valid=false;break;}
                }
                if(!valid)continue;
                score+=Math.abs(candidateBase-t.oldBase);
                if(score<bestScore){best=profile;bestScore=score;}
            }
        }
        if(!best){
            // Shoreline correction must not suppress churn on a wet lip tile.
            // Keep the neighbor intact when no legal local slope exists;
            // the submerged center still removes the visible half-land tile.
            log("CHURN NEIGHBOR UNCHANGED "+t.x+","+t.y+
                " (no safe corner profile)");
            continue;
        }
        t.profile=best;
    }
    var changed=[];
    try{
        // Change the center last: all neighboring changes have been planned.
        for(i=0;i<tiles.length;i++){
            t=tiles[i];if(!t.profile||t===middle)continue;
            t.s.baseHeight=t.profile.base;t.s.slope=t.profile.slope;
            changed.push(t);
            if(t.s.baseHeight!==t.profile.base||t.s.slope!==t.profile.slope||
               t.s.waterHeight!==t.water)throw Error("neighbor write failed");
        }
        middle.s.baseHeight=base;middle.s.slope=0;changed.push(middle);
        if(middle.s.baseHeight!==base||middle.s.slope!==0||
           middle.s.waterHeight!==waterZ)throw Error("center write failed");
        if(undoRec){
            if(!undoRec.surfaces)undoRec.surfaces={};
            if(!undoRec.surfaceList)undoRec.surfaceList=[];
            for(i=0;i<changed.length;i++){
                t=changed[i];
                var uk=t.x+","+t.y;
                if(undoRec.surfaces[uk])continue;
                var snap={x:t.x,y:t.y,baseHeight:t.oldBase,slope:t.oldSlope||0,
                    waterHeight:t.water||0,surfaceStyle:t.s.surfaceStyle,edgeStyle:t.s.edgeStyle};
                undoRec.surfaces[uk]=snap;undoRec.surfaceList.push(snap);
            }
        }
        log("CHURN SHORELINE REPAIRED "+x+","+y+" waterZ="+waterZ+
            " terrain tiles="+changed.length);
        return true;
    }catch(e){
        for(i=changed.length-1;i>=0;i--){
            t=changed[i];
            try{t.s.baseHeight=t.oldBase;t.s.slope=t.oldSlope;
                if(t.s.waterHeight!==t.water)t.s.waterHeight=t.water;}catch(ignore){}
        }
        log("CHURN SHORELINE REPAIR FAILED "+x+","+y+": "+e);
        return false;
    }
}
function waterfallChurnAtBase(plan,candidate,done,undoRec,churnEnabledOverride){
    var churnOn=(typeof churnEnabledOverride==='boolean')?churnEnabledOverride:waterfallChurnEnabled;
    if(!churnOn){done("disabled");return;}
    var positions={}, ordered=[];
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
    var actualLip=ordered.slice(),actualLipKeys={};
    for(var li=0;li<actualLip.length;li++)
        actualLipKeys[actualLip[li].x+","+actualLip[li].y]=true;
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
    var capSeeds=actualLip.slice(),endCaps={};
    for(var capi=0;capi<capSeeds.length;capi++){
        var lip=capSeeds[capi];
        var axis=lip.votes[1]>lip.votes[0]?1:0;
        var laterals=axis===1?[[0,-1],[0,1]]:[[-1,0],[1,0]];
        for(var side=0;side<laterals.length;side++){
            var delta=laterals[side],xx=lip.x+delta[0],yy=lip.y+delta[1];
            var capKey=xx+","+yy;
            if(positions[capKey]||endCaps[capKey])continue;
            var water=getSurface(xx,yy),baseWater=getSurface(lip.x,lip.y);
            if(!water||!baseWater||water.waterHeight<=0||
                water.waterHeight!==baseWater.waterHeight)continue;
            var opposite=positions[(xx+delta[0])+","+(yy+delta[1])];
            if(opposite)continue;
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
    var firstRow=ordered.filter(function(p){return !p.endCap;}), secondRow={};
    var edgeSteps={0:[1,0],1:[0,-1],2:[-1,0],3:[0,1]};
    for(var si=0;si<firstRow.length;si++){
        var source=firstRow[si];
        if(!(source.dropHeight>3*WATERFALL_SCENERY_HEIGHT))continue;
        var lower=getSurface(source.x,source.y);
        if(!lower||lower.waterHeight<=0)continue;
        var targetZ=lower.waterHeight;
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
    var terminalAdds=0,terminalUsed={};
    var terminalCandidates=[];
    for(var ti=0;ti<actualLip.length;ti++){
        var lip=actualLip[ti],cardinalLip=0;
        for(var di=0;di<4;di++)
            if(actualLipKeys[(lip.x+dirs[di][0])+","+(lip.y+dirs[di][1])])cardinalLip++;
        // Include both terminal ends, including diagonally connected corner gaps.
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
            if(!higher)continue;
            // A neighboring lip tile is sufficient; corner-fill adjacency is
            // a preference, not a prerequisite for an end-cap churn tile.
            var p={x:x,y:y,waterZ:lip.waterZ,
                votes:lip.votes.slice(),edges:[],dropHeight:lip.dropHeight||0,
                terminalNotch:true};
            if(!touchesWaterfallScenery(p))continue;
            terminalCandidates.push({lip:lip,key:k,p:p});
        }
    }
    terminalCandidates.sort(function(a,b){return a.lip.x-b.lip.x||a.lip.y-b.lip.y||a.p.x-b.p.x||a.p.y-b.p.y;});
    for(var ci=0;ci<terminalCandidates.length;ci++){
        var t=terminalCandidates[ci],lk=t.lip.x+","+t.lip.y;
        if(positions[t.key])continue;
        terminalUsed[lk]=true;
        positions[t.key]=t.p;ordered.push(t.p);terminalAdds++;
        log("CHURN TERMINAL NOTCH candidate "+t.key+" waterZ="+t.p.waterZ);
    }
    log("CHURN TERMINAL NOTCH SCAN: "+terminalCandidates.length+
        " candidates, "+terminalAdds+" selected");
    log("CHURN CANDIDATE PLAN: "+ordered.length+" tiles, including "+terminalAdds+" terminal notches; finalizing height and direction together.");
    for(var a=0;a<ordered.length;a++){
        var p=ordered[a],v=p.votes.slice();
        for(var b=0;b<ordered.length;b++){
            var q=ordered[b];
            if(q===p||Math.abs(q.x-p.x)+Math.abs(q.y-p.y)>2)continue;
            v[0]+=q.votes[0];v[1]+=q.votes[1];
        }
        p.direction=v[1]>v[0]?1:v[0]>v[1]?0:(p.votes[1]>p.votes[0]?1:0);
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
        // v0.9078: A terminal notch is optional decorative track, not part of
        // the true falling lip. On shore-anchored falls (RJTC05), this one-
        // tile extension can cut a hole in an established pool at the mouth.
        // Keep the genuine falling-face and corner churn; omit only this
        // speculative side tile. Original lake/river water is immutable.
        if(p.terminalNotch && plan.shoreAnchored){
            log('CHURN SHORE TERMINAL NOTCH OMITTED '+p.x+','+p.y+
                ' (protect pre-existing pool water at a shore-anchored fall)');
            return false;
        }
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
            if(typeof riverRecordExtraUndoSurfaceV09146==='function'&&undoRec&&Array.isArray(undoRec.surfaceList)){
                for(var usi=0;usi<undoRec.surfaceList.length;usi++){
                    var usn=undoRec.surfaceList[usi];
                    riverRecordExtraUndoSurfaceV09146(usn.x,usn.y,usn.baseHeight,usn.slope,usn.waterHeight,usn.surfaceStyle,usn.edgeStyle);
                }
            }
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
            if(!touchesWaterfallScenery(p)){
                skipped++;
                log("CHURN FINAL BOUNDARY REJECT "+p.x+","+p.y);
                next();return;
            }
            if(p.z<0||hasTrack(p,id)){skipped++;next();return;}
            var churnSurface=getSurface(p.x,p.y);
            if(!churnSurface||churnSurface.waterHeight<=0||
                !waterfallChurnSubmergeTile(p.x,p.y,churnSurface.waterHeight,undoRec)){
                skipped++;
                log("CHURN SHORELINE SKIPPED "+p.x+","+p.y+
                    " (cannot safely submerge terrain without worsening adjacent corners)");
                next();return;
            }
            // Track-place is an engine GameAction, not a passive scenery
            // sprite. Check the wet 3x3 around each track, since a successful
            // track result alone does not guarantee that water was preserved.
            var priorWater=[];
            for(var bx=-1;bx<=1;bx++)for(var by=-1;by<=1;by++){
                var ss=getSurface(p.x+bx,p.y+by);
                if(ss&&ss.waterHeight>0)priorWater.push({
                    x:p.x+bx,y:p.y+by,z:ss.waterHeight
                });
            }
            var args={x:p.x*32,y:p.y*32,z:p.z,direction:p.direction,ride:id,
                trackType:RWB_CHURN_TRACK_TYPE,rideType:RWB_CHURN_RIDE_TYPE,
                brakeSpeed:0,colour:0,seatRotation:0,trackPlaceFlags:0,isFromTrackDesign:false};
            try{context.queryAction("trackplace",args,function(q){
                if(!ok(q)){failed++;log("CHURN REJECTED "+p.x+","+p.y+" Z="+p.z+" dir="+p.direction+" "+JSON.stringify(q));next();return;}
                context.executeAction("trackplace",args,function(r){
                    // v0.9078 water invariant: after a native track mutation,
                    // restore only water that was present IMMEDIATELY BEFORE
                    // this specific action. Never flood an originally dry tile.
                    var lost=[],unrestored=[];
                    for(var wi=0;wi<priorWater.length;wi++){
                        var previous=priorWater[wi],sf=getSurface(previous.x,previous.y);
                        if(!sf){unrestored.push(previous.x+','+previous.y+' absent');continue;}
                        if(sf.waterHeight===previous.z)continue;
                        var observed=sf.waterHeight;
                        try{sf.waterHeight=previous.z;}catch(restoreError){
                            log('CHURN WATER RESTORE ERROR '+previous.x+','+previous.y+
                                ': '+String(restoreError));
                        }
                        if(sf.waterHeight!==previous.z)
                            unrestored.push(previous.x+','+previous.y+' now='+sf.waterHeight+
                                ' expected='+previous.z);
                        else lost.push(previous.x+','+previous.y+' '+observed+' -> '+previous.z);
                    }
                    if(lost.length)log('CHURN WATER PRESERVED AFTER TRACK '+
                        p.x+','+p.y+': '+lost.join(' | '));
                    if(unrestored.length){
                        failed++;
                        log('CHURN WATER INVARIANT FAILED '+p.x+','+p.y+
                            ': '+unrestored.join(' | ')+
                            '; stop further decorative track placement.');
                        // Do not conceal water loss behind a successful track
                        // action. Leave terrain/water safety diagnosis visible.
                        at=ordered.length;next();return;
                    }
                    if(ok(r)&&hasTrack(p,id)){
                        placed++;
                        if(undoRec){
                            if(!undoRec.churnTracks)undoRec.churnTracks=[];
                            undoRec.churnTracks.push({tx:p.x,ty:p.y,x:p.x*32,y:p.y*32,z:p.z,
                                direction:p.direction,trackType:RWB_CHURN_TRACK_TYPE,sequence:0,rideId:id});
                            undoRec.churnRideId=id;
                        }
                        if(typeof riverActiveBuildUndoV09146!=='undefined'&&riverActiveBuildUndoV09146){
                            if(typeof riverCommitActiveBuildUndoV09146==='function')riverCommitActiveBuildUndoV09146();
                            riverActiveBuildUndoV09146.churnTracks.push({tx:p.x,ty:p.y,x:p.x*32,y:p.y*32,z:p.z,
                                direction:p.direction,trackType:RWB_CHURN_TRACK_TYPE,sequence:0,rideId:id});
                            if(riverActiveBuildUndoV09146.churnRideIds.indexOf(id)<0)
                                riverActiveBuildUndoV09146.churnRideIds.push(id);
                        }
                        log("CHURN PLACED "+p.x+","+p.y+" Z="+p.z+" dir="+p.direction);
                    }
                    else{failed++;log("CHURN FAILED "+p.x+","+p.y+" "+JSON.stringify(r));}
                    next();
                });
            });}catch(e){failed++;log("CHURN EXCEPTION "+p.x+","+p.y+" "+e);next();}
        }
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
    if(typeof riverCloseConfirmDialogV09147==='function')riverCloseConfirmDialogV09147();
    if(waterfallTerrainFaultLocked){
        statusText='Waterfall construction LOCKED after a terrain fault. Reload the original park and plugin.';
        log('WATERFALL BUILD BLOCKED: prior terrain fault.');refreshWindow();
        riverNotifyErrorV09145('Waterfall Construction Stopped',statusText);
        return;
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
            riverNotifyErrorV09145('Waterfall Construction Stopped',statusText);
            waterfallWizardBatchStop('unexpected waterfall construction exception');
        }finally{
            waterfallWizardStarting=false;
            if(!waterfallWizardBusy&&!waterfallBuildBusy){
                if(riverWorkPhase!=='Waterfall construction complete!')riverWorkClose();
                waterfallWizardSetControlsBusy(false);
                if(waterfallWizardBatchActive)
                    waterfallWizardBatchStop('waterfall preflight did not start terrain construction');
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
        log('WATERFALL BUILD BLOCKED: prior terrain fault. Reload original park and plugin.');refreshWindow();
        riverNotifyErrorV09145('Waterfall Construction Stopped',statusText);
        return;
    }
    if(waterfallWizardBusy||waterfallBuildBusy||generationInProgress)return;
    waterfallWizardProgress('Analyzing waterfall','Checking the selected waterfall layout');
    var planAt=Date.now(),c=riverWaterfallCandidates[waterfallWizardIndex],p=waterfallWizardPlan();
    perf.planMs=Date.now()-planAt;
    var logAt=Date.now();waterfallWizardLog(p);perf.planLogMs=Date.now()-logAt;
    if(p&&p.directWet)log('WATERFALL DIRECT SPILLOVER: existing wet cliff edge, scenery only; no terrain or water modifications planned.');
    if(!p||!p.valid){statusText='Waterfall layout invalid; no changes made.';refreshWindow();riverNotifyErrorV09145('Waterfall Build Blocked',statusText);return;}
    if(c.waterJoinShoreline&&(!p.shoreAnchored||!p.dropTiles.length||!p.allTiles.length)){
        statusText='Water-join waterfall incomplete; no changes made.';
        log('WATERFALL PREFLIGHT BLOCKED: shoreline water-join must construct the complete lower-lake connection.');
        refreshWindow();riverNotifyErrorV09145('Waterfall Build Blocked',statusText);return;
    }
    if(p.directWet&&p.rows.length){statusText='Unsafe wet-edge plan; no changes made.';refreshWindow();riverNotifyErrorV09145('Waterfall Build Blocked',statusText);return;}
    
    if(typeof network!=='undefined'&&network.mode!=='none'){
        statusText='Waterfall build requires single-player mode.';refreshWindow();riverNotifyErrorV09145('Single-Player Required',statusText);return;
    }
    if(typeof cheats==='undefined'||cheats.disableClearanceChecks!==true){
        statusText='Enable Disable Clearance Checks in OpenRCT2 Cheats first.';
        log('WATERFALL BUILD BLOCKED: Disable Clearance Checks is required.');refreshWindow();
        riverNotifyErrorV09145('Disable Clearance Checks Required','Enable "Disable Clearance Checks" in the OpenRCT2 Cheats menu before building waterfalls.');
        return;
    }
    var obj=waterfallResolveObject();if(obj.error){statusText=obj.error;log('WATERFALL BUILD BLOCKED: '+obj.error);refreshWindow();riverNotifyErrorV09145('Waterfall Scenery Unavailable',obj.error);return;}
    waterfallWizardProgress('Preparing waterfall','Planning water, terrain and corner repairs');
    var changed=[],jobs=[],seen={},errors=[];
    var authorized=waterfallGetWaterCorridor();
    var axis=c.geometry.axis,sign=c.geometry.lowerMouth.long>=c.geometry.upperMouth.long?1:-1;
    var edge=axis==='x'?(sign>0?0:2):(sign>0?3:1);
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
            var targetBase=worldZToBaseHeight(waterZ-waterLevel*WATER_SURFACE_STEP_Z);
            if(!isFinite(targetBase)||targetBase!==Math.floor(targetBase)||targetBase<2||targetBase>254){
                errors.push('Unsafe target base height '+targetBase+' at '+id);continue;
            }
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
        var seam=waterfallPlanExistingSeamCorrections(changed,authorized);
        for(var si=0;si<seam.length;si++)changed.push(seam[si]);
        waterfallPlanWetMouthParticipation(changed,authorized);
        waterfallPlanPoolCornerTransitions(changed,authorized,!!p.shoreAnchored);
        waterfallWizardProgress('Preparing waterfall','Reconciling waterfall shoreline corners');
        var downstream=waterfallPlanDownstreamBedSubmergence(changed,p,authorized);
        if(downstream.error)errors.push(downstream.error);
        if(!downstream.error){var tips=waterfallPlanNearLipWaterlineTips(changed,p,authorized);
            if(tips.error)errors.push(tips.error);
            if(!tips.error){var finalRepair=waterfallPlanFinalGuardedCorners(changed,p,authorized);
                if(finalRepair.error)errors.push(finalRepair.error);
                else {var poolRepair=waterfallPlanEnclosedPoolWaterV09079(changed,p,authorized);
                    if(poolRepair.error)errors.push(poolRepair.error);
                    else {var crestRepair=waterfallPlanTerminalShoreCrestsV09080(changed,p,authorized);
                        if(crestRepair.error)errors.push(crestRepair.error);}}}}
    }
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
    for(var sj=0;sj<jobs.length;sj++){
        var job=jobs[sj];
        if(!authorized[job.x+','+job.y])errors.push('UNSELECTED waterfall scenery tile '+job.x+','+job.y);
    }
    if(errors.length){
        log('WATERFALL PREFLIGHT FAILED #'+(waterfallWizardIndex+1)+': '+errors.slice(0,12).join('; '));
        statusText='Waterfall preflight failed; no terrain changed. See log.';refreshWindow();
        riverNotifyErrorV09145('Waterfall Build Blocked',statusText);
        return;
    }
    waterfallWizardBusy=true;waterfallBuildBusy=true;
    var undoRec={surfaces:{},surfaceList:[],walls:[],churnTracks:[],churnRideId:null};
    if(typeof riverCommitActiveBuildUndoV09146==='function')riverCommitActiveBuildUndoV09146();
    for(var ui=0;ui<changed.length;ui++){
        var uItem=changed[ui],uSurf=getSurface(uItem.x,uItem.y);
        waterfallUndoRecordSurfaceV09142(undoRec,uItem.x,uItem.y,uItem.oldBase,uItem.oldSlope,uItem.oldWater,
            uSurf?uSurf.surfaceStyle:undefined,uSurf?uSurf.edgeStyle:undefined);
        if(typeof riverRecordExtraUndoSurfaceV09146==='function'){
            riverRecordExtraUndoSurfaceV09146(uItem.x,uItem.y,uItem.oldBase,uItem.oldSlope,uItem.oldWater,
                uSurf?uSurf.surfaceStyle:undefined,uSurf?uSurf.edgeStyle:undefined);
        }
    }
    if(!riverWorkActive)riverWorkShow("Building waterfalls");
    waterfallWizardProgress("Validating waterfall","Checking planned slope actions");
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
        riverNotifyErrorV09145('Waterfall Construction Stopped',statusText);
        waterfallWizardBatchStop('terrain action/readback failure');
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
                    if((n+1)%16===0)context.setTimeout(function(){terrainNext(n+1);},1);
                    else terrainNext(n+1);
                });
            });
        }catch(e){terrainFail('Action exception at '+item.x+','+item.y+': '+e);}
    }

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
            // Final water-target audit before the first landsetheight action.
            // Zero denotes dry terrain and is legal for shoreline corrections.
            var invalidWater=[];
            for(var wi=0;wi<changed.length;wi++){
                var w=changed[wi];
                if(w.newWater!==0&&!isValidWaterWorldZ(w.newWater))
                    invalidWater.push(w.x+','+w.y+'='+w.newWater);
                if(w.oldWater>0 && w.oldWater!==w.newWater)
                    invalidWater.push(w.x+','+w.y+' would change existing water '+
                        w.oldWater+' -> '+w.newWater);
            }
            if(invalidWater.length){
                waterfallWizardBusy=false;waterfallBuildBusy=false;
                riverWorkClose();
                log('WATERFALL WATER PREFLIGHT FAILED: '+invalidWater.slice(0,12).join('; ')+'. No terrain changed.');
                statusText='Invalid waterfall water targets; no terrain changed.';
                refreshWindow();waterfallPreviewOpen();
                riverNotifyErrorV09145('Waterfall Build Blocked',statusText);
                waterfallWizardBatchStop('water preflight invalid');return;
            }
            log('WATERFALL WATER PREFLIGHT PASSED: '+changed.length+' planned targets validated before terrain mutation.');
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
                    refreshWindow();waterfallPreviewOpen();
                    riverNotifyErrorV09145('Waterfall Build Blocked',statusText);
                    waterfallWizardBatchStop('slope query rejected');return;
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
            riverNotifyErrorV09145('Waterfall Build Blocked',statusText);
            waterfallWizardBatchStop('slope query exception');
        }
    }

    function waterPhase(){
        waterfallWizardProgress("Building waterfalls","Setting pool water levels");
        for(var n=0;n<changed.length;n++){
            var item=changed[n],surface=surfaceAt(item);
            try{
                if(!surface)throw new Error('Surface absent');
                if(item.newWater!==0&&!isValidWaterWorldZ(item.newWater))throw new Error('Off-grid water target '+item.newWater);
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
    var placed=0,already=0,failed=0;
    log('WATERFALL BUILD START #'+(waterfallWizardIndex+1)+': '+changed.length+' new water/terrain tiles, '+
        waterfallFaceCount+' face tiles, '+jobs.length+' wall jobs.');
    statusText='Building waterfall '+(waterfallWizardIndex+1)+' of '+riverWaterfallCandidates.length+'...';refreshWindow();
    function finish(){
        var finishAt=Date.now();
        waterfallWizardProgress("Finishing","Finalizing waterfall construction");
        var builtIndex=waterfallWizardIndex,builtSelection=waterfallWizardSelections[builtIndex];
        var effectiveChurn=(builtSelection&&typeof builtSelection.churnEnabled==='boolean')?
            builtSelection.churnEnabled:waterfallChurnEnabled;
        var churnPlan=p,churnCandidate=c,shouldChurn=effectiveChurn&&failed===0;
        waterfallWizardBusy=false;waterfallBuildBusy=false;
        var msg='WATERFALL BUILD END #'+(waterfallWizardIndex+1)+': terrain/water='+changed.length+
            ', walls='+placed+', existing='+already+', failed='+failed;
        log(msg);
        if(failed>0){
            riverWorkClose();
            statusText='Waterfall partially built: '+failed+' scenery failures. See diagnostic log.';
            refreshWindow();waterfallPreviewOpen();
            riverNotifyErrorV09145('Waterfall Partially Built',statusText);
            waterfallWizardBatchStop('wall scenery placement failed');return;
        }
        var moreFalls=waterfallWizardIndex+1<riverWaterfallCandidates.length;
        riverWorkClose(); // Done alone completes/ends the wizard; work progress still closes after each build.
        var nextAt=Date.now();
        c.builtTilesV09141=changed.map(function(t){return {x:t.x,y:t.y};});
        c.undoRecordV09142=undoRec;
        if(shouldChurn&&builtSelection)builtSelection.churnPending=true;
        waterfallWizardNext('built');
        if(shouldChurn)waterfallChurnAtBase(churnPlan,churnCandidate,function(result){
            if(builtSelection)builtSelection.churnPending=false;
            log('CHURN DECORATION FINISHED #'+perf.ordinal+': '+result);
            if(waterfallWizardBatchActive)waterfallWizardBatchContinue();
            else if(!waterfallWizardDone&&waterfallWizardIndex===builtIndex&&
                    !waterfallWizardBusy&&!waterfallBuildBusy)waterfallPreviewOpen();
        },undoRec,effectiveChurn);
        else if(waterfallWizardBatchActive)
            context.setTimeout(waterfallWizardBatchContinue,1);
        var nextUiMs=Date.now()-nextAt;
        if(moreFalls){
            statusText='Waterfall constructed; review or select the next waterfall.';refreshWindow();
        }
        var readyAt=Date.now();
        log('WATERFALL CLICK PERF #'+perf.ordinal+': controls='+(perf.controlsMs||0)+
            'ms; work-ui='+(perf.workUiMs||0)+'ms; timer-wait='+(perf.timerWaitMs||0)+
            'ms; fresh-plan='+perf.planMs+'ms; plan-log='+perf.planLogMs+
            'ms; final-live-check='+perf.recheckMs+'ms; total-preflight='+(perf.actionsAt-perf.coreAt)+
            'ms; terrain-and-walls='+(finishAt-perf.actionsAt)+'ms; next-wizard='+nextUiMs+
            'ms; final-ui='+(readyAt-finishAt)+'ms; click-to-ready='+(readyAt-perf.click)+'ms.');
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
            primaryColour:WATERFALL_WALL_PRIMARY_COLOUR,
            secondaryColour:WATERFALL_WALL_SECONDARY_COLOUR,
            tertiaryColour:0};
        try{context.queryAction('wallplace',args,function(q){
            if(!waterfallActionOK(q)){failed++;if(failed<=8)log('WALL QUERY FAILED '+JSON.stringify(q));next(n+1);return;}
            context.executeAction('wallplace',args,function(r){
                if(waterfallActionOK(r)){
                    placed++;
                    var wallEntry={tx:job.x,ty:job.y,x:job.x*32,y:job.y*32,
                        z:job.z,direction:job.edge,object:obj.index};
                    undoRec.walls.push(wallEntry);
                    if(typeof riverActiveBuildUndoV09146!=='undefined'&&riverActiveBuildUndoV09146){
                        riverActiveBuildUndoV09146.walls.push(wallEntry);
                    }
                }else{failed++;if(failed<=8)log('WALL PLACEMENT FAILED '+JSON.stringify(r));}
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
        if(candidates.length!==1)continue;
        var target=+candidates[0],n=neighboring[target],sideCount=0;
        for(d=0;d<4;d++)if(n.side&(1<<d))sideCount++;
        if(sideCount<3||n.count<3)continue;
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
            title:'Water spillover ('+(index+1)+' of '+candidates.length+')',
            width:428,height:145,colours:[7,7,7],
            widgets:[
                {type:'label',x:18,y:38,width:392,height:18,
                    text:'The highlighted area is too small to contain the river.'},
                {type:'label',x:18,y:61,width:392,height:18,
                    text:'Should the Water Wizard allow water spillover?'},
                {type:'button',x:18,y:99,width:120,height:26,text:'Yes',
                    onClick:function(){select('water');}},
                {type:'button',x:154,y:99,width:120,height:26,text:'No',
                    onClick:function(){select('land');}},
                {type:'button',x:290,y:99,width:120,height:26,text:'Cancel',onClick:cancel}
            ]
        }));
        riverWorkflowRememberV09006(ui.getWindow(riverSpillWizardWindowClass));
    }
    show();
}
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
    if(!startWater||!endWaterZ)return null;
    var wf=null;
    if(startWater!==endWaterZ){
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
    }
    var minx=999999,miny=999999,maxx=-1,maxy=-1;
    for(var pidx=0;pidx<bedTiles.length;pidx++){
        var pos=bedTiles[pidx];
        if(pos.x<minx)minx=pos.x;if(pos.x>maxx)maxx=pos.x;
        if(pos.y<miny)miny=pos.y;if(pos.y>maxy)maxy=pos.y;
    }
    var authorized=options&&options.allowedTiles;
    if(!authorized)return {error:'Missing exact highlighted full-width river footprint; no terrain changed.'};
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
        var passes=0,shapeImpossible=0;
        for(passes=0;passes<140;passes++){
            var changed=false;
            for(t=0;t<T;t++){
                if(!scope[t]||!tile[t])continue;
                var rec=tile[t],ids=[vc(rec,0),vc(rec,1),vc(rec,2),vc(rec,3)];
                var lo=Math.min(Hgt[ids[0]],Hgt[ids[1]],Hgt[ids[2]],Hgt[ids[3]]);
                var hi=Math.max(Hgt[ids[0]],Hgt[ids[1]],Hgt[ids[2]],Hgt[ids[3]]);
                if(hi-lo>2){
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
                var mandatoryBed=!!bedSeen[rwbWJKey(rec.x,rec.y)];
                var steep=(rec.slope&16)!==0;
                // A steep surface may be excavated as a painted bed ONLY if
                // it is owned, empty, no corner is raised and the global seam
                // audit accepts the final physical corners. Unpainted steep
                // cliff walls remain immutable; no safety test is disabled.
                if(!rec.safe||(steep&&!mandatoryBed)){
                    bad++;issues.push(['unsafe',rec.x,rec.y,lo,mask,
                        rec.safe?'steep-unpainted':'occupied-or-unowned',
                        rec.slope,mandatoryBed?'painted-bed':'bank',
                        fall[t]?'reserved-face':'ordinary']);
                }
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
    // CLIFFTC04: optional bank shaping must not force impossible landforms.
    // Keep unrepresentable non-bed cells unchanged; solve around their real corners.
    var iteration=0,solved=null,peak=0,retiredBanks=0,retiredBankList=[];
    var maxRetiredBanks=24,retiredBankMask=new Uint8Array(T);
    for(iteration=0;iteration<=60;iteration++){
        solved=solve();
        if(solved.bad){
            var retiredThisPass=0;
            for(var issueIndex=0;issueIndex<solved.issues.length;issueIndex++){
                var issue=solved.issues[issueIndex];
                if(issue[0]!=='shape'&&issue[0]!=='raise'&&issue[0]!=='unsafe')continue;
                var issueX=issue[1],issueY=issue[2];
                if(issueX<minx||issueX>maxx||issueY<miny||issueY>maxy)continue;
                var issueCell=tid(issueX,issueY),issueKey=rwbWJKey(issueX,issueY);
                if(!tile[issueCell]||!scope[issueCell]||fall[issueCell]||
                    bedSeen[issueKey]||retiredBanks>=maxRetiredBanks)continue;
                scope[issueCell]=0;
                retiredBankMask[issueCell]=1;
                waterTarget[issueCell]=0;
                retiredBankList.push(issueKey+':'+issue[0]);
                retiredBanks++;retiredThisPass++;
            }
            if(retiredThisPass)continue;
            break;
        }
        var grow=0;
        for(var pi=0;pi<solved.perimeter.length;pi++){
            var e=solved.perimeter[pi],outside=scope[e.a]?e.b:e.a;
            var t=tile[outside];
            if(!t||fall[outside]||scope[outside]||retiredBankMask[outside]||bestDist[outside]>joinBankRadius||
                !authorized[rwbWJKey(t.x,t.y)]||!t.safe)continue;
            scope[outside]=1;grow++;
        }
        peak+=grow;
        if(!grow)break;
    }
    if(retiredBanks)log('WATER JOIN GUARDED BANK RETRY: '+retiredBanks+
        ' optional bank cells held at original profiles ('+
        retiredBankList.join(' | ')+'); painted bed and strict seams preserved.');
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
        for(i=0;i<plan.changes.length;i++){
            item=plan.changes[i];
            if(item.oldWater>0){
                s=getSurface(item.x,item.y);
                if(!s||s.waterHeight!==item.oldWater)
                    throw Error('Original water level changed at '+item.x+','+item.y);
            }
        }
        if(typeof riverCommitActiveBuildUndoV09146==='function')riverCommitActiveBuildUndoV09146();
        callback({success:true,terrain:doneTerrain,water:doneWater});
    }catch(err){
        for(i=edited.length-1;i>=0;i--){
            item=edited[i];s=getSurface(item.x,item.y);
            if(s){try{s.waterHeight=item.w;s.baseHeight=item.b;s.slope=item.m;}catch(ignore){}}
        }
        callback({success:false,error:String(err),rollbackAttempted:edited.length});
    }
}


var riverOverlapBridgeWindowClassV09027='rwb-overlap-bridge';
function riverPlanOverlapBridgesV09027(){
    var tr=riverSeamTraceBaselineV0889;
    if(!tr||!tr.start||!tr.full||!tr.originalLakes||!generateWater)return [];
    if(typeof network!=='undefined'&&network.mode!=='none')return [];
    var key=rwbWJKey,dirs=[[1,0],[-1,0],[0,1],[0,-1]],sourceZ={},id;
    for(id in tr.originalLakes)if(tr.originalLakes.hasOwnProperty(id))sourceZ[tr.originalLakes[id]]=true;
    if(!Object.keys(sourceZ).length)return [];
    var candidates={},oldIds=Object.keys(tr.start);
    for(var i=0;i<oldIds.length;i++){
        id=oldIds[i];var old=tr.start[id],wet=getSurface(old.x,old.y);
        if(!old.w||!sourceZ[old.w]||!wet||wet.waterHeight!==old.w)continue;
        for(var d=0;d<4;d++)for(var distance=2;distance<=3;distance++){
            var nx=old.x+dirs[d][0]*distance,ny=old.y+dirs[d][1]*distance;
            var nk=key(nx,ny),neigh=tr.start[nk],now=getSurface(nx,ny);
            if(!tr.full[nk]||!neigh||neigh.w!==0||!now||now.waterHeight!==old.w)continue;
            var gaps=[],valid=true;
            for(var step=1;step<distance;step++){
                var x=old.x+dirs[d][0]*step,y=old.y+dirs[d][1]*step,k=key(x,y);
                var before=tr.start[k],surface=getSurface(x,y);
                if(!before||before.w!==0||!surface||surface.waterHeight!==0||
                   !riverIsOwnedSurface(surface)||!rwbIsPlainSurfaceTile(x,y)||
                   before.m&16||surface.slope&16||surface.baseHeight%2||
                   Math.abs(surface.baseHeight-(old.w/8))>4){valid=false;break;}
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
    if(out.length>8){log('OVERLAP BRIDGE v0.9027: '+out.length+' possible dry gap tiles exceed eight-tile safety cap; no extension planned.');return [];}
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
function riverExpandOverlapShoreV09029(bridges){
    if(!bridges||!bridges.length)return bridges||[];
    var tr=riverSeamTraceBaselineV0889,z=bridges[0].z,mid={},i,extra={},directions=[[1,0],[0,1]];
    if(!tr||!tr.start||bridges.length>8)return bridges;
    var k=rwbWJKey;
    function current(x,y){var s=getSurface(x,y);return s?s.waterHeight:0;}
    function eligible(x,y){
        var id=k(x,y),before=tr.start[id],s=getSurface(x,y);
        if(!before||before.w!==0||!s||s.waterHeight!==0||s.slope&16||s.baseHeight%2||
           !riverIsOwnedSurface(s)||!rwbIsPlainSurfaceTile(x,y)||
           Math.abs(s.baseHeight-z/8)>4||Math.abs(before.b-z/8)>4)return false;
        for(var d=0;d<4;d++){
            var off=[[1,0],[-1,0],[0,1],[0,-1]][d],near=getSurface(x+off[0],y+off[1]);
            if(near&&near.waterHeight>0&&near.waterHeight!==z)return false;
        }
        return true;
    }
    for(i=0;i<bridges.length;i++)mid[k(bridges[i].x,bridges[i].y)]=true;
    var center=bridges[0],added=0;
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
function riverPlanOverlapDryShoulderV09029(bridges){
    var tr=riverSeamTraceBaselineV0889,ret={},i,dirs=[[1,0],[-1,0],[0,1],[0,-1]],bridgeMap={};
    if(!tr||!bridges||!bridges.length)return [];
    var z=bridges[0].z,level=z/8,key=rwbWJKey;
    for(i=0;i<bridges.length;i++)bridgeMap[key(bridges[i].x,bridges[i].y)]=bridges[i];
    var newBank=bridges.filter(function(t){return t.shoreline;});
    if(newBank.length<2||newBank.length>8)return [];
    for(i=0;i<newBank.length;i++){
        var t=newBank[i];
        for(var d=0;d<4;d++){
            var step=dirs[d],innerX=t.x+step[0],innerY=t.y+step[1],
                inner=bridgeMap[key(innerX,innerY)],wet=getSurface(innerX,innerY),
                outerX=t.x-step[0],outerY=t.y-step[1],k=key(outerX,outerY),
                out=getSurface(outerX,outerY),old=tr.start[k];
            if(!inner&&!wet||!inner&&wet.waterHeight!==z)continue;
            if(bridgeMap[k]||!old||old.w!==0||!out||out.waterHeight!==0||
                !riverIsOwnedSurface(out)||!rwbIsPlainSurfaceTile(outerX,outerY)||old.b%2||out.baseHeight%2||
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
function riverPlanOverlapWaterSpursV09029(bridges){
    var tr=riverSeamTraceBaselineV0889,result=[],dirs=[[1,0],[-1,0],[0,1],[0,-1]],seen={};
    if(!tr||!bridges||!bridges.length)return result;
    var z=bridges[0].z,key=rwbWJKey;
    for(var bi=0;bi<bridges.length;bi++){
        var source=bridges[bi];
        for(var y=source.y-6;y<=source.y+6;y++)for(var x=source.x-6;x<=source.x+6;x++){
            var k=key(x,y),old=tr.start[k],surface=getSurface(x,y);
            if(seen[k]||!old||old.w!==0||!tr.full[k]||tr.painted[k]||
               !surface||surface.waterHeight!==z||surface.baseHeight%2||surface.slope&16||
               !riverIsOwnedSurface(surface)||!rwbIsPlainSurfaceTile(x,y)||old.b<2||old.b%2||old.m&16)continue;
            var neighbors=0,foreign=false;
            for(var d=0;d<4;d++){
                var n=getSurface(x+dirs[d][0],y+dirs[d][1]);
                if(n&&n.waterHeight===z)neighbors++;
                else if(n&&n.waterHeight>0)foreign=true;
            }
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
function riverPlanConnectedOverlapV09028(bridges,trims,shoulders){
    var tr=riverSeamTraceBaselineV0889;
    if(!tr||!bridges||!bridges.length||!tr.start||!tr.full)return {error:'No overlap snapshot'};
    var z=bridges[0].z,level=z/8,dirs=[[1,0],[-1,0],[0,1],[0,-1]],
        co=[[0,0],[0,1],[1,1],[1,0]],valid={0:true,1:true,2:true,3:true,4:true,6:true,7:true,8:true,9:true,11:true,12:true,13:true,14:true};
    if(z<=0||z%16!==0||bridges.some(function(t){return t.z!==z;}))return {error:'Different bridge water levels'};
    var id=rwbWJKey;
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
        var actual=getSurface(x,y);
        return !!(actual&&riverIsOwnedSurface(actual)&&rwbIsPlainSurfaceTile(x,y));
    }
    for(i=0;i<nearkeys.length;i++){
        t=near[nearkeys[i]];s=vstate(t.x,t.y);
        var old=tr.start[nearkeys[i]];
        if(!plain(t.x,t.y,s)||!old||old.w>0&&old.w!==z||s.w>0&&s.w!==z||
           s.b<level-6||s.b>level+4||old.b<level-6||old.b>level+4){protectedN++;continue;}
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
    var trial={},qset={};
    for(i=0;i<proposed.length;i++){
        var e=proposed[i];trial[id(e.x,e.y)]={x:e.x,y:e.y,b:e.newBase,m:e.newSlope,w:e.oldWater};
    }
    for(i=0;i<keys.length;i++){
        t=scope[keys[i]];qset[id(t.x,t.y)]=t;
        for(d=0;d<4;d++)qset[id(t.x+dirs[d][0],t.y+dirs[d][1])]={x:t.x+dirs[d][0],y:t.y+dirs[d][1]};
    }
    function edgeErr(a,b,d){
        var e1=RWB_EDGE_PAIRS_2[d];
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
function riverRefineOverlapPhysicalV09030(bridges,plan){
    if(!bridges||!bridges.length||!plan||plan.error||!plan.changes)return plan;
    var tr=riverSeamTraceBaselineV0889,z=bridges[0].z,level=z/8,
        dirs=[[1,0],[-1,0],[0,1],[0,-1]],legal=[0,1,2,3,4,6,7,8,9,11,12,13,14];
    if(!tr||!tr.start||!tr.full||z<=0||z%16!==0)return plan;
    var key=rwbWJKey;
    var basePlan={},forced={},i,k,item;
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
        if(nx<x||ny<y){var tmp=a;a=b;b=tmp;}
        return rwbPhysicalEdgeMaxGap(a,b,RWB_EDGE_PAIRS_2[nx!==x?0:1]);
    }
    function score(v){return v+(v>2?12:0);}
    var minX=99999,maxX=-1,minY=99999,maxY=-1;
    for(i=0;i<bridges.length;i++){
        item=bridges[i];minX=Math.min(minX,item.x);maxX=Math.max(maxX,item.x);
        minY=Math.min(minY,item.y);maxY=Math.max(maxY,item.y);
    }
    var candidates=[],exterior=0;
    for(var y=Math.max(2,minY-15);y<=Math.min(map.size.y-3,maxY+15);y++)
    for(var x=Math.max(2,minX-15);x<=Math.min(map.size.x-3,maxX+15);x++){
        k=key(x,y);var t=state(x,y),start=pre(x,y),surf=getSurface(x,y);
        if(!t||!start||!rwbIsPlainSurfaceTile(x,y)||!surf||!riverIsOwnedSurface(surf)||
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
function riverApplyConnectedOverlapV09028(bridges,plan){
    if(!bridges||!bridges.length||!plan||!plan.changes)return {applied:0,error:'Missing connected junction plan'};
    var tr=riverSeamTraceBaselineV0889,undo=[],seen={},i,x,y,k,s,t,tile,entry;
    var trims=plan.trims||[],shoulders=plan.shoulders||[],key=rwbWJKey;
    function preflight(x,y,oldB,oldM,oldW){
        var sf=getSurface(x,y);
        return !!(sf&&rwbIsPlainSurfaceTile(x,y)&&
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
    var fresh=riverPlanConnectedOverlapV09028(bridges,trims,shoulders);
    if(!fresh.error)fresh=riverRefineOverlapPhysicalV09030(bridges,fresh);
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
        function original(x,y){var surf=getSurface(x,y);
            return surf?{b:surf.baseHeight,m:surf.slope,w:surf.waterHeight}:null;}
        function state(x,y){return proposed[key(x,y)]||original(x,y);}
        function gap(a,b,d){return rwbPhysicalEdgeMaxGap(a,b,RWB_EDGE_PAIRS_2[d]);}
        var stats={edges:0,oldHard:0,newHard:0,newSevere:0,worsenedSevere:0,
            oldError:0,newError:0,protectedCliffs:0,waterlineTips:0,oddBase:0};
        for(var id in proposed)if(proposed.hasOwnProperty(id)){
            var t=proposed[id];if(t.b%2)stats.oddBase++;
            if(t.w>0){var hi=Math.max.apply(null,rwbPhysicalCorners(t.b,t.m));
                if(hi*8>=t.w)stats.waterlineTips++;}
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
    }catch(error){
        for(i=undo.length-1;i>=0;i--){t=undo[i];s=getSurface(t.x,t.y);
            if(s){try{s.waterHeight=t.w;s.baseHeight=t.b;s.slope=t.m;}catch(ignore){}}
        }
        return {applied:0,error:'Rolled back complete junction: '+String(error)};
    }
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
    if(mesh.error){
        log('OVERLAP MESH v0.9030: unsafe proposal rejected; no new extension: '+mesh.error);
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
            {type:'label',x:16,y:96,width:429,height:18,text:(beyond.length+mesh.outside+shoulderOutside)+' exterior edits need permission.'},
            {type:'label',x:16,y:120,width:429,height:18,text:'Preview: '+bridge.length+' bridge cells, '+mesh.changes.length+' aligned bank/bed profiles.'},
            {type:'label',x:16,y:141,width:429,height:18,text:trim.length+' unintended water spurs restored; existing water levels protected.'},
            {type:'button',x:15,y:181,width:211,height:32,text:'Connect and smooth',onClick:function(){finish(true);}},
            {type:'button',x:237,y:181,width:205,height:32,text:'Preserve existing land',onClick:function(){finish(false);}}
        ]
    }));}
    catch(err){log('OVERLAP MESH v0.9030: decision UI failed; land preserved: '+err);finish(false);}
}

/* v0.9071: Continuous-height waterway construction across original inclined terrain.
 * A single shared-corner solve handles dry flat sections, original sloped riverbed,
 * and submerged lake-mouth transition. It never creates hard terrain seams.
 * This route is only attempted for a painted natural ramp between existing
 * waterbodies of different elevations; other generation paths are unchanged.
 */
function rwbAdaptiveGradientJoinPlanV09071(sections,lakes,allowed,paintedTiles){
    if(!generateWater||!sections||sections.length<2||!lakes||lakes.length<2||!allowed||
       !paintedTiles||!paintedTiles.length||selectedBankType!=='gentle_slope'||
       typeof network==='undefined'||network.mode!=='none')return null;
    if(sections.some(function(s){return s.spill;}))return null;
    var key=function(x,y){return x+','+y;},coords=[[0,0],[0,1],[1,1],[1,0]],
        dirs=[[1,0],[-1,0],[0,1],[0,-1]],painted={},dry={},wetLevels={},slopes=0,
        i,j,c,id,p,s,t,found=0;
    for(i=0;i<lakes.length;i++)wetLevels[lakes[i].waterZ]=true;
    if(Object.keys(wetLevels).length<2)return null;
    for(i=0;i<paintedTiles.length;i++){
        p=paintedTiles[i];id=key(p.x,p.y);painted[id]=true;s=getSurface(p.x,p.y);
        if(!s)return null;
        if(!s.waterHeight){dry[id]=true;if(s.slope&15)slopes++;}
    }
    if(slopes<2)return null; // The old independent planner works for ordinary cliff-only junctions.
    function fail(reason){return {attempted:true,error:reason};}
    var akeys=Object.keys(allowed);
    if(akeys.length>2400)return fail('selected natural-ramp area is above the safe limit');
    var cells={},members={},parent={},old={},byVertex={},adj={},fixed={},core={},ids=[],
        oldWet={},readKeys={};
    function node(x,y,c){return key(x,y)+':'+c;}
    function find(n){var a=n;while(parent[a]!==a){parent[a]=parent[parent[a]];a=parent[a];}return a;}
    function unite(a,b){var aa=find(a),bb=find(b);if(aa!==bb)parent[bb]=aa;}
    function addEdge(a,b){if(a===b)return;adj[a][b]=true;adj[b][a]=true;}
    for(i=0;i<akeys.length;i++){
        var xy=akeys[i].split(',').map(Number);
        for(var dx=-1;dx<=1;dx++)for(var dy=-1;dy<=1;dy++){
            var x=xy[0]+dx,y=xy[1]+dy,k=key(x,y);
            if(readKeys[k]||x<0||y<0||x>=map.size.x||y>=map.size.y)continue;
            readKeys[k]=true;s=getSurface(x,y);if(!s)continue;
            cells[k]={x:x,y:y,b:s.baseHeight,m:s.slope,w:s.waterHeight};
            for(c=0;c<4;c++){
                var n=node(x,y,c),v=key(x+coords[c][0],y+coords[c][1]);
                parent[n]=n;old[n]=rwbWJCorner(s.baseHeight,s.slope,c);
                if(!byVertex[v])byVertex[v]=[];byVertex[v].push(n);
            }
        }
    }
    var all=Object.keys(cells);
    // Equal corners share a physical height. Existing 2-unit seams may not worsen;
    // large original cliffs stay separate, with their existing face direction kept.
    var verts=Object.keys(byVertex);
    for(i=0;i<verts.length;i++){
        var vv=byVertex[verts[i]];
        for(j=0;j<vv.length;j++)for(var q=0;q<j;q++)
            if(old[vv[j]]===old[vv[q]])unite(vv[j],vv[q]);
    }
    var nkeys=Object.keys(parent),original={};
    for(i=0;i<nkeys.length;i++){
        var root=find(nkeys[i]);if(!members[root])members[root]=[];
        members[root].push(nkeys[i]);original[root]=old[nkeys[i]];
    }
    ids=Object.keys(members);
    for(i=0;i<ids.length;i++)adj[ids[i]]={};
    for(i=0;i<all.length;i++){
        t=cells[all[i]];var cn=[];
        for(c=0;c<4;c++)cn.push(find(node(t.x,t.y,c)));
        if(!allowed[all[i]]||(t.m&16))for(c=0;c<4;c++)fixed[cn[c]]=true;
        if(dry[all[i]])for(c=0;c<4;c++)core[cn[c]]=true;
        if(!(t.m&16))for(c=0;c<4;c++)for(j=0;j<c;j++)addEdge(cn[c],cn[j]);
    }
    for(i=0;i<verts.length;i++){
        vv=byVertex[verts[i]];
        for(j=0;j<vv.length;j++)for(q=0;q<j;q++){
            var va=find(vv[j]),vb=find(vv[q]);
            if(va!==vb&&Math.abs(old[vv[j]]-old[vv[q]])<=2)addEdge(va,vb);
        }
    }
    // Min-plus distance transform of the desired riverbed cut. The competing
    // max-plus transform from unchanged boundary anchors limits the depth where
    // a cliff or original hillside leaves insufficient bank space.
    var U={},L={},queue=[],inside={},head=0,lowered=0,cut=riverDepth*2;
    for(i=0;i<ids.length;i++){
        id=ids[i];U[id]=original[id]-(core[id]?cut:0);L[id]=-99999;
        if(U[id]<2)return fail('riverbed would pass below minimum land height at '+id);
        queue.push(id);inside[id]=true;
    }
    while(head<queue.length){
        id=queue[head++];inside[id]=false;
        var ne=Object.keys(adj[id]);for(j=0;j<ne.length;j++){
            var nxt=ne[j],h=U[id]+2;
            if(U[nxt]>h){U[nxt]=h;if(!inside[nxt]){queue.push(nxt);inside[nxt]=true;}}
        }
        if(queue.length>250000)return fail('upper terrain field failed to converge');
    }
    queue=[];inside={};head=0;
    for(i=0;i<ids.length;i++)if(fixed[ids[i]]){
        id=ids[i];L[id]=original[id];queue.push(id);inside[id]=true;
    }
    while(head<queue.length){
        id=queue[head++];inside[id]=false;
        ne=Object.keys(adj[id]);for(j=0;j<ne.length;j++){
            nxt=ne[j];h=L[id]-2;
            if(L[nxt]<h){L[nxt]=h;if(!inside[nxt]){queue.push(nxt);inside[nxt]=true;}}
        }
        if(queue.length>250000)return fail('boundary anchor field failed to converge');
    }
    var H={},fixedCount=0,shallow=0;
    for(i=0;i<ids.length;i++){
        id=ids[i];H[id]=Math.max(L[id],U[id]);
        if(H[id]<2||H[id]>original[id])return fail('unsafe terrain height '+id);
        if(fixed[id]){fixedCount++;if(H[id]!==original[id])return fail('original hillside/boundary anchor would change '+id);}
        if(core[id]&&original[id]-H[id]<cut)shallow++;
    }
    var shape={},edits=[],changes=[],waters=[],anchors=[],countWet=0,countNewWet=0,
        stats={bed:Object.keys(dry).length,zones:0,fullEdges:0,fullNonCliffBefore:0,
               fullNonCliffAfter:0,originalCliffs:0,adaptive:1,slopedBed:slopes,depthClamped:shallow},
        legal={0:true,1:true,2:true,3:true,4:true,6:true,7:true,8:true,9:true,11:true,12:true,13:true,14:true};
    for(i=0;i<all.length;i++){
        id=all[i];t=cells[id];var heights=[];
        for(c=0;c<4;c++)heights.push(H[find(node(t.x,t.y,c))]);
        // Solver vertices use physical map corners, while OpenRCT2's native
        // slope-mask bits are rotated by 180 degrees. Use the established
        // production encoder, never a physical corner bitmask directly.
        var minimum=Math.min.apply(null,heights),maximum=Math.max.apply(null,heights);
        var encoded=rwbRiverFastProfileFromCornersV09023(heights);
        if(!encoded && !(t.m&16))return fail('unrepresentable physical slope at '+id+' '+heights.join(','));
        var nb=(t.m&16)?t.b:encoded.base,nm=(t.m&16)?t.m:encoded.slope,nw=t.w;
        for(c=0;c<4;c++)if(rwbWJCorner(nb,nm,c)!==heights[c])
            return fail('physical slope encoding mismatch at '+id+' corner '+c);
        if(!t.w&&dry[id]){
            nw=t.b*8+(waterLevel-riverDepth)*16;
            // A painted shore joining an existing lake inherits that lake's
            // actual surface rather than creating a spurious lower pool.
            for(j=0;j<4;j++){
                var near=cells[key(t.x+dirs[j][0],t.y+dirs[j][1])];
                if(near&&near.w>nw)nw=near.w;
            }
            // Where original hillside anchors prevent a lower cut, postpone
            // the water-level drop rather than carving a deep unsupported bank.
            // The supported level is at or below the original ground contour.
            var supportedZ=Math.ceil(maximum*8/16)*16;
            if(supportedZ>nw)nw=supportedZ;
            if(!isValidWaterWorldZ(nw))return fail('illegal river water height at '+id+' Z='+nw);
            if(nb*8>=nw)return fail('shallower safe bank cannot hold water at '+id+'; depth limited by hillside');
            if(maximum*8>nw)return fail('new wet tile would expose a broken corner at '+id);
            countNewWet++;
        }
        shape[id]={x:t.x,y:t.y,b:nb,m:nm,w:nw,h:heights};
        anchors.push({x:t.x,y:t.y,b:t.b,m:t.m,w:t.w});
        if(nb!==t.b||nm!==t.m||nw!==t.w){
            if(!allowed[id])return fail('terrain changed outside authorized selection at '+id);
            var mt=map.getTile(t.x,t.y),sf=getSurface(t.x,t.y);
            if(!riverIsOwnedSurface(sf)||!mt||!mt.elements||mt.elements.length!==1||mt.elements[0].type!=='surface'||
               typeof map.getAllEntitiesOnTile!=='function'||map.getAllEntitiesOnTile('litter',{x:t.x,y:t.y}).length)
                return fail('occupied or unowned terrain at '+id);
            if(t.w&&nw!==t.w)return fail('existing lake water modified '+id);
            var edit={x:t.x,y:t.y,oldBase:t.b,oldSlope:t.m,oldWater:t.w,newBase:nb,newSlope:nm,newWater:nw};
            edits.push(edit);if(nb!==t.b||nm!==t.m)changes.push(edit);
            if(nw!==t.w)waters.push(edit);
        }
        if(nw)countWet++;
    }
    // v0.9073: The painted centreline is NOT the whole river. Flood shaped
    // bank slopes at their matching terrace without altering original lakes.
    var editById={},bankWaterCount=0,isolatedPoolRepairs=0;
    for(i=0;i<edits.length;i++)editById[key(edits[i].x,edits[i].y)]=edits[i];
    function adoptWater(k,z){
        var oldCell=cells[k],now=shape[k];
        if(!oldCell||!now||!allowed[k]||oldCell.w||!isValidWaterWorldZ(z)||now.b*8>=z)
            return false;
        if(now.w===z)return true;
        if(now.w&&z<now.w)return false;
        var tile=map.getTile(now.x,now.y),sf=getSurface(now.x,now.y);
        if(!riverIsOwnedSurface(sf)||!tile||!tile.elements||tile.elements.length!==1||
           tile.elements[0].type!=='surface'||typeof map.getAllEntitiesOnTile!=='function'||
           map.getAllEntitiesOnTile('litter',{x:now.x,y:now.y}).length)return false;
        var change=editById[k];
        if(!change){
            change={x:now.x,y:now.y,oldBase:oldCell.b,oldSlope:oldCell.m,
                oldWater:oldCell.w,newBase:now.b,newSlope:now.m,newWater:z};
            editById[k]=change;edits.push(change);
        }else change.newWater=z;
        now.w=z;
        return true;
    }
    // No isolated one-tile lower pool surrounded by higher wet cells. Such
    // a pool produced TC07's spurious four-sided waterfall at tile 129,57.
    for(var ipass=0;ipass<3;ipass++){
        var promotions=[];
        for(i=0;i<paintedTiles.length;i++){
            p=paintedTiles[i];id=key(p.x,p.y);t=shape[id];
            if(!t||cells[id].w||!t.w)continue;
            var neighbors=[],allHigher=true;
            for(j=0;j<4;j++){
                var nbTile=shape[key(p.x+dirs[j][0],p.y+dirs[j][1])];
                if(!nbTile||!nbTile.w){allHigher=false;continue;}
                neighbors.push(nbTile.w);
                if(nbTile.w<=t.w)allHigher=false;
            }
            if(neighbors.length>=3&&allHigher){
                var level=Math.min.apply(null,neighbors);
                if(Math.max.apply(null,t.h)*8<=level)promotions.push({id:id,z:level});
            }
        }
        if(!promotions.length)break;
        for(i=0;i<promotions.length;i++)
            if(adoptWater(promotions[i].id,promotions[i].z))isolatedPoolRepairs++;
    }
    // Bounded multi-source propagation across bank rings. Local source
    // distance takes priority; ties prefer original ground elevation.
    // Never carry high water out across the adjacent lower waterfall tier.
    var bfs=[],best={},headB=0;
    for(i=0;i<paintedTiles.length;i++){
        p=paintedTiles[i];id=key(p.x,p.y);t=shape[id];
        if(t&&t.w)bfs.push({x:p.x,y:p.y,z:t.w,d:0});
    }
    while(headB<bfs.length){
        var state=bfs[headB++];
        if(state.d>=riverDepth)continue;
        for(j=0;j<4;j++){
            var xx=state.x+dirs[j][0],yy=state.y+dirs[j][1],bid=key(xx,yy);
            var originalBank=cells[bid],bshape=shape[bid];
            if(!allowed[bid]||painted[bid]||!originalBank||originalBank.w||!bshape||
               (bshape.m&16)||bshape.b*8>=state.z)continue;
            var nd=state.d+1,oldBias=Math.abs(originalBank.b*8-state.z),
                oldChoice=best[bid];
            if(oldChoice && (oldChoice.d<nd || (oldChoice.d===nd &&
               (oldChoice.bias<oldBias || (oldChoice.bias===oldBias&&oldChoice.z>=state.z)))))continue;
            best[bid]={d:nd,bias:oldBias,z:state.z};
            bfs.push({x:xx,y:yy,z:state.z,d:nd});
            if(bfs.length>12000)return fail('water bank propagation exceeded safe bound');
        }
    }
    var bankKeys=Object.keys(best).sort(function(a,b){return best[a].d-best[b].d;});
    for(i=0;i<bankKeys.length;i++){
        id=bankKeys[i];
        if(adoptWater(id,best[id].z))bankWaterCount++;
    }
    // v0.9074: Choose optional flooded bank terraces by minimum cut.
    // A bank filled from multiple water tiers must not project sideways over
    // a lower river reach with no visible bank or supported waterfall face.
    // Original lakes and painted bed tiles are immutable in this stage.
    var taperTrim=0,taperRiskBefore=0,taperNodes=0;
    var dropCoords=[],taperZone={},taperRadius=riverDepth+2;
    for(i=0;i<paintedTiles.length;i++){
        p=paintedTiles[i];id=key(p.x,p.y);t=shape[id];if(!t||!t.w)continue;
        for(j=0;j<4;j++){
            var other=shape[key(p.x+dirs[j][0],p.y+dirs[j][1])];
            if(other&&painted[key(other.x,other.y)]&&other.w&&other.w!==t.w){
                dropCoords.push({x:p.x,y:p.y});break;
            }
        }
    }
    if(dropCoords.length){
        for(i=0;i<dropCoords.length;i++){
            p=dropCoords[i];
            for(var tx=-taperRadius;tx<=taperRadius;tx++){
                var lim=taperRadius-Math.abs(tx);
                for(var ty=-lim;ty<=lim;ty++){
                    id=key(p.x+tx,p.y+ty);
                    if(shape[id]&&allowed[id])taperZone[id]=true;
                }
            }
        }
        var optional=[],optId={},riskIds=Object.keys(taperZone);
        for(i=0;i<riskIds.length;i++){
            id=riskIds[i];t=shape[id];
            if(t.w&&!cells[id].w&&!painted[id]){
                optId[id]=optional.length;optional.push(id);
            }
        }
        taperNodes=optional.length;
        if(optional.length>300)return fail('waterfall bank taper exceeded 300 optional tiles');
        if(optional.length){
            var NN=optional.length+2,source=optional.length,sink=source+1,
                graph=[],level=[],next=[],INF=1000000;
            for(i=0;i<NN;i++)graph[i]=[];
            function flowEdge(u,v,capacity){
                var a={to:v,rev:graph[v].length,cap:capacity},
                    b={to:u,rev:graph[u].length,cap:0};
                graph[u].push(a);graph[v].push(b);
            }
            for(i=0;i<optional.length;i++){
                id=optional[i];t=shape[id];var close=false;
                for(j=0;j<4;j++)if(painted[key(t.x+dirs[j][0],t.y+dirs[j][1])])close=true;
                flowEdge(source,i,close?3:2);
            }
            function insideFalls(pt){
                return !!(painted[key(pt.x,pt.y)]||
                    (allowed[key(pt.x-1,pt.y)]&&allowed[key(pt.x+1,pt.y)]&&
                     allowed[key(pt.x,pt.y-1)]&&allowed[key(pt.x,pt.y+1)]));
            }
            var bankFacePairs=RWB_EDGE_PAIRS_4;
            for(i=0;i<riskIds.length;i++){
                id=riskIds[i];t=shape[id];if(!t.w||cells[id].w)continue;
                var aIndex=optId[id];
                for(j=0;j<4;j++){
                    var nid=key(t.x+dirs[j][0],t.y+dirs[j][1]),neighbor=shape[nid];
                    if(!neighbor)continue; // outside-highlight banks are fixed boundaries
                    var bIndex=optId[nid],ep=bankFacePairs[j],
                        dryLow=Math.min(neighbor.h[ep[0][1]],neighbor.h[ep[1][1]])*8,
                        dryHigh=Math.max(neighbor.h[ep[0][1]],neighbor.h[ep[1][1]])*8,
                        riskPenalty=dryHigh<t.w?180:18,
                        adjustableA=aIndex!==undefined,adjustableB=bIndex!==undefined,
                        dressed=t.w>neighbor.w&&neighbor.w>0&&insideFalls(t)&&insideFalls(neighbor);
                    if(neighbor.w>0&&neighbor.w<t.w&&!dressed){
                        taperRiskBefore++;
                        if(adjustableA)flowEdge(aIndex,sink,riskPenalty);
                        continue;
                    }
                    if(dryLow>=t.w)continue;
                    if(neighbor.w>0&&!adjustableB&&neighbor.w>=t.w)continue;
                    taperRiskBefore++;
                    if(adjustableA&&adjustableB)flowEdge(aIndex,bIndex,riskPenalty);
                    else if(adjustableA)flowEdge(aIndex,sink,riskPenalty);
                    else if(adjustableB)flowEdge(source,bIndex,riskPenalty);
                }
            }
            function levels(){
                var q=[source],head=0;level=[];
                for(var n=0;n<NN;n++)level[n]=-1;
                level[source]=0;
                while(head<q.length){
                    var at=q[head++];
                    for(var ei=0;ei<graph[at].length;ei++){
                        var e=graph[at][ei];
                        if(e.cap>0&&level[e.to]<0){level[e.to]=level[at]+1;q.push(e.to);}
                    }
                }
                return level[sink]>=0;
            }
            function augment(at,amount){
                if(at===sink)return amount;
                for(;next[at]<graph[at].length;next[at]++){
                    var e=graph[at][next[at]];
                    if(e.cap<=0||level[e.to]!==level[at]+1)continue;
                    var take=augment(e.to,Math.min(amount,e.cap));
                    if(take){e.cap-=take;graph[e.to][e.rev].cap+=take;return take;}
                }
                return 0;
            }
            var phase=0;
            while(levels()){
                if(++phase>NN)return fail('waterfall bank taper failed to converge');
                next=[];for(i=0;i<NN;i++)next[i]=0;
                while(augment(source,INF)){}
            }
            var reachable={},q=[source],head=0;reachable[source]=true;
            while(head<q.length){
                var at=q[head++];
                for(j=0;j<graph[at].length;j++){
                    var e=graph[at][j];
                    if(e.cap>0&&!reachable[e.to]){reachable[e.to]=true;q.push(e.to);}
                }
            }
            for(i=0;i<optional.length;i++)if(!reachable[i]){
                id=optional[i];
                if(shape[id].w){shape[id].w=0;editById[id].newWater=0;taperTrim++;bankWaterCount--;}
            }
        }
    }
    stats.taperDropSeeds=dropCoords.length;
    stats.taperOptionalBanks=taperNodes;
    stats.taperTrim=taperTrim;
    stats.taperRiskBefore=taperRiskBefore;
    // Restore original-height dry shore crests where the original terrain
    // already supported the pool edge. All physical shared vertices rise
    // together. Optional bank-water cells may become dry shore; painted
    // riverbed water and original lakes may not.
    var crestRestores=0,crestCandidates=0,crestRaisedVertices=0,crestDriedBankTiles=0;
    var shorePairs=RWB_EDGE_PAIRS_4;
    function raiseShoreAt(x,y,edge,z){
        var dryId=key(x,y),dryCell=cells[dryId],required=z/8;
        if(!dryCell||!allowed[dryId]||dryCell.w||shape[dryId].w||
           !Number.isInteger(required)||required<2)return false;
        var proposed={},pending=[],head=0,n,root,h0,nn,h1,pair=shorePairs[edge];
        for(var q=0;q<2;q++){
            var cn=find(node(x,y,pair[q][1]));
            if(H[cn]<required){proposed[cn]=required;pending.push(cn);}
        }
        if(!pending.length)return false;
        while(head<pending.length){
            n=pending[head++];h0=proposed[n]===undefined?H[n]:proposed[n];
            if(h0>original[n]||fixed[n])return false;
            var near=Object.keys(adj[n]);
            for(var ni=0;ni<near.length;ni++){
                nn=near[ni];h1=proposed[nn]===undefined?H[nn]:proposed[nn];
                if(h1<h0-2){
                    if(fixed[nn]||h0-2>original[nn])return false;
                    proposed[nn]=h0-2;pending.push(nn);
                }
            }
            if(pending.length>6000)return false;
        }
        var touched={},roots=Object.keys(proposed);
        for(var rr=0;rr<roots.length;rr++){
            var mlist=members[roots[rr]];
            for(var mi=0;mi<mlist.length;mi++){
                var tileKey=mlist[mi].slice(0,mlist[mi].lastIndexOf(':'));
                touched[tileKey]=true;
            }
        }
        var adjustments=[];
        for(var tid in touched){
            var oldTile=cells[tid],wet=shape[tid],hh=[];
            if(!oldTile||!wet||!allowed[tid]||(oldTile.m&16))return false;
            for(var cor=0;cor<4;cor++){
                n=find(node(oldTile.x,oldTile.y,cor));
                hh.push(proposed[n]===undefined?H[n]:proposed[n]);
            }
            var profile=rwbRiverFastProfileFromCornersV09023(hh);
            if(!profile)return false;
            var nextWater=wet.w;
            if(wet.w&&(profile.base*8>=wet.w||Math.max.apply(null,hh)*8>wet.w)){
                if(painted[tid]||cells[tid].w)return false;
                nextWater=0;
            }
            adjustments.push({id:tid,h:hh,b:profile.base,m:profile.slope,w:nextWater});
        }
        for(rr=0;rr<roots.length;rr++)H[roots[rr]]=proposed[roots[rr]];
        for(rr=0;rr<adjustments.length;rr++){
            var change=adjustments[rr],cell=shape[change.id];
            if(cell.w&&!change.w){crestDriedBankTiles++;bankWaterCount--;}
            cell.h=change.h;cell.b=change.b;cell.m=change.m;cell.w=change.w;
        }
        crestRaisedVertices+=roots.length;
        return true;
    }
    var wetBankKeys=bankKeys.filter(function(k){return shape[k]&&shape[k].w;});
    wetBankKeys.sort(function(a,b){return shape[b].w-shape[a].w;});
    for(var wi=0;wi<wetBankKeys.length;wi++){
        id=wetBankKeys[wi];t=shape[id];if(!t.w)continue;
        for(j=0;j<4;j++){
            var nx=t.x+dirs[j][0],ny=t.y+dirs[j][1],nid=key(nx,ny),ns=shape[nid];
            if(!ns||ns.w||!allowed[nid])continue;
            var pair=shorePairs[j],edgeLow=Math.min(ns.h[pair[0][1]],ns.h[pair[1][1]])*8;
            if(edgeLow>=t.w)continue;
            var oldDry=cells[nid],
                old0=rwbWJCorner(oldDry.b,oldDry.m,pair[0][1])*8,
                old1=rwbWJCorner(oldDry.b,oldDry.m,pair[1][1])*8;
            if(Math.min(old0,old1)<t.w)continue;
            crestCandidates++;
            if(raiseShoreAt(nx,ny,j,t.w))crestRestores++;
        }
    }
    stats.restoredDryShoreEdges=crestRestores;
    stats.crestDriedBankTiles=crestDriedBankTiles;
    stats.crestCandidates=crestCandidates;
    stats.raisedShoreVertices=crestRaisedVertices;
    // OpenRCT2 exposes water along a half-supported shoreline even when
    // one bank corner touches the waterline. At identified waterfall lips
    // make a one-height-step DRY rock endcap, preserving every water tile.
    var waterlineCaps=0,capCliffKeys={},capCliffCount=0;
    var capPairs=RWB_EDGE_PAIRS_4;
    function capEdgeId(ax,ay,bx,by){
        var a=key(ax,ay),b=key(bx,by);return a<b?a+'|'+b:b+'|'+a;
    }
    function closeWaterline(wet,dry,dir){
        var candidateH=null,candidateB=0,candidateM=0,candidateEdges=[],
            bestScore=Infinity,pairs=capPairs[dir],target=wet.w/8;
        if(!allowed[key(dry.x,dry.y)]||cells[key(dry.x,dry.y)].w||dry.w||
           !taperZone[key(wet.x,wet.y)])return false;
        // Only raise dry ground, by at most one native height step.
        for(var base=Math.max(2,dry.b-2);base<=dry.b+2;base+=2)
          for(var mask in legal){
            if(!legal[mask])continue;
            var slope=Number(mask),hh=[],good=true,score=0;
            for(var cc=0;cc<4;cc++){
                var val=rwbWJCorner(base,slope,cc),delta=val-dry.h[cc];
                if(delta<0||delta>2){good=false;break;}
                hh.push(val);score+=delta;
            }
            if(!good||Math.min(hh[pairs[0][1]],hh[pairs[1][1]])<target)continue;
            var edgeKeys=[];
            for(var j=0;j<4;j++){
                var neighbor=shape[key(dry.x+dirs[j][0],dry.y+dirs[j][1])];
                if(!neighbor)continue;
                var cp=capPairs[j],before=0,after=0;
                for(var c=0;c<2;c++){
                    var a=cp[c][0],b=cp[c][1];
                    before=Math.max(before,Math.abs(dry.h[a]-neighbor.h[b]));
                    after=Math.max(after,Math.abs(hh[a]-neighbor.h[b]));
                }
                if(after>before){
                    // Intentionally expose only a short ROCK face beside
                    // water at the fall; never introduce dry/dry cliffs.
                    if(!neighbor.w||after>2){good=false;break;}
                    edgeKeys.push(capEdgeId(dry.x,dry.y,neighbor.x,neighbor.y));
                    score+=4;
                }
            }
            if(!good||!edgeKeys.length)continue;
            if(score<bestScore){bestScore=score;candidateH=hh;
                candidateB=base;candidateM=slope;candidateEdges=edgeKeys;}
          }
        if(!candidateH)return false;
        dry.h=candidateH;dry.b=candidateB;dry.m=candidateM;
        for(var i=0;i<candidateEdges.length;i++){
            if(!capCliffKeys[candidateEdges[i]])capCliffCount++;
            capCliffKeys[candidateEdges[i]]=true;
        }
        return true;
    }
    for(i=0;i<all.length;i++){
        id=all[i];t=shape[id];if(!t.w||cells[id].w||!taperZone[id])continue;
        for(j=0;j<4;j++){
            var bank=shape[key(t.x+dirs[j][0],t.y+dirs[j][1])];
            if(!bank||bank.w)continue;
            var pair=capPairs[j];
            if(Math.min(bank.h[pair[0][1]],bank.h[pair[1][1]])*8>=t.w)continue;
            if(closeWaterline(t,bank,j))waterlineCaps++;
        }
    }
    stats.waterlineCaps=waterlineCaps;stats.waterlineCapCliffs=capCliffCount;
    // An exposed wet bank lip must NOT face dry ground lower than its
    // waterline. Such an edge appears as an invisible dam/one-tile sheet.
    var trimmedBankWater=0,sidePairs=RWB_EDGE_PAIRS_4;
    for(var shorelinePass=0;shorelinePass<riverDepth+4;shorelinePass++){
        var toTrim=[];
        for(i=0;i<bankKeys.length;i++){
            id=bankKeys[i];t=shape[id];if(!t||!t.w||taperZone[id])continue;
            for(j=0;j<4;j++){
                var ns=shape[key(t.x+dirs[j][0],t.y+dirs[j][1])];
                if(!ns||ns.w)continue;
                var pair=sidePairs[j],dryMax=Math.max(ns.h[pair[0][1]],ns.h[pair[1][1]])*8;
                if(dryMax<t.w){toTrim.push(id);break;}
            }
        }
        if(!toTrim.length)break;
        for(i=0;i<toTrim.length;i++){
            id=toTrim[i];if(!shape[id].w)continue;
            shape[id].w=0;editById[id].newWater=0;trimmedBankWater++;bankWaterCount--;
        }
    }
    // Independent final-waterline check (terrain planning is already complete).
    // A sloped shoreline is supported if at least one adjacent dry corner
    // reaches the water surface. A full two-corner exposure is an invisible lip.
    var openPoolEdges=0,unscenedWaterSteps=0,partialDryBanks=0;
    for(i=0;dropCoords.length&&i<riskIds.length;i++){
        id=riskIds[i];t=shape[id];if(!t||!t.w||cells[id].w)continue;
        for(j=0;j<4;j++){
            var nextId=key(t.x+dirs[j][0],t.y+dirs[j][1]),nextTile=shape[nextId];
            if(!nextTile||nextTile.w>=t.w)continue;
            var cp=bankFacePairs[j],lowEdge=Math.min(nextTile.h[cp[0][1]],nextTile.h[cp[1][1]])*8,
                highEdge=Math.max(nextTile.h[cp[0][1]],nextTile.h[cp[1][1]])*8;
            if(!nextTile.w){
                if(highEdge<t.w)openPoolEdges++;
                else if(lowEdge<t.w)partialDryBanks++;
            }else if(!((painted[id]||
                        (allowed[key(t.x-1,t.y)]&&allowed[key(t.x+1,t.y)]&&
                         allowed[key(t.x,t.y-1)]&&allowed[key(t.x,t.y+1)]))&&
                       (painted[nextId]||
                        (allowed[key(nextTile.x-1,nextTile.y)]&&allowed[key(nextTile.x+1,nextTile.y)]&&
                         allowed[key(nextTile.x,nextTile.y-1)]&&allowed[key(nextTile.x,nextTile.y+1)])))){
                unscenedWaterSteps++;
            }
        }
    }
    stats.invisiblePoolEdges=openPoolEdges;
    stats.undressedWaterStepEdges=unscenedWaterSteps;
    stats.partialSlopeShorelines=partialDryBanks;
    if(openPoolEdges||unscenedWaterSteps||partialDryBanks)
        return fail('unsafe cascade waterline ('+openPoolEdges+' unsupported dry edges, '+
                    unscenedWaterSteps+' undressed water steps); no terrain or water changed');
    // Rebuild all edits: the shore crest can change terrain on tiles that
    // were previously unchanged and can dry optional water-bank tiles.
    edits=[];changes=[];waters=[];
    for(i=0;i<all.length;i++){
        id=all[i];t=cells[id];var now=shape[id];
        if(t.b===now.b&&t.m===now.m&&t.w===now.w)continue;
        if(!allowed[id]||(t.w&&t.w!==now.w))
            return fail('unsafe bank-crest modification '+id);
        var edit={x:t.x,y:t.y,oldBase:t.b,oldSlope:t.m,oldWater:t.w,
                  newBase:now.b,newSlope:now.m,newWater:now.w};
        edits.push(edit);
        if(t.b!==now.b||t.m!==now.m)changes.push(edit);
        if(t.w!==now.w)waters.push(edit);
    }
    countNewWet=waters.length;
    stats.bankWater=bankWaterCount;stats.trimmedBankWater=trimmedBankWater;
    stats.isolatedPoolRepairs=isolatedPoolRepairs;
    // Preflight EVERY touched physical edge, including the unchanged collar.
    // Geometry may improve old imperfect banks, but never create worse seams.
    var edgePairs=RWB_EDGE_PAIRS_2;
    function gap(a,b,pairs){return rwbCornersEdgeMaxGap(a.h,b.h,pairs);}
    function oldShape(t){return {h:rwbPhysicalCorners(t.b,t.m)};}
    for(i=0;i<all.length;i++){
        id=all[i];t=cells[id];if(!allowed[id])continue;
        for(j=0;j<2;j++){
            var n=cells[key(t.x+(j===0?1:0),t.y+(j===1?1:0))];if(!n)continue;
            var before=gap(oldShape(t),oldShape(n),edgePairs[j]),after=gap(shape[id],shape[key(n.x,n.y)],edgePairs[j]);
            if(after>before&&!(after<=2&&capCliffKeys[capEdgeId(t.x,t.y,n.x,n.y)]))return fail('new cliff/seam '+id+' to '+key(n.x,n.y)+' '+before+' -> '+after);
            if(before>=4){
                var originalA=oldShape(t).h,originalB=oldShape(n).h,
                    newA=shape[id].h,newB=shape[key(n.x,n.y)].h;
                for(var ec=0;ec<2;ec++){
                    var pa=edgePairs[j][ec],oldDifference=originalA[pa[0]]-originalB[pa[1]],
                        newDifference=newA[pa[0]]-newB[pa[1]];
                    if(Math.abs(oldDifference)>=4&&oldDifference*newDifference<0&&Math.abs(newDifference)>2)
                        return fail('original cliff direction changed at '+id+' -> '+key(n.x,n.y));
                }
                stats.originalCliffs++;
            }else{stats.fullEdges++;stats.fullNonCliffBefore+=before;stats.fullNonCliffAfter+=after;}
        }
    }
    // Re-group the resulting river water by physical connectivity and elevation
    // so the established waterfall detector sees the actual new cascades.
    var selectedWet={},wetGroups=[],seen={},tiers={},newTierPairs={};
    for(i=0;i<paintedTiles.length;i++){
        p=paintedTiles[i];id=key(p.x,p.y);t=shape[id];
        if(!t||!t.w)return fail('painted riverbed left disconnected/dry '+id);
        selectedWet[id]=t;tiers[t.w]=true;
    }
    var wetIds=Object.keys(selectedWet);
    for(i=0;i<wetIds.length;i++){
        id=wetIds[i];if(seen[id])continue;
        var start=selectedWet[id],group=[start],hidx=0,bed=[];seen[id]=true;
        while(hidx<group.length){
            t=group[hidx++];bed.push({x:t.x,y:t.y});
            for(j=0;j<4;j++){
                n=selectedWet[key(t.x+dirs[j][0],t.y+dirs[j][1])];
                if(!n)continue;
                var nk=key(n.x,n.y);
                if(n.w!==start.w){newTierPairs[Math.max(n.w,start.w)+'|'+Math.min(n.w,start.w)]=true;continue;}
                if(!seen[nk]){seen[nk]=true;group.push(n);}
            }
        }
        wetGroups.push({tiles:bed,banks:[],z:(start.w-(waterLevel-riverDepth)*16)/8,waterZ:start.w});
    }
    stats.zones=Object.keys(tiers).length;stats.directPairs=Object.keys(newTierPairs).length;
    if(!stats.directPairs||!edits.length||!countNewWet)return fail('no connected waterfall transition with buildable water');
    log('ADAPTIVE GRADIENT JOIN v0.9075 PREFLIGHT: '+stats.slopedBed+' sloped painted cells; '+
        edits.length+' authorized edits ('+changes.length+' terrain, '+waters.length+' new water), '+
        fixedCount+' original boundary vertices held, '+shallow+' depth-limited vertices; '+
        'bank-water='+bankWaterCount+', waterfall taper removed='+taperTrim+', rock caps='+waterlineCaps+', capped cliff edges='+capCliffCount+', crest edges restored='+crestRestores+', submerged bank dried='+crestDriedBankTiles+', exposed pool edges='+openPoolEdges+', partial dry slopes='+partialDryBanks+', isolated pools repaired='+isolatedPoolRepairs+'; '+
        stats.fullEdges+' shared-edge audits, discrepancy '+stats.fullNonCliffBefore+' -> '+
        stats.fullNonCliffAfter+'; '+stats.zones+' water levels / '+stats.directPairs+' direct transitions.');
    return {mode:'terrace_join',adaptive:1,changes:changes,waters:waters,authorizedMask:allowed,
        edits:edits,anchors:anchors,sections:wetGroups,stats:stats};
}

function rwbTerraceJoinPlanV09032(sections, lakes, allowed, bed){
    if(!generateWater||!sections||!lakes||!lakes.length||!allowed||!bed||!bed.length||typeof network==='undefined'||network.mode!=='none')return null;
    if(selectedBankType!=='gentle_slope'||sections.some(function(s){return s.spill;}))return null;
    var keys=Object.keys(allowed), dirs=[[1,0],[-1,0],[0,1],[0,-1]], corners=[[0,0],[0,1],[1,1],[1,0]], zones={}, tiles={}, zlist=[], painted={}, sectionsByKey={}, result=[], waters=[], stats={severe:0,edges:0,totalBefore:0,totalAfter:0,cliffs:0,bed:0,zones:0};
    var k=rwbWJKey;
    function read(x,y){var id=k(x,y);if(tiles[id])return tiles[id];var s=getSurface(x,y);if(!s)return null;return tiles[id]={x:x,y:y,id:id,b:s.baseHeight,m:s.slope,w:s.waterHeight,h:rwbPhysicalCorners(s.baseHeight,s.slope),zone:null};}
    function fail(s){return {error:s};}
    if(keys.length>2400)return null;
    for(var i=0;i<sections.length;i++){
        var sec=sections[i], z=sec.z*8+(waterLevel-riverDepth)*16;
        if(!isValidWaterWorldZ(z)||sec.z%2)return null;
        if(!zones[z]){zones[z]={z:z,plateau:sec.z,base:sec.z-riverDepth*2,seeds:{},members:[]};zlist.push(z);}
        for(var j=0;j<sec.tiles.length;j++){var p=sec.tiles[j];sectionsByKey[k(p.x,p.y)]=z;}
    }
    var wetLevels={};for(i=0;i<lakes.length;i++)wetLevels[lakes[i].waterZ]=true;
    if(zlist.length<2||Object.keys(wetLevels).length<2)return null;
    for(i=0;i<lakes.length;i++)if(!zones[lakes[i].waterZ])return null;
    for(i=0;i<bed.length;i++)painted[k(bed[i].x,bed[i].y)]=true;
    for(i=0;i<keys.length;i++){
        var xy=keys[i].split(',').map(Number);
        for(var dx=-1;dx<=1;dx++)for(var dy=-1;dy<=1;dy++)read(xy[0]+dx,xy[1]+dy);
    }
    var all=Object.keys(tiles);
    for(i=0;i<all.length;i++){
        var t=tiles[all[i]],max=Math.max.apply(null,t.h),near=null,err=9999;
        if(t.w&&zones[t.w])near=t.w;
        else if(!t.w&&sectionsByKey[t.id])near=sectionsByKey[t.id];
        else if(!t.w){for(j=0;j<zlist.length;j++){var zz=zones[zlist[j]],e=Math.abs(max-zz.plateau);if(e<err){err=e;near=zz.z;}}
            if(err>riverDepth*2)near=null;}
        t.zone=near;
        if(near)zones[near].members.push(t);
    }
    function gap(a,b,d){return rwbCornersEdgeMaxGap(a.h,b.h,RWB_EDGE_PAIRS_4[d]);}
    var cliffCount=0;
    for(i=0;i<all.length;i++){
        t=tiles[all[i]];if(!painted[t.id]||!t.zone)continue;
        for(j=0;j<4;j++){var n=tiles[k(t.x+dirs[j][0],t.y+dirs[j][1])];if(!n||!painted[n.id]||!n.zone||n.zone===t.zone)continue;
            if(gap(t,n,j)<4)return null;cliffCount++;}
    }
    if(!cliffCount)return null;
    for(i=0;i<all.length;i++){
        t=tiles[all[i]];if(!t.zone||!painted[t.id]||!allowed[t.id])continue;
        var zone=zones[t.zone];
        if(t.w&&t.w!==zone.z)return fail('foreign wet painted cell '+t.id);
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
                if(zone.seeds[t.id]&&t.w&&t.h[j]<=zone.base)seedV[id]=true;
            }
            if(allowed[t.id])active.push(t);
        }
        var ids=Object.keys(verts),seedIds=Object.keys(seedV),queue=[],head=0;
        if(!seedIds.length)continue;
        for(i=0;i<ids.length;i++){
            v=verts[ids[i]];v.dist=9999;
            for(j=0;j<seedIds.length;j++){var sv=verts[seedIds[j]];v.dist=Math.min(v.dist,Math.max(Math.abs(v.x-sv.x),Math.abs(v.y-sv.y)));}
            v.cap=Math.min(v.old,zone.base+2*v.dist);
            if(v.fixed){v.h=v.anchor;v.floor=v.anchor;queue.push(v);}
            else v.h=v.cap;
        }
        for(i=0;i<active.length;i++)for(j=0;j<4;j++)for(var q=j+1;q<4;q++){
            var a=active[i].v[j],b=active[i].v[q];a.adj[b.id]=b;b.adj[a.id]=a;
        }
        while(head<queue.length){v=queue[head++];for(id in v.adj){var n=v.adj[id],f=v.floor-2;if(f>n.floor&&!n.fixed){n.floor=f;queue.push(n);}}}
        for(i=0;i<ids.length;i++){
            v=verts[ids[i]];if(v.fixed&&v.conflict&&v.dist<=riverDepth)return fail('inconsistent original boundary '+v.id);
            if(!v.fixed){v.h=Math.max(v.floor,v.cap);if(v.h>v.old)return fail('boundary would raise original land '+v.id);}
        }
        // Lower high vertices as a coordinated field. Resolve checkerboard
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
            if(shape.base!==t.b||shape.slope!==t.m||nw!==t.w){
                var tile=map.getTile(t.x,t.y),s=getSurface(t.x,t.y);
                if(!riverIsOwnedSurface(s)||!tile||!tile.elements||tile.elements.length!==1||tile.elements[0].type!=='surface'||typeof map.getAllEntitiesOnTile!=='function'||map.getAllEntitiesOnTile('litter',{x:t.x,y:t.y}).length)return fail('unsafe tile '+t.id);
                var edit={x:t.x,y:t.y,oldBase:t.b,oldSlope:t.m,oldWater:t.w,newBase:shape.base,newSlope:shape.slope,newWater:nw};
                result.push(edit);shapeBy[t.id]={h:hs,w:nw};
            }
        }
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
        return finalTiles[t.id]={x:t.x,y:t.y,id:t.id,b:p.newBase,m:p.newSlope,w:p.newWater,h:rwbPhysicalCorners(p.newBase,p.newSlope)};}
    stats.fullEdges=0;stats.fullNonCliffBefore=0;stats.fullNonCliffAfter=0;stats.originalCliffs=0;
    for(i=0;i<result.length;i++){
        var edit=result[i];t=tiles[k(edit.x,edit.y)];
        for(j=0;j<4;j++){
            n=tiles[k(t.x+dirs[j][0],t.y+dirs[j][1])];if(!n)continue;
            var edgeKey=t.id<n.id?t.id+'>'+n.id:n.id+'>'+t.id;if(audited[edgeKey])continue;audited[edgeKey]=true;
            var ta=finalTile(t),tb=finalTile(n),g0=gap(t,n,j),g1=gap(ta,tb,j);
            if(t.zone!==n.zone&&g0>=4){
                var pairs=RWB_EDGE_PAIRS_4[j];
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
        for(i=0;i<plan.edits.length;i++){p=plan.edits[i];s=getSurface(p.x,p.y);
            if(!s||s.baseHeight!==p.newBase||s.slope!==p.newSlope||s.waterHeight!==p.newWater)throw Error('Final terrace readback mismatch '+p.x+','+p.y);}
        if(typeof riverCommitActiveBuildUndoV09146==='function')riverCommitActiveBuildUndoV09146();
        return {success:true,terrain:terrain,water:water};
    }catch(e){
        var bad=0;for(i=undo.length-1;i>=0;i--){p=undo[i];s=getSurface(p.x,p.y);try{s.baseHeight=p.oldBase;s.slope=p.oldSlope;s.waterHeight=p.oldWater;if(s.baseHeight!==p.oldBase||s.slope!==p.oldSlope||s.waterHeight!==p.oldWater)bad++;}catch(err){bad++;}}
        return {success:false,error:String(e)+'; rollback '+(bad?'NOT fully verified ('+bad+' tiles)':'verified')};
    }
}

/* Dynamic water-contact segmenter; ES5 compatible for OpenRCT2 script engine.  * Pure geometry analysis. No game state mutations, and no construction authorization. */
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

var rwbHybridProposalV09038=null;
var rwbHybridSessionV09038=null;
var rwbHybridRollbackV09038=null;
// v0.9077: A hybrid terrain snapshot belongs to ONE river build. A successful
// terrace join must discard it (without restoring terrain) before returning.
// Otherwise a later river's finishing callback can replay the previous route
// and restore land while leaving the earlier waterfall scenery orphaned.
var rwbHybridBuildSerialV09077=0, rwbHybridOwnerV09077=0;
// A rejected gradient proposal may only defer to the previously established
// hybrid constructor when that SAME river build has a complete rollback.
function rwbCanHybridFallbackV09090(reason){
    return typeof reason==='string'&&
        reason.indexOf('shallower safe bank cannot hold water')===0 &&
        !!rwbHybridSessionV09038 && !!rwbHybridRollbackV09038 &&
        rwbHybridOwnerV09077===rwbHybridBuildSerialV09077;
}
function rwbHybridDiscardV09077(reason,keepPartialReview){
    var hadSession=!!(rwbHybridSessionV09038||rwbHybridRollbackV09038||rwbThreeWayEndMask);
    rwbHybridProposalV09038=null;
    rwbHybridSessionV09038=null;
    rwbHybridRollbackV09038=null;
    rwbThreeWayEndMask=null;
    rwbHybridOwnerV09077=0;
    // A successfully completed genuine hybrid may still need to highlight
    // deliberately skipped waterfalls in its current preview. Preserve that
    // UI-only review state; discard it at the next distinct river build.
    if(!keepPartialReview){
        rwbTC05PartialApprovedV09036=false;
        rwbTC05PartialSessionV09036=false;
        rwbTC05BlockedHighlightV09036=[];
    }
    if(hadSession)log('HYBRID TRANSACTION v0.9077: '+reason+
        '; snapshot pointer discarded without additional terrain edits or scenery changes.');
}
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
        return {cut:onLeft?Math.min(last-1,first+1):Math.max(first+1,last-1),first:first,last:last};
    }
    for(i=0;i<runs.length;i++){
        var r=runs[i];if(r.type!=='existing_water')continue;
        var left=i>0&&runs[i-1].type==='new_channel'?runs[i-1]:null;
        var right=i+1<runs.length&&runs[i+1].type==='new_channel'?runs[i+1]:null;
        if(left){var lc=findCut(r,left,false);if(lc===null)return null;
            var safeLo=(lc.first>left.startIndex&&lc.first+1<lc.cut)?lc.first+1:lc.first;
            mouths.push({name:'entry-to-water-'+i,lo:Math.max(safeLo,lc.cut-4),hi:Math.min(pts.length-1,r.endIndex),maskStart:lc.cut,maskEnd:r.endIndex,waterZ:r.waterZ});}
        if(right){var rc=findCut(r,right,true);if(rc===null)return null;
            var safeHi=(rc.last<right.endIndex&&rc.last-1>rc.cut)?rc.last-1:rc.last;
            mouths.push({name:'exit-from-water-'+i,lo:r.startIndex,hi:Math.min(safeHi,rc.cut+4),maskStart:r.startIndex,maskEnd:rc.cut,waterZ:r.waterZ});}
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
        // Stage 1 generateRiver expands 8-neighbor Chebyshev bank rings up to riverDepth
        // around every bed tile, whereas the circular highlight brush can clip diagonal outer
        // corners on a bend. Ensure m.allowed covers the matching Chebyshev bank halo within
        // [m.lo..m.hi] on owned, non-steep, non-higher-elevation tiles so Stage 2 can taper
        // smoothly to surrounding ground without tripping impossible no-raise corners.
        var expectedBankBase=m.waterZ/8+(riverDepth-waterLevel)*2;
        for(var b2=0;b2<m.bed.length;b2++){
            var bp=m.bed[b2];
            for(var bdy=-riverDepth;bdy<=riverDepth;bdy++){
                for(var bdx=-riverDepth;bdx<=riverDepth;bdx++){
                    var bx=bp.x+bdx,by=bp.y+bdy,bk=bx+','+by;
                    if(m.allowed[bk]||!isInsideMap(bx,by))continue;
                    var cix=closest(bx,by);
                    if(cix<m.lo||cix>m.hi)continue;
                    var bs=getSurface(bx,by);
                    if(!bs||!riverIsOwnedSurface(bs)||(bs.slope&16)!==0)continue;
                    if(bs.waterHeight!==0&&bs.waterHeight!==m.waterZ)continue;
                    if(bs.baseHeight>expectedBankBase)continue;
                    m.allowed[bk]=true;
                }
            }
        }
    }
    return {analysis:a,mask:mask,mouths:mouths,route:pts.slice(),selectedBed:bed,
        description:mouths.map(function(m){return m.name+' ['+m.lo+'..'+m.hi+']'}).join('; ')};
}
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
        choices.sort(function(a,b){return ((a.slope&16)?1:0)-((b.slope&16)?1:0);});
        return choices[0];
    }
    for(var mi=0;mi<hybrid.mouths.length;mi++){
        var m=hybrid.mouths[mi];
        if(m.name.indexOf('entry-to-water-')!==0)continue;
        var keys=Object.keys(m.allowed||{}),appliedHere=0;
        for(i=0;i<keys.length&&appliedHere<2;i++){
            k=keys[i];if(used[k])continue;
            var xy=k.split(','),x=+xy[0],y=+xy[1],s=safe(x,y,m.allowed);
            if(!s||s.waterHeight||original[k]||s.baseHeight%2||(s.slope&16))continue;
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

function rwbHybridSmoothWetTonguesV09045(hybrid){
    if(!hybrid||!rwbHybridRollbackV09038)return {bridges:0,terrain:0,newWater:0};
    var initial={},i,rec,total=0,terrain=0,newWater=0,seen={};
    for(i=0;i<rwbHybridRollbackV09038.length;i++){
        rec=rwbHybridRollbackV09038[i];initial[rwbWJKey(rec.x,rec.y)]=rec.w;
    }
    var motif=[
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

function rwbHybridLowerWetCrestsV09048(m,x,y,du,dv,z,B,coord,seam,nearAllowed,original){
    var proposed={},vertexCount=0,tiles={},i,j,k,p,xy,own,indices,ns,sv,old,newProfile,key,patch=[],byKey={},dirs=[[1,0],[-1,0],[0,1],[0,-1]];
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
    if(rwbHybridOwnerV09077!==rwbHybridBuildSerialV09077){
        log('HYBRID TRANSACTION v0.9077: blocked foreign-build mouth join; no terrain restored.');
        rwbHybridDiscardV09077('foreign-build transaction rejected');
        return false;
    }
    var saved=riverPoints,done=[],joined=false,paintNewJoinChanges=[],paintNewJoinWaters=[];
    try{
        for(var i=0;i<hybrid.mouths.length;i++){
            var m=hybrid.mouths[i];riverPoints=hybrid.route.slice(m.lo,m.hi+1);
            var adjustedRadius=m.name.indexOf('entry-to-water-')===0?Math.max(1,riverDepth-1):riverDepth;
            var wjOpts={allowedTiles:m.allowed,
                hybridMinorSeam:true,hybridShorelineWaterlineCap:false,hybridMouthBankRadius:adjustedRadius};
            var firstPt=riverPoints[0],lastPt=riverPoints[riverPoints.length-1];
            var firstSurf=firstPt?getSurface(firstPt.x,firstPt.y):null,lastSurf=lastPt?getSurface(lastPt.x,lastPt.y):null;
            if(firstSurf&&firstSurf.waterHeight===m.waterZ)wjOpts.virtualStartWater=m.waterZ;
            if(lastSurf&&lastSurf.waterHeight===m.waterZ)wjOpts.virtualEndWater=m.waterZ;
            log('HYBRID MOUTH BANK v0.9039: '+m.name+' radius='+adjustedRadius+'; configured river depth='+riverDepth+' (preserved).');
            var p=rwbWaterJoinV9012Plan(m.bed,wjOpts);
            if((!p||p.error)&&adjustedRadius<riverDepth){
                wjOpts.hybridMouthBankRadius=riverDepth;
                log('HYBRID MOUTH BANK FALLBACK: '+m.name+' retrying with full riverDepth radius='+riverDepth+'.');
                p=rwbWaterJoinV9012Plan(m.bed,wjOpts);
            }
            if(!p||p.error||p.mode!=='water_join_v9012'){
                log('HYBRID RJ v0.9038 STOP: '+m.name+'; '+(p&&p.error||'no two-sided wet connection'));
                return false;
            }
            var applied=null;rwbWaterJoinV9012Apply(p,function(r){applied=r;});
            if(!applied||!applied.success){log('HYBRID RJ v0.9038 STOP: '+m.name+'; '+(applied&&applied.error||'apply failed'));return false;}
            // Defer painting until ALL mouths and follow-up shoreline passes
            // succeed; failed hybrid transactions must not leave sand behind.
            paintNewJoinChanges=paintNewJoinChanges.concat(p.changes);
            paintNewJoinWaters=paintNewJoinWaters.concat(p.waters);
            done.push({name:m.name,terrain:applied.terrain,water:applied.water,stats:p.stats});
            log('HYBRID RJ v0.9038: '+m.name+'; '+applied.terrain+' terrain, '+applied.water+' new water; severe='+p.stats.severe+', new seams='+p.stats.newSeams+'.');
        }
        log('HYBRID RJ v0.9038 COMPLETE: '+done.length+' real water joins; '+JSON.stringify(done));
        rwbHybridRoundMouthCornersV09044(hybrid);
        rwbHybridCapWetShoreSpikesV09045(hybrid);
        rwbHybridSmoothWetTonguesV09045(hybrid);
        rwbHybridRebuildSubmergedMouthV09046(hybrid);
        riverLogJoinedSandV09101(
            riverPaintNewJoinTilesV09101(paintNewJoinChanges,paintNewJoinWaters),'hybrid mouths');
        joined=true;return true;
    }catch(e){log('HYBRID RJ v0.9038 exception: '+String(e));return false;}
    finally{
        if(!joined)rwbHybridRestoreV09038();
        riverPoints=saved;
        rwbHybridDiscardV09077(joined?'hybrid join completed':'hybrid join rolled back',joined);
    }
}
var rwbTC05PartialApprovedV09036=false;
var rwbTC05PartialSessionV09036=false;
var rwbTC05BlockedHighlightV09036=[];
// v0.9093: repeat-build proof is an exact, session-local post-build snapshot.
// Never infer completion solely from wet tiles: an unfinished or independently
// edited route can look wet. Replay succeeds only when the completed wizard's
// route settings AND every selected surface still match their saved values.
var rwbCompletedRouteProofV09093=null;
function rwbRouteReplayKeyV09093(){
    return riverPathSignature()+'|water='+waterLevel+'|generate='+generateWater+
        '|bank='+selectedBankType+'|map='+map.size.x+','+map.size.y;
}
function rwbCaptureCompletedRouteV09093(){
    var tiles=waterfallGetAuthorizedFootprint(),keys=Object.keys(tiles).sort(),samples=[];
    if(!keys.length){log('TC06 REPLAY PROOF: no authorized selected cells; no snapshot.');return false;}
    for(var i=0;i<keys.length;i++){
        var a=keys[i].split(','),x=Number(a[0]),y=Number(a[1]),s=getSurface(x,y);
        if(!s){log('TC06 REPLAY PROOF: missing selected surface '+keys[i]+'; no snapshot.');return false;}
        samples.push({x:x,y:y,base:s.baseHeight,slope:s.slope,water:s.waterHeight});
    }
    rwbCompletedRouteProofV09093={key:rwbRouteReplayKeyV09093(),samples:samples};
    log('TC06 REPLAY PROOF v0.9093: captured '+samples.length+
        ' exact selected surfaces after completed waterfall wizard.');
    return true;
}
function rwbIsCompletedRouteReplayV09093(){
    var proof=rwbCompletedRouteProofV09093;
    if(!proof||proof.key!==rwbRouteReplayKeyV09093())return false;
    var a=proof.samples;
    if(!a||!a.length)return false;
    for(var i=0;i<a.length;i++){
        var p=a[i],s=getSurface(p.x,p.y);
        if(!s||s.baseHeight!==p.base||s.slope!==p.slope||s.waterHeight!==p.water)
            return false;
    }
    return true;
}
// v0.9094: a replay skip is communicated visibly, not only in the log.
function rwbShowAlreadyBuiltV09094(){
    var classification='rwb-already-built';
    if(ui.getWindow(classification))return;
    ui.openWindow(riverWorkflowPlaceV09006({
        classification:classification,title:'Water Wizard — Already built',
        width:382,height:115,colours:[7,7,7],widgets:[
            {type:'label',x:14,y:27,width:355,height:18,text:'This river and its waterfalls are already built.'},
            {type:'label',x:14,y:49,width:355,height:18,text:'No changes were needed or made.'},
            {type:'button',x:137,y:78,width:108,height:24,text:'OK',
                onClick:function(){var w=ui.getWindow(classification);if(w)w.close();}}
        ]
    }));
}
function riverBuildFromWorkflow(precomputedBumps){
    // Each invocation is a distinct user-authorized construction. Never let
    // an older deferred hybrid snapshot survive into this new route. Ignore
    // an overlapping invocation while the previous build is actually active.
    if(generationInProgress||terrainBuildQueue)return;
    if(riverAnalysisReady&&riverAnalysisSignature===riverPathSignature()&&
        rwbIsCompletedRouteReplayV09093()){
        log('TC06 REPLAY v0.9093: exact completed route and '+rwbCompletedRouteProofV09093.samples.length+
            ' selected terrain/water surfaces unchanged; already built. No terrain, water or scenery edits.');
        rwbHybridDiscardV09077('verified completed route replay');
        dismissCompletedRiverPreview();
        riverClearCompletedSelectionV09134();
        statusText='River and waterfalls already built; no changes needed.';
        refreshWindow();
        riverWorkClose();
        rwbShowAlreadyBuiltV09094();
        return;
    }
    rwbHybridBuildSerialV09077++;
    rwbHybridDiscardV09077('new river construction '+rwbHybridBuildSerialV09077);
    var isRiverwalkBuild = typeof selectedBankType !== "undefined" && selectedBankType === "riverwalk";
    if(!isRiverwalkBuild&&riverAnalysisReady&&riverAnalysisSignature===riverPathSignature()&&generateWater){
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
                if(rwbHybridProposalV09038){
                    log('HYBRID ROUTE: middle river first, then separate shoreline joins; transactional terrain snapshot active.');
                    rwbTC05PartialApprovedV09036=false;
                    rwbTC05PartialSessionV09036=true;
                    rwbHybridSessionV09038=rwbHybridProposalV09038;
                    rwbHybridOwnerV09077=rwbHybridBuildSerialV09077;
                    rwbHybridRollbackV09038=rwbHybridSnapshotV09038(riverPoints);
                    rwbThreeWayEndMask=rwbHybridSessionV09038.mask;
                    log('HYBRID v0.9038 planned: '+rwbHybridSessionV09038.description+'; ' + Object.keys(rwbThreeWayEndMask).length+' protected mouth tiles.');
                    rwbTC05BlockedHighlightV09036=[];
                    wjPlan=null;
                }else{
                    statusText='Water-join preflight stopped: '+wjPlan.error;
                    addDiagnostic(statusText,true);
                    dismissCompletedRiverPreview();
                    refreshWindow();
                    riverWorkClose();
                    riverShowBuildFailureV09090('The river could not be built safely.');
                    return;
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
                        addDiagnostic(statusText,true);refreshWindow();riverWorkClose();
                        riverNotifyErrorV09145(PLUGIN_NAME,statusText);return;
                    }
                    // Paint only newly created water-join bed/bank cells.
                    // Existing wet lake and river surfaces are excluded.
                    riverLogJoinedSandV09101(
                        riverPaintNewJoinTilesV09101(wjPlan.changes,wjPlan.waters),'water join');
                    var m=wjPlan.stats;
                    addDiagnostic('WATER JOIN v0.9012: '+r.terrain+' terrain tiles; '+
                        r.water+' new water tiles; 0 edits outside selection; '+
                        m.newSeams+' new shared-edge gaps; '+m.worsenedSeams+
                        ' worsened shared edges; total discrepancy '+m.totalBefore+' -> '+m.totalAfter+
                        ' (original seams may remain).',false);
                    try{
                        riverWorkUpdate('Calculating waterfalls','Checking water-level transitions');
                        detectRiverWaterfallCandidates(wjPlan.sections.concat(originalLakeMouths));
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
                        else {
                            if(typeof riverFlushTropicalPalmsV09123==='function')
                                riverFlushTropicalPalmsV09123('water join');
                            if(typeof riverFlushForestTreesV09141==='function')
                                riverFlushForestTreesV09141('water join');
                            if(typeof riverFlushRiverwalkPathwaysV09127==='function')
                                riverFlushRiverwalkPathwaysV09127('water join');
                            riverClearCompletedSelectionV09134();
                            refreshWindow();
                        }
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
    for(var ow=0;ow<originalPath.length;ow++)if(!riverIsOwnedTile(originalPath[ow].x,originalPath[ow].y))excludedUnowned++;
    if(excludedUnowned)log("OWNERSHIP FILTER: "+excludedUnowned+
        " unowned/unbuildable centerline points ignored; full brush footprints and banks filtered per tile.");
    riverPaintedBedExclusions=riverAuditSet(getPaintedRiverbedTiles());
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
    riverWorkAdvance("Reviewing cliff-edge bank exceptions");
    riverSpillWizard(plan,function(choices){
    plan=planFlatRiverSections(choices);
    for(var se=0;se<riverEnclosedBumpBedSupplement.length;se++){
        var st=riverEnclosedBumpBedSupplement[se];riverPaintedBedExclusions[st.x+','+st.y]=true;
    }
    var constructedBed={},remainingBumps=[],restoredBumps=0;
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
            restoredBumps++;
        }
    }
    if(restoredBumps)log('SPILLOVER LAND PROTECTION: restored '+restoredBumps+
        ' normalized bump tile(s) outside the final accepted riverbed.');
    changedBumps=remainingBumps;
    if(!riverWorkActive)riverWorkShow("Preparing river");
    riverWorkAdvance("Auditing the construction plan");
    context.setTimeout(function(){
    riverWorkAdvance("Preparation complete; constructing river");
    riverWorkUpdate("Building river","Preparing terrain actions");
    log('ENCLOSED LANDFORM PREFLIGHT: '+(bumps.length+extraBumps)+' enclosed elevated tiles; '+changedBumps.length+' normalized for river construction. External hillsides remain untouched.');
    log('FLAT SECTION PREFLIGHT: '+plan.sections.length+' eligible; '+plan.skipped.length+' skipped. '+plan.skipped.join(' | '));
    var lakeSectionsForBuild=riverLakeSections();
    var tj=null;
    if(!isRiverwalkBuild&&!changedBumps.length&&!plan.skipped.length&&!Object.keys(choices||{}).length){
        riverWorkUpdate('Connecting waterways','Planning continuous terrace banks');
        try{tj=rwbTerraceJoinPlanV09032(plan.sections,lakeSectionsForBuild,waterfallGetAuthorizedFootprint(),getPaintedRiverbedTiles());}
        catch(terraceErr){log('TERRACE JOIN v0.9032: planner refused: '+String(terraceErr));}
    }
    if(!isRiverwalkBuild&&(!tj||tj.error)&&!changedBumps.length&&!plan.skipped.length&&!Object.keys(choices||{}).length){
        var aj=rwbAdaptiveGradientJoinPlanV09071(plan.sections,lakeSectionsForBuild,
            waterfallGetAuthorizedFootprint(),getPaintedRiverbedTiles());
        if(aj&&aj.mode==='terrace_join')tj=aj;
        else if(aj&&aj.attempted&&aj.error){
            // Natural-gradient construction is an optional fast path. TC06
            // joins two pre-existing waterways through several terraces,
            // and its bank-constrained optimizer can refuse a legal shape
            // before any terrain is touched. If a SAME-build hybrid snapshot
            // already protects the entire route, let the established hybrid
            // constructor attempt its own independently verified operations.
            // Keep all other rejected gradient plans fatal and unchanged.
            var safeHybridFallback=rwbCanHybridFallbackV09090(aj.error);
            if(safeHybridFallback){
                log('TC06 SAFE HYBRID FALLBACK v0.9090: natural-gradient optimizer declined ('+
                    aj.error+'); proceeding with transactional middle-river and shoreline-join '+
                    'constructor; original '+rwbHybridRollbackV09038.length+
                    ' surfaces backed up. Independent construction preflight and rollback remain active.');
                tj=null;
            }else{
                rwbHybridDiscardV09077('natural-gradient preflight stopped');
                statusText='Natural-gradient waterway preflight stopped: '+aj.error;
                addDiagnostic(statusText+' No terrain changed.',true);
                riverWorkClose();refreshWindow();
                riverShowBuildFailureV09090('The river could not be built safely.');
                return;
            }
        }
    }
    if(tj&&tj.error)log('TERRACE JOIN v0.9032: preflight refused; established constructor retained: '+tj.error);
    if(tj&&tj.mode==='terrace_join'){
        // A hybrid proposal may have taken a preliminary snapshot before the
        // coordinated terrace planner found a better, complete solution.
        // Do not leave that prior snapshot armed after a successful terrace.
        rwbHybridDiscardV09077('coordinated terrace route selected');
        generationInProgress=true;
        riverWorkUpdate('Building river','Applying validated terrace terrain and water');
        context.setTimeout(function(){
            var tr=rwbTerraceJoinApplyV09032(tj);
            generationInProgress=false;
            riverPaintedBedExclusions=null;riverEnclosedBumpBedSupplement=[];
            if(!tr.success){statusText='Terrace join stopped: '+tr.error;addDiagnostic(statusText,true);refreshWindow();riverWorkClose();riverNotifyErrorV09145(PLUGIN_NAME,statusText);return;}
            riverLogJoinedSandV09101(riverPaintNewJoinTilesV09101(tj.edits,[]),'terrace join');
            log('TERRACE JOIN v0.9032 APPLY: '+tj.stats.zones+' elevation terraces; '+tj.stats.bed+' painted bed tiles; '+tr.terrain+' terrain, '+tr.water+' new water tiles; '+tj.stats.fullEdges+' independently audited non-cliff edges, physical discrepancy '+tj.stats.fullNonCliffBefore+' -> '+tj.stats.fullNonCliffAfter+'; '+tj.stats.originalCliffs+' original cliff edges protected. 0 terrain GameActions; 0 edits outside highlight.');
            try{
                riverWorkUpdate('Calculating waterfalls','Tracing actual wet cliff edges');
                detectRiverWaterfallCandidates(tj.sections,true);
                waterfallWizardOrder();dismissCompletedRiverPreview();
                if(riverWaterfallCandidates.length)showRiverWaterfallCandidateHighlight();
                invalidateRiverAnalysis();
                statusText='River terrace join complete; '+riverWaterfallCandidates.length+' waterfall candidate(s) prepared.';
                refreshWindow();
                if(riverWaterfallCandidates.length)waterfallPreviewOpen();
                else {
                    if(typeof riverFlushTropicalPalmsV09123==='function')
                        riverFlushTropicalPalmsV09123('terrace join');
                    if(typeof riverFlushForestTreesV09141==='function')
                        riverFlushForestTreesV09141('terrace join');
                    if(typeof riverFlushRiverwalkPathwaysV09127==='function')
                        riverFlushRiverwalkPathwaysV09127('terrace join');
                    riverClearCompletedSelectionV09134();
                    refreshWindow();
                }
            }catch(terraceWfError){statusText='River terrace join completed; waterfall preview needs review: '+String(terraceWfError);addDiagnostic(statusText,true);refreshWindow();}
            riverWorkClose();
        },30);
        return;
    }
    riverSeamTraceCaptureV0889(lakeSectionsForBuild,plan.sections);
    riverPlanCombinedJunctionV09008(lakeSectionsForBuild,plan.sections);
    if(!plan.sections.length){rwbHybridDiscardV09077('no eligible river sections');riverEnclosedBumpBedSupplement=[];statusText='No safe flat sections found. No terrain changed. See diagnostic log.';refreshWindow();riverWorkClose();riverNotifyErrorV09145(PLUGIN_NAME,statusText);return;}
    terrainBuildOriginalPath=riverPoints;
    terrainBuildQueue=plan.sections.slice();
    function next(){
        if(!terrainBuildQueue||!terrainBuildQueue.length){
            riverWorkUpdate("Connecting waterways","Auditing completed river sections");
            var finishingStartedV09000=Date.now();
            function phaseV09000(title,detail,fn){
                riverWorkUpdate(title,detail);
                var started=Date.now();
                try{return fn();}
                finally{log('WORK PHASE v0.9000: '+title+' / '+detail+'; elapsed='+(Date.now()-started)+'ms; total='+(Date.now()-finishingStartedV09000)+'ms.');}
            }
            riverPoints=terrainBuildOriginalPath;
            terrainBuildQueue=null;terrainBuildOriginalPath=null;riverPaintedBedExclusions=null;riverEnclosedBumpBedSupplement=[];
            if(isRiverwalkBuild){
                log('RIVERWALK: vertical canal sections complete; skipping sloped lake-mouth passes.');
            }else if(rwbHybridSessionV09038){
                log('HYBRID ROUTE: bypassing legacy lake-mouth passes so protected mouths stay intact for hybrid water-join.');
            }else{
            var jointMeshAcceptedV09008=false;
            phaseV09000("Connecting waterways","Constructing one shared lake and riverbank mesh",function(){
                try{jointMeshAcceptedV09008=riverBuildCombinedJunctionV09008();}
                catch(meshError){log('JOINT TERRAIN v0.9008: exception: '+meshError);}
            });
            if(!jointMeshAcceptedV09008){
            if(riverSeamTraceBaselineV0889)riverSeamTraceBaselineV0889.beforeMouth=riverCaptureMouthSnapshot();
            phaseV09000("Connecting waterways","Identifying and shaping waterway junctions",function(){
                riverJoinSameLevelLakeMouths(lakeSectionsForBuild,plan.sections);
                riverReconcileLakeMouthGeometry(lakeSectionsForBuild,plan.sections);
            });
            phaseV09000("Connecting waterways","Blending shorelines",function(){
                riverBlendLakeBankSeamsV0877(lakeSectionsForBuild,plan.sections);
                riverCompletePaintedLakeMouthsV0878(lakeSectionsForBuild,plan.sections);
                if(riverSeamTraceBaselineV0889)riverSeamTraceBaselineV0889.afterMouth=riverCaptureMouthSnapshot();
            });
            phaseV09000("Connecting waterways","Smoothing shared shoreline edges",function(){
                riverBlendLakeSharedEdgesV0884(lakeSectionsForBuild,plan.sections);
                riverShallowMouthRampsV0890();
            });
            phaseV09000("Connecting waterways","Rebuilding shared-corner junctions",function(){
                try{riverRebuildJunctionFieldV09006(lakeSectionsForBuild,plan.sections);}
                catch(joinError){log('WATERWAY VERTEX UNION v0.9006: aborted: '+joinError);}
            });
            }else{
                log('JOINT TERRAIN v0.9008: Legacy v0.868-0.9006 terrain regrade passes bypassed; waterfall construction unchanged.');
            }
            }
            function finishOverlapReviewV09027(){
            if(!rwbHybridFinishMouthsV09038()){
                statusText='Experimental hybrid join could not pass safety preflight; inspect diagnostic log.';
                addDiagnostic(statusText,true);riverWorkClose();refreshWindow();
                riverShowBuildFailureV09090('The waterway joins could not be completed safely.');return;
            }
            phaseV09000("Calculating waterfalls","Detecting upper and lower waterway connections",function(){
                detectRiverWaterfallCandidates(plan.sections.concat(lakeSectionsForBuild));
            });
            phaseV09000("Calculating waterfalls","Ordering candidates and restoring drop/pool settings",function(){
                waterfallWizardOrder();
                dismissCompletedRiverPreview();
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
                if(rwbHybridRollbackV09038&&rwbHybridOwnerV09077===rwbHybridBuildSerialV09077)
                    rwbHybridRestoreV09038();
                rwbHybridDiscardV09077('section build stopped');
                riverPoints=terrainBuildOriginalPath;
                terrainBuildQueue=null;terrainBuildOriginalPath=null;riverPaintedBedExclusions=null;riverEnclosedBumpBedSupplement=[];
                statusText='River construction stopped. See Diagnostic Log for details.';
                addDiagnostic('River section construction returned an unsuccessful result; remaining sections were not built.',true);
                riverWorkClose();refreshWindow();
                riverShowBuildFailureV09090('The river could not be completed safely.');
                return;
            }
            next();
        },section.spill?{allowSpillover:true}:null);
    }

    next();
    },30); // audit stage
    },function(){
        for(var ci=0;ci<changedBumps.length;ci++){
            var c=changedBumps[ci],surface=getSurface(c.x,c.y);
            if(surface){surface.baseHeight=c.base;surface.slope=c.slope;}
        }
        riverPaintedBedExclusions=null;riverEnclosedBumpBedSupplement=[];
        rwbHybridDiscardV09077('spillover review cancelled');
        riverWorkClose();
        statusText='River construction cancelled; terrain unchanged.';
        refreshPathPreview();refreshWindow();
    });
    },30); // grouping stage
}
function formatFootprintSummary(){
    return "Footprint: "+getCalculatedTotalWidth()+" tiles wide";
}
function formatEdgeSummary(){
    if(!isLandscapingStyleSelected())return "Edge: off";
    return landscapingWidth>0?("With edge: "+getCalculatedTotalLandscapingWidth()+" tiles"):"No edge halo";
}
function formatRiverStyleHint(){
    if(landscapingOptions.lushVegetation)return "Gentle banks with dirt, grass clumps, rock outcrops & trees.";
    if(landscapingOptions.rockyShore)return "Gentle banks with rocky shore styling (planned).";
    if(landscapingOptions.sandyShore)return "Gentle banks with sand & clustered palm trees.";
    if(landscapingOptions.cliffs)return "Steep cliff riverbank styling (planned).";
    return "Gentle sloped grassy banks with no added scenery.";
}
function refreshWindow() {
    var win = ui.getWindow(WINDOW_CLASS);
    if (!win) return;

    var landscapingPicker=win.findWidget("landscapingTypeDropdown");
    if(landscapingPicker)landscapingPicker.selectedIndex=getLandscapingDropdownIndex();
    var landscapingActive=isLandscapingStyleSelected();
    var isRiverwalkSelected=selectedBankType==="riverwalk"||!!landscapingOptions.pathwaysWalls;
    var isPathwaysWalls=isRiverwalkSelected;
    var treeStyleMode=getActiveTreeStyleModeV09141();
    var densityActive=landscapingActive&&landscapingWidth>0&&!isPathwaysWalls;
    var edgeLabel=win.findWidget("landscapingWidthLabel");
    if(edgeLabel)edgeLabel.isDisabled=!landscapingActive;
    var edgeSpinner=win.findWidget("landscapingWidthSpinner");
    if(edgeSpinner)edgeSpinner.isDisabled=!landscapingActive;
    var straightenLabel=win.findWidget("riverwalkStraightenLabel");
    if(straightenLabel){
        straightenLabel.isVisible=isRiverwalkSelected;
        straightenLabel.isDisabled=generationInProgress;
    }
    var straightenPicker=win.findWidget("riverwalkStraightenDropdown");
    if(straightenPicker){
        straightenPicker.isVisible=isRiverwalkSelected;
        straightenPicker.selectedIndex=RIVERWALK_STRAIGHTEN_MODES.indexOf(riverwalkStraightenMode);
        straightenPicker.isDisabled=generationInProgress;
    }
    var styleHintLabel=win.findWidget("riverStyleHintLabel");
    if(styleHintLabel){
        styleHintLabel.isVisible=!isRiverwalkSelected&&!treeStyleMode;
        styleHintLabel.text=formatRiverStyleHint();
    }
    var densityLabel=win.findWidget("landscapingDensityLabel");
    if(densityLabel){
        densityLabel.isVisible=!isPathwaysWalls;
        densityLabel.isDisabled=!densityActive;
    }
    var densityPicker=win.findWidget("landscapingDensityDropdown");
    if(densityPicker){
        densityPicker.isVisible=!isPathwaysWalls;
        densityPicker.selectedIndex=LANDSCAPING_DENSITIES.indexOf(landscapingDensity);
        densityPicker.isDisabled=!densityActive;
        densityPicker.tooltip=formatDensityTooltipV09141();
    }
    var wallState=riverGetCanalWallDropdownStateV09126();
    var activeWall=wallState.active;
    var wallLabel=win.findWidget("canalWallStyleLabel");
    if(wallLabel){
        wallLabel.isVisible=isPathwaysWalls;
        wallLabel.isDisabled=wallState.disabled||generationInProgress;
    }
    var wallBtn=win.findWidget("canalWallStyleButton");
    if(wallBtn){
        wallBtn.isVisible=isPathwaysWalls;
        wallBtn.isDisabled=wallState.disabled||generationInProgress;
        var wallPreviewId=activeWall?riverGetStaticSwatchPreviewImageIdV09140(activeWall,"wall-btn",SWATCH_CANVAS_W,SWATCH_CANVAS_H):null;
        // In OpenRCT2, ButtonWidget text and image share a union: NEVER set .text
        // after .image, or OpenRCT2 switches the button back to text mode and wipes the icon.
        if(typeof wallPreviewId==="number"){
            wallBtn.image=wallPreviewId;
        }else{
            wallBtn.text=activeWall?activeWall.name.slice(0,6):"Wall";
        }
        wallBtn.tooltip=activeWall
            ? ("Canal wall: "+activeWall.name+" (click to change)")
            : "Click to choose canal wall style";
    }
    var pathState=riverGetPathSurfacePickerStateV09126();
    var activePath=pathState.active;
    var pathDisabled=pathState.disabled||landscapingWidth<=0||generationInProgress;
    var pathLabel=win.findWidget("riverwalkPathStyleLabel");
    if(pathLabel){
        pathLabel.isVisible=isPathwaysWalls;
        pathLabel.isDisabled=pathDisabled;
    }
    var pathBtn=win.findWidget("riverwalkPathStyleButton");
    if(pathBtn){
        pathBtn.isVisible=isPathwaysWalls;
        pathBtn.isDisabled=pathDisabled;
        var pathPreviewId=activePath?riverGetStaticSwatchPreviewImageIdV09140(activePath,"path-btn",SWATCH_CANVAS_W,SWATCH_CANVAS_H):null;
        if(typeof pathPreviewId==="number"){
            pathBtn.image=pathPreviewId;
        }else{
            pathBtn.text=activePath?activePath.name.slice(0,6):"Path";
        }
        pathBtn.tooltip=activePath
            ? ("Path style: "+activePath.name+(landscapingWidth<=0?" (set Edge > 0 to enable)":" (click to change)"))
            : "Click to choose path style";
    }
    var fenceState=riverGetFencePickerStateV09128();
    var activeFence=fenceState.active;
    var fenceDisabled=landscapingWidth<=0||generationInProgress;
    var fencePreviewId=activeFence?riverGetFencePreviewImageIdV09128(activeFence,SWATCH_CANVAS_W,SWATCH_CANVAS_H):null;
    var fenceLabel=win.findWidget("riverwalkFenceStyleLabel");
    if(fenceLabel){
        fenceLabel.isVisible=isPathwaysWalls;
        fenceLabel.isDisabled=fenceDisabled;
    }
    var fenceBtn=win.findWidget("riverwalkFenceStyleButton");
    if(fenceBtn){
        fenceBtn.isVisible=isPathwaysWalls;
        fenceBtn.isDisabled=fenceDisabled;
        if(typeof fencePreviewId==="number"){
            fenceBtn.image=fencePreviewId;
        }else{
            fenceBtn.text=activeFence?activeFence.name.slice(0,6):"None";
        }
        fenceBtn.tooltip=activeFence&&!activeFence.isNone
            ? ("Fence style: "+activeFence.name+(landscapingWidth<=0?" (set Edge > 0 to enable)":" (click to change)"))
            : ("Fence style: None"+(landscapingWidth<=0?" (set Edge > 0 to enable)":" (click to choose canal fence)"));
    }
    var fenceSlots=(isPathwaysWalls&&activeFence&&!activeFence.isNone)
        ? riverDetectFenceColourSlotsV09132(activeFence)
        : { primary:false, secondary:false, tertiary:false };
    var fenceP1=win.findWidget("riverwalkFencePrimaryColourPicker");
    if(fenceP1){
        fenceP1.isVisible=fenceSlots.primary;
        fenceP1.isDisabled=fenceDisabled;
        fenceP1.colour=riverwalkFencePrimaryColour;
    }
    var fenceP2=win.findWidget("riverwalkFenceSecondaryColourPicker");
    if(fenceP2){
        fenceP2.isVisible=fenceSlots.secondary;
        fenceP2.isDisabled=fenceDisabled;
        fenceP2.colour=riverwalkFenceSecondaryColour;
    }
    var fenceP3=win.findWidget("riverwalkFenceTertiaryColourPicker");
    if(fenceP3){
        fenceP3.isVisible=fenceSlots.tertiary;
        fenceP3.isDisabled=fenceDisabled;
        fenceP3.colour=riverwalkFenceTertiaryColour;
    }
    if(!isPathwaysWalls&&!treeStyleMode){
        closeVisualObjectPickerV09126();
    } else if (typeof ui!=="undefined"&&ui&&typeof ui.getWindow==="function") {
        var openPickerWin=ui.getWindow(VISUAL_PICKER_WINDOW_CLASS);
        if(openPickerWin){
            if(treeStyleMode&&openPickerWin.title!==getTreeStyleMetaV09141(treeStyleMode).pickerTitle){
                closeVisualObjectPickerV09126();
            } else if(isPathwaysWalls&&(openPickerWin.title==="Tropical Beach Trees"||openPickerWin.title==="Forest Trees")){
                closeVisualObjectPickerV09126();
            }
        }
    }
    for(var fkIdx=0;fkIdx<RIVERWALK_FURNITURE_KINDS_V09139.length;fkIdx++){
        refreshRiverwalkFurnitureControlV09139(win,RIVERWALK_FURNITURE_KINDS_V09139[fkIdx],isPathwaysWalls);
    }
    refreshTropicalTreeControlsV09140(win,treeStyleMode);
    applyRiverwalkLayoutV09139(win);

    var selectButton = win.findWidget("selectPathButton");
    if(selectButton){
        selectButton.isPressed=isDrawing;
        selectButton.isDisabled=generationInProgress;
    }
    var undoButton = win.findWidget("undoButton");
    if(undoButton)undoButton.isDisabled=riverPoints.length===0||generationInProgress;
    var clearButton = win.findWidget("clearButton");
    if(clearButton)clearButton.isDisabled=riverPoints.length===0||generationInProgress;
    var generateButton = win.findWidget("generateButton");
    if(generateButton){
        generateButton.text="Build River";
        generateButton.isDisabled=riverPoints.length<2||generationInProgress||riverUndoBusyV09146;
    }
    var undoRiverButton = win.findWidget("undoRiverButton");
    if(undoRiverButton){
        undoRiverButton.text=riverUndoBusyV09146?"Undoing...":"Undo River";
        undoRiverButton.isDisabled=!riverCanUndoBuildV09146()||generationInProgress||waterfallBuildBusy||waterfallWizardBusy||waterfallWizardStarting||waterfallWizardUndoing||boardwalkWizardBusyV09138;
    }
    var totalWidthLabel = win.findWidget("totalWidthLabel");
    if(totalWidthLabel)totalWidthLabel.text=formatFootprintSummary();
    var landscapeLabel=win.findWidget("landscapingTotalLabel");
    if(landscapeLabel)landscapeLabel.text=formatEdgeSummary();

    var churnCheckbox = win.findWidget("waterfallChurnOption");
    if(churnCheckbox)churnCheckbox.isChecked=waterfallChurnEnabled;
    var naturalizeDropdown = win.findWidget("waterfallNaturalizeDropdown");
    if(naturalizeDropdown){
        naturalizeDropdown.selectedIndex=Math.max(0,WATERFALL_NATURALIZE_MODES.indexOf(waterfallNaturalizeMode));
        naturalizeDropdown.isDisabled=generationInProgress||waterfallBuildBusy||waterfallWizardBusy;
    }
    var poolWidthDropdown = win.findWidget("waterfallPoolWidthDropdown");
    if(poolWidthDropdown){
        poolWidthDropdown.selectedIndex=waterfallDefaultPoolExtra;
        poolWidthDropdown.isDisabled=generationInProgress||waterfallBuildBusy||waterfallWizardBusy;
    }
    var colorable=isWaterfallColorable();
    var colourLabel = win.findWidget("waterfallColourLabel");
    if(colourLabel)colourLabel.isVisible=colorable;
    var colourPicker = win.findWidget("waterfallColourPicker");
    if(colourPicker){
        colourPicker.isVisible=colorable;
        colourPicker.colour=WATERFALL_WALL_PRIMARY_COLOUR;
    }

    var autoSaveCheckbox = win.findWidget("autoSaveSettingsCheckbox");
    if(autoSaveCheckbox)autoSaveCheckbox.isChecked=autoSaveSettings;
    var saveButton = win.findWidget("saveUserSettingsButton");
    if(saveButton){
        saveButton.isDisabled=autoSaveSettings||generationInProgress||waterfallBuildBusy||waterfallWizardBusy;
    }

    refreshNumericOption(win,"riverWidth");
    refreshNumericOption(win,"riverDepth");
    refreshNumericOption(win,"waterLevel");
    refreshNumericOption(win,"landscapingWidth");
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
function ensureRiverHighlightCache() {
    var bankSig = typeof selectedBankType !== "undefined" ? selectedBankType : "gentle_slope";
    var styleSig = typeof isLandscapingStyleSelected === "function" ? (isLandscapingStyleSelected() ? "1" : "0") : "1";
    var signature=riverWidth+"/"+riverDepth+"/"+landscapingWidth+"/"+bankSig+"/"+styleSig;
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
            var tiles=buildRiverTileList(getCalculatedTotalLandscapingWidth(),true);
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
    if(newTiles || added)log("HIGHLIGHT PERF: incremental "+added+" added tiles ("+newTiles+" stroke footprint tiles), "+riverHighlightCache.length+" total cached; "+(Date.now()-started)+"ms; "+(riverHighlightCachedStrokes-1)+" previous strokes reused.");
}
function applyPathHighlight() {
    if (riverPreviewDismissedAfterBuild || !riverPoints.length) return;
    try {
        ensureRiverHighlightCache();
        var previewTiles=riverHighlightCache.slice();
        if(dragActive){
            var seen={},half=Math.ceil(getCalculatedTotalLandscapingWidth()/2);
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

function dismissCompletedRiverPreview() {
    riverPreviewDismissedAfterBuild = true;
    cancelDrawingTool();
    if (savedTileSelection !== null) restoreOriginalTileSelection();
    else {
        try { ui.tileSelection.range = null; ui.tileSelection.tiles = []; }
        catch (err) { log('Could not clear completed river preview: ' + err); }
    }
}
function riverClearCompletedSelectionV09134() {
    if (riverPoints.length && riverStrokeStarts.length && typeof map !== 'undefined' && map && map.size) {
        var snapPts = [];
        for (var i = 0; i < riverPoints.length; i++) {
            snapPts.push([riverPoints[i].x, riverPoints[i].y]);
        }
        riverLastBuiltFixtureV09134 = {
            format: 1,
            mapWidth: map.size.x,
            mapHeight: map.size.y,
            points: snapPts,
            strokeStarts: riverStrokeStarts.slice(),
            riverWidth: riverWidth,
            riverDepth: riverDepth,
            waterLevel: waterLevel,
            landscapingWidth: landscapingWidth,
            generateWater: generateWater,
            selectedBankType: selectedBankType,
            landscapingOptions: JSON.parse(JSON.stringify(landscapingOptions))
        };
    }
    cancelDrawingTool();
    riverPoints = [];
    riverStrokeStarts = [];
    riverStrokeActiveStart = -1;
    riverHighlightCache = null;
    riverHighlightKeySet = {};
    riverHighlightCachedStrokes = 0;
    riverHighlightWidthSignature = "";
    riverPreviewDismissedAfterBuild = false;
    invalidateRiverAnalysis();
    if (typeof boardwalkWizardActiveV09138 !== 'undefined' && boardwalkWizardActiveV09138 &&
        typeof boardwalkPreviewHighlightV09138 === 'function') {
        boardwalkPreviewHighlightV09138();
    }
}
var riverConfirmWindowClassV09147 = 'rwb-confirm-dialog';
var riverConfirmHandledV09147 = false;
function riverCloseConfirmDialogV09147() {
    if (typeof ui === 'undefined' || !ui || typeof ui.getWindow !== 'function') return;
    var w = ui.getWindow(riverConfirmWindowClassV09147);
    if (w) {
        riverConfirmHandledV09147 = true;
        try { w.close(); } finally { riverConfirmHandledV09147 = false; }
    }
}
function riverShowConfirmDialogV09147(title, line1, line2, confirmText, onConfirm, onCancel) {
    if (typeof ui === 'undefined' || !ui || typeof ui.openWindow !== 'function') {
        if (typeof onConfirm === 'function') onConfirm();
        return;
    }
    riverCloseConfirmDialogV09147();
    var handled = false;
    var hasLine2 = !!(line2 && String(line2).length);
    var winH = hasLine2 ? 112 : 96;
    var btnY = hasLine2 ? 74 : 58;
    var widgets = [
        { type: 'label', name: 'confirmMessage1', x: 14, y: 26, width: 342, height: 16,
            text: line1 || 'Are you sure?' }
    ];
    if (hasLine2) {
        widgets.push({ type: 'label', name: 'confirmMessage2', x: 14, y: 44, width: 342, height: 16,
            text: String(line2) });
    }
    widgets.push(
        { type: 'button', name: 'confirmYesButton', x: 74, y: btnY, width: 104, height: 24,
            text: confirmText || 'Yes',
            onClick: function () {
                handled = true;
                var w = ui.getWindow(riverConfirmWindowClassV09147);
                if (w) w.close();
                if (typeof onConfirm === 'function') onConfirm();
            } },
        { type: 'button', name: 'confirmCancelButton', x: 192, y: btnY, width: 104, height: 24,
            text: 'Cancel',
            onClick: function () {
                handled = true;
                var w = ui.getWindow(riverConfirmWindowClassV09147);
                if (w) w.close();
                if (typeof onCancel === 'function') onCancel();
            } }
    );
    var desc = {
        classification: riverConfirmWindowClassV09147,
        title: title || 'Confirm',
        width: 370,
        height: winH,
        colours: [7, 7, 7],
        widgets: widgets,
        onClose: function () {
            if (!handled && !riverConfirmHandledV09147 && typeof onCancel === 'function') onCancel();
        }
    };
    if (typeof riverWorkflowPlaceV09006 === 'function') desc = riverWorkflowPlaceV09006(desc);
    ui.openWindow(desc);
}
function waterfallWizardUndoConfirmV09147() {
    if (waterfallWizardStarting || waterfallWizardBusy || waterfallWizardUndoing || waterfallWizardBatchActive) return;
    var st = waterfallWizardSelections[waterfallWizardIndex];
    var cand = riverWaterfallCandidates[waterfallWizardIndex];
    if (!st || st.state !== 'built' || st.churnPending || !cand || !cand.undoRecordV09142) return;
    var targetIndex = waterfallWizardIndex;
    riverShowConfirmDialogV09147(
        'Undo Waterfall',
        'Are you sure you want to undo Waterfall #' + (targetIndex + 1) + '?',
        'Its steps, walls, and churn will be reverted.',
        'Undo',
        function () {
            if (waterfallWizardIndex !== targetIndex) return;
            waterfallWizardUndo();
        }
    );
}
var RIVER_UNDO_MAX_STACK_V09146 = 3;
var riverUndoStackV09146 = [];
var riverActiveBuildUndoV09146 = null;
var riverUndoBusyV09146 = false;
var riverUndoSeqV09147 = 0;
var riverUndoPickerWindowClassV09147 = 'rwb-river-undo-picker';
var riverUndoPickerIndexV09147 = 0;
var riverUndoPickerLastPosV09147 = null;
var riverUndoPickerRefreshClosingV09147 = false;
function riverClearUndoPreviewHighlightV09147() {
    if (typeof ui === 'undefined' || !ui || !ui.tileSelection) return;
    if (riverPoints && riverPoints.length > 0 && !riverPreviewDismissedAfterBuild &&
        typeof applyPathHighlight === 'function') {
        applyPathHighlight();
        return;
    }
    try {
        ui.tileSelection.range = null;
        ui.tileSelection.tiles = [];
    } catch (_ignored) {}
}
function riverCloseUndoPickerV09147(clearHighlight) {
    if (typeof ui !== 'undefined' && ui && typeof ui.getWindow === 'function') {
        var w = ui.getWindow(riverUndoPickerWindowClassV09147);
        if (w) {
            if (typeof w.x === 'number' && typeof w.y === 'number') {
                riverUndoPickerLastPosV09147 = { x: w.x, y: w.y };
            }
            riverUndoPickerRefreshClosingV09147 = true;
            try { w.close(); } finally { riverUndoPickerRefreshClosingV09147 = false; }
        }
    }
    if (clearHighlight !== false) riverClearUndoPreviewHighlightV09147();
}
function riverResetBuildUndoStackV09146() {
    riverUndoStackV09146 = [];
    riverActiveBuildUndoV09146 = null;
    riverUndoBusyV09146 = false;
    riverUndoSeqV09147 = 0;
    riverUndoPickerIndexV09147 = 0;
    riverCloseConfirmDialogV09147();
    riverCloseUndoPickerV09147(false);
}
function riverCanUndoBuildV09146() {
    return riverUndoStackV09146.length > 0 && !riverUndoBusyV09146;
}
function riverFreezeBuildModifiedTilesV09147(rec, freeze) {
    if (!rec) return [];
    if (rec.modifiedFrozen && rec.modifiedTiles) return rec.modifiedTiles;
    var keySet = {}, tiles = [];
    function addTile(tx, ty) {
        if (typeof tx !== 'number' || typeof ty !== 'number') return;
        if (typeof isInsideMap === 'function' && !isInsideMap(tx, ty)) return;
        var k = tx + ',' + ty;
        if (keySet[k]) return;
        keySet[k] = true;
        tiles.push({ x: tx, y: ty });
    }
    var allSurfs = (rec.extraSurfaces || []).concat(rec.surfaces || []);
    for (var si = 0; si < allSurfs.length; si++) {
        var snap = allSurfs[si];
        var sf = typeof getSurface === 'function' ? getSurface(snap.x, snap.y) : null;
        if (!sf) continue;
        var styleDiff = snap.surfaceStyle !== undefined && sf.surfaceStyle !== snap.surfaceStyle;
        var edgeDiff = snap.edgeStyle !== undefined && sf.edgeStyle !== snap.edgeStyle;
        if (sf.baseHeight !== snap.baseHeight || sf.slope !== snap.slope ||
            sf.waterHeight !== snap.waterHeight || styleDiff || edgeDiff) {
            addTile(snap.x, snap.y);
        }
    }
    var lists = [rec.walls, rec.footpaths, rec.footpathAdditions, rec.smallScenery, rec.churnTracks];
    for (var li = 0; li < lists.length; li++) {
        var list = lists[li] || [];
        for (var ei = 0; ei < list.length; ei++) addTile(list[ei].tx, list[ei].ty);
    }
    rec.modifiedKeySet = keySet;
    rec.modifiedTiles = tiles;
    if (freeze) rec.modifiedFrozen = true;
    return tiles;
}
function riverHighlightUndoRecordV09147(rec) {
    if (!rec || typeof ui === 'undefined' || !ui || !ui.tileSelection) return;
    if (!rec.modifiedFrozen) riverFreezeBuildModifiedTilesV09147(rec, false);
    var srcTiles = (rec.modifiedTiles && rec.modifiedTiles.length) ? rec.modifiedTiles : (rec.pathPoints || []);
    try {
        ui.tileSelection.range = null;
        ui.tileSelection.tiles = srcTiles.map(function (p) {
            return { x: p.x * TILE_SIZE, y: p.y * TILE_SIZE };
        });
    } catch (_ignored) {}
}
function riverUndoOverlapBlockerV09147(idx) {
    if (idx < 0 || idx >= riverUndoStackV09146.length) return null;
    var rec = riverUndoStackV09146[idx];
    if (!rec) return null;
    if (!rec.modifiedFrozen) riverFreezeBuildModifiedTilesV09147(rec, false);
    var tiles = rec.modifiedTiles || [];
    for (var j = idx + 1; j < riverUndoStackV09146.length; j++) {
        var newer = riverUndoStackV09146[j];
        if (!newer) continue;
        if (!newer.modifiedFrozen) riverFreezeBuildModifiedTilesV09147(newer, false);
        var newerSet = newer.modifiedKeySet || {};
        for (var ti = 0; ti < tiles.length; ti++) {
            var px = tiles[ti].x, py = tiles[ti].y;
            for (var dx = -1; dx <= 1; dx++) {
                for (var dy = -1; dy <= 1; dy++) {
                    if (newerSet[(px + dx) + ',' + (py + dy)]) {
                        return {
                            blockedByIndex: j,
                            blockedByBuildNumber: newer.buildNumber || (j + 1),
                            blockedByRecord: newer
                        };
                    }
                }
            }
        }
    }
    return null;
}
function riverRecordExtraUndoSurfaceV09146(x, y, baseHeight, slope, waterHeight, surfaceStyle, edgeStyle) {
    var rec = riverActiveBuildUndoV09146;
    if (!rec) return;
    var key = x + ',' + y;
    if (rec.surfaceMap[key]) return;
    var sf = getSurface(x, y);
    if (baseHeight === undefined) {
        if (!sf) return;
        baseHeight = sf.baseHeight;
        slope = sf.slope;
        waterHeight = sf.waterHeight;
    }
    if (surfaceStyle === undefined && sf) surfaceStyle = sf.surfaceStyle;
    if (edgeStyle === undefined && sf) edgeStyle = sf.edgeStyle;
    var snap = {
        x: x, y: y,
        baseHeight: baseHeight, slope: slope || 0, waterHeight: waterHeight || 0,
        surfaceStyle: surfaceStyle, edgeStyle: edgeStyle
    };
    rec.surfaceMap[key] = true;
    rec.extraSurfaces.push(snap);
}
function riverBeginBuildUndoSessionV09146() {
    if (typeof map === 'undefined' || !map || !map.size || !riverPoints || riverPoints.length < 2) return null;
    riverCloseConfirmDialogV09147();
    riverCloseUndoPickerV09147(false);
    // Freeze all existing stack footprints BEFORE the new build alters any tile.
    for (var fi = 0; fi < riverUndoStackV09146.length; fi++) {
        riverFreezeBuildModifiedTilesV09147(riverUndoStackV09146[fi], true);
    }
    if (riverActiveBuildUndoV09146 && riverActiveBuildUndoV09146.committed) {
        riverFreezeBuildModifiedTilesV09147(riverActiveBuildUndoV09146, true);
    }
    var minX = Infinity, maxX = -Infinity, minY = Infinity, maxY = -Infinity;
    for (var i = 0; i < riverPoints.length; i++) {
        var pt = riverPoints[i];
        if (pt.x < minX) minX = pt.x;
        if (pt.x > maxX) maxX = pt.x;
        if (pt.y < minY) minY = pt.y;
        if (pt.y > maxY) maxY = pt.y;
    }
    var margin = Math.max(Math.ceil(riverWidth / 2) + riverDepth * 3 + landscapingWidth + 16, 28);
    minX = Math.max(0, minX - margin);
    minY = Math.max(0, minY - margin);
    maxX = Math.min(map.size.x - 1, maxX + margin);
    maxY = Math.min(map.size.y - 1, maxY + margin);
    var surfaces = [], surfaceMap = {};
    for (var y = minY; y <= maxY; y++) {
        for (var x = minX; x <= maxX; x++) {
            var sf = getSurface(x, y);
            if (!sf) continue;
            var key = x + ',' + y;
            surfaceMap[key] = true;
            surfaces.push({
                x: x, y: y,
                baseHeight: sf.baseHeight, slope: sf.slope || 0, waterHeight: sf.waterHeight || 0,
                surfaceStyle: sf.surfaceStyle, edgeStyle: sf.edgeStyle
            });
        }
    }
    var copyPts = [];
    for (i = 0; i < riverPoints.length; i++) copyPts.push({ x: riverPoints[i].x, y: riverPoints[i].y });
    var styleNames = ["Natural (Plain)", "Forest", "Rocky Shore", "Riverwalk", "Tropical Beach", "Cliffs"];
    var styleIdx = typeof getLandscapingDropdownIndex === 'function' ? getLandscapingDropdownIndex() : 0;
    var styleLabel = styleNames[styleIdx] || 'River';
    var rec = {
        committed: false,
        buildNumber: ++riverUndoSeqV09147,
        styleLabel: styleLabel,
        surfaces: surfaces,
        extraSurfaces: [],
        surfaceMap: surfaceMap,
        churnTracks: [],
        churnRideIds: [],
        walls: [],
        footpaths: [],
        footpathAdditions: [],
        smallScenery: [],
        pathPoints: copyPts,
        strokeStarts: riverStrokeStarts ? riverStrokeStarts.slice() : [0],
        pathSignature: typeof riverPathSignature === 'function' ? riverPathSignature() : '',
        modifiedTiles: null,
        modifiedKeySet: null,
        modifiedFrozen: false
    };
    riverActiveBuildUndoV09146 = rec;
    return rec;
}
function riverCommitActiveBuildUndoV09146() {
    var rec = riverActiveBuildUndoV09146;
    if (!rec || rec.committed) return;
    rec.committed = true;
    riverUndoStackV09146.push(rec);
    while (riverUndoStackV09146.length > RIVER_UNDO_MAX_STACK_V09146) {
        riverUndoStackV09146.shift();
    }
    if (typeof refreshWindow === 'function') refreshWindow();
}
function riverSnapshotTileElementsV09146(tx, ty) {
    var counts = {};
    if (typeof map === 'undefined' || !map || typeof map.getTile !== 'function') return counts;
    var tile = map.getTile(tx, ty);
    if (!tile) return counts;
    var len = typeof tile.numElements === 'number' ? tile.numElements : (tile.elements ? tile.elements.length : 0);
    for (var i = 0; i < len; i++) {
        var el = typeof tile.getElement === 'function' ? tile.getElement(i) : (tile.elements ? tile.elements[i] : null);
        if (!el) continue;
        var k = el.type + ':' + (el.object !== undefined ? el.object : '') + ':' + (el.baseZ !== undefined ? el.baseZ : '') + ':' + (el.direction !== undefined ? el.direction : '') + ':' + (el.quadrant !== undefined ? el.quadrant : '');
        counts[k] = (counts[k] || 0) + 1;
    }
    return counts;
}
function riverResolvePlacedElementZV09146(actionName, args, beforeSnap) {
    var tx = Math.floor(args.x / TILE_SIZE), ty = Math.floor(args.y / TILE_SIZE);
    var tile = (typeof map !== 'undefined' && map && typeof map.getTile === 'function') ? map.getTile(tx, ty) : null;
    if (tile) {
        var len = typeof tile.numElements === 'number' ? tile.numElements : (tile.elements ? tile.elements.length : 0);
        var seen = {}, candidates = [];
        for (var i = 0; i < len; i++) {
            var el = typeof tile.getElement === 'function' ? tile.getElement(i) : (tile.elements ? tile.elements[i] : null);
            if (!el) continue;
            var match = false;
            if (actionName === 'smallsceneryplace' && el.type === 'small_scenery' && el.object === args.object && (args.quadrant === undefined || el.quadrant === args.quadrant)) match = true;
            else if (actionName === 'wallplace' && el.type === 'wall' && el.object === args.object && el.direction === args.edge) match = true;
            else if (actionName === 'footpathplace' && el.type === 'footpath') match = true;
            else if (actionName === 'footpathadditionplace' && el.type === 'footpath' && el.addition !== null && el.addition !== undefined) match = true;
            if (!match) continue;
            var k = el.type + ':' + (el.object !== undefined ? el.object : '') + ':' + (el.baseZ !== undefined ? el.baseZ : '') + ':' + (el.direction !== undefined ? el.direction : '') + ':' + (el.quadrant !== undefined ? el.quadrant : '');
            seen[k] = (seen[k] || 0) + 1;
            var baseZ = typeof el.baseZ === 'number' ? el.baseZ : (typeof el.baseHeight === 'number' ? el.baseHeight * TERRAIN_BASE_STEP_Z : args.z);
            candidates.push({ k: k, z: baseZ });
        }
        for (var ci = candidates.length - 1; ci >= 0; ci--) {
            if (seen[candidates[ci].k] > ((beforeSnap && beforeSnap[candidates[ci].k]) || 0)) {
                return candidates[ci].z;
            }
        }
        if (candidates.length) return candidates[candidates.length - 1].z;
    }
    if (args.z > 0) return args.z;
    var sf = typeof getSurface === 'function' ? getSurface(tx, ty) : null;
    return sf ? sf.baseHeight * TERRAIN_BASE_STEP_Z : (args.z || 0);
}
function riverRecordQueuedPlacementV09146(actionName, args, beforeSnap) {
    var rec = riverActiveBuildUndoV09146;
    if (!rec || !args) return;
    riverCommitActiveBuildUndoV09146();
    var tx = Math.floor(args.x / TILE_SIZE), ty = Math.floor(args.y / TILE_SIZE);
    var resolvedZ = riverResolvePlacedElementZV09146(actionName, args, beforeSnap);
    if (actionName === 'smallsceneryplace') {
        rec.smallScenery.push({ tx: tx, ty: ty, x: args.x, y: args.y, z: resolvedZ, object: args.object, quadrant: args.quadrant || 0 });
    } else if (actionName === 'wallplace') {
        rec.walls.push({ tx: tx, ty: ty, x: args.x, y: args.y, z: resolvedZ, direction: args.edge, object: args.object });
    } else if (actionName === 'footpathplace') {
        rec.footpaths.push({ tx: tx, ty: ty, x: args.x, y: args.y, z: resolvedZ });
    } else if (actionName === 'footpathadditionplace') {
        rec.footpathAdditions.push({ tx: tx, ty: ty, x: args.x, y: args.y, z: resolvedZ });
    }
}
function riverUndoBuildAtIndexV09147(idx, keepPickerOpen) {
    if (generationInProgress || waterfallBuildBusy || waterfallWizardBusy ||
        waterfallWizardStarting || waterfallWizardUndoing || boardwalkWizardBusyV09138 ||
        riverUndoBusyV09146 || !riverCanUndoBuildV09146()) return;
    if (idx < 0 || idx >= riverUndoStackV09146.length) return;
    if (typeof network !== 'undefined' && network.mode !== 'none') {
        if (typeof riverNotifyErrorV09145 === 'function')
            riverNotifyErrorV09145('Single-Player Required', 'River undo requires single-player mode.');
        return;
    }
    var blocker = riverUndoOverlapBlockerV09147(idx);
    if (blocker) return;
    var targetRec = riverUndoStackV09146[idx];
    if (!targetRec) return;
    // Freeze EVERY remaining river's modified footprint BEFORE restoring this river's tiles,
    // so undoing an older river never pollutes a newer river's surface diff on refresh.
    for (var fi = 0; fi < riverUndoStackV09146.length; fi++) {
        riverFreezeBuildModifiedTilesV09147(riverUndoStackV09146[fi], true);
    }
    // Close any open Waterfall Construction or Boardwalk Construction wizard for this build cleanly.
    if (typeof riverWaterfallCandidates !== 'undefined') riverWaterfallCandidates = [];
    if (typeof waterfallWizardSelections !== 'undefined') waterfallWizardSelections = [];
    riverWaterfallCandidateTiles = [];
    waterfallWizardBatchActive = false;
    waterfallWizardBatchQueue = [];
    waterfallWizardDone = true;
    waterfallTerrainFaultLocked = false;
    var wfWin = (typeof ui !== 'undefined' && ui && typeof ui.getWindow === 'function')
        ? ui.getWindow(waterfallPreviewWindowClass) : null;
    if (wfWin) {
        waterfallWizardRefreshClosing = true;
        try { wfWin.close(); } finally { waterfallWizardRefreshClosing = false; }
    }
    if (typeof boardwalkWizardCloseV09138 === 'function') boardwalkWizardCloseV09138(false);
    if (typeof riverResetPendingTropicalEdgeV09123 === 'function') riverResetPendingTropicalEdgeV09123();
    if (typeof riverResetPendingForestEdgeV09141 === 'function') riverResetPendingForestEdgeV09141();
    if (typeof riverResetPendingPathwaysV09127 === 'function') riverResetPendingPathwaysV09127();

    riverCloseConfirmDialogV09147();
    var rec = riverUndoStackV09146.splice(idx, 1)[0];
    if (riverActiveBuildUndoV09146 === rec) riverActiveBuildUndoV09146 = null;
    riverUndoBusyV09146 = true;
    generationInProgress = true;
    if (typeof riverWorkShow === 'function') riverWorkShow('Undoing river build');
    if (typeof refreshWindow === 'function') refreshWindow();

    var churnList = (rec.churnTracks || []).slice(), churnAt = 0, churnRemoved = 0, churnFailed = 0;
    var rideIds = (rec.churnRideIds || []).slice(), rideAt = 0, ridesDemolished = 0;
    var addList = (rec.footpathAdditions || []).slice(), addAt = addList.length - 1, addRemoved = 0, addFailed = 0;
    var pathList = (rec.footpaths || []).slice(), pathAt = pathList.length - 1, pathRemoved = 0, pathFailed = 0;
    var wallList = (rec.walls || []).slice(), wallAt = wallList.length - 1, wallsRemoved = 0, wallsFailed = 0;
    var treeList = (rec.smallScenery || []).slice(), treeAt = treeList.length - 1, treesRemoved = 0, treesFailed = 0;
    var surfChanged = 0, surfRestored = 0, surfFailed = 0;

    function getTileEl(tx, ty) {
        return (typeof map !== 'undefined' && map && typeof map.getTile === 'function') ? map.getTile(tx, ty) : null;
    }
    function tileElementsList(tile) {
        var out = [];
        if (!tile) return out;
        var len = typeof tile.numElements === 'number' ? tile.numElements : (tile.elements ? tile.elements.length : 0);
        for (var i = 0; i < len; i++) {
            var el = typeof tile.getElement === 'function' ? tile.getElement(i) : (tile.elements ? tile.elements[i] : null);
            if (el) out.push(el);
        }
        return out;
    }
    function hasTrackAt(tr) {
        var els = tileElementsList(getTileEl(tr.tx, tr.ty));
        for (var i = 0; i < els.length; i++) {
            if (els[i].type === 'track' && els[i].ride === tr.rideId && els[i].trackType === tr.trackType) return true;
        }
        return false;
    }
    function hasFootpathAdditionAt(ap) {
        var els = tileElementsList(getTileEl(ap.tx, ap.ty));
        for (var i = 0; i < els.length; i++) {
            var el = els[i];
            if (el.type === 'footpath' && el.addition !== null && el.addition !== undefined) {
                var bz = typeof el.baseZ === 'number' ? el.baseZ : (typeof el.baseHeight === 'number' ? el.baseHeight * TERRAIN_BASE_STEP_Z : ap.z);
                if (bz === ap.z) return true;
            }
        }
        return false;
    }
    function hasFootpathAt(fp) {
        var els = tileElementsList(getTileEl(fp.tx, fp.ty));
        for (var i = 0; i < els.length; i++) {
            var el = els[i];
            if (el.type === 'footpath') {
                var bz = typeof el.baseZ === 'number' ? el.baseZ : (typeof el.baseHeight === 'number' ? el.baseHeight * TERRAIN_BASE_STEP_Z : fp.z);
                if (bz === fp.z) return true;
            }
        }
        return false;
    }
    function hasSmallSceneryAt(sc) {
        var els = tileElementsList(getTileEl(sc.tx, sc.ty));
        for (var i = 0; i < els.length; i++) {
            var el = els[i];
            if (el.type === 'small_scenery' && el.object === sc.object && (el.quadrant === undefined || el.quadrant === sc.quadrant)) {
                var bz = typeof el.baseZ === 'number' ? el.baseZ : (typeof el.baseHeight === 'number' ? el.baseHeight * TERRAIN_BASE_STEP_Z : sc.z);
                if (bz === sc.z) return true;
            }
        }
        return false;
    }

    function restoreSurfacesAndFinish() {
        if (typeof riverWorkUpdate === 'function') riverWorkUpdate('Undoing river build', 'Restoring terrain and water');
        var allSurfs = (rec.extraSurfaces || []).concat(rec.surfaces || []);
        var modKeys = rec.modifiedKeySet || null;
        for (var si = allSurfs.length - 1; si >= 0; si--) {
            var snap = allSurfs[si];
            if (modKeys && !modKeys[snap.x + ',' + snap.y]) continue;
            var sf = getSurface(snap.x, snap.y);
            if (!sf) { surfFailed++; continue; }
            var styleSame = snap.surfaceStyle === undefined || sf.surfaceStyle === snap.surfaceStyle;
            var edgeSame = snap.edgeStyle === undefined || sf.edgeStyle === snap.edgeStyle;
            if (sf.baseHeight === snap.baseHeight && sf.slope === snap.slope &&
                sf.waterHeight === snap.waterHeight && styleSame && edgeSame) {
                continue;
            }
            surfChanged++;
            try {
                if (snap.waterHeight === 0 && sf.waterHeight !== 0) sf.waterHeight = 0;
                sf.baseHeight = snap.baseHeight;
                sf.slope = snap.slope;
                if (sf.waterHeight !== snap.waterHeight) sf.waterHeight = snap.waterHeight;
                if (snap.surfaceStyle !== undefined && sf.surfaceStyle !== snap.surfaceStyle)
                    sf.surfaceStyle = snap.surfaceStyle;
                if (snap.edgeStyle !== undefined && sf.edgeStyle !== snap.edgeStyle)
                    sf.edgeStyle = snap.edgeStyle;
                if (sf.baseHeight === snap.baseHeight && sf.slope === snap.slope && sf.waterHeight === snap.waterHeight) {
                    surfRestored++;
                } else {
                    surfFailed++;
                    log('UNDO RIVER SURFACE MISMATCH ' + snap.x + ',' + snap.y + ': expected base=' +
                        snap.baseHeight + ' slope=' + snap.slope + ' water=' + snap.waterHeight +
                        ', actual base=' + sf.baseHeight + ' slope=' + sf.slope + ' water=' + sf.waterHeight);
                }
            } catch (e) {
                surfFailed++;
                log('UNDO RIVER SURFACE EXCEPTION ' + snap.x + ',' + snap.y + ': ' + e);
            }
        }

        riverUndoBusyV09146 = false;
        generationInProgress = false;
        riverLastBuiltFixtureV09134 = null;
        if (typeof invalidateRiverAnalysis === 'function') invalidateRiverAnalysis();
        if (typeof riverWorkClose === 'function') riverWorkClose();

        if (keepPickerOpen && riverUndoStackV09146.length > 0) {
            riverOpenUndoPickerV09147(Math.min(idx, riverUndoStackV09146.length - 1));
        } else {
            riverCloseUndoPickerV09147(false);
            riverClearUndoPreviewHighlightV09147();
        }

        var hasWarnings = !!(surfFailed || churnFailed || addFailed || pathFailed || wallsFailed || treesFailed);
        log('FULL RIVER UNDO (River #' + (rec.buildNumber || '?') + '): surfaces=' + surfRestored + '/' + surfChanged + ' (failed=' + surfFailed +
            '), trees=' + treesRemoved + ' (failed=' + treesFailed +
            '), walls=' + wallsRemoved + ' (failed=' + wallsFailed +
            '), paths=' + pathRemoved + ' (failed=' + pathFailed +
            '), additions=' + addRemoved + ' (failed=' + addFailed +
            '), churn=' + churnRemoved + ' (failed=' + churnFailed +
            '), ridesDemolished=' + ridesDemolished);
        if (typeof statusText !== 'undefined') {
            statusText = hasWarnings ? 'River undone with warnings; see diagnostic log.' : 'River build undone.';
        }
        if (hasWarnings && typeof riverNotifyErrorV09145 === 'function') {
            riverNotifyErrorV09145('Undo River Warning', 'River undone with warnings; see diagnostic log.');
        }
        if (typeof refreshWindow === 'function') refreshWindow();
    }

    function stepTrees() {
        if (treeAt < 0) { restoreSurfacesAndFinish(); return; }
        var sc = treeList[treeAt--];
        if (!hasSmallSceneryAt(sc)) {
            if (((treeList.length - 1 - treeAt) % 16) === 0) context.setTimeout(stepTrees, 1);
            else stepTrees();
            return;
        }
        try {
            context.executeAction('smallsceneryremove', {
                x: sc.x, y: sc.y, z: sc.z, object: sc.object, quadrant: sc.quadrant || 0
            }, function (r) {
                if (waterfallActionOK(r)) treesRemoved++;
                else { treesFailed++; if (treesFailed <= 8) log('UNDO TREE REMOVE FAILED ' + sc.tx + ',' + sc.ty + ' ' + JSON.stringify(r)); }
                if (((treeList.length - 1 - treeAt) % 16) === 0) context.setTimeout(stepTrees, 1);
                else stepTrees();
            });
        } catch (e) { treesFailed++; log('UNDO TREE EXCEPTION ' + sc.tx + ',' + sc.ty + ': ' + e); stepTrees(); }
    }
    function stepWalls() {
        if (wallAt < 0) {
            if (typeof riverWorkUpdate === 'function') riverWorkUpdate('Undoing river build', 'Removing planted trees');
            stepTrees(); return;
        }
        var w = wallList[wallAt--];
        if (!waterfallWallExists(w.tx, w.ty, w.z, w.direction, w.object)) {
            if (((wallList.length - 1 - wallAt) % 16) === 0) context.setTimeout(stepWalls, 1);
            else stepWalls();
            return;
        }
        try {
            context.executeAction('wallremove', { x: w.x, y: w.y, z: w.z, direction: w.direction }, function (r) {
                if (waterfallActionOK(r)) wallsRemoved++;
                else { wallsFailed++; if (wallsFailed <= 8) log('UNDO WALL REMOVE FAILED ' + w.tx + ',' + w.ty + ' ' + JSON.stringify(r)); }
                if (((wallList.length - 1 - wallAt) % 16) === 0) context.setTimeout(stepWalls, 1);
                else stepWalls();
            });
        } catch (e) { wallsFailed++; log('UNDO WALL EXCEPTION ' + w.tx + ',' + w.ty + ': ' + e); stepWalls(); }
    }
    function stepFootpaths() {
        if (pathAt < 0) {
            if (typeof riverWorkUpdate === 'function') riverWorkUpdate('Undoing river build', 'Removing walls and fences');
            stepWalls(); return;
        }
        var fp = pathList[pathAt--];
        if (!hasFootpathAt(fp)) {
            if (((pathList.length - 1 - pathAt) % 16) === 0) context.setTimeout(stepFootpaths, 1);
            else stepFootpaths();
            return;
        }
        try {
            context.executeAction('footpathremove', { x: fp.x, y: fp.y, z: fp.z }, function (r) {
                if (waterfallActionOK(r)) pathRemoved++;
                else { pathFailed++; if (pathFailed <= 8) log('UNDO FOOTPATH REMOVE FAILED ' + fp.tx + ',' + fp.ty + ' ' + JSON.stringify(r)); }
                if (((pathList.length - 1 - pathAt) % 16) === 0) context.setTimeout(stepFootpaths, 1);
                else stepFootpaths();
            });
        } catch (e) { pathFailed++; log('UNDO FOOTPATH EXCEPTION ' + fp.tx + ',' + fp.ty + ': ' + e); stepFootpaths(); }
    }
    function stepAdditions() {
        if (addAt < 0) {
            if (typeof riverWorkUpdate === 'function') riverWorkUpdate('Undoing river build', 'Removing pathways');
            stepFootpaths(); return;
        }
        var ap = addList[addAt--];
        if (!hasFootpathAdditionAt(ap)) {
            if (((addList.length - 1 - addAt) % 16) === 0) context.setTimeout(stepAdditions, 1);
            else stepAdditions();
            return;
        }
        try {
            context.executeAction('footpathadditionremove', { x: ap.x, y: ap.y, z: ap.z }, function (r) {
                if (waterfallActionOK(r)) addRemoved++;
                else { addFailed++; if (addFailed <= 8) log('UNDO ADDITION REMOVE FAILED ' + ap.tx + ',' + ap.ty + ' ' + JSON.stringify(r)); }
                if (((addList.length - 1 - addAt) % 16) === 0) context.setTimeout(stepAdditions, 1);
                else stepAdditions();
            });
        } catch (e) { addFailed++; log('UNDO ADDITION EXCEPTION ' + ap.tx + ',' + ap.ty + ': ' + e); stepAdditions(); }
    }
    function stepChurnRides() {
        if (rideAt >= rideIds.length) {
            if (typeof riverWorkUpdate === 'function') riverWorkUpdate('Undoing river build', 'Removing footpath furniture');
            stepAdditions(); return;
        }
        var rid = rideIds[rideAt++];
        var hasRide = (rid !== null && rid !== undefined && typeof map !== 'undefined' && map &&
            typeof map.getRide === 'function' && map.getRide(rid));
        if (!hasRide || waterfallUndoRideHasTracksV09142(rid)) {
            stepChurnRides(); return;
        }
        try {
            context.executeAction('ridedemolish', { ride: rid, modifyType: 0 }, function (r) {
                if (waterfallActionOK(r)) ridesDemolished++;
                else log('UNDO CHURN RIDE DEMOLISH FAILED #' + rid + ' ' + JSON.stringify(r));
                stepChurnRides();
            });
        } catch (e) { log('UNDO CHURN RIDE DEMOLISH EXCEPTION #' + rid + ': ' + e); stepChurnRides(); }
    }
    function stepChurnTracks() {
        if (churnAt >= churnList.length) { stepChurnRides(); return; }
        var tr = churnList[churnAt++];
        if (!hasTrackAt(tr)) {
            if ((churnAt % 16) === 0) context.setTimeout(stepChurnTracks, 1);
            else stepChurnTracks();
            return;
        }
        try {
            context.executeAction('trackremove', {
                x: tr.x, y: tr.y, z: tr.z, direction: tr.direction, trackType: tr.trackType, sequence: tr.sequence || 0
            }, function (r) {
                if (waterfallActionOK(r)) churnRemoved++;
                else { churnFailed++; if (churnFailed <= 8) log('UNDO CHURN TRACK REMOVE FAILED ' + tr.tx + ',' + tr.ty + ' ' + JSON.stringify(r)); }
                if ((churnAt % 16) === 0) context.setTimeout(stepChurnTracks, 1);
                else stepChurnTracks();
            });
        } catch (e) { churnFailed++; log('UNDO CHURN TRACK EXCEPTION ' + tr.tx + ',' + tr.ty + ': ' + e); stepChurnTracks(); }
    }
    if (typeof riverWorkUpdate === 'function') riverWorkUpdate('Undoing river build', 'Removing waterfall churn');
    stepChurnTracks();
}
function riverUndoLastBuildV09146() {
    if (!riverUndoStackV09146.length) return;
    riverUndoBuildAtIndexV09147(riverUndoStackV09146.length - 1, false);
}
function riverOpenUndoPickerV09147(index) {
    if (!riverUndoStackV09146.length) {
        riverCloseUndoPickerV09147(true);
        return;
    }
    var maxIdx = riverUndoStackV09146.length - 1;
    var idx = (typeof index === 'number' && !isNaN(index)) ? index : maxIdx;
    riverUndoPickerIndexV09147 = Math.max(0, Math.min(maxIdx, idx));
    var rec = riverUndoStackV09146[riverUndoPickerIndexV09147];
    var blocker = riverUndoOverlapBlockerV09147(riverUndoPickerIndexV09147);
    riverHighlightUndoRecordV09147(rec);

    var existing = (typeof ui !== 'undefined' && ui && typeof ui.getWindow === 'function')
        ? ui.getWindow(riverUndoPickerWindowClassV09147) : null;
    if (existing) {
        riverUndoPickerLastPosV09147 = { x: existing.x, y: existing.y };
        riverUndoPickerRefreshClosingV09147 = true;
        try { existing.close(); } finally { riverUndoPickerRefreshClosingV09147 = false; }
    }
    var defaultPos = riverUndoPickerLastPosV09147 ||
        (typeof riverWorkflowChildPositionV09020 === 'function' ? riverWorkflowChildPositionV09020(396, 176) : null);
    var tileCount = (rec.modifiedTiles && rec.modifiedTiles.length) || 0;
    var statusLine = blocker
        ? ('Overlaps River #' + blocker.blockedByBuildNumber + ' - undo newer river first')
        : (riverUndoPickerIndexV09147 === maxIdx
            ? 'Most recent river - ready to undo'
            : 'No overlap with newer rivers - safe to undo');
    var desc = {
        classification: riverUndoPickerWindowClassV09147,
        title: 'Undo River (' + (riverUndoPickerIndexV09147 + 1) + ' of ' + riverUndoStackV09146.length + ')',
        width: 396,
        height: 176,
        colours: [7, 7, 7],
        widgets: [
            { type: 'groupbox', name: 'riverUndoPickerGroup', x: 12, y: 20, width: 372, height: 144,
                text: 'Select a river to undo' },
            { type: 'label', name: 'riverUndoPickerNameLabel', x: 24, y: 40, width: 348, height: 16,
                textAlign: 'centred',
                text: 'River #' + rec.buildNumber + ' - ' + rec.styleLabel + ' (' + tileCount + ' tiles)' },
            { type: 'label', name: 'riverUndoPickerStatusLabel', x: 24, y: 60, width: 348, height: 16,
                textAlign: 'centred',
                text: statusLine },
            { type: 'button', name: 'riverUndoPickerUndoAction', x: 126, y: 90, width: 144, height: 24,
                text: riverUndoBusyV09146 ? 'Undoing...' : 'Undo This River',
                isDisabled: riverUndoBusyV09146 || !!blocker,
                onClick: function () {
                    var targetIdx = riverUndoPickerIndexV09147;
                    var target = riverUndoStackV09146[targetIdx];
                    if (!target || riverUndoOverlapBlockerV09147(targetIdx)) return;
                    riverShowConfirmDialogV09147(
                        'Undo River',
                        'Are you sure you want to undo River #' + target.buildNumber + ' (' + target.styleLabel + ')?',
                        'Terrain, water, waterfalls, paths, and trees will be reverted.',
                        'Undo River',
                        function () { riverUndoBuildAtIndexV09147(targetIdx, true); },
                        function () {
                            if (ui.getWindow(riverUndoPickerWindowClassV09147) && riverUndoStackV09146[riverUndoPickerIndexV09147]) {
                                riverHighlightUndoRecordV09147(riverUndoStackV09146[riverUndoPickerIndexV09147]);
                            }
                        }
                    );
                } },
            { type: 'button', name: 'riverUndoPickerPrevAction', x: 24, y: 126, width: 105, height: 24,
                text: '<< Previous',
                isDisabled: riverUndoBusyV09146 || riverUndoPickerIndexV09147 <= 0,
                onClick: function () {
                    riverCloseConfirmDialogV09147();
                    riverOpenUndoPickerV09147(riverUndoPickerIndexV09147 - 1);
                } },
            { type: 'button', name: 'riverUndoPickerNextAction', x: 144, y: 126, width: 105, height: 24,
                text: 'Next >>',
                isDisabled: riverUndoBusyV09146 || riverUndoPickerIndexV09147 >= maxIdx,
                onClick: function () {
                    riverCloseConfirmDialogV09147();
                    riverOpenUndoPickerV09147(riverUndoPickerIndexV09147 + 1);
                } },
            { type: 'button', name: 'riverUndoPickerCloseAction', x: 264, y: 126, width: 105, height: 24,
                text: 'Close',
                isDisabled: riverUndoBusyV09146,
                onClick: function () {
                    riverCloseConfirmDialogV09147();
                    riverCloseUndoPickerV09147(true);
                } }
        ],
        onUpdate: function () {
            var current = ui.getWindow(riverUndoPickerWindowClassV09147);
            if (current) riverUndoPickerLastPosV09147 = { x: current.x, y: current.y };
        },
        onClose: function () {
            if (riverUndoPickerRefreshClosingV09147) return;
            riverCloseConfirmDialogV09147();
            riverClearUndoPreviewHighlightV09147();
        }
    };
    if (defaultPos) { desc.x = defaultPos.x; desc.y = defaultPos.y; }
    ui.openWindow(desc);
}
function riverHandleUndoRiverButtonV09147() {
    if (generationInProgress || waterfallBuildBusy || waterfallWizardBusy ||
        waterfallWizardStarting || waterfallWizardUndoing || boardwalkWizardBusyV09138 ||
        riverUndoBusyV09146 || !riverCanUndoBuildV09146()) return;
    if (typeof network !== 'undefined' && network.mode !== 'none') {
        if (typeof riverNotifyErrorV09145 === 'function')
            riverNotifyErrorV09145('Single-Player Required', 'River undo requires single-player mode.');
        return;
    }
    if (riverUndoStackV09146.length === 1) {
        var rec = riverUndoStackV09146[0];
        riverHighlightUndoRecordV09147(rec);
        riverShowConfirmDialogV09147(
            'Undo River',
            'Are you sure you want to undo River #' + rec.buildNumber + ' (' + rec.styleLabel + ')?',
            'Terrain, water, waterfalls, paths, and trees will be reverted.',
            'Undo River',
            function () { riverUndoBuildAtIndexV09147(0, false); },
            function () { riverClearUndoPreviewHighlightV09147(); }
        );
        return;
    }
    riverOpenUndoPickerV09147(riverUndoStackV09146.length - 1);
}
function refreshPathPreview() {
    if (!riverPoints.length) return;
    riverPreviewDismissedAfterBuild = false;
    applyPathHighlight();
}

function selectBankType(bankType) {
    if (BANK_TYPES.indexOf(bankType) === -1) return;
    if (bankType === "riverwalk") {
        setLandscapingOption("pathwaysWalls", true);
        return;
    }
    if (bankType === "cliffs") {
        setLandscapingOption("cliffs", true);
        return;
    }
    selectedBankType = "gentle_slope";
    if (landscapingOptions.pathwaysWalls || landscapingOptions.cliffs) {
        for (var k in landscapingOptions) {
            if (Object.prototype.hasOwnProperty.call(landscapingOptions, k)) {
                landscapingOptions[k] = false;
            }
        }
    }
    riverHighlightCache = null;
    riverHighlightKeySet = {};
    riverHighlightCachedStrokes = 0;
    riverHighlightWidthSignature = "";
    invalidateRiverAnalysis();
    if (riverPoints.length > 0 && !riverPreviewDismissedAfterBuild) refreshPathPreview();
    maybeAutoSaveUserSettings();
    refreshWindow();
}

function setRiverwalkStraightenMode(mode) {
    if (RIVERWALK_STRAIGHTEN_MODES.indexOf(mode) < 0) return;
    riverwalkStraightenMode = mode;
    riverHighlightCache = null;
    riverHighlightKeySet = {};
    riverHighlightCachedStrokes = 0;
    riverHighlightWidthSignature = "";
    invalidateRiverAnalysis();
    if (riverPoints.length > 0 && !riverPreviewDismissedAfterBuild) refreshPathPreview();
    log("Riverwalk auto-straighten set to " + mode + ".");
    maybeAutoSaveUserSettings();
    refreshWindow();
}

function setWaterfallNaturalizeMode(mode) {
    if (WATERFALL_NATURALIZE_MODES.indexOf(mode) < 0) return;
    waterfallNaturalizeMode = mode;
    if (typeof waterfallWizardSelections !== "undefined" && Array.isArray(waterfallWizardSelections)) {
        for (var i = 0; i < waterfallWizardSelections.length; i++) {
            var st = waterfallWizardSelections[i];
            if (st && st.state === "pending" && !st.naturalizeCustom) st.naturalizeMode = mode;
        }
    }
    log("Waterfall naturalize set to " + mode + ".");
    maybeAutoSaveUserSettings();
    refreshWindow();
    if (ui.getWindow(waterfallPreviewWindowClass) && !waterfallWizardBusy && !waterfallBuildBusy) {
        waterfallPreviewOpen();
    }
}
function setWaterfallDefaultPoolExtra(extra) {
    if (!Number.isInteger(extra) || extra < 0 || extra > 2) return;
    waterfallDefaultPoolExtra = extra;
    if (typeof waterfallWizardSelections !== "undefined" && Array.isArray(waterfallWizardSelections)) {
        for (var i = 0; i < waterfallWizardSelections.length; i++) {
            var st = waterfallWizardSelections[i];
            if (st && st.state === "pending" && !st.poolExtraCustom) st.poolExtra = extra;
        }
    }
    log("Waterfall default pool width set to " + WATERFALL_POOL_WIDTH_LABELS[extra] + ".");
    maybeAutoSaveUserSettings();
    refreshWindow();
    if (ui.getWindow(waterfallPreviewWindowClass) && !waterfallWizardBusy && !waterfallBuildBusy) {
        waterfallPreviewOpen();
    }
}
function setWaterfallChurnEnabled(enabled) {
    waterfallChurnEnabled = !!enabled;
    if (typeof waterfallWizardSelections !== "undefined" && Array.isArray(waterfallWizardSelections)) {
        for (var i = 0; i < waterfallWizardSelections.length; i++) {
            var st = waterfallWizardSelections[i];
            if (st && st.state === "pending" && !st.churnCustom) st.churnEnabled = waterfallChurnEnabled;
        }
    }
    log("Waterfall churn " + (waterfallChurnEnabled ? "enabled" : "disabled") + ".");
    maybeAutoSaveUserSettings();
    refreshWindow();
    if (ui.getWindow(waterfallPreviewWindowClass) && !waterfallWizardBusy && !waterfallBuildBusy) {
        waterfallPreviewOpen();
    }
}

function getLandscapingDropdownIndex() {
    var choices=["lushVegetation","rockyShore","pathwaysWalls","sandyShore","cliffs"];
    for(var i=0;i<choices.length;i++)if(landscapingOptions[choices[i]])return i+1;
    return 0;
}

function isLandscapingStyleSelected() {
    return getLandscapingDropdownIndex() > 0;
}

function setLandscapingDensity(density) {
    if (LANDSCAPING_DENSITIES.indexOf(density) === -1) return;
    landscapingDensity = density;
    maybeAutoSaveUserSettings();
    refreshWindow();
}

function setCanalWallEdgeByIndex(dropdownIndex) {
    var edges = riverGetAvailableCanalWallEdgesV09126();
    if (!edges.length || dropdownIndex < 0 || dropdownIndex >= edges.length) return;
    var chosen = edges[dropdownIndex];
    selectedCanalWallEdgeId = chosen.identifier;
    log('Canal wall style set to "' + chosen.name + '" (' + chosen.identifier + ').');
    maybeAutoSaveUserSettings();
    refreshWindow();
}

function setRiverwalkPathSurfaceByIndex(dropdownIndex) {
    var surfaces = riverGetAvailablePathSurfacesV09126();
    if (!surfaces.length || dropdownIndex < 0 || dropdownIndex >= surfaces.length) return;
    var chosen = surfaces[dropdownIndex];
    selectedRiverwalkPathSurfaceId = chosen.identifier;
    log('Path style set to "' + chosen.name + '" (' + chosen.identifier + ').');
    maybeAutoSaveUserSettings();
    refreshWindow();
}

function setRiverwalkFenceByIndex(dropdownIndex) {
    var fences = riverGetAvailableFencesV09128();
    if (!fences.length || dropdownIndex < 0 || dropdownIndex >= fences.length) return;
    var chosen = fences[dropdownIndex];
    selectedRiverwalkFenceId = chosen.isNone ? "" : chosen.identifier;
    log('Fence style set to "' + chosen.name + '"' + (chosen.identifier ? (' (' + chosen.identifier + ')') : '') + '.');
    maybeAutoSaveUserSettings();
    refreshWindow();
}

function setRiverwalkFurnitureByIndex(kind, dropdownIndex) {
    var meta = RIVERWALK_FURNITURE_META_V09139[kind];
    if (!meta) return;
    var list = riverGetAvailableFurnitureV09139(kind);
    if (!list.length || dropdownIndex < 0 || dropdownIndex >= list.length) return;
    var chosen = list[dropdownIndex];
    setSelectedFurnitureIdV09139(kind, chosen.isNone ? "" : chosen.identifier);
    log(meta.displayName + ' set to "' + chosen.name + '"' + (chosen.identifier ? (' (' + chosen.identifier + ')') : '') + '.');
    maybeAutoSaveUserSettings();
    refreshWindow();
}

function setRiverwalkFurnitureFrequency(kind, freq) {
    var meta = RIVERWALK_FURNITURE_META_V09139[kind];
    if (!meta || RIVERWALK_FURNITURE_FREQUENCIES.indexOf(freq) < 0) return;
    setFurnitureFrequencyValueV09139(kind, freq);
    log(meta.displayName + ' frequency set to every ' + freq + ' tile' + (freq === 1 ? '' : 's') + '.');
    maybeAutoSaveUserSettings();
    refreshWindow();
}

function toggleTropicalTreeSelectionV09140(identifier, mode) {
    if (!identifier || typeof identifier !== 'string') return { ok: false, reason: 'invalid' };
    var activeMode = mode || getActiveTreeStyleModeV09141() || 'tropical';
    var meta = getTreeStyleMetaV09141(activeMode);
    var list = activeMode === 'forest' ? selectedForestTrees : selectedTropicalTrees;
    var target = identifier.toLowerCase();
    for (var i = 0; i < list.length; i++) {
        if (String(list[i].id || '').toLowerCase() === target) {
            list.splice(i, 1);
            log(meta.logPrefix + ' tree removed: ' + identifier + '.');
            maybeAutoSaveUserSettings();
            refreshWindow();
            return { ok: true, selected: false };
        }
    }
    var resolved = riverResolveSelectedTreesV09141(activeMode);
    if (resolved.length >= TROPICAL_TREE_MAX_SLOTS) {
        statusText = 'Maximum ' + TROPICAL_TREE_MAX_SLOTS + ' trees selected. Click a highlighted tree to remove it.';
        refreshWindow();
        riverNotifyErrorV09145(meta.pickerTitle, statusText);
        return { ok: false, reason: 'max' };
    }
    // Trim stale unloaded IDs first if needed so we never drop an active loaded slot.
    var kept = [];
    for (var r = 0; r < resolved.length; r++) kept.push(resolved[r].config);
    kept.push({
        id: identifier,
        primaryColour: TROPICAL_TREE_DEFAULT_PRIMARY,
        secondaryColour: TROPICAL_TREE_DEFAULT_SECONDARY,
        tertiaryColour: TROPICAL_TREE_DEFAULT_TERTIARY
    });
    if (activeMode === 'forest') selectedForestTrees = kept;
    else selectedTropicalTrees = kept;
    log(meta.logPrefix + ' tree added: ' + identifier + ' (' + kept.length + '/' + TROPICAL_TREE_MAX_SLOTS + ').');
    maybeAutoSaveUserSettings();
    refreshWindow();
    return { ok: true, selected: true };
}

function clearTropicalTreeSelectionV09140(mode) {
    var activeMode = mode || getActiveTreeStyleModeV09141() || 'tropical';
    var meta = getTreeStyleMetaV09141(activeMode);
    if (activeMode === 'forest') selectedForestTrees = [];
    else selectedTropicalTrees = [];
    statusText = '';
    log(meta.logPrefix + ' tree selection cleared.');
    maybeAutoSaveUserSettings();
    refreshWindow();
}

function setTropicalTreeSlotColourV09140(slotIdx, colourSlot, colour, mode) {
    if (!isValidWaterfallColour(colour)) return;
    var activeMode = mode || getActiveTreeStyleModeV09141() || 'tropical';
    var meta = getTreeStyleMetaV09141(activeMode);
    var resolved = riverResolveSelectedTreesV09141(activeMode);
    if (slotIdx < 0 || slotIdx >= resolved.length) return;
    var cfg = resolved[slotIdx].config;
    if (colourSlot === 1) cfg.primaryColour = colour;
    else if (colourSlot === 2) cfg.secondaryColour = colour;
    else if (colourSlot === 3) cfg.tertiaryColour = colour;
    else return;
    log(meta.logPrefix + ' tree slot ' + (slotIdx + 1) + ' colour ' + colourSlot + ' set to ' + colour + '.');
    maybeAutoSaveUserSettings();
    refreshWindow();
    var existing = typeof ui !== 'undefined' && ui && typeof ui.getWindow === 'function'
        ? ui.getWindow(VISUAL_PICKER_WINDOW_CLASS) : null;
    if (existing && existing.title === meta.pickerTitle) {
        openTropicalTreePickerV09140(tropicalTreePickerPageV09140, activeMode);
    }
}

function closeVisualObjectPickerV09126() {
    try {
        var existing = ui.getWindow(VISUAL_PICKER_WINDOW_CLASS);
        if (existing) existing.close();
    } catch (err) { /* ignore close errors */ }
}

// Reusable visual swatch-grid picker for canal walls, pathways, and fences (with optional pagination).
function openVisualObjectPickerV09126(config) {
    if (!config || !config.items || !config.items.length) return null;
    closeVisualObjectPickerV09126();
    var items = config.items;
    var maxCols = config.maxCols || 5;
    var maxRows = config.maxRows || 6;
    var pageSize = maxCols * maxRows;
    var totalPages = Math.max(1, Math.ceil(items.length / pageSize));
    var selectedIdx = typeof config.selectedIndex === "number" ? config.selectedIndex : 0;
    var page = typeof config.page === "number"
        ? Math.max(0, Math.min(totalPages - 1, config.page))
        : Math.max(0, Math.min(totalPages - 1, Math.floor(Math.max(0, selectedIdx) / pageSize)));
    var startIdx = page * pageSize;
    var pageItems = items.slice(startIdx, startIdx + pageSize);
    var cols = totalPages > 1 ? maxCols : Math.min(maxCols, Math.max(1, pageItems.length));
    var rows = totalPages > 1 ? Math.min(maxRows, Math.ceil(pageItems.length / cols)) : Math.ceil(pageItems.length / cols);
    var cellW = config.cellWidth || 47;
    var cellH = config.cellHeight || 36;
    var gap = 2;
    var pad = 8;
    var topY = 20;
    var gridW = cols * cellW + (cols - 1) * gap;
    var gridH = rows * cellH + (rows - 1) * gap;
    var winW = Math.max(180, gridW + pad * 2);
    var pagerY = topY + gridH + 5;
    var footerY = totalPages > 1 ? (pagerY + 20) : (topY + gridH + 6);
    var winH = footerY + 18;
    var widgets = [];
    var selectedItem = (selectedIdx >= 0 && selectedIdx < items.length) ? items[selectedIdx] : null;
    var selectedName = selectedItem ? selectedItem.name : "";
    for (var i = 0; i < pageItems.length; i++) {
        (function (item, localIdx, globalIdx) {
            var col = localIdx % cols;
            var row = Math.floor(localIdx / cols);
            var isSelected = globalIdx === selectedIdx;
            var btn = {
                type: "button",
                name: "visualPickerItem_" + globalIdx,
                x: pad + col * (cellW + gap),
                y: topY + row * (cellH + gap),
                width: cellW,
                height: cellH,
                border: true,
                isPressed: isSelected,
                tooltip: item.name,
                onClick: function () {
                    if (typeof config.onSelect === "function") config.onSelect(item, globalIdx);
                    closeVisualObjectPickerV09126();
                }
            };
            var imgId = typeof config.resolvePreviewImage === "function"
                ? config.resolvePreviewImage(item)
                : item.baseImageId;
            if (typeof imgId === "number") btn.image = imgId;
            else btn.text = String(item.name || "").slice(0, 6);
            widgets.push(btn);
        })(pageItems[i], i, startIdx + i);
    }
    if (totalPages > 1) {
        widgets.push({
            type: "button",
            name: "visualPickerPrevPage",
            x: pad,
            y: pagerY,
            width: 52,
            height: 16,
            text: "< Prev",
            isDisabled: page <= 0,
            onClick: function () {
                if (page > 0) openVisualObjectPickerV09126(Object.assign({}, config, { page: page - 1 }));
            }
        });
        widgets.push({
            type: "label",
            name: "visualPickerPageLabel",
            x: pad + 56,
            y: pagerY + 2,
            width: winW - pad * 2 - 112,
            height: 14,
            textAlign: "centred",
            text: "Page " + (page + 1) + " / " + totalPages
        });
        widgets.push({
            type: "button",
            name: "visualPickerNextPage",
            x: winW - pad - 52,
            y: pagerY,
            width: 52,
            height: 16,
            text: "Next >",
            isDisabled: page >= totalPages - 1,
            onClick: function () {
                if (page < totalPages - 1) openVisualObjectPickerV09126(Object.assign({}, config, { page: page + 1 }));
            }
        });
    }
    widgets.push({
        type: "label",
        name: "visualPickerFooterLabel",
        x: pad,
        y: footerY,
        width: winW - pad * 2,
        height: 14,
        text: selectedName ? ("Current: " + selectedName) : "Click a swatch to select"
    });
    var desc = {
        classification: VISUAL_PICKER_WINDOW_CLASS,
        title: config.title || "Select Style",
        width: winW,
        height: winH,
        colours: [7, 7, 7],
        widgets: widgets
    };
    var mainWin = ui.getWindow(WINDOW_CLASS);
    if (mainWin && typeof mainWin.x === "number" && typeof mainWin.y === "number") {
        var targetX = mainWin.x + mainWin.width + 6;
        var targetY = Math.max(30, mainWin.y + 40);
        if (typeof ui.width === "number" && targetX + winW > ui.width - 8) {
            targetX = Math.max(8, mainWin.x - winW - 6);
        }
        if (typeof ui.height === "number" && targetY + winH > ui.height - 8) {
            targetY = Math.max(30, ui.height - winH - 8);
        }
        desc.x = targetX;
        desc.y = targetY;
    }
    return ui.openWindow(desc);
}

function openCanalWallStylePickerV09126() {
    var existing = ui.getWindow(VISUAL_PICKER_WINDOW_CLASS);
    if (existing && existing.title === "Canal Wall Style") {
        closeVisualObjectPickerV09126();
        return null;
    }
    var state = riverGetCanalWallDropdownStateV09126();
    if (state.disabled || !state.edges.length) return null;
    return openVisualObjectPickerV09126({
        title: "Canal Wall Style",
        items: state.edges,
        selectedIndex: state.selectedIndex,
        maxCols: 6,
        maxRows: 4,
        cellWidth: PICKER_CELL_WIDTH,
        cellHeight: PICKER_CELL_HEIGHT,
        resolvePreviewImage: function (item) {
            return riverGetStaticSwatchPreviewImageIdV09140(item, "wall-pick", PICKER_CANVAS_W, PICKER_CANVAS_H);
        },
        onSelect: function (item, idx) {
            setCanalWallEdgeByIndex(idx);
        }
    });
}

function openPathStylePickerV09126() {
    var existing = ui.getWindow(VISUAL_PICKER_WINDOW_CLASS);
    if (existing && existing.title === "Path Style") {
        closeVisualObjectPickerV09126();
        return null;
    }
    var state = riverGetPathSurfacePickerStateV09126();
    if (state.disabled || landscapingWidth <= 0 || !state.surfaces.length) return null;
    return openVisualObjectPickerV09126({
        title: "Path Style",
        items: state.surfaces,
        selectedIndex: state.selectedIndex,
        maxCols: 6,
        maxRows: 4,
        cellWidth: PICKER_CELL_WIDTH,
        cellHeight: PICKER_CELL_HEIGHT,
        resolvePreviewImage: function (item) {
            return riverGetStaticSwatchPreviewImageIdV09140(item, "path-pick", PICKER_CANVAS_W, PICKER_CANVAS_H);
        },
        onSelect: function (item, idx) {
            setRiverwalkPathSurfaceByIndex(idx);
        }
    });
}

function openFenceStylePickerV09128() {
    var existing = ui.getWindow(VISUAL_PICKER_WINDOW_CLASS);
    if (existing && existing.title === "Fence Style") {
        closeVisualObjectPickerV09126();
        return null;
    }
    var state = riverGetFencePickerStateV09128();
    if (landscapingWidth <= 0 || !state.fences.length) return null;
    return openVisualObjectPickerV09126({
        title: "Fence Style",
        items: state.fences,
        selectedIndex: state.selectedIndex,
        maxCols: 6,
        maxRows: 4,
        cellWidth: PICKER_CELL_WIDTH,
        cellHeight: PICKER_CELL_HEIGHT,
        resolvePreviewImage: function (item) {
            return riverGetFencePreviewImageIdV09128(item, PICKER_CANVAS_W, PICKER_CANVAS_H);
        },
        onSelect: function (item, idx) {
            setRiverwalkFenceByIndex(idx);
        }
    });
}

function openFurnitureStylePickerV09139(kind) {
    var meta = RIVERWALK_FURNITURE_META_V09139[kind];
    if (!meta) return null;
    var existing = ui.getWindow(VISUAL_PICKER_WINDOW_CLASS);
    if (existing && existing.title === meta.pickerTitle) {
        closeVisualObjectPickerV09126();
        return null;
    }
    var state = riverGetFurniturePickerStateV09139(kind);
    if (landscapingWidth <= 0 || !state.itemsList.length) return null;
    return openVisualObjectPickerV09126({
        title: meta.pickerTitle,
        items: state.itemsList,
        selectedIndex: state.selectedIndex,
        maxCols: 6,
        maxRows: 4,
        cellWidth: PICKER_CELL_WIDTH,
        cellHeight: PICKER_CELL_HEIGHT,
        resolvePreviewImage: function (item) {
            return riverGetFurniturePreviewImageIdV09139(item, PICKER_CANVAS_W, PICKER_CANVAS_H);
        },
        onSelect: function (item, idx) {
            setRiverwalkFurnitureByIndex(kind, idx);
        }
    });
}

var tropicalTreePickerPageV09140 = 0;

function openTropicalTreePickerV09140(requestedPage, mode) {
    var activeMode = mode || getActiveTreeStyleModeV09141() || "tropical";
    var meta = getTreeStyleMetaV09141(activeMode);
    var existing = ui.getWindow(VISUAL_PICKER_WINDOW_CLASS);
    if (requestedPage === undefined && existing && existing.title === meta.pickerTitle) {
        closeVisualObjectPickerV09126();
        return null;
    }
    if (landscapingWidth <= 0) return null;
    var items = riverGetAvailableTreesV09140(activeMode);
    if (!items.length) {
        statusText = "No tree objects are loaded in this park.";
        refreshWindow();
        riverNotifyErrorV09145(meta.pickerTitle, statusText);
        return null;
    }
    closeVisualObjectPickerV09126();
    var maxCols = 6;
    var maxRows = 4;
    var pageSize = maxCols * maxRows;
    var totalPages = Math.max(1, Math.ceil(items.length / pageSize));
    var page = typeof requestedPage === "number"
        ? Math.max(0, Math.min(totalPages - 1, requestedPage))
        : 0;
    tropicalTreePickerPageV09140 = page;
    var startIdx = page * pageSize;
    var pageItems = items.slice(startIdx, startIdx + pageSize);
    var cols = totalPages > 1 ? maxCols : Math.min(maxCols, Math.max(1, pageItems.length));
    var rows = totalPages > 1 ? Math.min(maxRows, Math.ceil(pageItems.length / cols)) : Math.ceil(pageItems.length / cols);
    var cellW = PICKER_CELL_WIDTH;
    var cellH = PICKER_CELL_HEIGHT;
    var gap = 2;
    var pad = 8;
    var topY = 20;
    var gridW = cols * cellW + (cols - 1) * gap;
    var gridH = rows * cellH + (rows - 1) * gap;
    var winW = Math.max(220, gridW + pad * 2);
    var pagerY = topY + gridH + 5;
    var footerY = totalPages > 1 ? (pagerY + 21) : (topY + gridH + 6);
    var winH = footerY + 22;

    var resolved = riverResolveSelectedTreesV09141(activeMode);
    var selectedMap = {};
    for (var r = 0; r < resolved.length; r++) {
        selectedMap[resolved[r].tree.identifier.toLowerCase()] = resolved[r];
    }

    var widgets = [];
    for (var i = 0; i < pageItems.length; i++) {
        (function (item, localIdx, globalIdx) {
            var col = localIdx % cols;
            var row = Math.floor(localIdx / cols);
            var sel = selectedMap[item.identifier.toLowerCase()] || null;
            var btn = {
                type: "button",
                name: "visualPickerItem_" + globalIdx,
                x: pad + col * (cellW + gap),
                y: topY + row * (cellH + gap),
                width: cellW,
                height: cellH,
                border: true,
                isPressed: !!sel,
                tooltip: item.name + (sel ? " (selected - click to remove)" : " (click to select)"),
                onClick: function () {
                    toggleTropicalTreeSelectionV09140(item.identifier, activeMode);
                    openTropicalTreePickerV09140(page, activeMode);
                }
            };
            var imgId = riverGetTreePreviewImageIdV09140(item, sel ? sel.config : null, "picker", PICKER_CANVAS_W, PICKER_CANVAS_H);
            if (typeof imgId === "number") btn.image = imgId;
            else btn.text = String(item.name || "").slice(0, 6);
            widgets.push(btn);
        })(pageItems[i], i, startIdx + i);
    }

    if (totalPages > 1) {
        widgets.push({
            type: "button",
            name: "visualPickerPrevPage",
            x: pad,
            y: pagerY,
            width: 52,
            height: 16,
            text: "< Prev",
            isDisabled: page <= 0,
            onClick: function () {
                if (page > 0) openTropicalTreePickerV09140(page - 1, activeMode);
            }
        });
        widgets.push({
            type: "label",
            name: "visualPickerPageLabel",
            x: pad + 56,
            y: pagerY + 2,
            width: winW - pad * 2 - 112,
            height: 14,
            textAlign: "centred",
            text: "Page " + (page + 1) + " / " + totalPages
        });
        widgets.push({
            type: "button",
            name: "visualPickerNextPage",
            x: winW - pad - 52,
            y: pagerY,
            width: 52,
            height: 16,
            text: "Next >",
            isDisabled: page >= totalPages - 1,
            onClick: function () {
                if (page < totalPages - 1) openTropicalTreePickerV09140(page + 1, activeMode);
            }
        });
    }

    widgets.push({
        type: "button",
        name: "tropicalTreePickerClear",
        x: pad,
        y: footerY,
        width: 44,
        height: 16,
        text: "Clear",
        isDisabled: resolved.length === 0,
        onClick: function () {
            var clearAction = function () {
                clearTropicalTreeSelectionV09140(activeMode);
                openTropicalTreePickerV09140(page, activeMode);
            };
            if (typeof riverShowConfirmDialogV09147 === 'function') {
                riverShowConfirmDialogV09147(
                    'Clear Selected Trees',
                    'Are you sure you want to clear all selected trees?',
                    '',
                    'Clear Trees',
                    clearAction
                );
            } else {
                clearAction();
            }
        }
    });
    widgets.push({
        type: "label",
        name: "visualPickerFooterLabel",
        x: pad + 48,
        y: footerY + 2,
        width: winW - pad * 2 - 96,
        height: 14,
        textAlign: "centred",
        text: "Selected: " + resolved.length + " / " + TROPICAL_TREE_MAX_SLOTS
    });
    widgets.push({
        type: "button",
        name: "tropicalTreePickerDone",
        x: winW - pad - 44,
        y: footerY,
        width: 44,
        height: 16,
        text: "Done",
        onClick: function () {
            closeVisualObjectPickerV09126();
        }
    });

    var desc = {
        classification: VISUAL_PICKER_WINDOW_CLASS,
        title: meta.pickerTitle,
        width: winW,
        height: winH,
        colours: [7, 7, 7],
        widgets: widgets
    };
    var mainWin = ui.getWindow(WINDOW_CLASS);
    if (mainWin && typeof mainWin.x === "number" && typeof mainWin.y === "number") {
        var targetX = mainWin.x + mainWin.width + 6;
        var targetY = Math.max(30, mainWin.y + 40);
        if (typeof ui.width === "number" && targetX + winW > ui.width - 8) {
            targetX = Math.max(8, mainWin.x - winW - 6);
        }
        if (typeof ui.height === "number" && targetY + winH > ui.height - 8) {
            targetY = Math.max(30, ui.height - winH - 8);
        }
        desc.x = targetX;
        desc.y = targetY;
    }
    return ui.openWindow(desc);
}

function setLandscapingOption(optionName, isChecked) {
    // Unified River Style selection: each style determines both bank shape and landscaping.
    var selected=optionName==="none"?"":optionName;
    if(selected&&!Object.prototype.hasOwnProperty.call(landscapingOptions,selected))return;
    if(!isChecked){refreshWindow();return;}
    for(var k in landscapingOptions)if(Object.prototype.hasOwnProperty.call(landscapingOptions,k))
        landscapingOptions[k]=(k===selected);
    selectedBankType=(selected==="pathwaysWalls")?"riverwalk":(selected==="cliffs"?"cliffs":"gentle_slope");
    riverHighlightCache=null;riverHighlightKeySet={};
    riverHighlightCachedStrokes=0;riverHighlightWidthSignature="";
    invalidateRiverAnalysis();
    if(riverPoints.length>0&&!riverPreviewDismissedAfterBuild)refreshPathPreview();
    maybeAutoSaveUserSettings();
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

function toggleDrawingTool() {
    if (generationInProgress) return;
    if (isDrawing) {
        cancelDrawingTool();
        refreshWindow();
        return;
    }
    startDrawingTool();
}

function startDrawingTool() {
    if (generationInProgress) return;
    if (typeof riverCloseConfirmDialogV09147 === 'function') riverCloseConfirmDialogV09147();
    if (typeof riverCloseUndoPickerV09147 === 'function') riverCloseUndoPickerV09147(false);
    if (ui.tool && ui.tool.id === TOOL_ID) cancelDrawingTool();
    captureOriginalTileSelection();
    riverLastBuiltFixtureV09134 = null;
    riverPoints = [];
    riverStrokeStarts = [];
    riverHighlightCache=null;riverHighlightCachedStrokes=0;
    riverPreviewDismissedAfterBuild = false;
    invalidateRiverAnalysis();
    isDrawing = true;
    dragActive = false;
    statusText = "Drag across the map to draw your river path.";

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
            addMapPosition(e.mapCoords);
            refreshPathPreview();
        },
        onMove: function (e) {
            if (!isDrawing || !dragActive || !e.isDown || !isValidMapCoords(e.mapCoords)) return;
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
                addMapPosition(lastValidDragMapCoords);
            }
            dragActive = false;
            if (riverPoints.length > riverStrokeActiveStart) riverStrokeStarts.push(riverStrokeActiveStart);
            riverStrokeActiveStart = -1;
            lastValidDragMapCoords = null;
            statusText = "Path ready (" + riverPoints.length + " pts). Drag more or Build River.";
            riverRefreshSelectionWithFeedback();
        },
        onFinish: function () {
            isDrawing = false;
            dragActive = false;
            lastValidDragMapCoords = null;
            if (riverPreviewDismissedAfterBuild) return;
            if (riverPoints.length > 0) {
                statusText = "Path ready (" + riverPoints.length + " pts). Click Build River.";
                refreshPathPreview();
            } else {
                restoreOriginalTileSelection();
                statusText = "Click Select River Path, then drag on the map.";
            }
            refreshWindow();
        }
    });
    refreshWindow();
}

// Shared waterfall scenery helpers retained for integrated river construction.
function waterfallActionOK(r) { return !!r && (r.error === 0 || r.error === undefined); }
// Resolve stable object identifiers into this park's wall object slots.
function waterfallResolveObject() {
    var preferredV1="fidwell.v1.scenery_wall.wallwf32";
    var preferredLegacy="fidwell.scenery_wall.wallwf32";
    var fallback="rct2.scenery_wall.wallwf32";
    var objects;
    try { objects=objectManager.getAllObjects("wall"); }
    catch(e) { return {error:"Cannot enumerate wall objects: "+e}; }
    if(!objects || typeof objects.length!=="number")
        return {error:"Object Manager returned no wall-object list."};
    var customV1=null,customLegacy=null,standard=null;
    for(var i=0;i<objects.length;i++){
        var o=objects[i];if(!o)continue;
        var id;
        try{id=o.identifier;}catch(e){continue;}
        if(id===preferredV1) customV1={index:typeof o.index==="number"?o.index:i,identifier:id,colorable:true};
        if(id===preferredLegacy) customLegacy={index:typeof o.index==="number"?o.index:i,identifier:id,colorable:true};
        if(id===fallback) standard={index:typeof o.index==="number"?o.index:i,identifier:id,colorable:false};
    }
    return customV1||customLegacy||standard||{error:"Neither supported waterfall wall object is loaded ("+preferredV1+" / "+preferredLegacy+" / "+fallback+")."};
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

function handleMainWindowTabChange(win) {
    var targetWin = win || ui.getWindow(WINDOW_CLASS);
    var nextTab = (targetWin && targetWin.tabIndex === 1) ? "info" : "river";
    activeTab = nextTab;
    if (activeTab === "info") {
        if (ui.tool && ui.tool.id === TOOL_ID) cancelDrawingTool();
        restoreOriginalTileSelection();
    } else if (riverPoints.length > 0 && !riverPreviewDismissedAfterBuild) {
        applyPathHighlight();
    }
    if (targetWin) {
        targetWin.height = activeTab === "info" ? MAIN_WINDOW_INFO_HEIGHT : getRiverTabWindowHeight();
    }
    refreshWindow();
}

function switchTab(tab) {
    if (tab !== "river" && tab !== "info") return;
    var targetIndex = tab === "info" ? 1 : 0;
    activeTab = tab;
    var win = ui.getWindow(WINDOW_CLASS);
    if (win) {
        if (win.tabIndex !== targetIndex) win.tabIndex = targetIndex;
        handleMainWindowTabChange(win);
        return;
    }
    openMainWindow();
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

function clearPathWithConfirmV09147() {
    if (!riverPoints.length || generationInProgress) return;
    if (typeof riverShowConfirmDialogV09147 === 'function') {
        riverShowConfirmDialogV09147(
            'Clear River Path',
            'Are you sure you want to clear the drawn river path?',
            'All ' + riverPoints.length + ' path point(s) will be removed.',
            'Clear Path',
            function () { clearPath(); }
        );
    } else {
        clearPath();
    }
}
function clearPath() {
    if (typeof boardwalkWizardCloseV09138 === 'function') boardwalkWizardCloseV09138(false);
    cancelDrawingTool();
    riverActiveTestName="";
    waterfallTestCaseProfile=[];
    waterfallTestCaseActive=false;
    riverLastBuiltFixtureV09134 = null;
    riverPoints = [];
    riverStrokeStarts = [];
    riverHighlightCache=null;riverHighlightKeySet={};riverHighlightCachedStrokes=0;riverHighlightWidthSignature="";
    riverPreviewDismissedAfterBuild = false;
    invalidateRiverAnalysis();
    restoreOriginalTileSelection();
    statusText = "Path cleared.";
    refreshWindow();
}

// Minimal invisible bridge for the standalone Water Wizard Tester companion plugin.
var WATER_WIZARD_BRIDGE_REQ_KEY="WaterWizard.TestBridge.Request";
var WATER_WIZARD_BRIDGE_RES_KEY="WaterWizard.TestBridge.Response";
var riverActiveTestName="";
var waterWizardLastBridgeReqId="";
function captureRiverTestFixture(){
    if(generationInProgress||waterfallWizardBusy)return {ok:false,error:'Wait until construction finishes before saving.'};
    if(dragActive||riverStrokeActiveStart>=0)return {ok:false,error:'Finish the current drag before saving.'};
    var fixture;
    if(riverPoints.length&&riverStrokeStarts.length){
        var points=[];
        for(var i=0;i<riverPoints.length;i++)points.push([riverPoints[i].x,riverPoints[i].y]);
        fixture={format:1,mapWidth:map.size.x,mapHeight:map.size.y,
            points:points,strokeStarts:riverStrokeStarts.slice(),
            riverWidth:riverWidth,riverDepth:riverDepth,waterLevel:waterLevel,
            landscapingWidth:landscapingWidth,
            generateWater:generateWater,selectedBankType:selectedBankType,
            landscapingOptions:JSON.parse(JSON.stringify(landscapingOptions)),
            waterfallSettings:waterfallCaptureTestSettings()};
    }else if(riverLastBuiltFixtureV09134&&riverLastBuiltFixtureV09134.mapWidth===map.size.x&&
        riverLastBuiltFixtureV09134.mapHeight===map.size.y){
        fixture=JSON.parse(JSON.stringify(riverLastBuiltFixtureV09134));
        fixture.waterfallSettings=waterfallCaptureTestSettings();
    }else{
        return {ok:false,error:'Draw a river selection in Water Wizard before saving.'};
    }
    if(!fixture.waterfallSettings.length&&waterfallTestCaseActive)
        fixture.waterfallSettings=JSON.parse(JSON.stringify(waterfallTestCaseProfile));
    return {ok:true,fixture:fixture,activeTestName:riverActiveTestName};
}
function loadRiverTestSelection(fixture,loadedName){
    if(generationInProgress||waterfallWizardBusy){
        statusText="Wait until construction finishes before loading.";refreshWindow();
        return {ok:false,error:statusText};
    }
    try{
        if(!fixture || fixture.format!==1 || !Array.isArray(fixture.points) || !Array.isArray(fixture.strokeStarts)){
            statusText="No compatible saved selection found.";refreshWindow();
            return {ok:false,error:statusText};
        }
        if(fixture.mapWidth!==map.size.x || fixture.mapHeight!==map.size.y){
            statusText="Saved selection uses a different map size ("+fixture.mapWidth+"x"+fixture.mapHeight+").";refreshWindow();
            return {ok:false,error:statusText};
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
        riverLastBuiltFixtureV09134=null;
        cancelDrawingTool();
        riverPoints=points;
        riverStrokeStarts=starts.slice();
        riverStrokeActiveStart=-1;
        riverWidth=fixture.riverWidth;riverDepth=fixture.riverDepth;waterLevel=fixture.waterLevel;
        landscapingWidth=LANDSCAPING_WIDTHS.indexOf(fixture.landscapingWidth)>=0?
            fixture.landscapingWidth:3;
        generateWater=true; // Legacy fixtures cannot disable river water.
        if(BANK_TYPES.indexOf(fixture.selectedBankType)>=0)selectedBankType=fixture.selectedBankType;
        if(fixture.landscapingOptions){for(var name in landscapingOptions){
            if(Object.prototype.hasOwnProperty.call(fixture.landscapingOptions,name))landscapingOptions[name]=!!fixture.landscapingOptions[name];
        }}
        riverHighlightCache=null;riverHighlightKeySet={};riverHighlightCachedStrokes=0;riverHighlightWidthSignature="";
        invalidateRiverAnalysis();
        if(!ui.getWindow(WINDOW_CLASS)){activeTab="river";openMainWindow();}
        else if(activeTab!=="river"){switchTab("river");}
        restoreOriginalTileSelection();
        captureOriginalTileSelection();
        refreshPathPreview();
        var highlighted=riverHighlightCache?riverHighlightCache.length:0;
        var ownedPathCount=0;
        for(var ownedIdx=0;ownedIdx<points.length;ownedIdx++)
            if(riverIsOwnedTile(points[ownedIdx].x,points[ownedIdx].y))ownedPathCount++;
        statusText="Loaded "+(loadedName||"test case")+": "+points.length+" points, "+starts.length+" strokes, "+
            highlighted+" highlighted tiles, "+waterfallTestCaseProfile.length+" waterfall settings.";
        if(!highlighted)
            statusText+=' No owned tiles are highlighted on this map; inspect park ownership and the Diagnostic Log.';
        else statusText+=' Click Build River in Water Wizard to build.';
        log('NAMED TEST DATA LOADED: "'+(loadedName||'unnamed')+'"; '+points.length+
            ' points; '+starts.length+' strokes; '+highlighted+' highlighted tiles; '+
            ownedPathCount+'/'+points.length+' path points owned; '+waterfallTestCaseProfile.length+
            ' waterfall settings; no terrain changes.');
        refreshWindow();
        return {ok:true,message:statusText,activeTestName:riverActiveTestName};
    }catch(err){
        statusText="Could not load selection: "+String(err);
        addDiagnostic(statusText,true);refreshWindow();
        return {ok:false,error:statusText};
    }
}
function handleWaterWizardTestBridgeRequest(req){
    if(!req||typeof req.action!=='string')return {ok:false,error:'Invalid bridge request.'};
    if(req.action==='ping')return {ok:true,version:PLUGIN_VERSION,activeTestName:riverActiveTestName};
    if(req.action==='captureFixture'){
        var captured=captureRiverTestFixture();
        if(captured.ok&&req.name){
            riverActiveTestName=String(req.name);
            waterfallTestCaseProfile=JSON.parse(JSON.stringify(captured.fixture.waterfallSettings||[]));
            waterfallTestCaseActive=waterfallTestCaseProfile.length>0;
        }
        return captured;
    }
    if(req.action==='loadFixture')return loadRiverTestSelection(req.fixture,req.name);
    if(req.action==='saveLog')return riverSaveLogSnapshot();
    return {ok:false,error:'Unknown bridge action: '+req.action};
}
function pollWaterWizardTestBridge(){
    if(typeof context==='undefined'||!context||!context.sharedStorage)return;
    var req;
    try{req=context.sharedStorage.get(WATER_WIZARD_BRIDGE_REQ_KEY);}catch(e){return;}
    if(!req||!req.id||req.id===waterWizardLastBridgeReqId)return;
    waterWizardLastBridgeReqId=req.id;
    var res;
    try{res=handleWaterWizardTestBridgeRequest(req);}
    catch(err){res={ok:false,error:String(err)};}
    res.id=req.id;
    try{
        context.sharedStorage.set(WATER_WIZARD_BRIDGE_RES_KEY,res);
        context.sharedStorage.set(WATER_WIZARD_BRIDGE_REQ_KEY,null);
    }catch(e){addDiagnostic('Test bridge response failed: '+String(e),true);}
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
function riverStraightenRiverwalkStrokeV09125(points, modeOverride) {
    if (!points || points.length < 2) return points ? points.slice() : [];
    var mode = modeOverride !== undefined ? modeOverride : riverwalkStraightenMode;
    if (RIVERWALK_STRAIGHTEN_MODES.indexOf(mode) < 0) mode = 'medium';
    var dedup = [{ x: points[0].x, y: points[0].y }];
    for (var i = 1; i < points.length; i++) {
        var prev = dedup[dedup.length - 1];
        if (points[i].x !== prev.x || points[i].y !== prev.y) {
            dedup.push({ x: points[i].x, y: points[i].y });
        }
    }
    if (dedup.length < 2 || mode === 'off') return dedup;

    // Mode parameters (geometric progression from bold formal canals to light jitter cleanup):
    // - strong: formal straight canals & single 90-degree rectilinear elbows (original v0.9125 behavior).
    // - medium: balanced halfway step — long straight legs (~6-7 tiles on diagonals, max deviation ~5 tiles).
    // - low:    light straightening — cleans 1-tile jitter, hugs curves with shorter steps (max deviation ~2.5 tiles).
    var eps = mode === 'strong' ? 1.6 : (mode === 'medium' ? 1.35 : 1.05);
    var snapMaxOffset = mode === 'strong' ? 2 : (mode === 'medium' ? 2 : 1);
    var snapMinRatio = mode === 'strong' ? 3 : (mode === 'medium' ? 4 : 5);
    var maxElbowDev = mode === 'strong' ? Infinity : (mode === 'medium' ? 5.0 : 2.5);

    var keep = {};
    keep[0] = true;
    keep[dedup.length - 1] = true;
    var stack = [[0, dedup.length - 1]];
    while (stack.length > 0) {
        var seg = stack.pop();
        var sIdx = seg[0], eIdx = seg[1];
        if (eIdx - sIdx <= 1) continue;
        var a = dedup[sIdx], b = dedup[eIdx];
        var maxDist = -1, maxIdx = -1;
        for (var k = sIdx + 1; k < eIdx; k++) {
            var d = distancePointToSegment(dedup[k].x, dedup[k].y, a.x, a.y, b.x, b.y);
            if (d > maxDist) { maxDist = d; maxIdx = k; }
        }
        if (maxDist > eps && maxIdx >= 0) {
            keep[maxIdx] = true;
            stack.push([sIdx, maxIdx]);
            stack.push([maxIdx, eIdx]);
        }
    }
    var kpIndices = [];
    for (i = 0; i < dedup.length; i++) {
        if (keep[i]) kpIndices.push(i);
    }

    function elbowError(startPt, elbowPt, endPt, fromIdx, toIdx) {
        var total = 0;
        for (var idx = fromIdx; idx <= toIdx; idx++) {
            var pt = dedup[idx];
            var d1 = distancePointToSegment(pt.x, pt.y, startPt.x, startPt.y, elbowPt.x, elbowPt.y);
            var d2 = distancePointToSegment(pt.x, pt.y, elbowPt.x, elbowPt.y, endPt.x, endPt.y);
            var dm = d1 < d2 ? d1 : d2;
            total += dm * dm;
        }
        return total;
    }

    var ortho = [{ x: dedup[kpIndices[0]].x, y: dedup[kpIndices[0]].y }];
    for (i = 1; i < kpIndices.length; i++) {
        var cur = ortho[ortho.length - 1];
        var fromIdx = kpIndices[i - 1], toIdx = kpIndices[i];
        var target = dedup[toIdx];
        var dx = target.x - cur.x, dy = target.y - cur.y;
        if (dx === 0 && dy === 0) continue;
        var adx = Math.abs(dx), ady = Math.abs(dy);
        if (dx === 0 || dy === 0) {
            ortho.push({ x: target.x, y: target.y });
        } else if (snapMaxOffset > 0 && ady <= snapMaxOffset && adx >= ady * snapMinRatio) {
            // Nearly horizontal drag with slight wobble -> snap straight.
            ortho.push({ x: target.x, y: cur.y });
        } else if (snapMaxOffset > 0 && adx <= snapMaxOffset && ady >= adx * snapMinRatio) {
            // Nearly vertical drag with slight wobble -> snap straight.
            ortho.push({ x: cur.x, y: target.y });
        } else {
            // Genuine bend or diagonal -> single 90-degree elbow (Strong) or staircase steps (Medium/Low).
            var e1 = { x: target.x, y: cur.y };
            var e2 = { x: cur.x, y: target.y };
            var startHorizontal = elbowError(cur, e1, target, fromIdx, toIdx) <= elbowError(cur, e2, target, fromIdx, toIdx);
            var singleDev = (adx * ady) / Math.sqrt(dx * dx + dy * dy);
            var steps = maxElbowDev === Infinity ? 1 : Math.max(1, Math.ceil(singleDev / maxElbowDev));
            var prevStep = cur;
            for (var s = 1; s <= steps; s++) {
                var nx = (s === steps) ? target.x : Math.round(cur.x + dx * (s / steps));
                var ny = (s === steps) ? target.y : Math.round(cur.y + dy * (s / steps));
                if (nx === prevStep.x && ny === prevStep.y) continue;
                if (nx !== prevStep.x && ny !== prevStep.y) {
                    ortho.push(startHorizontal ? { x: nx, y: prevStep.y } : { x: prevStep.x, y: ny });
                }
                ortho.push({ x: nx, y: ny });
                prevStep = { x: nx, y: ny };
            }
        }
    }

    // Remove redundant collinear intermediate vertices.
    var clean = [ortho[0]];
    for (i = 1; i < ortho.length; i++) {
        var p = ortho[i];
        var last = clean[clean.length - 1];
        if (p.x === last.x && p.y === last.y) continue;
        if (clean.length >= 2) {
            var prev2 = clean[clean.length - 2];
            if ((prev2.x === last.x && last.x === p.x) || (prev2.y === last.y && last.y === p.y)) {
                clean[clean.length - 1] = p;
                continue;
            }
        }
        clean.push(p);
    }
    return clean;
}

function riverRasterizeRiverwalkTilesV09125(points, width, includeSlopes) {
    var vertices = riverStraightenRiverwalkStrokeV09125(points);
    var result = [];
    if (vertices.length < 2) return result;
    var size = getMapSize();
    var minBound = MAP_EDGE_MARGIN;
    var maxBoundX = size.x - MAP_EDGE_MARGIN - 1;
    var maxBoundY = size.y - MAP_EDGE_MARGIN - 1;
    var neg = Math.floor((width - 1) / 2);
    var pos = Math.floor(width / 2);
    var rows = [];
    var minY = size.y, maxY = -1, minX = size.x, maxX = -1;
    for (var i = 0; i < vertices.length - 1; i++) {
        var a = vertices[i], b = vertices[i + 1];
        var x1 = clamp(Math.min(a.x, b.x) - neg, minBound, maxBoundX);
        var x2 = clamp(Math.max(a.x, b.x) + pos, minBound, maxBoundX);
        var y1 = clamp(Math.min(a.y, b.y) - neg, minBound, maxBoundY);
        var y2 = clamp(Math.max(a.y, b.y) + pos, minBound, maxBoundY);
        if (y1 < minY) minY = y1;
        if (y2 > maxY) maxY = y2;
        if (x1 < minX) minX = x1;
        if (x2 > maxX) maxX = x2;
        for (var y = y1; y <= y2; y++) {
            var row = rows[y];
            if (!row) row = rows[y] = [];
            for (var x = x1; x <= x2; x++) row[x] = true;
        }
    }
    for (var ry = minY; ry <= maxY; ry++) {
        var rrow = rows[ry];
        if (!rrow) continue;
        for (var rx = minX; rx <= maxX; rx++) {
            if (!rrow[rx]) continue;
            var surface = getSurface(rx, ry);
            if (riverIsOwnedSurface(surface) && (includeSlopes || surface.slope === 0)) {
                result.push({ x: rx, y: ry });
            }
        }
    }
    return result;
}

function buildRiverTileList(widthOverride, includeSlopes) {
    var effectiveWidth=widthOverride===undefined?riverWidth:widthOverride;
    if (typeof selectedBankType !== "undefined" && selectedBankType === "riverwalk" &&
        riverwalkStraightenMode !== "off") {
        return riverRasterizeRiverwalkTilesV09125(riverPoints, effectiveWidth, includeSlopes);
    }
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
                surface.waterHeight = op.waterHeight > surface.baseHeight
                    ? riverWaterActionHeightToWorldZ(op.waterHeight) : 0;
                directCount++;
            } else {
                fallbackTiles.push(point);
            }
        } catch (err) {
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
                endX: (rawT < 0 || rawT > 1) ? ex : 0,
                endY: (rawT < 0 || rawT > 1) ? ey : 0
            };
        }
    }
    return best;
}


function getBankRaiseActionFromOriginalPath(tile) {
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

    if (dx === 0 && dy === 0) {
        var info = getNearestLineInfo(tile.x + 0.5, tile.y + 0.5, buildWorkingCentreline());
        dx = -(info.offsetX || 0);
        dy = -(info.offsetY || 0);
    }

    if (dx !== 0 && dy !== 0) {
        var corner;
        if (dx > 0 && dy > 0) corner = 0;       // path southeast -> raise northwest
        else if (dx < 0 && dy > 0) corner = 1;  // path southwest -> raise northeast
        else if (dx < 0 && dy < 0) corner = 2;  // path northwest -> raise southeast
        else corner = 3;                        // path northeast -> raise southwest
        return { selectionType: corner, kind: "corner" };
    }

    if (Math.abs(dx) >= Math.abs(dy)) {
        return { selectionType: dx > 0 ? 14 : 12, kind: "edge" };
    }
    return { selectionType: dy > 0 ? 11 : 13, kind: "edge" };
}

function buildRiverTerrainPlan(tiles, paintedBedExclusions, options) {
    var isRiverwalk = typeof selectedBankType !== "undefined" && selectedBankType === "riverwalk";
    if (isRiverwalk) {
        var rwRefHeight = null;
        for (var rwi = 0; rwi < tiles.length; rwi++) {
            var rwSurf = getSurface(tiles[rwi].x, tiles[rwi].y);
            if (!rwSurf) continue;
            if (rwSurf.slope !== 0) {
                return { error: "Riverwalk canal sections require completely flat, unsloped terrain across each riverbed section." };
            }
            if (rwRefHeight === null) rwRefHeight = rwSurf.baseHeight;
            if (rwSurf.baseHeight !== rwRefHeight) {
                return { error: "Riverwalk canal sections require each flat riverbed section to share one elevation." };
            }
        }
        if (rwRefHeight === null) return { error: "Could not determine the starting terrain height." };
        var rwBottom = rwRefHeight - riverDepth * 2;
        if (rwBottom < 2) {
            return { error: "The selected River Depth would lower the bottom below the game's minimum land height. Choose a shallower river or a higher starting area." };
        }
        var rwPlan = [];
        for (rwi = 0; rwi < tiles.length; rwi++) {
            rwPlan.push({ x: tiles[rwi].x, y: tiles[rwi].y, kind: "bottom", band: 0 });
        }
        return {
            plan: rwPlan,
            banks: [],
            referenceHeight: rwRefHeight,
            bottomBaseHeight: rwBottom,
            waterHeight: rwBottom + 2,
            slopeBands: 0,
            isRiverwalk: true
        };
    }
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

    var slopeBands = 0;
    var radius = riverWidth / 2;
    var extraBankRings = riverDepth;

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
        // Opposite-corner slopes (masks 5 and 10) are valid RCT2 valley\n        // shapes. Rejecting them disabled fast terrain construction for\n        // the entire river, even though the target is encodable.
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

    var bankLowerItems = [];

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

        var groupedCornerRects = buildRectGroups(passCornerOperations, function (op) {
            return [op.actionStep, op.selectionType, op.action, op.category, op.label].join("|");
        });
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

        remaining = nextRemaining;
        ringNumber++;
    }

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

// Optional surface-paint experiment. Object slots vary between parks: resolve the
// loaded terrain object by identifier, never by a hard-coded surface index.
// Only paints tiles constructed in this river section; existing cliff-face
// edge textures, water heights, slopes and unrelated map tiles are untouched.
function riverFindSandySurfaceIndexV09099() {
    if(typeof objectManager==='undefined'||!objectManager||
        typeof objectManager.getAllObjects!=='function')return null;
    var loaded=objectManager.getAllObjects('terrain_surface')||[];
    for(var i=0;i<loaded.length;i++){
        var obj=loaded[i];
        if(obj&&obj.identifier==='rct2.terrain_surface.sand'&&
            typeof obj.index==='number')return obj.index;
    }
    for(i=0;i<loaded.length;i++){
        obj=loaded[i];
        if(obj&&String(obj.name||'').toLowerCase()==='sand'&&
            typeof obj.index==='number')return obj.index;
    }
    return null;
}
// Decorative halo around a completed construction footprint. This does NOT
// change authorized terraforming, water placement, or the structural bank.
// Only dry, owned, surface-only neighbors qualify. A breadth-first expansion
// prevents crossing existing waterways and respects park/property boundaries.
function riverLandscapingExtrasV09108(bedTiles,bankTiles,joinMode){
    if(landscapingWidth<=0)return [];
    var tiles=(bedTiles||[]).concat(bankTiles||[]),seen={},frontier=[],extras=[];
    for(var i=0;i<tiles.length;i++){
        var p=tiles[i];
        if(!p||!Number.isInteger(p.x)||!Number.isInteger(p.y))continue;
        if(joinMode&&p.oldWater!==0)continue;
        var key=p.x+','+p.y;
        if(!seen[key]){seen[key]=true;frontier.push({x:p.x,y:p.y});}
    }
    for(var ring=1;ring<=landscapingWidth&&frontier.length;ring++){
        var next=[];
        for(i=0;i<frontier.length;i++){
            p=frontier[i];
            for(var dy=-1;dy<=1;dy++)for(var dx=-1;dx<=1;dx++){
                if(!dx&&!dy)continue;
                var x=p.x+dx,y=p.y+dy,key=x+','+y;
                if(seen[key])continue;
                seen[key]=true;
                var surface=getSurface(x,y);
                if(!surface||surface.waterHeight>0||!riverIsOwnedSurface(surface))continue;
                var tile=map.getTile(x,y);
                if(!tile||!tile.elements||tile.elements.length!==1||
                    tile.elements[0].type!=='surface')continue;
                next.push({x:x,y:y});
                extras.push({x:x,y:y,oldWater:0,landscapeOuter:true});
            }
        }
        frontier=next;
    }
    return extras;
}
function riverPaintSandyTerrainV09099(bedTiles,bankTiles,preexpanded) {
    if(!landscapingOptions.sandyShore)return {skipped:'option disabled'};
    if(typeof network!=='undefined'&&network.mode!=='none')
        return {skipped:'single-player experiment only'};
    var index=riverFindSandySurfaceIndexV09099();
    if(index===null)return {skipped:'Sand terrain surface is not loaded in this park'};
    var extras=preexpanded?[]:riverLandscapingExtrasV09108(bedTiles,bankTiles,false);
    var seen={},targets=[],i,tiles=(bedTiles||[]).concat(bankTiles||[],extras);
    // Preflight the complete set before changing any style.
    for(i=0;i<tiles.length;i++){
        var p=tiles[i];if(!p||!Number.isInteger(p.x)||!Number.isInteger(p.y))continue;
        var key=p.x+','+p.y;
        if(seen[key])continue;
        seen[key]=true;
        var surface=getSurface(p.x,p.y);
        if(!surface||!riverIsOwnedSurface(surface))continue;
        if(typeof surface.surfaceStyle!=='number')
            return {skipped:'surfaceStyle setter unavailable'};
        if(surface.surfaceStyle===index)continue;
        targets.push({x:p.x,y:p.y,previous:surface.surfaceStyle});
    }
    var painted=[];
    try{
        for(i=0;i<targets.length;i++){
            var item=targets[i],current=getSurface(item.x,item.y);
            if(!current||current.surfaceStyle!==item.previous)
                throw new Error('Terrain changed before painting at '+item.x+','+item.y);
            current.surfaceStyle=index;
            var readback=getSurface(item.x,item.y);
            if(!readback||readback.surfaceStyle!==index)
                throw new Error('Sand paint readback failed at '+item.x+','+item.y);
            painted.push(item);
        }
    }catch(error){
        var rollbackErrors=0;
        // Also attempt to restore the last tile if its setter mutated
        // before throwing. Never overwrite terrain geometry or water.
        for(var k=Math.min(i,targets.length-1);k>=0;k--){
            item=targets[k];
            try{var old=getSurface(item.x,item.y);
                if(old&&old.surfaceStyle===index)old.surfaceStyle=item.previous;
                if(!old||getSurface(item.x,item.y).surfaceStyle!==item.previous)
                    rollbackErrors++;
            }catch(restoreError){rollbackErrors++;}
        }
        return {error:String(error),rollbackErrors:rollbackErrors};
    }
    var edgeList=[],structList=[];
    for(i=0;i<tiles.length;i++){
        var tp=tiles[i];if(!tp||!Number.isInteger(tp.x)||!Number.isInteger(tp.y))continue;
        if(tp.landscapeOuter)edgeList.push({x:tp.x,y:tp.y});
        else structList.push({x:tp.x,y:tp.y});
    }
    if(typeof riverRecordTropicalEdgeV09123==='function')
        riverRecordTropicalEdgeV09123(edgeList,structList);
    return {painted:painted.length,alreadySand:tiles.length-targets.length,
        sandIndex:index};
}

// v0.9101: Style only the newly constructed (originally dry) water-join
// terrain/water cells, never existing lakes or the full authorized corridor.
// The same painter is used by ordinary river construction, but water joins
// use different constructors and must explicitly invoke it on success.
function riverPaintNewJoinTilesV09101(changes,waters) {
    if(landscapingOptions.pathwaysWalls&&typeof riverRecordPendingPathwayCoreV09127==='function'){
        var pwTiles=[];
        for(var pi=0;pi<(changes||[]).length;pi++)
            if(changes[pi]&&changes[pi].oldWater===0)pwTiles.push(changes[pi]);
        for(var wi=0;wi<(waters||[]).length;wi++)
            if(waters[wi]&&waters[wi].oldWater===0)pwTiles.push(waters[wi]);
        riverRecordPendingPathwayCoreV09127(pwTiles,[]);
    }
    if(landscapingOptions.lushVegetation)
        return riverPaintForestV09102(changes,waters,true);
    if(!landscapingOptions.sandyShore)return {skipped:'option disabled'};
    var selected=[],seen={};
    function add(item){
        if(!item||item.oldWater!==0)return;
        if(!Number.isInteger(item.x)||!Number.isInteger(item.y))return;
        var key=item.x+','+item.y;
        if(seen[key])return;
        seen[key]=true;selected.push({x:item.x,y:item.y});
    }
    var i;
    for(i=0;i<(changes||[]).length;i++)add(changes[i]);
    for(i=0;i<(waters||[]).length;i++)add(waters[i]);
    // Direct, terrace and hybrid joins also receive the selected dry halo.
    var extras=riverLandscapingExtrasV09108(changes,waters,true);
    return riverPaintSandyTerrainV09099(selected,extras,true);
}
function riverLogJoinedSandV09101(result,label){
    if(landscapingOptions.lushVegetation){riverLogForestV09102(result,label);return;}
    if(!landscapingOptions.sandyShore)return;
    if(result.error)addDiagnostic('SANDY SHORE '+label+': '+result.error+
        '; texture rollback errors='+result.rollbackErrors,true);
    else if(result.skipped)addDiagnostic('SANDY SHORE '+label+' skipped: '+result.skipped,true);
    else addDiagnostic('SANDY SHORE '+label+': painted '+result.painted+
        ' newly constructed river/shore tiles; pre-existing waterways unchanged.',false);
}

// v0.9102 - optional Forest river-bank painting. The option retains the
// historic 'lushVegetation' settings key so existing saved preferences work.
// A Forest river uses Dirt & Grass Clumps (underwater and up to two tiles
// ashore) and small deterministic 3/5-tile Rock patches along dry banks.
// This function changes only surfaceStyle, never height/water/edge/scenery.
function riverForestObjectIndexV09102(id){
    if(typeof objectManager==='undefined'||!objectManager||
        typeof objectManager.getAllObjects!=='function')return null;
    var objects=objectManager.getAllObjects('terrain_surface')||[];
    for(var i=0;i<objects.length;i++)
        if(objects[i]&&objects[i].identifier===id&&
            Number.isInteger(objects[i].index))return objects[i].index;
    return null;
}
function riverForestHashV09102(x,y,salt){
    var n=((x*73856093)^(y*19349663)^(salt*83492791))|0;
    n^=n>>>13;n=(n*1274126177)|0;n^=n>>>16;
    return n>>>0;
}
function riverPaintForestV09102(bedTiles,bankTiles,joinMode){
    if(!landscapingOptions.lushVegetation)return {skipped:'option disabled'};
    if(typeof network!=='undefined'&&network.mode!=='none')
        return {skipped:'single-player experiment only'};
    var grassIndex=riverForestObjectIndexV09102('rct2.terrain_surface.grass_clumps');
    var rockIndex=riverForestObjectIndexV09102('rct2.terrain_surface.rock');
    if(grassIndex===null||rockIndex===null)
        return {skipped:'Load both Dirt & Grass Clumps and Rock terrain surface objects in this park'};
    var core=(bedTiles||[]).concat(bankTiles||[]);
    var items=core.concat(riverLandscapingExtrasV09108(bedTiles,bankTiles,joinMode));
    var cells={},i,p,key,s;
    for(i=0;i<items.length;i++){
        p=items[i];if(!p||!Number.isInteger(p.x)||!Number.isInteger(p.y))continue;
        if(joinMode&&p.oldWater!==0)continue; // Do not repaint existing waterways.
        key=p.x+','+p.y;
        if(cells[key])continue;
        s=getSurface(p.x,p.y);
        if(!s||!riverIsOwnedSurface(s))continue;
        if(typeof s.surfaceStyle!=='number')return {skipped:'surfaceStyle unavailable'};
        cells[key]={x:p.x,y:p.y,wet:s.waterHeight>0,old:s.surfaceStyle,
            isBed:!joinMode&&i<(bedTiles||[]).length,dist:99,rock:false,
            outerOnly:!!p.landscapeOuter,landscapeOuter:!!p.landscapeOuter};
    }
    // Only the structural river (bed + banks) and any explicit Edge halo rings
    // from riverLandscapingExtrasV09108 are eligible. When Edge is 0, Forest
    // paints only the riverbed and sloped banks with zero spill onto outer land.
    var all=Object.keys(cells);
    // Include nearby water as a distance anchor, not a painting target.
    // In particular, pre-existing lake tiles may anchor a new dry bank.
    var dirs=[[1,0],[-1,0],[0,1],[0,-1]];
    var candidates=[];
    for(i=0;i<all.length;i++){
        p=cells[all[i]];
        if(p.wet||p.isBed){p.dist=0;continue;}
        for(var dy=-3;dy<=3;dy++)for(var dx=-3;dx<=3;dx++){
            var neighbour=getSurface(p.x+dx,p.y+dy);
            if(neighbour&&neighbour.waterHeight>0){
                var dist=Math.max(Math.abs(dx),Math.abs(dy));
                if(dist<p.dist)p.dist=dist;
            }
        }
        // Only the first two bank rings may contain rocky outcrops.
        // Outer bank rings and extra Edge halo rings receive Dirt & Grass Clumps only.
        if(p.dist<=2&&!p.outerOnly)candidates.push(p);
    }
    // Identify convex dry shoreline tips from actual WATER geometry.
    // A straight shoreline normally has only one water-facing cardinal
    // direction (even though its diagonal neighbors may also be wet).
    // A land wedge has water on two perpendicular sides, or water wrapping
    // around at least three sides; this also works at diagonal bends.
    var dry=[],tipSeeds=[],patches=0,rockCount=0,tipsPainted=0;
    var around=[[0,-1],[1,-1],[1,0],[1,1],[0,1],[-1,1],[-1,0],[-1,-1]];
    for(i=0;i<candidates.length;i++){
        p=candidates[i];
        var wetSides=0,wetAround=0,cardinalWet=[false,false,false,false];
        for(var d=0;d<4;d++){
            s=getSurface(p.x+dirs[d][0],p.y+dirs[d][1]);
            if(s&&s.waterHeight>0){wetSides++;cardinalWet[d]=true;}
        }
        for(d=0;d<8;d++){
            s=getSurface(p.x+around[d][0],p.y+around[d][1]);
            if(s&&s.waterHeight>0)wetAround++;
        }
        var adjacentWet=(cardinalWet[0]&&(cardinalWet[2]||cardinalWet[3]))||
            (cardinalWet[1]&&(cardinalWet[2]||cardinalWet[3]));
        // Opposite-side water (a narrow peninsula), perpendicular-facing
        // water (a convex bend), or a water-surrounded diagonal tip.
        p.isTip=p.dist===1&&((wetSides>=2&&wetAround>=3&&
            (adjacentWet||wetSides>=3))||(wetAround>=5&&wetSides>=1));
        p.wetSides=wetSides;
        p.rank=(p.isTip?250000000:0)+(wetSides>=2?100000000:0)+
            (p.dist===1?50000000:0)+
            (riverForestHashV09102(p.x,p.y,9)%40000000);
        if(p.isTip)tipSeeds.push(p);
        dry.push(p);
    }
    dry.sort(function(a,b){return b.rank-a.rank;});
    tipSeeds.sort(function(a,b){return b.rank-a.rank;});
    // Only roughly half of the detected protrusions get guaranteed rock.
    // Sort by stable spatial rank so the same park and route paint alike.
    // Explicitly reserve the other half for grassy shoreline: otherwise
    // the later random-patch pass could immediately repaint them as rock.
    var chosen={},tipQuota=Math.ceil(tipSeeds.length/2);
    for(i=0;i<tipSeeds.length;i++){
        p=tipSeeds[i];
        p.selectedTip=i<tipQuota;
        if(!p.selectedTip)chosen[p.x+','+p.y]=true;
    }
    var baselinePatches=Math.min(Math.floor(dry.length/3),
        Math.max(0,Math.floor(dry.length/28)));
    if(dry.length>=5&&baselinePatches<1)baselinePatches=1;
    // Keep the v0.9103 discretionary patch density (50% above v0.9102).
    // Protrusions are now selectively treated, never mandatory as a group.
    var maxPatches=Math.min(Math.floor(dry.length/3),
        Math.ceil(baselinePatches*1.5));
    function growPatch(seed,needed,protectTips){
        var group=[],seen={},queue=[seed],qi=0;
        while(qi<queue.length&&group.length<needed){
            var cur=queue[qi++],id=cur.x+','+cur.y;
            if(seen[id]||chosen[id])continue;
            seen[id]=true;
            if(cur.dist<1||cur.dist>2||cur.wet)continue;
            group.push(cur);
            var next=[];
            for(var d=0;d<4;d++){
                var nx=cur.x+dirs[d][0],ny=cur.y+dirs[d][1];
                var other=cells[nx+','+ny];
                if(other&&!other.wet&&other.dist>=1&&other.dist<=2)next.push(other);
            }
            next.sort(function(a,b){
                if(protectTips&&a.isTip!==b.isTip)return a.isTip?-1:1;
                return riverForestHashV09102(a.x,a.y,17)-
                    riverForestHashV09102(b.x,b.y,17);
            });
            for(d=0;d<next.length;d++)queue.push(next[d]);
        }
        return group.length===needed?group:null;
    }
    function paintPatch(group){
        for(var j=0;j<group.length;j++){
            var tile=group[j];
            tile.rock=true;
            chosen[tile.x+','+tile.y]=true;
            if(tile.isTip)tipsPainted++;
        }
        rockCount+=group.length;patches++;
        // Keep adjacent discretionary patches separate for a natural look.
        for(j=0;j<group.length;j++)for(var dy=-1;dy<=1;dy++)
            for(var dx=-1;dx<=1;dx++)
                if(!cells[(group[j].x+dx)+','+(group[j].y+dy)]||
                    !cells[(group[j].x+dx)+','+(group[j].y+dy)].isTip)
                    chosen[(group[j].x+dx)+','+(group[j].y+dy)]=true;
    }
    // Prefer only the selected half of protrusions. Leave the other half
    // grassy, even if they sit close to a discretionary rock outcrop.
    for(i=0;i<tipSeeds.length;i++){
        p=tipSeeds[i];
        if(!p.selectedTip||p.rock)continue;
        var tipSize=(riverForestHashV09102(p.x,p.y,13)&1)?3:5;
        var tipGroup=growPatch(p,tipSize,true);
        if(!tipGroup&&tipSize===5)tipGroup=growPatch(p,3,true);
        if(tipGroup)paintPatch(tipGroup);
    }
    // Secondary patches: random-looking, deterministic and 50% denser.
    for(i=0;i<dry.length&&patches<maxPatches;i++){
        p=dry[i];
        if(chosen[p.x+','+p.y])continue;
        var desired=(riverForestHashV09102(p.x,p.y,13)&1)?3:5;
        var group=growPatch(p,desired,false);
        if(group)paintPatch(group);
    }
    var edits=[],grassCount=0;
    for(i=0;i<all.length;i++){
        p=cells[all[i]];
        // Paint all structural river/bank tiles plus any requested Edge halo.
        // Only the first two water-facing bank rings may contain rock outcrops.
        var style=(p.outerOnly||p.dist>=3)?grassIndex:
            (p.rock?rockIndex:grassIndex);
        if(style===p.old)continue;
        edits.push({x:p.x,y:p.y,old:p.old,style:style});
    }
    // One texture transaction, with verified rollback if any setter fails.
    var written=[],failure=null;
    try{
        for(i=0;i<edits.length;i++){
            p=edits[i];s=getSurface(p.x,p.y);
            if(!s||s.surfaceStyle!==p.old)throw Error('Stale surface at '+p.x+','+p.y);
            written.push(p);s.surfaceStyle=p.style;
            if(getSurface(p.x,p.y).surfaceStyle!==p.style)
                throw Error('Readback mismatch at '+p.x+','+p.y);
        }
    }catch(e){failure=String(e);}
    if(failure){
        var rollbackErrors=0;
        for(i=written.length-1;i>=0;i--){
            p=written[i];
            try{s=getSurface(p.x,p.y);if(!s)throw Error('Missing surface');
                s.surfaceStyle=p.old;if(s.surfaceStyle!==p.old)throw Error('Restore mismatch');
            }catch(err){rollbackErrors++;}
        }
        return {error:failure,rollbackErrors:rollbackErrors};
    }
    for(i=0;i<all.length;i++){
        p=cells[all[i]];
        if(!p.rock)grassCount++;
    }
    var forestEdgeList=[],forestStructList=[];
    for(i=0;i<all.length;i++){
        p=cells[all[i]];
        if(p.landscapeOuter&&!p.rock)forestEdgeList.push({x:p.x,y:p.y});
        else forestStructList.push({x:p.x,y:p.y});
    }
    if(typeof riverRecordForestEdgeV09141==='function')
        riverRecordForestEdgeV09141(forestEdgeList,forestStructList);
    return {painted:edits.length,grass:grassCount,rock:rockCount,
        patches:patches,tips:tipSeeds.length,tipsSelected:tipQuota,
        tipsPainted:tipsPainted,grassIndex:grassIndex,rockIndex:rockIndex};
}
function riverLogForestV09102(result,label){
    if(!landscapingOptions.lushVegetation)return;
    if(result.error)addDiagnostic('FOREST '+label+': '+result.error+
        '; texture rollback errors='+result.rollbackErrors,true);
    else if(result.skipped)addDiagnostic('FOREST '+label+' skipped: '+result.skipped,true);
    else addDiagnostic('FOREST '+label+': painted '+result.painted+
        ' tile textures ('+result.grass+' dirt-and-grass, '+result.rock+
        ' rock tiles in '+result.patches+' patches); no terrain/water changes.',false);
}

// v0.9123 — Tropical Beach palm tree detection and clustered placement within the landscaping Edge.
// Uses OpenRCT2's SmallSceneryFlag::isTree (bit 28) to reject non-tree cabana/wall pieces,
// prefers Fidwell/DKSO palms when loaded (RWR-14c), places clusters of 1, 3, or 5 adjacent tiles
// with random 4-way rotation, and respects Low (1/15), Medium (1/10), High (1/5) density.
var SMALL_SCENERY_FLAG_FULL_TILE = 1;
var SMALL_SCENERY_FLAG_REQUIRES_FLAT = 4;
var SMALL_SCENERY_FLAG_IS_TREE = 1 << 28;
var TROPICAL_PALM_LEAF_COLOURS = [13, 15, 16]; // Moss Green, Olive Green, Dark Olive Green
var TROPICAL_PALM_TRUNK_COLOURS = [23, 24];    // Saturated Brown, Dark Brown
var TROPICAL_PALM_TERTIARY_COLOUR = 16;        // Dark Olive Green
var riverPendingTropicalEdgeV09123 = {};
var riverPendingTropicalStructuralV09123 = {};
var riverPendingForestEdgeV09141 = {};
var riverPendingForestStructuralV09141 = {};

function riverResetPendingTropicalEdgeV09123() {
    riverPendingTropicalEdgeV09123 = {};
    riverPendingTropicalStructuralV09123 = {};
}
function riverResetPendingForestEdgeV09141() {
    riverPendingForestEdgeV09141 = {};
    riverPendingForestStructuralV09141 = {};
}
function riverRecordPendingEdgeMapV09141(edgeMap, structuralMap, edgeTiles, structuralTiles) {
    var i, p, sf, ek;
    for (i = 0; i < (edgeTiles || []).length; i++) {
        p = edgeTiles[i];
        if (p && Number.isInteger(p.x) && Number.isInteger(p.y)) {
            ek = p.x + ',' + p.y;
            if (!edgeMap[ek]) {
                sf = typeof getSurface === 'function' ? getSurface(p.x, p.y) : null;
                edgeMap[ek] = {
                    x: p.x,
                    y: p.y,
                    origBase: sf ? sf.baseHeight : null,
                    origSlope: sf ? sf.slope : null
                };
            }
        }
    }
    for (i = 0; i < (structuralTiles || []).length; i++) {
        p = structuralTiles[i];
        if (p && Number.isInteger(p.x) && Number.isInteger(p.y))
            structuralMap[p.x + ',' + p.y] = true;
    }
}
function riverRecordTropicalEdgeV09123(edgeTiles, structuralTiles) {
    riverRecordPendingEdgeMapV09141(riverPendingTropicalEdgeV09123, riverPendingTropicalStructuralV09123, edgeTiles, structuralTiles);
}
function riverRecordForestEdgeV09141(edgeTiles, structuralTiles) {
    riverRecordPendingEdgeMapV09141(riverPendingForestEdgeV09141, riverPendingForestStructuralV09141, edgeTiles, structuralTiles);
}
function riverIsKnownPalmSceneryV09123(obj) {
    if (!obj) return false;
    var flags = obj.flags;
    if (typeof flags === 'number') {
        if ((flags & SMALL_SCENERY_FLAG_IS_TREE) === 0) return false;
    } else {
        var nm = String(obj.name || '').toLowerCase();
        if (/\b(porch|roof|wall|top|cabana|fence|floor|window|sign|arch|pillar)\b/.test(nm)) return false;
    }
    var id = String(obj.identifier || '').toLowerCase();
    var legacy = String(obj.legacyIdentifier || '').trim().toUpperCase();
    var name = String(obj.name || '').toLowerCase();
    if (/\.scenery_small\.(th1|th2|tpm|tpm_remap|sbh3plm1|sbh3plm2|sbh3plm3)$/.test(id)) return true;
    if (legacy === 'GWTRH1' || legacy === 'GWTRH2' || legacy === 'GWTRPM') return true;
    if (/\bpalm\b|\bcoconut\b/.test(name)) return true;
    return false;
}
function riverFindPalmTreeObjectsV09123() {
    if (typeof objectManager === 'undefined' || !objectManager ||
        typeof objectManager.getAllObjects !== 'function') return [];
    var all;
    try { all = objectManager.getAllObjects('small_scenery') || []; }
    catch (e) { return []; }
    var preferred = [], stock = [];
    for (var i = 0; i < all.length; i++) {
        var o = all[i];
        if (!riverIsKnownPalmSceneryV09123(o)) continue;
        var idx = typeof o.index === 'number' ? o.index : i;
        var flags = typeof o.flags === 'number' ? o.flags : SMALL_SCENERY_FLAG_FULL_TILE;
        var id = String(o.identifier || '');
        var entry = {
            index: idx,
            identifier: id,
            name: String(o.name || id),
            fullTile: (flags & SMALL_SCENERY_FLAG_FULL_TILE) !== 0,
            requiresFlat: (flags & SMALL_SCENERY_FLAG_REQUIRES_FLAT) !== 0
        };
        if (/^(rct2|rct2ww|rct2tt)\./i.test(id)) stock.push(entry);
        else preferred.push(entry);
    }
    return preferred.length ? preferred : stock;
}

function riverIsTreeSceneryV09140(obj) {
    if (!obj) return false;
    var flags = obj.flags;
    if (typeof flags === 'number') {
        return (flags & SMALL_SCENERY_FLAG_IS_TREE) !== 0;
    }
    var name = String(obj.name || '').toLowerCase();
    if (/\b(porch|roof|wall|top|cabana|fence|floor|window|sign|arch|pillar)\b/.test(name)) return false;
    if (riverIsKnownPalmSceneryV09123(obj)) return true;
    return /\b(tree|palm|coconut|pine|oak|cedar|cypress|fir|maple|birch|willow|poplar|elm|larch|juniper|yew|redwood|bamboo|cactus|bush|shrub)\b/.test(name);
}

function riverGetAvailableTreesV09140(mode) {
    if (typeof objectManager === 'undefined' || !objectManager ||
        typeof objectManager.getAllObjects !== 'function') return [];
    var all;
    try { all = objectManager.getAllObjects('small_scenery') || []; }
    catch (e) { return []; }
    var customPalms = [], stockPalms = [], customOther = [], stockOther = [];
    for (var i = 0; i < all.length; i++) {
        var o = all[i];
        if (!riverIsTreeSceneryV09140(o)) continue;
        var idx = typeof o.index === 'number' ? o.index : i;
        var flags = typeof o.flags === 'number' ? o.flags : SMALL_SCENERY_FLAG_FULL_TILE;
        var id = String(o.identifier || '');
        var rawName = String(o.name || '').trim();
        var displayName = rawName;
        if (!displayName) {
            var tail = id.split('.').pop() || ('Tree ' + i);
            displayName = tail.replace(/_/g, ' ').replace(/\b\w/g, function (c) { return c.toUpperCase(); });
        }
        var isPalm = riverIsKnownPalmSceneryV09123(o);
        var isStock = /^(rct1|rct1aa|rct1ll|rct2|rct2ww|rct2tt)\./i.test(id);
        var entry = {
            index: idx,
            identifier: id,
            name: displayName,
            baseImageId: typeof o.baseImageId === 'number' ? o.baseImageId : null,
            numImages: typeof o.numImages === 'number' ? o.numImages : 1,
            fullTile: (flags & SMALL_SCENERY_FLAG_FULL_TILE) !== 0,
            requiresFlat: (flags & SMALL_SCENERY_FLAG_REQUIRES_FLAT) !== 0,
            isPalm: isPalm
        };
        if (isPalm && !isStock) customPalms.push(entry);
        else if (isPalm) stockPalms.push(entry);
        else if (!isStock) customOther.push(entry);
        else stockOther.push(entry);
    }
    if (mode === 'forest') {
        return customOther.concat(stockOther, customPalms, stockPalms);
    }
    return customPalms.concat(stockPalms, customOther, stockOther);
}

function riverResolveSelectedTreesV09141(mode) {
    var available = riverGetAvailableTreesV09140(mode);
    var selectedList = mode === 'forest' ? selectedForestTrees : selectedTropicalTrees;
    if (!available.length || !selectedList.length) return [];
    var byId = {};
    for (var i = 0; i < available.length; i++) {
        byId[available[i].identifier.toLowerCase()] = available[i];
    }
    var resolved = [];
    for (var j = 0; j < selectedList.length && resolved.length < TROPICAL_TREE_MAX_SLOTS; j++) {
        var cfg = selectedList[j];
        if (!cfg || !cfg.id) continue;
        var tree = byId[String(cfg.id).toLowerCase()];
        if (tree) {
            resolved.push({ tree: tree, config: cfg, configIndex: j });
        }
    }
    return resolved;
}

function riverResolveSelectedTropicalTreesV09140() {
    return riverResolveSelectedTreesV09141('tropical');
}
function riverShuffleArrayV09123(arr, rng) {
    for (var i = arr.length - 1; i > 0; i--) {
        var j = Math.floor(rng() * (i + 1));
        var tmp = arr[i]; arr[i] = arr[j]; arr[j] = tmp;
    }
    return arr;
}
function riverMaxCollinearCountV09123(group) {
    if (!group || group.length <= 1) return group ? group.length : 0;
    var xs = {}, ys = {}, d1 = {}, d2 = {}, best = 1;
    for (var i = 0; i < group.length; i++) {
        var x = group[i].x, y = group[i].y;
        xs[x] = (xs[x] || 0) + 1;
        ys[y] = (ys[y] || 0) + 1;
        d1[x - y] = (d1[x - y] || 0) + 1;
        d2[x + y] = (d2[x + y] || 0) + 1;
        if (xs[x] > best) best = xs[x];
        if (ys[y] > best) best = ys[y];
        if (d1[x - y] > best) best = d1[x - y];
        if (d2[x + y] > best) best = d2[x + y];
    }
    return best;
}
function riverIsValidPalmClusterV09123(group) {
    if (!group) return false;
    if (group.length === 1) return true;
    if (group.length === 3) return riverMaxCollinearCountV09123(group) <= 2;
    if (group.length === 5) return riverMaxCollinearCountV09123(group) <= 3;
    return false;
}
function riverPlanTropicalPalmsV09123(edgeTiles, palms, density, rngFn, mode) {
    var rng = typeof rngFn === 'function' ? rngFn : Math.random;
    var tilesPerTree = typeof riverGetTilesPerTreeV09141 === 'function'
        ? riverGetTilesPerTreeV09141(density, mode)
        : (LANDSCAPING_DENSITY_TILES_PER_TREE[density] || 10);
    if (!palms || !palms.length || !edgeTiles || !edgeTiles.length) {
        return { placements: [], clusters: [], eligibleCount: (edgeTiles || []).length, targetCount: 0, tilesPerTree: tilesPerTree };
    }
    var eligibleMap = {}, eligible = [], i, p, k;
    for (i = 0; i < edgeTiles.length; i++) {
        p = edgeTiles[i];
        if (!p || !Number.isInteger(p.x) || !Number.isInteger(p.y)) continue;
        k = p.x + ',' + p.y;
        if (eligibleMap[k]) continue;
        eligibleMap[k] = { x: p.x, y: p.y, slope: p.slope || 0 };
        eligible.push(eligibleMap[k]);
    }
    var targetCount = Math.round(eligible.length / tilesPerTree);
    if (targetCount === 0 && eligible.length >= Math.ceil(tilesPerTree / 2)) targetCount = 1;
    if (targetCount <= 0) {
        return { placements: [], clusters: [], eligibleCount: eligible.length, targetCount: 0, tilesPerTree: tilesPerTree };
    }
    var used = {}, placements = [], clusters = [];
    var dirs4 = [[1, 0], [-1, 0], [0, 1], [0, -1]];
    var dirs8 = [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [1, -1], [-1, 1], [-1, -1]];
    function touchesUsed(x, y) {
        for (var d = 0; d < dirs8.length; d++) {
            if (used[(x + dirs8[d][0]) + ',' + (y + dirs8[d][1])]) return true;
        }
        return false;
    }
    function areAdjacent(a, b) {
        return Math.max(Math.abs(a.x - b.x), Math.abs(a.y - b.y)) <= 1;
    }
    function pickValidSubset3(group) {
        if (group.length < 3) return null;
        if (riverIsValidPalmClusterV09123(group.slice(0, 3))) return group.slice(0, 3);
        for (var a = 0; a < group.length; a++) {
            for (var b = a + 1; b < group.length; b++) {
                for (var c = b + 1; c < group.length; c++) {
                    var sub = [group[a], group[b], group[c]];
                    if (!riverIsValidPalmClusterV09123(sub)) continue;
                    var adjAB = areAdjacent(sub[0], sub[1]), adjAC = areAdjacent(sub[0], sub[2]), adjBC = areAdjacent(sub[1], sub[2]);
                    if ((adjAB && (adjAC || adjBC)) || (adjAC && adjBC)) return sub;
                }
            }
        }
        return null;
    }
    function growCluster(seed, desiredSize, respectSpacing) {
        var group = [seed], inGroup = {};
        inGroup[seed.x + ',' + seed.y] = true;
        var maxLine = desiredSize === 3 ? 2 : 3;
        while (group.length < desiredSize) {
            var prefCard = [], prefDiag = [], okCard = [], okDiag = [], seenC = {};
            for (var g = 0; g < group.length; g++) {
                var cur = group[g];
                for (var d = 0; d < dirs8.length; d++) {
                    var nx = cur.x + dirs8[d][0], ny = cur.y + dirs8[d][1], nk = nx + ',' + ny;
                    if (inGroup[nk] || used[nk] || seenC[nk] || !eligibleMap[nk]) continue;
                    if (respectSpacing && touchesUsed(nx, ny)) continue;
                    seenC[nk] = true;
                    var cand = eligibleMap[nk];
                    var lineAfter = riverMaxCollinearCountV09123(group.concat([cand]));
                    if (lineAfter > maxLine) continue;
                    var isCard = d < dirs4.length;
                    // When picking the 3rd tile for a 5-cluster, prefer bending immediately so
                    // even a fallback to 3 is already non-linear.
                    var preferred = (group.length === 2 && lineAfter <= 2);
                    if (preferred) {
                        if (isCard) prefCard.push(cand); else prefDiag.push(cand);
                    } else {
                        if (isCard) okCard.push(cand); else okDiag.push(cand);
                    }
                }
            }
            var pool = prefCard.length ? prefCard
                : (okCard.length ? okCard
                : (prefDiag.length ? prefDiag : okDiag));
            if (!pool.length) break;
            var pick = pool[Math.floor(rng() * pool.length)];
            group.push(pick);
            inGroup[pick.x + ',' + pick.y] = true;
        }
        if (group.length === 5 && riverIsValidPalmClusterV09123(group)) return group;
        var sub3 = pickValidSubset3(group);
        if (sub3) return sub3;
        return [seed];
    }
    for (var pass = 0; pass < 2 && placements.length < targetCount; pass++) {
        var respectSpacing = (pass === 0);
        var order = riverShuffleArrayV09123(eligible.slice(), rng);
        for (i = 0; i < order.length && placements.length < targetCount; i++) {
            var seed = order[i], sk = seed.x + ',' + seed.y;
            if (used[sk]) continue;
            if (respectSpacing && touchesUsed(seed.x, seed.y)) continue;
            var remaining = targetCount - placements.length;
            var sizeChoices = remaining >= 5 ? [1, 3, 5] : (remaining >= 3 ? [1, 3] : [1]);
            var desired = sizeChoices[Math.floor(rng() * sizeChoices.length)];
            var group = growCluster(seed, desired, respectSpacing);
            clusters.push(group.length);
            for (var gi = 0; gi < group.length; gi++) {
                var cell = group[gi];
                used[cell.x + ',' + cell.y] = true;
                var usablePalms = cell.slope !== 0
                    ? palms.filter(function (pm) { return !pm.requiresFlat; })
                    : palms;
                if (!usablePalms.length) usablePalms = palms;
                var palm = usablePalms[Math.floor(rng() * usablePalms.length)];
                var useCustomColours = !!palm.useCustomColours;
                placements.push({
                    x: cell.x,
                    y: cell.y,
                    objectIndex: palm.index,
                    identifier: palm.identifier,
                    direction: Math.floor(rng() * 4),
                    quadrant: palm.fullTile ? 0 : Math.floor(rng() * 4),
                    primaryColour: useCustomColours
                        ? palm.primaryColour
                        : TROPICAL_PALM_LEAF_COLOURS[Math.floor(rng() * TROPICAL_PALM_LEAF_COLOURS.length)],
                    secondaryColour: useCustomColours
                        ? palm.secondaryColour
                        : TROPICAL_PALM_TRUNK_COLOURS[Math.floor(rng() * TROPICAL_PALM_TRUNK_COLOURS.length)],
                    tertiaryColour: useCustomColours
                        ? palm.tertiaryColour
                        : TROPICAL_PALM_TERTIARY_COLOUR
                });
            }
        }
    }
    return {
        placements: placements,
        clusters: clusters,
        eligibleCount: eligible.length,
        targetCount: targetCount,
        tilesPerTree: tilesPerTree
    };
}
function riverFlushEdgeTreesV09141(mode, pendingMap, structural, label) {
    var pendingKeys = Object.keys(pendingMap || {});
    var enabled = mode === 'forest' ? !!landscapingOptions.lushVegetation : !!landscapingOptions.sandyShore;
    if (!enabled || landscapingWidth <= 0 || !pendingKeys.length) return;
    if (typeof network !== 'undefined' && network.mode !== 'none') return;
    var meta = typeof getTreeStyleMetaV09141 === 'function'
        ? getTreeStyleMetaV09141(mode)
        : {
            diagPrefix: mode === 'forest' ? 'FOREST TREES' : 'TROPICAL BEACH PALMS',
            noTreesTitle: mode === 'forest' ? 'No Forest Trees Selected' : 'No Beach Trees Selected',
            noTreesStatus: mode === 'forest'
                ? 'No forest trees selected; forest shore built without trees.'
                : 'No beach trees selected; sandy shore built without trees.',
            noTreesBody: mode === 'forest'
                ? 'Forest shore was built without trees. Click a tree slot under River Style to choose 1-5 trees.'
                : 'Sandy shore was built without trees. Click a tree slot under River Style to choose 1-5 trees.'
        };
    var resolvedTrees = riverResolveSelectedTreesV09141(mode);
    if (!resolvedTrees.length) {
        addDiagnostic(meta.diagPrefix + ' ' + label + ' skipped: no trees selected (0/' + TROPICAL_TREE_MAX_SLOTS + ').', false);
        statusText = meta.noTreesStatus;
        if (typeof refreshWindow === 'function') refreshWindow();
        if (typeof ui !== 'undefined' && ui && typeof ui.showError === 'function') {
            ui.showError(meta.noTreesTitle, meta.noTreesBody);
        }
        return 'no_trees';
    }
    var trees = [];
    for (var ri = 0; ri < resolvedTrees.length; ri++) {
        var rItem = resolvedTrees[ri];
        trees.push({
            index: rItem.tree.index,
            identifier: rItem.tree.identifier,
            name: rItem.tree.name,
            fullTile: rItem.tree.fullTile,
            requiresFlat: rItem.tree.requiresFlat,
            useCustomColours: true,
            primaryColour: rItem.config.primaryColour,
            secondaryColour: rItem.config.secondaryColour,
            tertiaryColour: rItem.config.tertiaryColour
        });
    }
    var eligible = [];
    for (var i = 0; i < pendingKeys.length; i++) {
        var k = pendingKeys[i];
        if (structural && structural[k]) continue;
        var p = pendingMap[k];
        var sf = getSurface(p.x, p.y);
        if (!sf || sf.waterHeight > 0 || !riverIsOwnedSurface(sf)) continue;
        // Skip any Edge tile whose terrain was reshaped after river painting (e.g., by waterfall construction).
        if (p.origBase !== null && p.origBase !== undefined &&
            (sf.baseHeight !== p.origBase || sf.slope !== p.origSlope)) continue;
        var tile = map.getTile(p.x, p.y);
        if (!tile || !tile.elements || tile.elements.length !== 1 || tile.elements[0].type !== 'surface') continue;
        eligible.push({ x: p.x, y: p.y, slope: sf.slope });
    }
    var plan = riverPlanTropicalPalmsV09123(eligible, trees, landscapingDensity, null, mode);
    if (!plan.placements.length) {
        addDiagnostic(meta.diagPrefix + ' ' + label + ': 0 trees planned across ' + plan.eligibleCount +
            ' eligible edge tiles (density=' + landscapingDensity + ' 1/' + plan.tilesPerTree + ').', false);
        return;
    }
    if (typeof context === 'undefined' || !context ||
        typeof context.queryAction !== 'function' || typeof context.executeAction !== 'function') {
        return;
    }
    var jobs = plan.placements;
    var clusterCounts = { 1: 0, 3: 0, 5: 0 };
    for (i = 0; i < plan.clusters.length; i++) {
        clusterCounts[plan.clusters[i]] = (clusterCounts[plan.clusters[i]] || 0) + 1;
    }
    riverRunQueuedActionsV09129(jobs, 'smallsceneryplace', function (job) {
        return {
            x: job.x * TILE_SIZE,
            y: job.y * TILE_SIZE,
            z: 0,
            direction: job.direction,
            object: job.objectIndex,
            quadrant: job.quadrant,
            primaryColour: job.primaryColour,
            secondaryColour: job.secondaryColour,
            tertiaryColour: job.tertiaryColour
        };
    }, null, function (res) {
        addDiagnostic(meta.diagPrefix + ' ' + label + ': placed ' + res.placed + '/' + res.total +
            ' trees across ' + plan.eligibleCount + ' edge tiles (density=' + landscapingDensity +
            ' 1/' + plan.tilesPerTree + ', clusters=[1:' + clusterCounts[1] + ', 3:' + clusterCounts[3] +
            ', 5:' + clusterCounts[5] + '], objects=' + trees.length + ', failed=' + res.failed +
            (res.firstError ? (' [' + res.firstError + ']') : '') + ').', false);
    });
}
function riverFlushTropicalPalmsV09123(label) {
    var structural = riverPendingTropicalStructuralV09123;
    var pendingMap = riverPendingTropicalEdgeV09123;
    riverResetPendingTropicalEdgeV09123();
    return riverFlushEdgeTreesV09141('tropical', pendingMap, structural, label);
}
function riverFlushForestTreesV09141(label) {
    var structural = riverPendingForestStructuralV09141;
    var pendingMap = riverPendingForestEdgeV09141;
    riverResetPendingForestEdgeV09141();
    return riverFlushEdgeTreesV09141('forest', pendingMap, structural, label);
}
function riverPromoteWaterfallRimEdgeV09141(wfBanks, wfBedKeys, priorStruct, structuralMap, recordFn, excludeSurfaceStyle) {
    var rimEdge = [];
    for (var i = 0; i < wfBanks.length; i++) {
        var b = wfBanks[i], bk = b.x + ',' + b.y;
        if (priorStruct[bk]) continue;
        var touchesWfBed = false;
        for (var dy = -1; dy <= 1 && !touchesWfBed; dy++) {
            for (var dx = -1; dx <= 1; dx++) {
                if (wfBedKeys[(b.x + dx) + ',' + (b.y + dy)]) {
                    touchesWfBed = true;
                    break;
                }
            }
        }
        if (touchesWfBed) continue;
        var sf = getSurface(b.x, b.y);
        if (!sf || sf.waterHeight > 0 || !riverIsOwnedSurface(sf)) continue;
        if (typeof excludeSurfaceStyle === 'number' && sf.surfaceStyle === excludeSurfaceStyle) continue;
        var tile = map.getTile(b.x, b.y);
        if (!tile || !tile.elements || tile.elements.length !== 1 || tile.elements[0].type !== 'surface') continue;
        delete structuralMap[bk];
        rimEdge.push({ x: b.x, y: b.y });
    }
    if (rimEdge.length) recordFn(rimEdge, []);
}
function riverPaintBuiltWaterfallsLandscapingV09141() {
    var isForest = !!(landscapingOptions && landscapingOptions.lushVegetation);
    var isBeach = !!(landscapingOptions && landscapingOptions.sandyShore);
    if (!isForest && !isBeach) return;
    if (typeof riverWaterfallCandidates === 'undefined' || !riverWaterfallCandidates || !riverWaterfallCandidates.length) return;
    if (typeof waterfallWizardSelections === 'undefined' || !waterfallWizardSelections) return;

    var wfBed = [], wfBedKeys = {}, wfBankRaw = [], wfBankRawKeys = {};
    function addBedPt(pt) {
        if (!pt || !Number.isInteger(pt.x) || !Number.isInteger(pt.y)) return;
        var k = pt.x + ',' + pt.y;
        if (wfBedKeys[k]) return;
        wfBedKeys[k] = true;
        wfBed.push({ x: pt.x, y: pt.y });
    }
    function addBankRawPt(pt) {
        if (!pt || !Number.isInteger(pt.x) || !Number.isInteger(pt.y)) return;
        var k = pt.x + ',' + pt.y;
        if (wfBankRawKeys[k]) return;
        wfBankRawKeys[k] = true;
        wfBankRaw.push({ x: pt.x, y: pt.y });
    }

    for (var i = 0; i < riverWaterfallCandidates.length; i++) {
        var st = waterfallWizardSelections[i];
        var c = riverWaterfallCandidates[i];
        if (!st || st.state !== 'built' || !c) continue;
        var j;
        if (Array.isArray(c.builtTilesV09141)) {
            for (j = 0; j < c.builtTilesV09141.length; j++) addBedPt(c.builtTilesV09141[j]);
        }
        if (c.stepPlan && Array.isArray(c.stepPlan.allTiles)) {
            for (j = 0; j < c.stepPlan.allTiles.length; j++) addBedPt(c.stepPlan.allTiles[j]);
        }
        if (c.stepPlan && Array.isArray(c.stepPlan.rows)) {
            for (j = 0; j < c.stepPlan.rows.length; j++) {
                var rowTiles = c.stepPlan.rows[j] && c.stepPlan.rows[j].tiles;
                if (Array.isArray(rowTiles)) {
                    for (var rj = 0; rj < rowTiles.length; rj++) addBedPt(rowTiles[rj]);
                }
            }
        }
        if (Array.isArray(c.tiles)) {
            for (j = 0; j < c.tiles.length; j++) {
                var ct = c.tiles[j];
                var csf = (ct && Number.isInteger(ct.x) && Number.isInteger(ct.y)) ? getSurface(ct.x, ct.y) : null;
                if (csf && csf.waterHeight > 0) addBedPt(ct);
                else addBankRawPt(ct);
            }
        }
    }
    if (!wfBed.length) return;

    var bankReach = Math.max((typeof riverDepth === 'number' ? riverDepth : 2) + 1, 2);
    if (typeof waterfallGetAuthorizedFootprint === 'function') {
        var auth = waterfallGetAuthorizedFootprint() || {};
        for (var bi = 0; bi < wfBed.length; bi++) {
            var bp = wfBed[bi];
            for (var dy = -bankReach; dy <= bankReach; dy++) {
                for (var dx = -bankReach; dx <= bankReach; dx++) {
                    var ak = (bp.x + dx) + ',' + (bp.y + dy);
                    if (auth[ak]) addBankRawPt({ x: bp.x + dx, y: bp.y + dy });
                }
            }
        }
    }

    var wfBanks = [];
    for (var kIdx = 0; kIdx < wfBankRaw.length; kIdx++) {
        var bPt = wfBankRaw[kIdx], bKey = bPt.x + ',' + bPt.y;
        if (wfBedKeys[bKey]) continue;
        var bsf = getSurface(bPt.x, bPt.y);
        if (!bsf || bsf.waterHeight > 0) continue;
        wfBanks.push(bPt);
    }

    if (isForest) {
        var priorForestStruct = Object.assign({}, riverPendingForestStructuralV09141);
        var wfForestRes = riverPaintForestV09102(wfBed, wfBanks, false);
        riverLogForestV09102(wfForestRes, 'waterfalls');
        if (wfForestRes && !wfForestRes.error && !wfForestRes.skipped && landscapingWidth > 0) {
            riverPromoteWaterfallRimEdgeV09141(
                wfBanks, wfBedKeys, priorForestStruct, riverPendingForestStructuralV09141,
                riverRecordForestEdgeV09141, wfForestRes.rockIndex
            );
        }
    }
    if (isBeach) {
        var priorBeachStruct = Object.assign({}, riverPendingTropicalStructuralV09123);
        var wfSandRes = riverPaintSandyTerrainV09099(wfBed, wfBanks);
        if (wfSandRes.error) {
            addDiagnostic('SANDY SHORE waterfalls: ' + wfSandRes.error +
                '; texture rollback errors=' + wfSandRes.rollbackErrors, true);
        } else if (wfSandRes.skipped) {
            addDiagnostic('SANDY SHORE waterfalls skipped: ' + wfSandRes.skipped, true);
        } else if (wfSandRes.painted !== undefined) {
            addDiagnostic('SANDY SHORE waterfalls: painted ' + wfSandRes.painted +
                ' bed/bank tiles with loaded Sand surface index ' + wfSandRes.sandIndex +
                '; waterfall terrain, water and edge styles unchanged.', false);
        }
        if (wfSandRes && !wfSandRes.error && !wfSandRes.skipped && landscapingWidth > 0) {
            riverPromoteWaterfallRimEdgeV09141(
                wfBanks, wfBedKeys, priorBeachStruct, riverPendingTropicalStructuralV09123,
                riverRecordTropicalEdgeV09123, null
            );
        }
    }
}

function riverFindRetainingWallEdgeStyleV09125() {
    if (typeof objectManager === 'undefined' || !objectManager ||
        typeof objectManager.getAllObjects !== 'function') return null;
    var all;
    try { all = objectManager.getAllObjects('terrain_edge') || []; }
    catch (e) { return null; }
    var tier1 = null, tier2 = null, tier3 = null;
    for (var i = 0; i < all.length; i++) {
        var o = all[i];
        if (!o) continue;
        var id = String(o.identifier || '').toLowerCase();
        var name = String(o.name || '').toLowerCase();
        var idx = typeof o.index === 'number' ? o.index : i;
        if (/\bvoid\b|\bice\b/.test(id) || /\bvoid\b|\bice\b/.test(name)) continue;
        if (/\.brick$|brick/.test(id) || /\bbrick\b/.test(name)) {
            if (!tier1) tier1 = { index: idx, identifier: id, name: String(o.name || id) };
        } else if (/stone_grey|stone_brown|stone|masonry|ashlar|cobble|canal|retaining/.test(id) ||
            /\b(stone|masonry|ashlar|cobble|canal|wall)\b/.test(name)) {
            if (!tier2) tier2 = { index: idx, identifier: id, name: String(o.name || id) };
        } else if (/stucco|wood_red|wood_black|iron/.test(id) || /\b(stucco|wood|iron)\b/.test(name)) {
            if (!tier3) tier3 = { index: idx, identifier: id, name: String(o.name || id) };
        }
    }
    return tier1 || tier2 || tier3;
}

function riverGetAvailableCanalWallEdgesV09126() {
    if (typeof objectManager === 'undefined' || !objectManager ||
        typeof objectManager.getAllObjects !== 'function') return [];
    var all;
    try { all = objectManager.getAllObjects('terrain_edge') || []; }
    catch (e) { return []; }
    var list = [];
    for (var i = 0; i < all.length; i++) {
        var o = all[i];
        if (!o) continue;
        var id = String(o.identifier || '');
        var idLower = id.toLowerCase();
        var rawName = String(o.name || '').trim();
        var nameLower = rawName.toLowerCase();
        if (/\bvoid\b/.test(idLower) || /\bvoid\b/.test(nameLower)) continue;
        var displayName = rawName;
        if (!displayName) {
            var tail = id.split('.').pop() || ('Edge ' + i);
            displayName = tail.replace(/_/g, ' ').replace(/\b\w/g, function (c) { return c.toUpperCase(); });
        }
        list.push({
            index: typeof o.index === 'number' ? o.index : i,
            identifier: id,
            name: displayName,
            baseImageId: typeof o.baseImageId === 'number' ? o.baseImageId : null
        });
    }
    return list;
}

function riverResolveCanalWallEdgeV09126() {
    var available = riverGetAvailableCanalWallEdgesV09126();
    if (selectedCanalWallEdgeId) {
        var target = String(selectedCanalWallEdgeId).toLowerCase();
        for (var i = 0; i < available.length; i++) {
            if (available[i].identifier.toLowerCase() === target) {
                return available[i];
            }
        }
    }
    return riverFindRetainingWallEdgeStyleV09125();
}

function riverGetCanalWallDropdownStateV09126() {
    var edges = riverGetAvailableCanalWallEdgesV09126();
    if (!edges.length) {
        return { items: ['(No wall styles loaded)'], selectedIndex: 0, edges: [], active: null, disabled: true };
    }
    var active = riverResolveCanalWallEdgeV09126();
    var selectedIdx = 0;
    if (active) {
        for (var i = 0; i < edges.length; i++) {
            if (edges[i].index === active.index && edges[i].identifier === active.identifier) {
                selectedIdx = i;
                break;
            }
        }
    }
    var items = [];
    for (var j = 0; j < edges.length; j++) items.push(edges[j].name);
    return { items: items, selectedIndex: selectedIdx, edges: edges, active: edges[selectedIdx], disabled: false };
}

function riverGetPathSurfacePickerStateV09126() {
    var surfaces = riverGetAvailablePathSurfacesV09126();
    if (!surfaces.length) {
        return { items: ['(No paths loaded)'], selectedIndex: 0, surfaces: [], active: null, disabled: true };
    }
    var active = riverResolvePathSurfaceV09126();
    var selectedIdx = 0;
    if (active) {
        for (var i = 0; i < surfaces.length; i++) {
            if (surfaces[i].index === active.index && surfaces[i].identifier === active.identifier) {
                selectedIdx = i;
                break;
            }
        }
    }
    var items = [];
    for (var j = 0; j < surfaces.length; j++) items.push(surfaces[j].name);
    return { items: items, selectedIndex: selectedIdx, surfaces: surfaces, active: surfaces[selectedIdx], disabled: false };
}

function riverGetAvailablePathSurfacesV09126() {
    if (typeof objectManager === 'undefined' || !objectManager ||
        typeof objectManager.getAllObjects !== 'function') return [];
    var all;
    try { all = objectManager.getAllObjects('footpath_surface') || []; }
    catch (e) { return []; }
    var list = [];
    for (var i = 0; i < all.length; i++) {
        var o = all[i];
        if (!o) continue;
        // FootpathSurfaceObject flag bit 0 (1) marks queue-line paths; exclude queues and invisible paths.
        if (typeof o.flags === 'number' && (o.flags & 1) !== 0) continue;
        var id = String(o.identifier || '');
        var idLower = id.toLowerCase();
        var rawName = String(o.name || '').trim();
        var nameLower = rawName.toLowerCase();
        if (/queue|invisible/.test(idLower) || /\b(queue|invisible)\b/.test(nameLower)) continue;
        var displayName = rawName;
        if (!displayName) {
            var tail = id.split('.').pop() || ('Path ' + i);
            displayName = tail.replace(/_/g, ' ').replace(/\b\w/g, function (c) { return c.toUpperCase(); });
        }
        list.push({
            index: typeof o.index === 'number' ? o.index : i,
            identifier: id,
            name: displayName,
            baseImageId: typeof o.baseImageId === 'number' ? o.baseImageId : null
        });
    }
    return list;
}

function riverResolvePathSurfaceV09126() {
    var available = riverGetAvailablePathSurfacesV09126();
    if (!available.length) return null;
    if (selectedRiverwalkPathSurfaceId) {
        var target = String(selectedRiverwalkPathSurfaceId).toLowerCase();
        for (var i = 0; i < available.length; i++) {
            if (available[i].identifier.toLowerCase() === target) return available[i];
        }
    }
    var tier1 = null, tier2 = null;
    for (var j = 0; j < available.length; j++) {
        var s = available[j];
        var idL = s.identifier.toLowerCase(), nmL = s.name.toLowerCase();
        if (/tiles_grey|tiles_brown|crazy_paving|cobble|brick|stone|paving|paver|slate/.test(idL) ||
            /\b(tile|tiles|paving|cobble|brick|stone|slate)\b/.test(nmL)) {
            if (!tier1) tier1 = s;
        } else if (/tarmac|road/.test(idL) || /\b(tarmac|road)\b/.test(nmL)) {
            if (!tier2) tier2 = s;
        }
    }
    return tier1 || tier2 || available[0];
}

var riverFencePreviewCacheV09128 = {};
var riverFenceColourSlotsCacheV09132 = {};

function riverClearFencePreviewCacheV09128() {
    if (typeof ui !== 'undefined' && ui && ui.imageManager && typeof ui.imageManager.free === 'function') {
        var keys = Object.keys(riverFencePreviewCacheV09128);
        for (var i = 0; i < keys.length; i++) {
            var entry = riverFencePreviewCacheV09128[keys[i]];
            if (entry && entry.range) {
                try { ui.imageManager.free(entry.range); } catch (err) { /* ignore free errors */ }
            }
        }
    }
    riverFencePreviewCacheV09128 = {};
    riverFenceColourSlotsCacheV09132 = {};
    if (typeof riverClearFurniturePreviewCacheV09139 === 'function') {
        riverClearFurniturePreviewCacheV09139();
    }
    if (typeof riverClearTreePreviewCacheV09140 === 'function') {
        riverClearTreePreviewCacheV09140();
    }
    if (typeof riverClearStaticPreviewCacheV09140 === 'function') {
        riverClearStaticPreviewCacheV09140();
    }
}

function riverDrawNonePreviewV09140(g, W, H) {
    g.colour = 0;
    var sz = typeof g.measureText === 'function' ? g.measureText('None') : { width: 26, height: 10 };
    g.text('{BLACK}None', Math.max(0, Math.floor((W - sz.width) / 2)), Math.max(0, Math.floor((H - sz.height) / 2)));
}

function riverDrawCenteredSpritePreviewV09140(g, imageId, W, H) {
    var info = typeof g.getImage === 'function' ? g.getImage(imageId) : null;
    if (info && info.width > 0 && info.height > 0 && info.offset) {
        var dx = Math.floor((W - info.width) / 2) - info.offset.x;
        // Anchor extra-tall sprites near the top so canopies / tall tops stay visible.
        var dy = info.height <= H
            ? (Math.floor((H - info.height) / 2) - info.offset.y)
            : (1 - info.offset.y);
        g.image(imageId, dx, dy);
    } else {
        g.image(imageId, Math.floor(W / 2), H - 6);
    }
}

var riverStaticPreviewCacheV09140 = {};

function riverClearStaticPreviewCacheV09140() {
    if (typeof ui !== 'undefined' && ui && ui.imageManager && typeof ui.imageManager.free === 'function') {
        var keys = Object.keys(riverStaticPreviewCacheV09140);
        for (var i = 0; i < keys.length; i++) {
            var entry = riverStaticPreviewCacheV09140[keys[i]];
            if (entry && entry.range) {
                try { ui.imageManager.free(entry.range); } catch (err) { /* ignore free errors */ }
            }
        }
    }
    riverStaticPreviewCacheV09140 = {};
}

function riverGetStaticSwatchPreviewImageIdV09140(item, cachePrefix, widthPx, heightPx) {
    if (!item || typeof item.baseImageId !== 'number') return null;
    var hasMgr = typeof ui !== 'undefined' && ui && ui.imageManager &&
        typeof ui.imageManager.allocate === 'function' &&
        typeof ui.imageManager.draw === 'function';
    if (!hasMgr) return item.baseImageId;
    var W = widthPx || SWATCH_CANVAS_W;
    var H = heightPx || SWATCH_CANVAS_H;
    var key = (cachePrefix || 'static') + ':' + item.baseImageId + ':' + W + 'x' + H;
    if (riverStaticPreviewCacheV09140[key]) {
        return riverStaticPreviewCacheV09140[key].id;
    }
    var range;
    try { range = ui.imageManager.allocate(1); } catch (err) { return item.baseImageId; }
    if (!range || typeof range.start !== 'number') return item.baseImageId;
    var imgId = range.start;
    try {
        ui.imageManager.draw(imgId, { width: W, height: H }, function (g) {
            g.fill = 0;
            g.clear();
            g.colour = undefined;
            riverDrawCenteredSpritePreviewV09140(g, item.baseImageId, W, H);
        });
    } catch (drawErr) {
        try { ui.imageManager.free(range); } catch (ignore) { /* ignore */ }
        return item.baseImageId;
    }
    riverStaticPreviewCacheV09140[key] = { id: imgId, range: range };
    return imgId;
}

// Inspects a wall/fence sprite's 8bpp palette pixels via ui.imageManager.getPixelData
// to detect Primary (243..254), Secondary (202..213), and Tertiary (46..57) remap slots,
// because OpenRCT2's WallObject API does not expose WallSceneryFlag directly.
function riverDetectFenceColourSlotsV09132(item) {
    if (!item || item.isNone || typeof item.baseImageId !== 'number') {
        return { primary: false, secondary: false, tertiary: false };
    }
    var cacheKey = String(item.baseImageId);
    if (riverFenceColourSlotsCacheV09132[cacheKey]) {
        return riverFenceColourSlotsCacheV09132[cacheKey];
    }
    var hasGetPixelData = typeof ui !== 'undefined' && ui && ui.imageManager &&
        typeof ui.imageManager.getPixelData === 'function';
    if (!hasGetPixelData) {
        return { primary: false, secondary: false, tertiary: false };
    }
    var hasP = false, hasS = false, hasT = false;
    function scanByte(b) {
        if (b >= 243 && b <= 254) hasP = true;
        else if (b >= 202 && b <= 213) hasS = true;
        else if (b >= 46 && b <= 57) hasT = true;
    }
    try {
        var maxScan = (typeof item.numImages === 'number' && item.numImages >= 2) ? 2 : 1;
        for (var off = 0; off < maxScan; off++) {
            var pd = ui.imageManager.getPixelData(item.baseImageId + off);
            if (!pd || !pd.data || !pd.data.length) continue;
            var data = pd.data;
            if (pd.type === 'raw') {
                for (var i = 0; i < data.length; i++) scanByte(data[i]);
            } else if (pd.type === 'rle') {
                var h = pd.height || 0;
                if (h <= 0 || data.length < h * 2) continue;
                for (var row = 0; row < h; row++) {
                    var pos = data[row * 2] | (data[row * 2 + 1] << 8);
                    var guard = 0;
                    while (pos + 1 < data.length && guard < 256) {
                        guard++;
                        var hdr = data[pos];
                        var len = hdr & 0x7F;
                        pos += 2;
                        for (var k = 0; k < len && pos < data.length; k++) {
                            scanByte(data[pos++]);
                        }
                        if ((hdr & 0x80) !== 0) break;
                    }
                }
            }
        }
    } catch (err) {
        return { primary: false, secondary: false, tertiary: false };
    }
    // Mirror OpenRCT2 Scenery.cpp colour hierarchy: Secondary requires Primary; Tertiary requires both.
    var slots = {
        primary: hasP,
        secondary: hasP && hasS,
        tertiary: hasP && hasS && hasT
    };
    riverFenceColourSlotsCacheV09132[cacheKey] = slots;
    return slots;
}

// Renders a centered 43x32 preview sprite via ui.imageManager so both "None" and
// negative-offset isometric wall/fence sprites fit cleanly inside 47x36 image buttons
// without ever toggling ButtonWidget between text and image union modes.
function riverGetFencePreviewImageIdV09128(item, widthPx, heightPx) {
    if (!item) return null;
    var hasMgr = typeof ui !== 'undefined' && ui && ui.imageManager &&
        typeof ui.imageManager.allocate === 'function' &&
        typeof ui.imageManager.draw === 'function';
    if (!hasMgr) {
        return (!item.isNone && typeof item.baseImageId === 'number') ? item.baseImageId : null;
    }
    var W = widthPx || SWATCH_CANVAS_W;
    var H = heightPx || SWATCH_CANVAS_H;
    var key = (item.isNone ? 'none' : ('wall:' + item.baseImageId)) + ':' + W + 'x' + H;
    var slots = item.isNone ? null : riverDetectFenceColourSlotsV09132(item);
    var colourSig = item.isNone
        ? 'none'
        : (slots.primary
            ? (riverwalkFencePrimaryColour + ',' + (slots.secondary ? riverwalkFenceSecondaryColour : '-') + ',' +
                (slots.tertiary ? riverwalkFenceTertiaryColour : '-'))
            : 'native');
    var cached = riverFencePreviewCacheV09128[key];
    if (cached && cached.colourSig === colourSig) {
        return cached.id;
    }
    if (!item.isNone && typeof item.baseImageId !== 'number') return null;
    var range = cached ? cached.range : null;
    var imgId = cached ? cached.id : null;
    if (!cached) {
        try { range = ui.imageManager.allocate(1); } catch (err) { return null; }
        if (!range || typeof range.start !== 'number') return null;
        imgId = range.start;
    }
    try {
        ui.imageManager.draw(imgId, { width: W, height: H }, function (g) {
            g.fill = 0;
            g.clear();
            if (item.isNone) {
                riverDrawNonePreviewV09140(g, W, H);
            } else {
                // Only apply colour remapping for detected colour slots so non-colorable walls render natively.
                g.colour = slots.primary ? riverwalkFencePrimaryColour : undefined;
                g.secondaryColour = slots.secondary ? riverwalkFenceSecondaryColour : undefined;
                g.tertiaryColour = slots.tertiary ? riverwalkFenceTertiaryColour : undefined;
                riverDrawCenteredSpritePreviewV09140(g, item.baseImageId, W, H);
            }
        });
    } catch (drawErr) {
        if (!cached) {
            try { ui.imageManager.free(range); } catch (ignore) { /* ignore */ }
        }
        return (!item.isNone && typeof item.baseImageId === 'number') ? item.baseImageId : null;
    }
    riverFencePreviewCacheV09128[key] = { id: imgId, range: range, colourSig: colourSig };
    return imgId;
}

function riverGetAvailableFencesV09128() {
    var noneItem = { index: -1, identifier: '', name: 'None', isNone: true, baseImageId: null };
    if (typeof objectManager === 'undefined' || !objectManager ||
        typeof objectManager.getAllObjects !== 'function') return [noneItem];
    var all;
    try { all = objectManager.getAllObjects('wall') || []; }
    catch (e) { return [noneItem]; }
    var fencesFirst = [], otherWalls = [];
    for (var i = 0; i < all.length; i++) {
        var o = all[i];
        if (!o) continue;
        var id = String(o.identifier || '');
        var idL = id.toLowerCase();
        var rawName = String(o.name || '').trim();
        var nameL = rawName.toLowerCase();
        if (/wallwf|waterfall|invisible|blank|\bvoid\b|banner/.test(idL) ||
            /\b(waterfall|invisible|blank|void|door|banner|sign)\b/.test(nameL)) continue;
        var displayName = rawName;
        if (!displayName) {
            var tail = id.split('.').pop() || ('Fence ' + i);
            displayName = tail.replace(/_/g, ' ').replace(/\b\w/g, function (c) { return c.toUpperCase(); });
        }
        var entry = {
            index: typeof o.index === 'number' ? o.index : i,
            identifier: id,
            name: displayName,
            isNone: false,
            baseImageId: typeof o.baseImageId === 'number' ? o.baseImageId : null,
            numImages: typeof o.numImages === 'number' ? o.numImages : 1
        };
        if (/fence|rail|hedge|post|picket|balust|guard|parapet|barricade/.test(idL) ||
            /\b(fence|railings?|hedge|post|picket|balustrade|guard|parapet)\b/.test(nameL)) {
            fencesFirst.push(entry);
        } else {
            otherWalls.push(entry);
        }
    }
    return [noneItem].concat(fencesFirst, otherWalls);
}

function riverResolveFenceV09128() {
    var available = riverGetAvailableFencesV09128();
    if (!selectedRiverwalkFenceId) return available[0];
    var target = String(selectedRiverwalkFenceId).toLowerCase();
    for (var i = 1; i < available.length; i++) {
        if (available[i].identifier.toLowerCase() === target) return available[i];
    }
    return available[0];
}

function riverGetFencePickerStateV09128() {
    var fences = riverGetAvailableFencesV09128();
    var active = riverResolveFenceV09128();
    var selectedIdx = 0;
    if (active && !active.isNone) {
        for (var i = 1; i < fences.length; i++) {
            if (fences[i].index === active.index && fences[i].identifier === active.identifier) {
                selectedIdx = i;
                break;
            }
        }
    }
    var items = [];
    for (var j = 0; j < fences.length; j++) items.push(fences[j].name);
    return { items: items, selectedIndex: selectedIdx, fences: fences, active: fences[selectedIdx], disabled: false };
}

var RIVERWALK_FURNITURE_KINDS_V09139 = ['bin', 'light', 'bench'];
var RIVERWALK_FURNITURE_META_V09139 = {
    bin: {
        kind: 'bin',
        label: 'Bin:',
        displayName: 'Bin style',
        pickerTitle: 'Bin Style',
        freqTooltip: 'Place garbage bin every X tiles (1-10)',
        labelWidget: 'riverwalkBinStyleLabel',
        buttonWidget: 'riverwalkBinStyleButton',
        freqOption: 'riverwalkBinFreq',
        colXLabel: 16,
        colLabelW: 32,
        colControlX: 50
    },
    light: {
        kind: 'light',
        label: 'Light:',
        displayName: 'Light style',
        pickerTitle: 'Light Style',
        freqTooltip: 'Place light every X tiles (1-10)',
        labelWidget: 'riverwalkLightStyleLabel',
        buttonWidget: 'riverwalkLightStyleButton',
        freqOption: 'riverwalkLightFreq',
        colXLabel: 116,
        colLabelW: 34,
        colControlX: 152
    },
    bench: {
        kind: 'bench',
        label: 'Bench:',
        displayName: 'Bench style',
        pickerTitle: 'Bench Style',
        freqTooltip: 'Place bench every X tiles (1-10)',
        labelWidget: 'riverwalkBenchStyleLabel',
        buttonWidget: 'riverwalkBenchStyleButton',
        freqOption: 'riverwalkBenchFreq',
        colXLabel: 216,
        colLabelW: 42,
        colControlX: 260
    }
};

function getSelectedFurnitureIdV09139(kind) {
    if (kind === 'bin') return selectedRiverwalkBinId;
    if (kind === 'light') return selectedRiverwalkLightId;
    if (kind === 'bench') return selectedRiverwalkBenchId;
    return '';
}

function setSelectedFurnitureIdV09139(kind, id) {
    if (kind === 'bin') selectedRiverwalkBinId = id;
    else if (kind === 'light') selectedRiverwalkLightId = id;
    else if (kind === 'bench') selectedRiverwalkBenchId = id;
}

function getFurnitureFrequencyV09139(kind) {
    if (kind === 'bin') return riverwalkBinFrequency;
    if (kind === 'light') return riverwalkLightFrequency;
    if (kind === 'bench') return riverwalkBenchFrequency;
    return 5;
}

function setFurnitureFrequencyValueV09139(kind, freq) {
    if (kind === 'bin') riverwalkBinFrequency = freq;
    else if (kind === 'light') riverwalkLightFrequency = freq;
    else if (kind === 'bench') riverwalkBenchFrequency = freq;
}

// FootpathAdditionObject omits runtime type flags (isBin/isLamp/isBench) in the JS API,
// so LoadedObjects are partitioned by identifier/name and queue TVs/fountains/hydrants are excluded.
function riverClassifyFootpathAdditionV09139(obj) {
    if (!obj) return null;
    var idL = String(obj.identifier || '').toLowerCase();
    var nameL = String(obj.name || '').trim().toLowerCase();
    if (/qtv|television|\btv\b/.test(idL) || /\b(tv|television|queue\s*line\s*tv)\b/.test(nameL) ||
        /jumpfnt|jumpsnw|fountain|snowball/.test(idL) || /\b(fountain|fountains|snowball|snowballs)\b/.test(nameL) ||
        /firhydrt|hydrant|invisible|blank/.test(idL) || /\b(hydrant|invisible|blank)\b/.test(nameL)) {
        return null;
    }
    if (/litter|trash|garbage|waste|rubbish|recycle|dustbin|\bbin\d*\b|\bcan\d*\b/.test(idL) ||
        /\b(litter|bin|bins|trash|garbage|waste|rubbish|recycle|dustbin|can|cans)\b/.test(nameL)) {
        return 'bin';
    }
    if (/bench|seat|chair|pew|picnic|sofa|stool/.test(idL) ||
        /\b(bench|benches|seat|seats|chair|chairs|pew|picnic|sofa|stool)\b/.test(nameL)) {
        return 'bench';
    }
    if (/lamp|light|lantern|torch|sconce|candel|glow|bulb|streetlight/.test(idL) ||
        /\b(lamp|lamps|light|lights|lantern|lanterns|torch|torches|streetlight|lamppost|sconce)\b/.test(nameL)) {
        return 'light';
    }
    return null;
}

function riverGetAvailableFurnitureV09139(kind) {
    var noneItem = { index: -1, identifier: '', name: 'None', isNone: true, baseImageId: null };
    if (typeof objectManager === 'undefined' || !objectManager ||
        typeof objectManager.getAllObjects !== 'function') return [noneItem];
    var all;
    try { all = objectManager.getAllObjects('footpath_addition') || []; }
    catch (e) { return [noneItem]; }
    var matched = [];
    for (var i = 0; i < all.length; i++) {
        var o = all[i];
        if (!o || riverClassifyFootpathAdditionV09139(o) !== kind) continue;
        var id = String(o.identifier || '');
        var rawName = String(o.name || '').trim();
        var displayName = rawName;
        if (!displayName) {
            var tail = id.split('.').pop() || (kind + ' ' + i);
            displayName = tail.replace(/_/g, ' ').replace(/\b\w/g, function (c) { return c.toUpperCase(); });
        }
        matched.push({
            index: typeof o.index === 'number' ? o.index : i,
            identifier: id,
            name: displayName,
            isNone: false,
            baseImageId: typeof o.baseImageId === 'number' ? o.baseImageId : null
        });
    }
    return [noneItem].concat(matched);
}

function riverResolveFurnitureV09139(kind) {
    var available = riverGetAvailableFurnitureV09139(kind);
    var savedId = getSelectedFurnitureIdV09139(kind);
    if (!savedId) return available[0];
    var target = String(savedId).toLowerCase();
    for (var i = 1; i < available.length; i++) {
        if (available[i].identifier.toLowerCase() === target) return available[i];
    }
    return available[0];
}

function riverGetFurniturePickerStateV09139(kind) {
    var itemsList = riverGetAvailableFurnitureV09139(kind);
    var active = riverResolveFurnitureV09139(kind);
    var selectedIdx = 0;
    if (active && !active.isNone) {
        for (var i = 1; i < itemsList.length; i++) {
            if (itemsList[i].index === active.index && itemsList[i].identifier === active.identifier) {
                selectedIdx = i;
                break;
            }
        }
    }
    return { itemsList: itemsList, selectedIndex: selectedIdx, active: itemsList[selectedIdx] };
}

var riverFurniturePreviewCacheV09139 = {};

function riverClearFurniturePreviewCacheV09139() {
    if (typeof ui !== 'undefined' && ui && ui.imageManager && typeof ui.imageManager.free === 'function') {
        var keys = Object.keys(riverFurniturePreviewCacheV09139);
        for (var i = 0; i < keys.length; i++) {
            var entry = riverFurniturePreviewCacheV09139[keys[i]];
            if (entry && entry.range) {
                try { ui.imageManager.free(entry.range); } catch (err) { /* ignore free errors */ }
            }
        }
    }
    riverFurniturePreviewCacheV09139 = {};
}

function riverGetFurniturePreviewImageIdV09139(item, widthPx, heightPx) {
    if (!item) return null;
    var hasMgr = typeof ui !== 'undefined' && ui && ui.imageManager &&
        typeof ui.imageManager.allocate === 'function' &&
        typeof ui.imageManager.draw === 'function';
    if (!hasMgr) {
        return (!item.isNone && typeof item.baseImageId === 'number') ? item.baseImageId : null;
    }
    var W = widthPx || SWATCH_CANVAS_W;
    var H = heightPx || SWATCH_CANVAS_H;
    var key = (item.isNone ? 'none' : ('add:' + item.baseImageId)) + ':' + W + 'x' + H;
    if (riverFurniturePreviewCacheV09139[key]) {
        return riverFurniturePreviewCacheV09139[key].id;
    }
    if (!item.isNone && typeof item.baseImageId !== 'number') return null;
    var range;
    try { range = ui.imageManager.allocate(1); } catch (err) { return null; }
    if (!range || typeof range.start !== 'number') return null;
    var imgId = range.start;
    try {
        ui.imageManager.draw(imgId, { width: W, height: H }, function (g) {
            g.fill = 0;
            g.clear();
            if (item.isNone) {
                riverDrawNonePreviewV09140(g, W, H);
            } else {
                g.colour = undefined;
                riverDrawCenteredSpritePreviewV09140(g, item.baseImageId, W, H);
            }
        });
    } catch (drawErr) {
        try { ui.imageManager.free(range); } catch (ignore) { /* ignore */ }
        return (!item.isNone && typeof item.baseImageId === 'number') ? item.baseImageId : null;
    }
    riverFurniturePreviewCacheV09139[key] = { id: imgId, range: range };
    return imgId;
}

function refreshRiverwalkFurnitureControlV09139(win, kind, isPathwaysWalls) {
    var meta = RIVERWALK_FURNITURE_META_V09139[kind];
    if (!meta || !win) return;
    var state = riverGetFurniturePickerStateV09139(kind);
    var active = state.active;
    var baseDisabled = landscapingWidth <= 0 || generationInProgress;
    var freqDisabled = baseDisabled || !active || active.isNone;
    var previewId = active ? riverGetFurniturePreviewImageIdV09139(active, SWATCH_CANVAS_W, SWATCH_CANVAS_H) : null;
    var lbl = win.findWidget(meta.labelWidget);
    if (lbl) {
        lbl.isVisible = isPathwaysWalls;
        lbl.isDisabled = baseDisabled;
    }
    var btn = win.findWidget(meta.buttonWidget);
    if (btn) {
        btn.isVisible = isPathwaysWalls;
        btn.isDisabled = baseDisabled;
        if (typeof previewId === 'number') btn.image = previewId;
        else btn.text = active ? active.name.slice(0, 6) : 'None';
        btn.tooltip = active && !active.isNone
            ? (meta.displayName + ': ' + active.name + (landscapingWidth <= 0 ? ' (set Edge > 0 to enable)' : ' (click to change)'))
            : (meta.displayName + ': None' + (landscapingWidth <= 0 ? ' (set Edge > 0 to enable)' : ' (click to choose)'));
    }
    var freqLbl = win.findWidget(meta.freqOption + 'Label');
    if (freqLbl) {
        freqLbl.isVisible = isPathwaysWalls;
        freqLbl.isDisabled = freqDisabled;
    }
    var freqSpinner = win.findWidget(meta.freqOption + 'Spinner');
    if (freqSpinner) {
        freqSpinner.isVisible = isPathwaysWalls;
        freqSpinner.isDisabled = freqDisabled;
    }
    refreshNumericOption(win, meta.freqOption);
}

function applyRiverwalkLayoutV09139(win) {
    if (!win || win.tabIndex === 1 || activeTab === 'info') return;
    var yOff = getRiverStyleExtraHeightV09140();
    var styleBox = win.findWidget('riverStyleGroupBox');
    if (styleBox) styleBox.height = 102 + yOff;
    var shifted = [
        ['waterfallSettingsGroupBox', 245],
        ['waterfallChurnOption', 262],
        ['waterfallColourLabel', 263],
        ['waterfallColourPicker', 262],
        ['waterfallNaturalizeLabel', 283],
        ['waterfallNaturalizeDropdown', 281],
        ['waterfallPoolWidthLabel', 303],
        ['waterfallPoolWidthDropdown', 301],
        ['buildWaterwayGroupBox', 333],
        ['selectPathButton', 349],
        ['undoButton', 349],
        ['clearButton', 349],
        ['generateButton', 377],
        ['undoRiverButton', 377],
        ['autoSaveSettingsCheckbox', 416],
        ['saveUserSettingsButton', 413]
    ];
    for (var i = 0; i < shifted.length; i++) {
        var w = win.findWidget(shifted[i][0]);
        if (w) w.y = shifted[i][1] + yOff;
    }
    win.height = MAIN_WINDOW_RIVER_HEIGHT + yOff;
}

var riverTreePreviewCacheV09140 = {};

function riverClearTreePreviewCacheV09140() {
    if (typeof ui !== 'undefined' && ui && ui.imageManager && typeof ui.imageManager.free === 'function') {
        var keys = Object.keys(riverTreePreviewCacheV09140);
        for (var i = 0; i < keys.length; i++) {
            var entry = riverTreePreviewCacheV09140[keys[i]];
            if (entry && entry.range) {
                try { ui.imageManager.free(entry.range); } catch (err) { /* ignore free errors */ }
            }
        }
    }
    riverTreePreviewCacheV09140 = {};
}

function riverGetTreePreviewImageIdV09140(item, colours, cachePrefix, widthPx, heightPx) {
    var hasMgr = typeof ui !== 'undefined' && ui && ui.imageManager &&
        typeof ui.imageManager.allocate === 'function' &&
        typeof ui.imageManager.draw === 'function';
    if (!hasMgr) {
        return (item && typeof item.baseImageId === 'number') ? item.baseImageId : null;
    }
    var W = widthPx || SWATCH_CANVAS_W;
    var H = heightPx || SWATCH_CANVAS_H;
    var prefix = cachePrefix || 'slot';
    var key = item ? (prefix + ':tree:' + item.baseImageId + ':' + W + 'x' + H) : ('none:' + W + 'x' + H);
    var slots = item ? riverDetectFenceColourSlotsV09132(item) : { primary: false, secondary: false, tertiary: false };
    var pCol = colours && isValidWaterfallColour(colours.primaryColour) ? colours.primaryColour : TROPICAL_TREE_DEFAULT_PRIMARY;
    var sCol = colours && isValidWaterfallColour(colours.secondaryColour) ? colours.secondaryColour : TROPICAL_TREE_DEFAULT_SECONDARY;
    var tCol = colours && isValidWaterfallColour(colours.tertiaryColour) ? colours.tertiaryColour : TROPICAL_TREE_DEFAULT_TERTIARY;
    var colourSig = !item ? 'none'
        : (slots.primary
            ? (pCol + ',' + (slots.secondary ? sCol : '-') + ',' + (slots.tertiary ? tCol : '-'))
            : 'native');
    var cached = riverTreePreviewCacheV09140[key];
    if (cached && cached.colourSig === colourSig) {
        return cached.id;
    }
    if (item && typeof item.baseImageId !== 'number') return null;
    var range = cached ? cached.range : null;
    var imgId = cached ? cached.id : null;
    if (!cached) {
        try { range = ui.imageManager.allocate(1); } catch (err) { return null; }
        if (!range || typeof range.start !== 'number') return null;
        imgId = range.start;
    }
    try {
        ui.imageManager.draw(imgId, { width: W, height: H }, function (g) {
            g.fill = 0;
            g.clear();
            if (!item) {
                riverDrawNonePreviewV09140(g, W, H);
            } else {
                g.colour = slots.primary ? pCol : undefined;
                g.secondaryColour = slots.secondary ? sCol : undefined;
                g.tertiaryColour = slots.tertiary ? tCol : undefined;
                riverDrawCenteredSpritePreviewV09140(g, item.baseImageId, W, H);
            }
        });
    } catch (drawErr) {
        if (!cached) {
            try { ui.imageManager.free(range); } catch (ignore) { /* ignore */ }
        }
        return (item && typeof item.baseImageId === 'number') ? item.baseImageId : null;
    }
    riverTreePreviewCacheV09140[key] = { id: imgId, range: range, colourSig: colourSig };
    return imgId;
}

function refreshTropicalTreeControlsV09140(win, treeStyleMode) {
    if (!win) return;
    var mode = typeof treeStyleMode === 'string' ? treeStyleMode : (treeStyleMode ? 'tropical' : null);
    var showTrees = !!mode;
    var meta = getTreeStyleMetaV09141(mode || 'tropical');
    var resolved = showTrees ? riverResolveSelectedTreesV09141(mode) : [];
    var treeDisabled = landscapingWidth <= 0 || generationInProgress;
    var countLbl = win.findWidget('tropicalTreesCountLabel');
    if (countLbl) {
        countLbl.isVisible = showTrees;
        countLbl.isDisabled = treeDisabled;
        countLbl.text = resolved.length > 0
            ? ('Trees: ' + resolved.length + ' / ' + TROPICAL_TREE_MAX_SLOTS)
            : 'Trees: None';
    }
    for (var s = 0; s < TROPICAL_TREE_MAX_SLOTS; s++) {
        var entry = resolved[s] || null;
        var item = entry ? entry.tree : null;
        var cfg = entry ? entry.config : null;
        var btn = win.findWidget('tropicalTreeSlotButton_' + s);
        if (btn) {
            btn.isVisible = showTrees;
            btn.isDisabled = treeDisabled;
            var previewId = riverGetTreePreviewImageIdV09140(item, cfg, 'slot' + s, SWATCH_CANVAS_W, SWATCH_CANVAS_H);
            if (typeof previewId === 'number') btn.image = previewId;
            else btn.text = item ? item.name.slice(0, 6) : 'None';
            btn.tooltip = item
                ? (meta.slotPrefix + ' ' + (s + 1) + ': ' + item.name + (landscapingWidth <= 0 ? ' (set Edge > 0 to enable)' : ' (click to change)'))
                : (meta.slotPrefix + ' ' + (s + 1) + ': None' + (landscapingWidth <= 0 ? ' (set Edge > 0 to enable)' : ' (click to choose trees)'));
        }
        var slots = (showTrees && item)
            ? riverDetectFenceColourSlotsV09132(item)
            : { primary: false, secondary: false, tertiary: false };
        var pW = win.findWidget('tropicalTreeSlotPrimary_' + s);
        if (pW) {
            pW.isVisible = slots.primary;
            pW.isDisabled = treeDisabled;
            pW.colour = cfg ? cfg.primaryColour : TROPICAL_TREE_DEFAULT_PRIMARY;
        }
        var sW = win.findWidget('tropicalTreeSlotSecondary_' + s);
        if (sW) {
            sW.isVisible = slots.secondary;
            sW.isDisabled = treeDisabled;
            sW.colour = cfg ? cfg.secondaryColour : TROPICAL_TREE_DEFAULT_SECONDARY;
        }
        var tW = win.findWidget('tropicalTreeSlotTertiary_' + s);
        if (tW) {
            tW.isVisible = slots.tertiary;
            tW.isDisabled = treeDisabled;
            tW.colour = cfg ? cfg.tertiaryColour : TROPICAL_TREE_DEFAULT_TERTIARY;
        }
    }
}

function riverPaintRiverwalkEdgesV09125(bedTiles) {
    if (!bedTiles || !bedTiles.length) return { painted: 0, edge: null };
    var edgeObj = riverResolveCanalWallEdgeV09126();
    if (!edgeObj) {
        addDiagnostic('RIVERWALK WALL EDGE: no retaining-wall terrain_edge object found; kept existing map edge style.', false);
        return { painted: 0, edge: null };
    }
    var bedSet = {}, seen = {}, painted = 0;
    var i, d, dirs = [[1, 0], [-1, 0], [0, 1], [0, -1]];
    for (i = 0; i < bedTiles.length; i++) {
        bedSet[bedTiles[i].x + ',' + bedTiles[i].y] = true;
    }
    for (i = 0; i < bedTiles.length; i++) {
        var bt = bedTiles[i], bs = getSurface(bt.x, bt.y);
        if (!bs || (generateWater && bs.waterHeight === 0)) continue;
        for (d = 0; d < dirs.length; d++) {
            var nx = bt.x + dirs[d][0], ny = bt.y + dirs[d][1], nk = nx + ',' + ny;
            if (bedSet[nk] || seen[nk]) continue;
            seen[nk] = true;
            var ns = getSurface(nx, ny);
            if (!ns || !riverIsOwnedSurface(ns) || ns.waterHeight > 0) continue;
            if (ns.baseHeight <= bs.baseHeight && ns.slope === 0) continue;
            if (typeof ns.edgeStyle !== 'number') continue;
            if (ns.edgeStyle === edgeObj.index) continue;
            try {
                ns.edgeStyle = edgeObj.index;
                if (ns.edgeStyle === edgeObj.index) painted++;
            } catch (err) { /* ignore non-writable edgeStyle */ }
        }
    }
    addDiagnostic('RIVERWALK WALL EDGE: painted ' + painted + ' canal-side retaining wall tile(s) with "' +
        edgeObj.name + '" (' + edgeObj.identifier + ', index ' + edgeObj.index + ').', false);
    return { painted: painted, edge: edgeObj };
}

var riverPendingPathwayCoreV09127 = {};
var riverPendingPathwayStrokesV09138 = [];
var riverPendingPathwayWidthV09138 = 0;
var riverPendingPathwayBankTypeV09138 = '';

function riverResetPendingPathwaysV09127() {
    riverPendingPathwayCoreV09127 = {};
    riverPendingPathwayStrokesV09138 = [];
    riverPendingPathwayWidthV09138 = 0;
    riverPendingPathwayBankTypeV09138 = '';
}

function riverRecordPendingPathwayCoreV09127(bedTiles, bankTiles) {
    var i, p;
    var all = (bedTiles || []).concat(bankTiles || []);
    for (i = 0; i < all.length; i++) {
        p = all[i];
        if (p && Number.isInteger(p.x) && Number.isInteger(p.y)) {
            riverPendingPathwayCoreV09127[p.x + ',' + p.y] = { x: p.x, y: p.y };
        }
    }
    if (!riverPendingPathwayStrokesV09138.length && typeof riverPoints !== 'undefined' &&
        riverPoints && riverPoints.length >= 2) {
        var starts = (typeof riverStrokeStarts !== 'undefined' && riverStrokeStarts && riverStrokeStarts.length)
            ? riverStrokeStarts : [0];
        for (var si = 0; si < starts.length; si++) {
            var fromIdx = starts[si];
            var toIdx = (si + 1 < starts.length) ? starts[si + 1] : riverPoints.length;
            if (toIdx - fromIdx < 2) continue;
            var strokePts = [];
            for (var pi = fromIdx; pi < toIdx; pi++) {
                strokePts.push({ x: riverPoints[pi].x, y: riverPoints[pi].y });
            }
            riverPendingPathwayStrokesV09138.push(strokePts);
        }
        riverPendingPathwayWidthV09138 = riverWidth;
        riverPendingPathwayBankTypeV09138 = typeof selectedBankType !== 'undefined' ? selectedBankType : '';
    }
}

// Matches OpenRCT2's FootpathGetOnTerrainPlacement (kDefaultPathSlope) for ground-hugging footpaths:
// flat (0) and clean single-direction slopes (3, 6, 9, 12) only. Irregular, steep diagonal,
// and 3-corner-raised slopes are skipped so paths never float on stilts or fail validation.
function riverFootpathSlopeForSurfaceV09127(surfaceSlope) {
    if (typeof surfaceSlope !== 'number' || (surfaceSlope & 16) !== 0) return null;
    var mask = surfaceSlope & 15;
    if (mask === 0) return { slopeType: 0, slopeDirection: 0 };
    if (mask === 3) return { slopeType: 1, slopeDirection: 2 };
    if (mask === 6) return { slopeType: 1, slopeDirection: 3 };
    if (mask === 9) return { slopeType: 1, slopeDirection: 1 };
    if (mask === 12) return { slopeType: 1, slopeDirection: 0 };
    return null;
}

function riverResolvePathRailingsV09127() {
    if (typeof objectManager === 'undefined' || !objectManager ||
        typeof objectManager.getAllObjects !== 'function') return 0;
    var all;
    try { all = objectManager.getAllObjects('footpath_railings') || []; }
    catch (e) { return 0; }
    var preferred = null, first = null;
    for (var i = 0; i < all.length; i++) {
        var o = all[i];
        if (!o) continue;
        var idx = typeof o.index === 'number' ? o.index : i;
        if (first === null) first = idx;
        var idL = String(o.identifier || '').toLowerCase();
        var nmL = String(o.name || '').toLowerCase();
        if (preferred === null && (/stone|concrete|wood|bamboo|iron/.test(idL) || /\b(stone|concrete|wood|iron)\b/.test(nmL))) {
            preferred = idx;
        }
    }
    return preferred !== null ? preferred : (first !== null ? first : 0);
}

// OpenRCT2 WallPlaceAction edge directions (matching Footpath DirectionOffsets):
// edge 0: (-1, 0), edge 1: (0, +1), edge 2: (+1, 0), edge 3: (0, -1).
var RIVERWALK_FENCE_EDGE_DIRS_V09129 = [
    { edge: 0, dx: -1, dy: 0 },
    { edge: 1, dx: 0, dy: 1 },
    { edge: 2, dx: 1, dy: 0 },
    { edge: 3, dx: 0, dy: -1 }
];

// Prunes sloped footpath candidates that do not form a complete, continuous, walkable ramp
// anchored to a flat footpath (planned or already on the map) at BOTH its uphill and downhill ends.
// Follows OpenRCT2's FootpathIsZAndDirectionValid rules along DirectionOffsets:
//   uphill   (+dx, +dy): flat at z + 16, or same-direction slope at z + 16
//   downhill (-dx, -dy): flat at z,      or same-direction slope at z - 16
function riverPruneDeadEndSlopedPathsV09133(placements) {
    if (!placements || !placements.length) {
        return { placements: [], pruned: 0 };
    }
    var byKey = {}, i, job;
    for (i = 0; i < placements.length; i++) {
        job = placements[i];
        byKey[job.x + ',' + job.y] = job;
    }
    function hasMatchingPath(x, y, wantSlopeType, wantSlopeDir, wantZ) {
        var planned = byKey[x + ',' + y];
        if (planned) {
            if (planned.z === wantZ && planned.slopeType === wantSlopeType &&
                (wantSlopeType === 0 || planned.slopeDirection === wantSlopeDir)) {
                return true;
            }
        }
        if (typeof map === 'undefined' || !map || typeof map.getTile !== 'function') return false;
        var tile = map.getTile(x, y);
        if (!tile || !tile.elements) return false;
        for (var e = 0; e < tile.elements.length; e++) {
            var el = tile.elements[e];
            if (!el || el.type !== 'footpath' || el.isGhost) continue;
            var ez = typeof el.baseZ === 'number' ? el.baseZ : (el.baseHeight * TERRAIN_BASE_STEP_Z);
            if (ez !== wantZ) continue;
            var elSloped = typeof el.slopeDirection === 'number';
            if (wantSlopeType === 0 && !elSloped) return true;
            if (wantSlopeType === 1 && elSloped && el.slopeDirection === wantSlopeDir) return true;
        }
        return false;
    }
    var kept = [], pruned = 0;
    var MAX_RAMP_STEPS = 256;
    for (i = 0; i < placements.length; i++) {
        job = placements[i];
        if (job.slopeType !== 1) {
            kept.push(job);
            continue;
        }
        var dirVec = RIVERWALK_FENCE_EDGE_DIRS_V09129[job.slopeDirection];
        if (!dirVec) {
            pruned++;
            continue;
        }
        var dx = dirVec.dx, dy = dirVec.dy, dir = job.slopeDirection;
        var upOk = false, cx = job.x, cy = job.y, cz = job.z, step;
        for (step = 0; step < MAX_RAMP_STEPS; step++) {
            var ux = cx + dx, uy = cy + dy, uz = cz + WATER_SURFACE_STEP_Z;
            if (hasMatchingPath(ux, uy, 0, 0, uz)) { upOk = true; break; }
            if (hasMatchingPath(ux, uy, 1, dir, uz)) { cx = ux; cy = uy; cz = uz; continue; }
            break;
        }
        if (!upOk) {
            pruned++;
            continue;
        }
        var downOk = false;
        cx = job.x; cy = job.y; cz = job.z;
        for (step = 0; step < MAX_RAMP_STEPS; step++) {
            var lx = cx - dx, ly = cy - dy;
            if (hasMatchingPath(lx, ly, 0, 0, cz)) { downOk = true; break; }
            if (hasMatchingPath(lx, ly, 1, dir, cz - WATER_SURFACE_STEP_Z)) {
                cx = lx; cy = ly; cz -= WATER_SURFACE_STEP_Z;
                continue;
            }
            break;
        }
        if (!downOk) {
            pruned++;
            continue;
        }
        kept.push(job);
    }
    return { placements: kept, pruned: pruned };
}

function riverPlanRiverwalkPathwaysV09127(coreTiles, extraBedTiles) {
    if (landscapingWidth <= 0) {
        return { placements: [], skippedSlope: 0, skippedOccupied: 0, prunedDeadEndSlope: 0 };
    }
    var seen = {}, seenCore = {}, frontier = [], i, p, key, sf, tile;
    for (i = 0; i < (coreTiles || []).length; i++) {
        p = coreTiles[i];
        if (!p || !Number.isInteger(p.x) || !Number.isInteger(p.y)) continue;
        key = p.x + ',' + p.y;
        if (!seen[key]) { seen[key] = true; seenCore[key] = true; frontier.push({ x: p.x, y: p.y }); }
    }
    // Include wet or waterfall-occupied painted riverbed tiles (e.g., stepped waterfall drops)
    // so Edge pathways continue cleanly alongside waterfalls as well as flat canal runs.
    for (i = 0; i < (extraBedTiles || []).length; i++) {
        p = extraBedTiles[i];
        if (!p || !Number.isInteger(p.x) || !Number.isInteger(p.y)) continue;
        key = p.x + ',' + p.y;
        if (seen[key]) continue;
        sf = getSurface(p.x, p.y);
        tile = map.getTile(p.x, p.y);
        if (sf && (sf.waterHeight > 0 || (tile && tile.elements && tile.elements.length > 1))) {
            seen[key] = true;
            seenCore[key] = true;
            frontier.push({ x: p.x, y: p.y });
        }
    }
    var placements = [], skippedSlope = 0, skippedOccupied = 0;
    for (var ring = 1; ring <= landscapingWidth && frontier.length; ring++) {
        var next = [], ringJobs = [];
        for (i = 0; i < frontier.length; i++) {
            p = frontier[i];
            for (var dy = -1; dy <= 1; dy++) {
                for (var dx = -1; dx <= 1; dx++) {
                    if (!dx && !dy) continue;
                    var nx = p.x + dx, ny = p.y + dy, nk = nx + ',' + ny;
                    if (seen[nk]) continue;
                    seen[nk] = true;
                    sf = getSurface(nx, ny);
                    if (!sf || sf.waterHeight > 0 || !riverIsOwnedSurface(sf)) continue;
                    tile = map.getTile(nx, ny);
                    if (!tile || !tile.elements || tile.elements.length !== 1 || tile.elements[0].type !== 'surface') {
                        skippedOccupied++;
                        continue;
                    }
                    var slopeInfo = riverFootpathSlopeForSurfaceV09127(sf.slope);
                    if (!slopeInfo) {
                        skippedSlope++;
                        continue;
                    }
                    var z = typeof sf.baseZ === 'number' ? sf.baseZ : (sf.baseHeight * TERRAIN_BASE_STEP_Z);
                    next.push({ x: nx, y: ny });
                    ringJobs.push({
                        x: nx,
                        y: ny,
                        z: z,
                        ring: ring,
                        slopeType: slopeInfo.slopeType,
                        slopeDirection: slopeInfo.slopeDirection
                    });
                }
            }
        }
        ringJobs.sort(function (a, b) { return a.y !== b.y ? a.y - b.y : a.x - b.x; });
        for (i = 0; i < ringJobs.length; i++) placements.push(ringJobs[i]);
        frontier = next;
    }
    var prunedResult = riverPruneDeadEndSlopedPathsV09133(placements);
    return {
        placements: prunedResult.placements,
        waterCoreSet: seenCore,
        skippedSlope: skippedSlope,
        skippedOccupied: skippedOccupied,
        prunedDeadEndSlope: prunedResult.pruned
    };
}

// Partitions eligible Riverwalk edge pathways into independent Left/Right, elevation-level,
// contiguous, and sharp-corner (Option B) selectable boardwalk sections while leaving river
// start/end tips open and merging 1-2 tile corner fragments into adjacent same-side sections.
function riverPartitionBoardwalkSectionsV09138(placements, strokes, canalWidth, bankType) {
    if (!placements || !placements.length) return [];
    var i, j, k;
    var effectiveW = Math.max(1, canalWidth || 2);
    var neg = Math.floor((effectiveW - 1) / 2);
    var pos = Math.floor(effectiveW / 2);
    var cOff = bankType === 'riverwalk' ? (pos - neg) * 0.5 : 0;
    var halfW = effectiveW * 0.5;
    var sharpCosThreshold = 0.58; // ~54.5 deg or sharper turn splits into a new corner leg

    function simplifyDP(pts, eps, pinnedMap) {
        var keep = {};
        keep[0] = true;
        keep[pts.length - 1] = true;
        if (pinnedMap) {
            var pkeys = Object.keys(pinnedMap);
            for (var pi = 0; pi < pkeys.length; pi++) keep[Number(pkeys[pi])] = true;
        }
        var stack = [[0, pts.length - 1]];
        if (pinnedMap) {
            var sortedPins = [];
            for (var ii = 0; ii < pts.length; ii++) if (keep[ii]) sortedPins.push(ii);
            stack = [];
            for (var sp = 0; sp < sortedPins.length - 1; sp++) {
                stack.push([sortedPins[sp], sortedPins[sp + 1]]);
            }
        }
        while (stack.length > 0) {
            var seg = stack.pop(), sIdx = seg[0], eIdx = seg[1];
            if (eIdx - sIdx <= 1) continue;
            var a = pts[sIdx], b = pts[eIdx], maxD = -1, maxI = -1;
            for (var q = sIdx + 1; q < eIdx; q++) {
                var d = distancePointToSegment(pts[q].x, pts[q].y, a.x, a.y, b.x, b.y);
                if (d > maxD) { maxD = d; maxI = q; }
            }
            if (maxD > eps && maxI >= 0) {
                keep[maxI] = true;
                stack.push([sIdx, maxI]);
                stack.push([maxI, eIdx]);
            }
        }
        var outIdx = [];
        for (var oi = 0; oi < pts.length; oi++) if (keep[oi]) outIdx.push(oi);
        return outIdx;
    }

    function toSegs(ptsList, pinIndices, legBreakSet, strokeIndex) {
        var segs = [], curLeg = 0, cum = 0;
        for (var q = 0; q < pinIndices.length - 1; q++) {
            var aI = pinIndices[q], bI = pinIndices[q + 1];
            var pa = ptsList[aI], pb = ptsList[bI];
            var dx = pb.x - pa.x, dy = pb.y - pa.y;
            var len = Math.sqrt(dx * dx + dy * dy);
            if (len < 1e-6) continue;
            if (q > 0 && legBreakSet && legBreakSet[aI]) curLeg++;
            segs.push({
                ax: pa.x, ay: pa.y, bx: pb.x, by: pb.y,
                len: len, ux: dx / len, uy: dy / len,
                cumAlong: cum, strokeIdx: strokeIndex, legIdx: curLeg,
                isStrokeStart: false, isStrokeEnd: false
            });
            cum += len;
        }
        return segs;
    }

    function closestSegHit(px, py, segList) {
        var bestSeg = null, bestDist2 = Infinity, bestInt = false;
        var bestProj = 0, bestCx = px, bestCy = py;
        for (var q = 0; q < segList.length; q++) {
            var sg = segList[q];
            var proj = (px - sg.ax) * sg.ux + (py - sg.ay) * sg.uy;
            var rawT = proj / sg.len;
            var clampedT = rawT < 0 ? 0 : (rawT > 1 ? 1 : rawT);
            var cx = sg.ax + (sg.bx - sg.ax) * clampedT;
            var cy = sg.ay + (sg.by - sg.ay) * clampedT;
            var ddx = px - cx, ddy = py - cy;
            var d2 = ddx * ddx + ddy * ddy;
            var isInt = rawT > 0 && rawT < 1;
            if (d2 + 1e-6 < bestDist2 || (Math.abs(d2 - bestDist2) <= 1e-6 && isInt && !bestInt)) {
                bestDist2 = d2; bestSeg = sg; bestInt = isInt;
                bestProj = proj; bestCx = cx; bestCy = cy;
            }
        }
        return bestSeg ? { seg: bestSeg, proj: bestProj, cx: bestCx, cy: bestCy } : null;
    }

    var allSegs = [];
    var macroSegsByStroke = {};
    var maxLegByStroke = {};
    for (var si = 0; si < (strokes || []).length; si++) {
        var rawStroke = strokes[si];
        if (!rawStroke || rawStroke.length < 2) continue;
        var rawPts = [];
        for (i = 0; i < rawStroke.length; i++) {
            var px = rawStroke[i].x + cOff, py = rawStroke[i].y + cOff;
            if (!rawPts.length || rawPts[rawPts.length - 1].x !== px || rawPts[rawPts.length - 1].y !== py) {
                rawPts.push({ x: px, y: py });
            }
        }
        if (rawPts.length < 2) continue;

        var macroIdx = simplifyDP(rawPts, 3.0, null);
        var sharpPins = {};
        sharpPins[0] = true;
        sharpPins[rawPts.length - 1] = true;
        var sharpSet = {};
        for (j = 1; j < macroIdx.length - 1; j++) {
            var pPrev = rawPts[macroIdx[j - 1]];
            var pCur = rawPts[macroIdx[j]];
            var pNext = rawPts[macroIdx[j + 1]];
            var v1x = pCur.x - pPrev.x, v1y = pCur.y - pPrev.y;
            var v2x = pNext.x - pCur.x, v2y = pNext.y - pCur.y;
            var l1 = Math.sqrt(v1x * v1x + v1y * v1y);
            var l2 = Math.sqrt(v2x * v2x + v2y * v2y);
            if (l1 >= 4 && l2 >= 4) {
                var cosA = (v1x * v2x + v1y * v2y) / (l1 * l2);
                if (cosA <= sharpCosThreshold) {
                    sharpPins[macroIdx[j]] = true;
                    sharpSet[macroIdx[j]] = true;
                }
            }
        }
        var fineIdx = simplifyDP(rawPts, 1.0, sharpPins);
        var strokeMacroSegs = toSegs(rawPts, fineIdx, sharpSet, si);
        macroSegsByStroke[si] = strokeMacroSegs;
        maxLegByStroke[si] = strokeMacroSegs.length ? strokeMacroSegs[strokeMacroSegs.length - 1].legIdx : 0;

        // Side (Left vs Right) and open start/end tip cutoffs follow the actual built canal polyline
        // so staircase straightening on diagonal Riverwalks never flips inner/outer bank sides.
        var builtPts = rawPts;
        if (bankType === 'riverwalk' && typeof riverStraightenRiverwalkStrokeV09125 === 'function' &&
            typeof riverwalkStraightenMode !== 'undefined' && riverwalkStraightenMode !== 'off') {
            var straightened = riverStraightenRiverwalkStrokeV09125(rawStroke);
            if (straightened && straightened.length >= 2) {
                builtPts = [];
                for (k = 0; k < straightened.length; k++) {
                    var bx = straightened[k].x + cOff, by = straightened[k].y + cOff;
                    if (!builtPts.length || builtPts[builtPts.length - 1].x !== bx || builtPts[builtPts.length - 1].y !== by) {
                        builtPts.push({ x: bx, y: by });
                    }
                }
            }
        } else {
            var fineBuilt = [];
            for (k = 0; k < fineIdx.length; k++) fineBuilt.push(rawPts[fineIdx[k]]);
            builtPts = fineBuilt;
        }
        var builtIndices = [];
        for (k = 0; k < builtPts.length; k++) builtIndices.push(k);
        var builtSegs = toSegs(builtPts, builtIndices, null, si);
        if (builtSegs.length) {
            builtSegs[0].isStrokeStart = true;
            builtSegs[builtSegs.length - 1].isStrokeEnd = true;
            for (k = 0; k < builtSegs.length; k++) allSegs.push(builtSegs[k]);
        }
    }

    var buckets = {};
    var tileMeta = {};
    for (i = 0; i < placements.length; i++) {
        var job = placements[i];
        var elevGroup = job.slopeType === 1 ? 'ramp' : ('flat:' + job.z);
        var bKey, strokeId = 0, legId = 0, sideId = 'S', alongVal = i, cornerSide = 'C';
        if (allSegs.length) {
            var hit = closestSegHit(job.x, job.y, allSegs);
            if (!hit) continue;
            var bestSeg = hit.seg, bestProj = hit.proj;
            strokeId = bestSeg.strokeIdx;
            if (bestSeg.isStrokeStart && bestProj < -halfW - 0.01) {
                var sCross = bestSeg.ux * (job.y - bestSeg.ay) - bestSeg.uy * (job.x - bestSeg.ax);
                cornerSide = sCross < -halfW - 0.01 ? 'L' : (sCross > halfW + 0.01 ? 'R' : 'C');
                sideId = 'START';
                legId = 0;
                alongVal = -1000;
                bKey = strokeId + '|ENDCAP_START|' + elevGroup;
            } else if (bestSeg.isStrokeEnd && bestProj > bestSeg.len + halfW + 0.01) {
                var eCross = bestSeg.ux * (job.y - bestSeg.ay) - bestSeg.uy * (job.x - bestSeg.ax);
                cornerSide = eCross < -halfW - 0.01 ? 'L' : (eCross > halfW + 0.01 ? 'R' : 'C');
                sideId = 'END';
                legId = maxLegByStroke[strokeId] || 0;
                alongVal = 1000000000;
                bKey = strokeId + '|ENDCAP_END|' + elevGroup;
            } else {
                var cross = bestSeg.ux * (job.y - bestSeg.ay) - bestSeg.uy * (job.x - bestSeg.ax);
                sideId = cross < 0 ? 'L' : 'R';
                alongVal = bestSeg.cumAlong + Math.max(0, Math.min(bestSeg.len, bestProj));
                var mSegs = macroSegsByStroke[strokeId];
                var mHit = mSegs && mSegs.length ? closestSegHit(hit.cx, hit.cy, mSegs) : null;
                legId = mHit ? mHit.seg.legIdx : 0;
                if (mHit) {
                    alongVal = mHit.seg.cumAlong + Math.max(0, Math.min(mHit.seg.len, mHit.proj));
                }
                bKey = strokeId + '|' + legId + '|' + sideId + '|' + elevGroup;
            }
        } else {
            bKey = '0|0|S|' + elevGroup;
        }
        var tk = job.x + ',' + job.y;
        tileMeta[tk] = {
            job: job, strokeIdx: strokeId, legIdx: legId, side: sideId,
            elevGroup: elevGroup, along: alongVal, cornerSide: cornerSide
        };
        if (!buckets[bKey]) buckets[bKey] = [];
        buckets[bKey].push(tk);
    }

    var rawSections = [];
    var bucketKeys = Object.keys(buckets);
    for (i = 0; i < bucketKeys.length; i++) {
        var bKeys = buckets[bucketKeys[i]];
        var bSet = {}, bVisited = {};
        for (j = 0; j < bKeys.length; j++) bSet[bKeys[j]] = true;
        for (j = 0; j < bKeys.length; j++) {
            var startKey = bKeys[j];
            if (bVisited[startKey]) continue;
            var queue = [startKey];
            bVisited[startKey] = true;
            var compTiles = [], minAlong = Infinity;
            for (var qi = 0; qi < queue.length; qi++) {
                var curKey = queue[qi];
                var meta = tileMeta[curKey];
                compTiles.push(meta.job);
                if (meta.along < minAlong) minAlong = meta.along;
                for (var dy = -1; dy <= 1; dy++) {
                    for (var dx = -1; dx <= 1; dx++) {
                        if (!dx && !dy) continue;
                        var nKey = (meta.job.x + dx) + ',' + (meta.job.y + dy);
                        if (bSet[nKey] && !bVisited[nKey]) {
                            bVisited[nKey] = true;
                            queue.push(nKey);
                        }
                    }
                }
            }
            compTiles.sort(function (a, b) { return a.y !== b.y ? a.y - b.y : a.x - b.x; });
            var firstM = tileMeta[compTiles[0].x + ',' + compTiles[0].y];
            rawSections.push({
                id: rawSections.length,
                strokeIdx: firstM.strokeIdx,
                legIdx: firstM.legIdx,
                side: firstM.side,
                elevGroup: firstM.elevGroup,
                minAlong: minAlong,
                tiles: compTiles,
                removed: false
            });
        }
    }

    // Merge tiny 1-2 tile fragments into an adjacent same-(stroke, side, elevGroup) section.
    var ownerSec = {};
    for (i = 0; i < rawSections.length; i++) {
        var sec = rawSections[i];
        for (j = 0; j < sec.tiles.length; j++) {
            ownerSec[sec.tiles[j].x + ',' + sec.tiles[j].y] = sec;
        }
    }
    var cardDirs = [[-1, 0], [1, 0], [0, -1], [0, 1]];
    for (i = 0; i < rawSections.length; i++) {
        var tiny = rawSections[i];
        if (tiny.removed || tiny.tiles.length > 2 || tiny.side === 'START' || tiny.side === 'END') continue;
        var mergeTarget = null;
        for (j = 0; j < tiny.tiles.length && !mergeTarget; j++) {
            var tPt = tiny.tiles[j];
            for (var cd = 0; cd < 4; cd++) {
                var nbr = ownerSec[(tPt.x + cardDirs[cd][0]) + ',' + (tPt.y + cardDirs[cd][1])];
                if (nbr && nbr !== tiny && !nbr.removed &&
                    nbr.side !== 'START' && nbr.side !== 'END' &&
                    nbr.strokeIdx === tiny.strokeIdx && nbr.side === tiny.side &&
                    nbr.elevGroup === tiny.elevGroup && nbr.tiles.length > tiny.tiles.length) {
                    mergeTarget = nbr;
                    break;
                }
            }
        }
        if (mergeTarget) {
            for (j = 0; j < tiny.tiles.length; j++) {
                var mt = tiny.tiles[j];
                mergeTarget.tiles.push(mt);
                ownerSec[mt.x + ',' + mt.y] = mergeTarget;
            }
            if (tiny.minAlong < mergeTarget.minAlong) mergeTarget.minAlong = tiny.minAlong;
            tiny.removed = true;
        }
    }

    var finalSections = [];
    for (i = 0; i < rawSections.length; i++) {
        var rs = rawSections[i];
        if (rs.removed || !rs.tiles.length) continue;
        rs.tiles.sort(function (a, b) { return a.y !== b.y ? a.y - b.y : a.x - b.x; });
        var isCap = rs.side === 'START' || rs.side === 'END';
        var cMap = null;
        if (isCap) {
            cMap = {};
            for (j = 0; j < rs.tiles.length; j++) {
                var ck = rs.tiles[j].x + ',' + rs.tiles[j].y;
                cMap[ck] = (tileMeta[ck] && tileMeta[ck].cornerSide) || 'C';
            }
        }
        var labelKind = isCap
            ? (rs.elevGroup === 'ramp' ? 'Sloped river end' : 'River end boardwalk')
            : (rs.elevGroup === 'ramp' ? 'Sloped ramp' : 'Flat boardwalk');
        finalSections.push({
            id: 0,
            strokeIdx: rs.strokeIdx,
            legIdx: rs.legIdx,
            side: rs.side,
            isEndCap: isCap,
            endKind: rs.side === 'START' ? 'start' : (rs.side === 'END' ? 'end' : null),
            cornerByKey: cMap,
            elevGroup: rs.elevGroup,
            kindLabel: labelKind,
            minAlong: rs.minAlong,
            tiles: rs.tiles,
            state: 'pending'
        });
    }
    finalSections.sort(function (a, b) {
        if (a.strokeIdx !== b.strokeIdx) return a.strokeIdx - b.strokeIdx;
        if (a.isEndCap !== b.isEndCap) return a.isEndCap ? 1 : -1;
        if (a.isEndCap) {
            var aEnd = a.side === 'START' ? 0 : 1, bEnd = b.side === 'START' ? 0 : 1;
            if (aEnd !== bEnd) return aEnd - bEnd;
            return a.minAlong - b.minAlong;
        }
        if (a.legIdx !== b.legIdx) return a.legIdx - b.legIdx;
        var aSide = a.side === 'L' ? 0 : 1, bSide = b.side === 'L' ? 0 : 1;
        if (Math.abs(a.minAlong - b.minAlong) > 6) return a.minAlong - b.minAlong;
        if (aSide !== bSide) return aSide - bSide;
        return a.minAlong - b.minAlong;
    });
    for (i = 0; i < finalSections.length; i++) finalSections[i].id = i + 1;
    return finalSections;
}

function riverPlanRiverwalkFencesV09129(placedPathTiles, waterCoreSet) {
    if (!placedPathTiles || !placedPathTiles.length) return [];
    var jobs = [], seenEdge = {}, i, d;
    for (i = 0; i < placedPathTiles.length; i++) {
        var pt = placedPathTiles[i];
        if (!pt || !Number.isInteger(pt.x) || !Number.isInteger(pt.y)) continue;
        for (d = 0; d < RIVERWALK_FENCE_EDGE_DIRS_V09129.length; d++) {
            var dir = RIVERWALK_FENCE_EDGE_DIRS_V09129[d];
            var nx = pt.x + dir.dx, ny = pt.y + dir.dy, nk = nx + ',' + ny;
            var ns = getSurface(nx, ny);
            var isWaterEdge = !!(ns && ns.waterHeight > 0) || !!(waterCoreSet && waterCoreSet[nk]);
            if (!isWaterEdge) continue;
            var ek = pt.x + ',' + pt.y + ':' + dir.edge;
            if (seenEdge[ek]) continue;
            seenEdge[ek] = true;
            jobs.push({ x: pt.x, y: pt.y, edge: dir.edge });
        }
    }
    return jobs;
}

// Executes a queue of queryAction -> executeAction jobs iteratively with O(1) call-stack depth.
// In single-player OpenRCT2, queryAction/executeAction invoke callbacks synchronously inside C++;
// recursive next(n + 1) chains blow QuickJS's call stack on long rivers (100+ edge tiles).
function riverRunQueuedActionsV09129(jobs, actionName, buildArgs, onSuccess, onComplete) {
    var n = 0, placed = 0, failed = 0, firstError = '';
    function formatErr(res) {
        if (!res) return 'no result';
        return String(res.errorMessage || res.errorTitle || ('error ' + res.error));
    }
    function pump() {
        while (n < jobs.length) {
            var job = jobs[n];
            var args = buildArgs(job);
            var doneSync = false;
            var waitingAsync = false;
            var finishItem = function (ok, errText) {
                if (ok) {
                    placed++;
                    if (typeof onSuccess === 'function') onSuccess(job);
                } else {
                    failed++;
                    if (!firstError && errText) firstError = errText;
                }
                n++;
                if (waitingAsync) pump();
                else doneSync = true;
            };
            try {
                context.queryAction(actionName, args, function (q) {
                    if (!waterfallActionOK(q)) {
                        finishItem(false, 'query: ' + formatErr(q));
                        return;
                    }
                    var txBefore = Math.floor(args.x / TILE_SIZE), tyBefore = Math.floor(args.y / TILE_SIZE);
                    var beforeSnap = typeof riverSnapshotTileElementsV09146 === 'function'
                        ? riverSnapshotTileElementsV09146(txBefore, tyBefore) : null;
                    try {
                        context.executeAction(actionName, args, function (r) {
                            if (waterfallActionOK(r)) {
                                if (typeof riverRecordQueuedPlacementV09146 === 'function')
                                    riverRecordQueuedPlacementV09146(actionName, args, beforeSnap);
                                finishItem(true, '');
                            } else finishItem(false, 'execute: ' + formatErr(r));
                        });
                    } catch (execErr) {
                        finishItem(false, 'execute exception: ' + String(execErr));
                    }
                });
            } catch (queryErr) {
                finishItem(false, 'query exception: ' + String(queryErr));
            }
            if (!doneSync) {
                waitingAsync = true;
                return;
            }
        }
        if (typeof onComplete === 'function') {
            onComplete({ placed: placed, failed: failed, total: jobs.length, firstError: firstError });
        }
    }
    pump();
}

function riverPlaceRiverwalkFencesV09129(label, placedPathTiles, waterCoreSet, onComplete) {
    var fenceObj = typeof riverResolveFenceV09128 === 'function' ? riverResolveFenceV09128() : null;
    if (!fenceObj || fenceObj.isNone || typeof fenceObj.index !== 'number' || fenceObj.index < 0) {
        if (typeof onComplete === 'function') onComplete({ placed: 0, failed: 0, total: 0 });
        return;
    }
    if (!placedPathTiles || !placedPathTiles.length) {
        if (typeof onComplete === 'function') onComplete({ placed: 0, failed: 0, total: 0 });
        return;
    }
    if (typeof network !== 'undefined' && network.mode !== 'none') {
        if (typeof onComplete === 'function') onComplete({ placed: 0, failed: 0, total: 0 });
        return;
    }
    if (typeof context === 'undefined' || !context ||
        typeof context.queryAction !== 'function' || typeof context.executeAction !== 'function') {
        if (typeof onComplete === 'function') onComplete({ placed: 0, failed: 0, total: 0 });
        return;
    }
    var jobs = riverPlanRiverwalkFencesV09129(placedPathTiles, waterCoreSet);
    if (!jobs.length) {
        addDiagnostic('RIVERWALK FENCES ' + label + ': 0 water-facing pathway edges found.', false);
        if (typeof onComplete === 'function') onComplete({ placed: 0, failed: 0, total: 0 });
        return;
    }
    riverRunQueuedActionsV09129(jobs, 'wallplace', function (job) {
        return {
            x: job.x * TILE_SIZE,
            y: job.y * TILE_SIZE,
            z: 0,
            object: fenceObj.index,
            edge: job.edge,
            primaryColour: riverwalkFencePrimaryColour,
            secondaryColour: riverwalkFenceSecondaryColour,
            tertiaryColour: riverwalkFenceTertiaryColour
        };
    }, null, function (res) {
        addDiagnostic('RIVERWALK FENCES ' + label + ': placed ' + res.placed + '/' + res.total +
            ' fence segment(s) using "' + fenceObj.name + '" (' + fenceObj.identifier +
            ', index ' + fenceObj.index + ', failed=' + res.failed +
            (res.firstError ? (' [' + res.firstError + ']') : '') + ').', false);
        if (typeof onComplete === 'function') onComplete(res);
    });
}

// Walks each 8-connected group of tiles in order from one end tip to the other
// using 2-BFS diameter to pick a consistent start tip, then greedy 4/8-neighbor traversal.
function riverOrderBoardwalkEdgeChainsV09139(tiles) {
    if (!tiles || !tiles.length) return [];
    var n = tiles.length;
    var idxByKey = {};
    var i, j, d;
    for (i = 0; i < n; i++) {
        idxByKey[tiles[i].x + ',' + tiles[i].y] = i;
    }
    var cardDirs = [[1, 0], [-1, 0], [0, 1], [0, -1]];
    var diagDirs = [[1, 1], [1, -1], [-1, 1], [-1, -1]];
    var adj4 = new Array(n);
    var adj8 = new Array(n);
    for (i = 0; i < n; i++) {
        adj4[i] = [];
        adj8[i] = [];
        var tx = tiles[i].x, ty = tiles[i].y;
        for (d = 0; d < cardDirs.length; d++) {
            var k4 = (tx + cardDirs[d][0]) + ',' + (ty + cardDirs[d][1]);
            if (Object.prototype.hasOwnProperty.call(idxByKey, k4)) {
                adj4[i].push(idxByKey[k4]);
                adj8[i].push(idxByKey[k4]);
            }
        }
        for (d = 0; d < diagDirs.length; d++) {
            var k8 = (tx + diagDirs[d][0]) + ',' + (ty + diagDirs[d][1]);
            if (Object.prototype.hasOwnProperty.call(idxByKey, k8)) {
                adj8[i].push(idxByKey[k8]);
            }
        }
    }

    function lexLess(aIdx, bIdx) {
        var a = tiles[aIdx], b = tiles[bIdx];
        return a.y !== b.y ? a.y < b.y : a.x < b.x;
    }

    function runBfs(startIdx, adj, allowedMap) {
        var dist = {};
        dist[startIdx] = 0;
        var queue = [startIdx], qi = 0, farIdx = startIdx, maxDist = 0;
        while (qi < queue.length) {
            var u = queue[qi++];
            var du = dist[u];
            if (du > maxDist || (du === maxDist && lexLess(u, farIdx))) {
                maxDist = du;
                farIdx = u;
            }
            var nbs = adj[u];
            for (var k = 0; k < nbs.length; k++) {
                var v = nbs[k];
                if (allowedMap && !allowedMap[v]) continue;
                if (dist[v] === undefined) {
                    dist[v] = du + 1;
                    queue.push(v);
                }
            }
        }
        return { count: queue.length, farIdx: farIdx };
    }

    var compSeen = {};
    var components = [];
    for (i = 0; i < n; i++) {
        if (compSeen[i]) continue;
        var comp = [], q = [i], head = 0;
        compSeen[i] = true;
        while (head < q.length) {
            var cur = q[head++];
            comp.push(cur);
            for (j = 0; j < adj8[cur].length; j++) {
                var nxt = adj8[cur][j];
                if (!compSeen[nxt]) {
                    compSeen[nxt] = true;
                    q.push(nxt);
                }
            }
        }
        comp.sort(function (a, b) { return lexLess(a, b) ? -1 : 1; });
        components.push(comp);
    }

    var chains = [];
    for (var ci = 0; ci < components.length; ci++) {
        var c = components[ci];
        var compMap = {};
        for (i = 0; i < c.length; i++) compMap[c[i]] = true;
        var check4 = runBfs(c[0], adj4, compMap);
        var diamAdj = check4.count === c.length ? adj4 : adj8;
        var tip1 = runBfs(c[0], diamAdj, compMap).farIdx;
        var tip2 = runBfs(tip1, diamAdj, compMap).farIdx;
        var startIdx = lexLess(tip2, tip1) ? tip2 : tip1;

        var walked = {};
        var chain = [tiles[startIdx]];
        walked[startIdx] = true;
        var current = startIdx, lastDx = 0, lastDy = 0;

        while (chain.length < c.length) {
            var cands = [];
            for (i = 0; i < adj4[current].length; i++) {
                if (!walked[adj4[current][i]]) cands.push(adj4[current][i]);
            }
            if (!cands.length) {
                for (i = 0; i < adj8[current].length; i++) {
                    if (!walked[adj8[current][i]]) cands.push(adj8[current][i]);
                }
            }
            var chosen = -1;
            if (cands.length) {
                var bestDeg = Infinity, bestAlign = Infinity;
                for (i = 0; i < cands.length; i++) {
                    var cand = cands[i];
                    var deg = 0;
                    for (j = 0; j < adj4[cand].length; j++) {
                        if (!walked[adj4[cand][j]]) deg++;
                    }
                    var dx = tiles[cand].x - tiles[current].x;
                    var dy = tiles[cand].y - tiles[current].y;
                    var align = (lastDx !== 0 || lastDy !== 0) ? -(dx * lastDx + dy * lastDy) : 0;
                    if (chosen < 0 || deg < bestDeg ||
                        (deg === bestDeg && align < bestAlign) ||
                        (deg === bestDeg && align === bestAlign && lexLess(cand, chosen))) {
                        chosen = cand;
                        bestDeg = deg;
                        bestAlign = align;
                    }
                }
            } else {
                var bestD2 = Infinity;
                for (i = 0; i < c.length; i++) {
                    var rem = c[i];
                    if (walked[rem]) continue;
                    var rdx = tiles[rem].x - tiles[current].x;
                    var rdy = tiles[rem].y - tiles[current].y;
                    var d2 = rdx * rdx + rdy * rdy;
                    if (chosen < 0 || d2 < bestD2 || (d2 === bestD2 && lexLess(rem, chosen))) {
                        chosen = rem;
                        bestD2 = d2;
                    }
                }
            }
            if (chosen < 0) break;
            lastDx = tiles[chosen].x - tiles[current].x;
            lastDy = tiles[chosen].y - tiles[current].y;
            walked[chosen] = true;
            chain.push(tiles[chosen]);
            current = chosen;
        }
        chains.push(chain);
    }
    return chains;
}

// Selects flat boardwalk tiles along the water edge (Edge=1) or both water and outer edges (Edge>=2).
function riverSelectBoardwalkFurnitureEdgeChainsV09139(placedPathTiles, edgeWidth) {
    if (!placedPathTiles || !placedPathTiles.length) return [];
    var flatTiles = [];
    var ringByKey = {};
    var i;
    for (i = 0; i < placedPathTiles.length; i++) {
        var pt = placedPathTiles[i];
        if (!pt || !Number.isInteger(pt.x) || !Number.isInteger(pt.y)) continue;
        if (pt.slopeType !== 0) continue; // OpenRCT2 forbids path additions on sloped ramps.
        flatTiles.push(pt);
        ringByKey[pt.x + ',' + pt.y] = typeof pt.ring === 'number' ? pt.ring : 1;
    }
    if (!flatTiles.length) return [];
    var effectiveEdge = typeof edgeWidth === 'number' ? edgeWidth : landscapingWidth;
    var inner = [];
    for (i = 0; i < flatTiles.length; i++) {
        var r = typeof flatTiles[i].ring === 'number' ? flatTiles[i].ring : 1;
        if (r === 1) inner.push(flatTiles[i]);
    }
    var innerChains = riverOrderBoardwalkEdgeChainsV09139(inner.length ? inner : flatTiles);
    if (effectiveEdge <= 1) return innerChains;

    function hasOuterNeighbor(tileObj, ringVal) {
        for (var dy = -1; dy <= 1; dy++) {
            for (var dx = -1; dx <= 1; dx++) {
                if (!dx && !dy) continue;
                var nr = ringByKey[(tileObj.x + dx) + ',' + (tileObj.y + dy)];
                if (typeof nr === 'number' && nr > ringVal) return true;
            }
        }
        return false;
    }

    var outer = [];
    for (i = 0; i < flatTiles.length; i++) {
        var ft = flatTiles[i];
        var fr = typeof ft.ring === 'number' ? ft.ring : 1;
        if (fr > 1 && (fr >= effectiveEdge || !hasOuterNeighbor(ft, fr))) {
            outer.push(ft);
        }
    }
    if (!outer.length) return innerChains;
    return innerChains.concat(riverOrderBoardwalkEdgeChainsV09139(outer));
}

function riverHasTileFootpathAdditionV09139(tx, ty, targetZ) {
    if (typeof map === 'undefined' || !map || typeof map.getTile !== 'function') return false;
    var tile = map.getTile(tx, ty);
    if (!tile || !tile.elements) return false;
    for (var i = 0; i < tile.elements.length; i++) {
        var el = tile.elements[i];
        if (!el || el.type !== 'footpath') continue;
        var bz = typeof el.baseZ === 'number' ? el.baseZ : (typeof el.baseHeight === 'number' ? el.baseHeight * TERRAIN_BASE_STEP_Z : targetZ);
        if (targetZ === undefined || bz === targetZ) {
            return el.addition !== null && el.addition !== undefined;
        }
    }
    return false;
}

function riverDefaultFurnitureRngV09139() {
    if (typeof context !== 'undefined' && context && typeof context.getRandom === 'function') {
        try {
            var r = context.getRandom(0, 1000000);
            if (typeof r === 'number' && isFinite(r)) {
                if (r >= 0 && r < 1) return r;
                return Math.abs(Math.floor(r) % 1000000) / 1000000;
            }
        } catch (err) { /* fallback to Math.random */ }
    }
    return Math.random();
}

function riverPlanRiverwalkFurnitureV09139(placedPathTiles, opts) {
    opts = opts || {};
    if (!placedPathTiles || !placedPathTiles.length) return [];
    var rng = typeof opts.rng === 'function' ? opts.rng : riverDefaultFurnitureRngV09139;
    var activeSpecs = [];
    var i, cIdx, sIdx;
    for (i = 0; i < RIVERWALK_FURNITURE_KINDS_V09139.length; i++) {
        var kind = RIVERWALK_FURNITURE_KINDS_V09139[i];
        var obj = riverResolveFurnitureV09139(kind);
        if (!obj || obj.isNone || typeof obj.index !== 'number' || obj.index < 0) continue;
        var freq = Math.max(1, Math.min(10, Math.floor(getFurnitureFrequencyV09139(kind) || 1)));
        activeSpecs.push({ kind: kind, obj: obj, freq: freq });
    }
    if (!activeSpecs.length) return [];

    var chains = riverSelectBoardwalkFurnitureEdgeChainsV09139(placedPathTiles, opts.edgeWidth);
    if (!chains.length) return [];

    var occupied = {};
    for (i = 0; i < placedPathTiles.length; i++) {
        var pt = placedPathTiles[i];
        if (!pt || !Number.isInteger(pt.x) || !Number.isInteger(pt.y)) continue;
        if (riverHasTileFootpathAdditionV09139(pt.x, pt.y, pt.z)) {
            occupied[pt.x + ',' + pt.y] = true;
        }
    }

    var jobs = [];
    for (cIdx = 0; cIdx < chains.length; cIdx++) {
        var chain = chains[cIdx];
        if (!chain.length) continue;
        for (sIdx = 0; sIdx < activeSpecs.length; sIdx++) {
            var spec = activeSpecs[sIdx];
            var rawRand = rng();
            var normRand = (typeof rawRand === 'number' && isFinite(rawRand))
                ? Math.max(0, Math.min(0.9999999, rawRand - Math.floor(rawRand)))
                : 0;
            var offset = Math.floor(normRand * spec.freq);
            if (offset < 0) offset = 0;
            if (offset >= spec.freq) offset = spec.freq - 1;
            var maxNudge = spec.freq >= 2 ? Math.min(2, spec.freq - 1) : 0;

            for (var idx = offset; idx < chain.length; idx += spec.freq) {
                var chosenIdx = -1;
                var candidate = chain[idx];
                if (!occupied[candidate.x + ',' + candidate.y]) {
                    chosenIdx = idx;
                } else {
                    for (var d = 1; d <= maxNudge; d++) {
                        if (idx + d < chain.length) {
                            var plusTile = chain[idx + d];
                            if (!occupied[plusTile.x + ',' + plusTile.y]) {
                                chosenIdx = idx + d;
                                break;
                            }
                        }
                        if (idx - d >= 0) {
                            var minusTile = chain[idx - d];
                            if (!occupied[minusTile.x + ',' + minusTile.y]) {
                                chosenIdx = idx - d;
                                break;
                            }
                        }
                    }
                }
                if (chosenIdx >= 0) {
                    var picked = chain[chosenIdx];
                    occupied[picked.x + ',' + picked.y] = true;
                    jobs.push({
                        x: picked.x,
                        y: picked.y,
                        z: picked.z,
                        object: spec.obj.index,
                        kind: spec.kind,
                        name: spec.obj.name
                    });
                }
            }
        }
    }
    return jobs;
}

function riverPlaceRiverwalkFurnitureV09139(label, placedPathTiles, onComplete) {
    if (!placedPathTiles || !placedPathTiles.length) {
        if (typeof onComplete === 'function') onComplete({ placed: 0, failed: 0, total: 0 });
        return;
    }
    if (typeof network !== 'undefined' && network.mode !== 'none') {
        if (typeof onComplete === 'function') onComplete({ placed: 0, failed: 0, total: 0 });
        return;
    }
    if (typeof context === 'undefined' || !context ||
        typeof context.queryAction !== 'function' || typeof context.executeAction !== 'function') {
        if (typeof onComplete === 'function') onComplete({ placed: 0, failed: 0, total: 0 });
        return;
    }
    var jobs = riverPlanRiverwalkFurnitureV09139(placedPathTiles);
    if (!jobs.length) {
        if (typeof onComplete === 'function') onComplete({ placed: 0, failed: 0, total: 0 });
        return;
    }
    function resolveLiveFootpathZ(tx, ty, fallbackZ) {
        if (typeof map === 'undefined' || !map || typeof map.getTile !== 'function') return fallbackZ;
        var tile = map.getTile(tx, ty);
        if (!tile || !tile.elements) return fallbackZ;
        var firstFlat = null;
        for (var i = 0; i < tile.elements.length; i++) {
            var el = tile.elements[i];
            if (!el || el.type !== 'footpath') continue;
            var bz = typeof el.baseZ === 'number' ? el.baseZ : (typeof el.baseHeight === 'number' ? el.baseHeight * TERRAIN_BASE_STEP_Z : fallbackZ);
            if (bz === fallbackZ) return bz;
            if (firstFlat === null && !el.isSloped) firstFlat = bz;
        }
        return firstFlat !== null ? firstFlat : fallbackZ;
    }
    var counts = { bin: 0, light: 0, bench: 0 };
    riverRunQueuedActionsV09129(jobs, 'footpathadditionplace', function (job) {
        return {
            x: job.x * TILE_SIZE,
            y: job.y * TILE_SIZE,
            z: resolveLiveFootpathZ(job.x, job.y, job.z),
            object: job.object
        };
    }, function (job) {
        if (counts[job.kind] !== undefined) counts[job.kind]++;
    }, function (res) {
        addDiagnostic('RIVERWALK FURNITURE ' + label + ': placed ' + res.placed + '/' + res.total +
            ' item(s) (bins=' + counts.bin + ', lights=' + counts.light + ', benches=' + counts.bench +
            ', failed=' + res.failed + (res.firstError ? (' [' + res.firstError + ']') : '') + ').', false);
        if (typeof onComplete === 'function') onComplete(res);
    });
}

var boardwalkWindowClassV09138 = 'rwb_boardwalk';
var boardwalkWizardActiveV09138 = false;
var boardwalkWizardBusyV09138 = false;
var boardwalkWizardBatchActiveV09138 = false;
var boardwalkWizardRefreshClosingV09138 = false;
var boardwalkWizardLastPositionV09138 = null;
var boardwalkWizardSectionsV09138 = [];
var boardwalkWizardIndexV09138 = 0;
var boardwalkWizardWaterCoreV09138 = {};
var boardwalkWizardLabelV09138 = '';

function boardwalkResolveSectionTilesV09138(sec) {
    if (!sec || !sec.tiles) return [];
    if (!sec.isEndCap || !sec.cornerByKey) return sec.tiles;
    function sideHasActive(sideChar) {
        for (var i = 0; i < boardwalkWizardSectionsV09138.length; i++) {
            var s = boardwalkWizardSectionsV09138[i];
            if (!s.isEndCap && s.strokeIdx === sec.strokeIdx &&
                s.legIdx === sec.legIdx && s.side === sideChar && s.state !== 'skipped') {
                return true;
            }
        }
        return false;
    }
    var leftActive = sideHasActive('L');
    var rightActive = sideHasActive('R');
    return sec.tiles.filter(function (pt) {
        var cs = sec.cornerByKey[pt.x + ',' + pt.y] || 'C';
        if (cs === 'L') return leftActive;
        if (cs === 'R') return rightActive;
        return true;
    });
}

function boardwalkPreviewHighlightV09138() {
    if (!boardwalkWizardActiveV09138 || boardwalkWizardIndexV09138 < 0 ||
        boardwalkWizardIndexV09138 >= boardwalkWizardSectionsV09138.length) {
        return;
    }
    var sec = boardwalkWizardSectionsV09138[boardwalkWizardIndexV09138];
    var resolved = boardwalkResolveSectionTilesV09138(sec);
    var hl = [];
    for (var i = 0; i < resolved.length; i++) {
        hl.push({ x: resolved[i].x * TILE_SIZE, y: resolved[i].y * TILE_SIZE });
    }
    ui.tileSelection.range = null;
    ui.tileSelection.tiles = hl;
}

function boardwalkWizardCloseV09138(clearSelection) {
    var wasActive = boardwalkWizardActiveV09138;
    boardwalkWizardActiveV09138 = false;
    boardwalkWizardBusyV09138 = false;
    boardwalkWizardBatchActiveV09138 = false;
    boardwalkWizardSectionsV09138 = [];
    boardwalkWizardIndexV09138 = 0;
    boardwalkWizardWaterCoreV09138 = {};
    var existing = typeof ui !== 'undefined' && ui && typeof ui.getWindow === 'function'
        ? ui.getWindow(boardwalkWindowClassV09138) : null;
    if (existing) {
        boardwalkWizardRefreshClosingV09138 = true;
        try { existing.close(); } finally { boardwalkWizardRefreshClosingV09138 = false; }
    }
    if (clearSelection && typeof ui !== 'undefined' && ui && ui.tileSelection) {
        ui.tileSelection.range = null;
        ui.tileSelection.tiles = [];
    }
    if (wasActive) refreshWindow();
}

function boardwalkWizardFinishV09138() {
    if (boardwalkWizardBusyV09138 || boardwalkWizardBatchActiveV09138) return;
    var total = boardwalkWizardSectionsV09138.length;
    var built = boardwalkWizardSectionsV09138.filter(function (s) { return s.state === 'built'; }).length;
    var skipped = boardwalkWizardSectionsV09138.filter(function (s) { return s.state === 'skipped'; }).length;
    var pending = total - built - skipped;
    log('BOARDWALK WIZARD DONE: ' + built + ' added, ' + skipped + ' skipped, ' +
        pending + ' pending of ' + total + ' section(s).');
    boardwalkWizardCloseV09138(true);
    statusText = '';
    refreshWindow();
}

function boardwalkPlaceSectionV09138(section, onComplete) {
    var pathObj = riverResolvePathSurfaceV09126();
    if (!pathObj) {
        addDiagnostic('RIVERWALK PATHWAYS ' + boardwalkWizardLabelV09138 +
            ' skipped: no footpath_surface object is loaded in this park.', false);
        if (onComplete) onComplete(false);
        return;
    }
    if (typeof context === 'undefined' || !context ||
        typeof context.queryAction !== 'function' || typeof context.executeAction !== 'function') {
        if (onComplete) onComplete(false);
        return;
    }
    var railingsIdx = riverResolvePathRailingsV09127();
    var resolvedTiles = boardwalkResolveSectionTilesV09138(section);
    if (!resolvedTiles.length) {
        if (onComplete) onComplete(true, 0);
        return;
    }
    var placedPathTiles = [], flatCount = 0, slopedCount = 0;
    var waterCoreSet = boardwalkWizardWaterCoreV09138;
    var sectionLabel = boardwalkWizardLabelV09138 + ' #' + section.id;
    riverRunQueuedActionsV09129(resolvedTiles, 'footpathplace', function (job) {
        return {
            x: job.x * TILE_SIZE,
            y: job.y * TILE_SIZE,
            z: job.z,
            direction: 0xFF,
            object: pathObj.index,
            railingsObject: railingsIdx,
            slopeType: job.slopeType,
            slopeDirection: job.slopeDirection,
            constructFlags: 0
        };
    }, function (job) {
        placedPathTiles.push(job);
        if (job.slopeType === 1) slopedCount++;
        else flatCount++;
    }, function (res) {
        addDiagnostic('RIVERWALK PATHWAYS ' + sectionLabel + ': placed ' + res.placed + '/' + res.total +
            ' footpath tile(s) using "' + pathObj.name + '" (' + pathObj.identifier +
            ', index ' + pathObj.index + ', railings ' + railingsIdx + ', edge=' + landscapingWidth +
            ', flat=' + flatCount + ', sloped=' + slopedCount +
            ', failed=' + res.failed + (res.firstError ? (' [' + res.firstError + ']') : '') + ').', false);
        riverPlaceRiverwalkFencesV09129(sectionLabel, placedPathTiles, waterCoreSet, function () {
            riverPlaceRiverwalkFurnitureV09139(sectionLabel, placedPathTiles, function () {
                if (onComplete) onComplete(true, resolvedTiles.length);
            });
        });
    });
}

function boardwalkWizardAdvancePendingV09138(fromIdx) {
    var len = boardwalkWizardSectionsV09138.length;
    for (var i = fromIdx + 1; i < len; i++) {
        if (boardwalkWizardSectionsV09138[i].state === 'pending') return i;
    }
    for (i = 0; i < fromIdx; i++) {
        if (boardwalkWizardSectionsV09138[i].state === 'pending') return i;
    }
    return fromIdx;
}

function boardwalkWizardAddV09138() {
    if (!boardwalkWizardActiveV09138 || boardwalkWizardBusyV09138 || boardwalkWizardBatchActiveV09138) return;
    var sec = boardwalkWizardSectionsV09138[boardwalkWizardIndexV09138];
    if (!sec || sec.state === 'built') return;
    boardwalkWizardBusyV09138 = true;
    boardwalkPreviewOpenV09138();
    boardwalkPlaceSectionV09138(sec, function (ok, placedLen) {
        boardwalkWizardBusyV09138 = false;
        if (ok) {
            sec.state = 'built';
            var countLog = typeof placedLen === 'number' ? placedLen : sec.tiles.length;
            log('BOARDWALK SECTION ' + (boardwalkWizardIndexV09138 + 1) + ' ADDED (' + countLog + ' tiles).');
            boardwalkWizardIndexV09138 = boardwalkWizardAdvancePendingV09138(boardwalkWizardIndexV09138);
        }
        if (boardwalkWizardActiveV09138) boardwalkPreviewOpenV09138();
    });
}

function boardwalkWizardSkipV09138() {
    if (!boardwalkWizardActiveV09138 || boardwalkWizardBusyV09138 || boardwalkWizardBatchActiveV09138) return;
    var sec = boardwalkWizardSectionsV09138[boardwalkWizardIndexV09138];
    if (!sec || sec.state === 'built') return;
    sec.state = 'skipped';
    log('BOARDWALK SECTION ' + (boardwalkWizardIndexV09138 + 1) + ' SKIPPED.');
    boardwalkWizardIndexV09138 = boardwalkWizardAdvancePendingV09138(boardwalkWizardIndexV09138);
    boardwalkPreviewOpenV09138();
}

function boardwalkWizardAddAllV09138() {
    if (!boardwalkWizardActiveV09138 || boardwalkWizardBusyV09138 || boardwalkWizardBatchActiveV09138) return;
    var queue = [];
    var len = boardwalkWizardSectionsV09138.length;
    for (var n = 0; n < len; n++) {
        var idx = (boardwalkWizardIndexV09138 + n) % len;
        if (boardwalkWizardSectionsV09138[idx].state === 'pending') queue.push(idx);
    }
    if (!queue.length) return;
    boardwalkWizardBatchActiveV09138 = true;
    boardwalkPreviewOpenV09138();
    log('BOARDWALK ADD ALL: ' + queue.length + ' pending section(s) queued.');
    function pumpBatch() {
        while (queue.length && boardwalkWizardActiveV09138) {
            var nextIdx = queue.shift();
            var sec = boardwalkWizardSectionsV09138[nextIdx];
            if (!sec || sec.state !== 'pending') continue;
            boardwalkWizardIndexV09138 = nextIdx;
            var doneSync = false, waitAsync = false;
            boardwalkPlaceSectionV09138(sec, function (ok) {
                if (ok) sec.state = 'built';
                if (waitAsync) pumpBatch();
                else doneSync = true;
            });
            if (!doneSync) {
                waitAsync = true;
                return;
            }
        }
        boardwalkWizardBatchActiveV09138 = false;
        if (boardwalkWizardActiveV09138) {
            boardwalkPreviewOpenV09138();
        }
    }
    pumpBatch();
}

function boardwalkWizardNavigateV09138(delta) {
    if (!boardwalkWizardActiveV09138 || boardwalkWizardBusyV09138 || boardwalkWizardBatchActiveV09138) return;
    var target = boardwalkWizardIndexV09138 + delta;
    if (target < 0 || target >= boardwalkWizardSectionsV09138.length) return;
    boardwalkWizardIndexV09138 = target;
    boardwalkPreviewOpenV09138();
}

function boardwalkPreviewOpenV09138() {
    if (!boardwalkWizardActiveV09138 || !boardwalkWizardSectionsV09138.length) return;
    var existing = ui.getWindow(boardwalkWindowClassV09138);
    var defaultPos = existing ? null :
        (boardwalkWizardLastPositionV09138 || riverWorkflowChildPositionV09020(396, 196));
    var oldX = existing ? existing.x : (defaultPos ? defaultPos.x : null);
    var oldY = existing ? existing.y : (defaultPos ? defaultPos.y : null);
    if (existing) {
        boardwalkWizardLastPositionV09138 = { x: existing.x, y: existing.y };
        riverWorkflowRememberV09006(existing);
        boardwalkWizardRefreshClosingV09138 = true;
        try { existing.close(); } finally { boardwalkWizardRefreshClosingV09138 = false; }
    }
    boardwalkPreviewHighlightV09138();
    var sections = boardwalkWizardSectionsV09138;
    var idx = boardwalkWizardIndexV09138;
    var sec = sections[idx];
    var locked = boardwalkWizardBusyV09138 || boardwalkWizardBatchActiveV09138;
    var pendingCount = sections.filter(function (s) { return s.state === 'pending'; }).length;
    var fenceObj = typeof riverResolveFenceV09128 === 'function' ? riverResolveFenceV09128() : null;
    var hasFence = !!(fenceObj && !fenceObj.isNone && typeof fenceObj.index === 'number' && fenceObj.index >= 0);
    var resolvedCount = boardwalkResolveSectionTilesV09138(sec).length;
    var statusLabel = sec.state === 'built' ? 'Added' : (sec.state === 'skipped' ? 'Skipped' : sec.kindLabel);
    var detailText = statusLabel + ' - ' + resolvedCount + ' tile' + (resolvedCount === 1 ? '' : 's') +
        (hasFence ? ' (with fence)' : '');
    var uiArgs = {
        classification: boardwalkWindowClassV09138,
        title: 'Boardwalk Construction (' + (idx + 1) + ' of ' + sections.length + ')',
        width: 396,
        height: 196,
        colours: [7, 7, 7],
        widgets: [
            {
                type: 'groupbox', x: 12, y: 19, width: 372, height: 112,
                text: 'Add a boardwalk here? (' + (idx + 1) + ' of ' + sections.length + ')'
            },
            { type: 'groupbox', name: 'boardwalkInfoFrame', x: 42, y: 40, width: 312, height: 34, text: '' },
            { type: 'label', name: 'boardwalkSectionLabel', x: 50, y: 54, width: 296, height: 18, textAlign: 'centred', text: detailText },
            {
                type: 'button', name: 'boardwalkAddAction', x: 24, y: 94, width: 105, height: 24,
                text: boardwalkWizardBusyV09138 ? 'Adding...' : 'Add',
                isDisabled: locked || sec.state === 'built' || !resolvedCount,
                onClick: boardwalkWizardAddV09138
            },
            {
                type: 'button', name: 'boardwalkSkipAction', x: 144, y: 94, width: 105, height: 24,
                text: 'Skip',
                isDisabled: locked || sec.state === 'built' || sec.state === 'skipped',
                onClick: boardwalkWizardSkipV09138
            },
            {
                type: 'button', name: 'boardwalkAddAllAction', x: 264, y: 94, width: 105, height: 24,
                text: 'Add All',
                isDisabled: locked || !pendingCount,
                onClick: boardwalkWizardAddAllV09138
            },
            {
                type: 'button', name: 'boardwalkPreviousAction', x: 24, y: 148, width: 105, height: 24,
                text: '<< Previous',
                isDisabled: locked || idx === 0,
                onClick: function () { boardwalkWizardNavigateV09138(-1); }
            },
            {
                type: 'button', name: 'boardwalkNextAction', x: 144, y: 148, width: 105, height: 24,
                text: 'Next >>',
                isDisabled: locked || idx >= sections.length - 1,
                onClick: function () { boardwalkWizardNavigateV09138(1); }
            },
            {
                type: 'button', name: 'boardwalkDoneAction', x: 264, y: 148, width: 105, height: 24,
                text: 'Done',
                isDisabled: locked,
                onClick: boardwalkWizardFinishV09138
            }
        ],
        onUpdate: function () {
            var current = ui.getWindow(boardwalkWindowClassV09138);
            if (current) boardwalkWizardLastPositionV09138 = { x: current.x, y: current.y };
        },
        onClose: function () {
            if (boardwalkWizardRefreshClosingV09138 || !boardwalkWizardActiveV09138) return;
            boardwalkWizardActiveV09138 = false;
            boardwalkWizardBusyV09138 = false;
            boardwalkWizardBatchActiveV09138 = false;
            boardwalkWizardSectionsV09138 = [];
            boardwalkWizardWaterCoreV09138 = {};
            if (typeof ui !== 'undefined' && ui && ui.tileSelection) {
                ui.tileSelection.range = null;
                ui.tileSelection.tiles = [];
            }
            refreshWindow();
        }
    };
    if (oldX !== null && oldY !== null) {
        uiArgs.x = oldX;
        uiArgs.y = oldY;
        boardwalkWizardLastPositionV09138 = { x: oldX, y: oldY };
    }
    ui.openWindow(uiArgs);
    riverWorkflowRememberV09006(ui.getWindow(boardwalkWindowClassV09138));
}

function riverFlushRiverwalkPathwaysV09127(label) {
    var coreKeys = Object.keys(riverPendingPathwayCoreV09127);
    var coreMap = riverPendingPathwayCoreV09127;
    var strokesSnap = riverPendingPathwayStrokesV09138.slice();
    var widthSnap = riverPendingPathwayWidthV09138 || riverWidth;
    var bankSnap = riverPendingPathwayBankTypeV09138;
    riverResetPendingPathwaysV09127();
    if (!landscapingOptions.pathwaysWalls || landscapingWidth <= 0 || !coreKeys.length) return;
    if (typeof network !== 'undefined' && network.mode !== 'none') return;
    var pathObj = riverResolvePathSurfaceV09126();
    if (!pathObj) {
        addDiagnostic('RIVERWALK PATHWAYS ' + label + ' skipped: no footpath_surface object is loaded in this park.', false);
        return;
    }
    var coreTiles = [];
    for (var i = 0; i < coreKeys.length; i++) coreTiles.push(coreMap[coreKeys[i]]);
    var extraBed = typeof getPaintedRiverbedTiles === 'function' ? getPaintedRiverbedTiles() : [];
    var plan = riverPlanRiverwalkPathwaysV09127(coreTiles, extraBed);
    if (!plan.placements.length) {
        addDiagnostic('RIVERWALK PATHWAYS ' + label + ': 0 eligible edge tiles (edge=' + landscapingWidth +
            ', skippedSlope=' + plan.skippedSlope + ', prunedSlope=' + (plan.prunedDeadEndSlope || 0) +
            ', skippedOccupied=' + plan.skippedOccupied + ').', false);
        return;
    }
    var sections = riverPartitionBoardwalkSectionsV09138(plan.placements, strokesSnap, widthSnap, bankSnap);
    if (!sections.length) {
        addDiagnostic('RIVERWALK PATHWAYS ' + label + ': 0 selectable boardwalk sections.', false);
        return;
    }
    boardwalkWizardSectionsV09138 = sections;
    boardwalkWizardIndexV09138 = 0;
    boardwalkWizardWaterCoreV09138 = plan.waterCoreSet;
    boardwalkWizardLabelV09138 = label;
    boardwalkWizardActiveV09138 = true;
    boardwalkWizardBusyV09138 = false;
    boardwalkWizardBatchActiveV09138 = false;
    log('BOARDWALK WIZARD: ' + sections.length + ' section(s) ready (' +
        plan.placements.length + ' eligible tiles, edge=' + landscapingWidth + ').');
    boardwalkPreviewOpenV09138();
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
    if (typeof riverCommitActiveBuildUndoV09146 === 'function') riverCommitActiveBuildUndoV09146();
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
            // Texture changes are strictly opt-in and happen only after a
            // successful terrain/water build, never during planner preflight.
            if (typeof selectedBankType !== "undefined" && selectedBankType === "riverwalk") {
                riverPaintRiverwalkEdgesV09125(tiles);
            }
            if (landscapingOptions.pathwaysWalls && typeof riverRecordPendingPathwayCoreV09127 === 'function') {
                riverRecordPendingPathwayCoreV09127(tiles, bankTiles);
            }
            if(landscapingOptions.lushVegetation)
                riverLogForestV09102(riverPaintForestV09102(tiles,bankTiles,false),'ordinary river');
            var sandResult=riverPaintSandyTerrainV09099(tiles,bankTiles);
            if(sandResult.error)
                addDiagnostic('SANDY SHORE EXPERIMENT: '+sandResult.error+
                    '; texture rollback errors='+sandResult.rollbackErrors,true);
            else if(sandResult.skipped && landscapingOptions.sandyShore)
                addDiagnostic('SANDY SHORE EXPERIMENT skipped: '+sandResult.skipped,true);
            else if(sandResult.painted!==undefined)
                addDiagnostic('SANDY SHORE EXPERIMENT: painted '+sandResult.painted+
                    ' bed/bank tiles with loaded Sand surface index '+sandResult.sandIndex+
                    '; river terrain, water and edge styles unchanged.',false);
            var palmFlushRes = '';
            var forestFlushRes = '';
            if (!terrainBuildQueue) {
                dismissCompletedRiverPreview();
                if (typeof riverFlushTropicalPalmsV09123 === 'function')
                    palmFlushRes = riverFlushTropicalPalmsV09123('ordinary river') || '';
                if (typeof riverFlushForestTreesV09141 === 'function')
                    forestFlushRes = riverFlushForestTreesV09141('ordinary river') || '';
                if (typeof riverFlushRiverwalkPathwaysV09127 === 'function')
                    riverFlushRiverwalkPathwaysV09127('ordinary river');
                riverClearCompletedSelectionV09134();
            }
            statusText = palmFlushRes === 'no_trees'
                ? 'No beach trees selected; sandy shore built without trees.'
                : (forestFlushRes === 'no_trees'
                    ? 'No forest trees selected; forest shore built without trees.'
                    : (generateWater
                        ? "River, banks, and water generated successfully. Water Level: " + waterLevel + ". Total River Width: " + totalWidth + " tiles."
                        : "Riverbed and all bank rings generated successfully. Total River Width: " + totalWidth + " tiles."));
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
                    riverNotifyErrorV09145(PLUGIN_NAME, statusText);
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
            riverNotifyErrorV09145(PLUGIN_NAME, statusText);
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
                    riverNotifyErrorV09145(PLUGIN_NAME, statusText);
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
            riverNotifyErrorV09145(PLUGIN_NAME, statusText);
            if(completedCallback)completedCallback(false);else riverWorkClose();
        }
    }

    if(fastRiverCandidate&&fastRiverCandidate.profiles&&fastRiverCandidate.profiles.length){
        riverWorkUpdate('Building river','Applying accelerated shared-corner terrain profiles');
        rwbRiverFastApplyV09023(fastRiverCandidate,function(ok,changed,error,rollbackIncomplete){
            if(!ok){
                if(rollbackIncomplete){
                    generationInProgress=false;
                    statusText='Fast terrain operation stopped: rollback could not be verified. '+error;
                    addDiagnostic(statusText,true);refreshWindow();
                    riverNotifyErrorV09145(PLUGIN_NAME,statusText);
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

// Resolve the live value on every click, not the value captured at window creation.
function numericOptionState(name) {
    if(name==="riverWidth")return {value:riverWidth,allowed:[1,2,3,4,5,6,8,10]};
    if(name==="riverDepth")return {value:riverDepth,allowed:[1,2,3,4,5,6,8]};
    if(name==="waterLevel")return {value:waterLevel,allowed:getWaterLevelNumbers()};
    if(name==="landscapingWidth")return {value:landscapingWidth,allowed:LANDSCAPING_WIDTHS};
    if(name==="riverwalkBinFreq")return {value:riverwalkBinFrequency,allowed:RIVERWALK_FURNITURE_FREQUENCIES};
    if(name==="riverwalkLightFreq")return {value:riverwalkLightFrequency,allowed:RIVERWALK_FURNITURE_FREQUENCIES};
    if(name==="riverwalkBenchFreq")return {value:riverwalkBenchFrequency,allowed:RIVERWALK_FURNITURE_FREQUENCIES};
    return null;
}
function stepNumericOption(name,direction,change) {
    var state=numericOptionState(name);
    if(!state)return;
    var index=state.allowed.indexOf(state.value);
    var target=index+direction;
    if(index<0||target<0||target>=state.allowed.length)return;
    change(state.allowed[target]);
}
function refreshNumericOption(win,name) {
    var state=numericOptionState(name);
    if(!state)return;
    var spinner=win.findWidget(name+"Spinner");
    if(spinner)spinner.text=String(state.value);
}

// Native OpenRCT2 spinner helper for compact River Dimensions & Landscaping controls.
function getWaterLevelNumbers() {
    var values=[];
    for(var n=1;n<=riverDepth;n++)values.push(n);
    return values;
}
function nativeSpinnerWidgets(name, caption, labelX, y, labelWidth, controlX, controlWidth, value, tooltip, change, isDisabled) {
    return [
        {type:"label",name:name+"Label",x:labelX,y:y+2,width:labelWidth,height:14,
            text:caption,isDisabled:!!isDisabled},
        {type:"spinner",name:name+"Spinner",x:controlX,y:y,width:controlWidth,height:15,
            text:String(value),tooltip:tooltip,isDisabled:!!isDisabled,
            onDecrement:function(){stepNumericOption(name,-1,change);},
            onIncrement:function(){stepNumericOption(name,1,change);}}
    ];
}

function buildRiverwalkFurnitureRowWidgetsV09139(isPathwaysWalls) {
    var widgets = [];
    var baseDisabled = landscapingWidth <= 0 || generationInProgress;
    for (var i = 0; i < RIVERWALK_FURNITURE_KINDS_V09139.length; i++) {
        (function (kind) {
            var meta = RIVERWALK_FURNITURE_META_V09139[kind];
            var state = riverGetFurniturePickerStateV09139(kind);
            var active = state.active;
            var previewId = active ? riverGetFurniturePreviewImageIdV09139(active, SWATCH_CANVAS_W, SWATCH_CANVAS_H) : null;
            var freqDisabled = baseDisabled || !active || active.isNone;
            widgets.push({
                type: "label", name: meta.labelWidget, x: meta.colXLabel, y: 298,
                width: meta.colLabelW, height: 14, text: meta.label,
                isVisible: isPathwaysWalls, isDisabled: baseDisabled
            });
            widgets.push(Object.assign({
                type: "button", name: meta.buttonWidget, x: meta.colControlX, y: 271,
                width: SWATCH_BTN_WIDTH, height: SWATCH_BTN_HEIGHT, border: true,
                isVisible: isPathwaysWalls, isDisabled: baseDisabled,
                tooltip: (active && !active.isNone)
                    ? (meta.displayName + ": " + active.name + (landscapingWidth <= 0 ? " (set Edge > 0 to enable)" : " (click to change)"))
                    : (meta.displayName + ": None" + (landscapingWidth <= 0 ? " (set Edge > 0 to enable)" : " (click to choose)")),
                onClick: function () { openFurnitureStylePickerV09139(kind); }
            }, (typeof previewId === "number")
                ? { image: previewId }
                : { text: active ? active.name.slice(0, 6) : "None" }));
            var spinnerPair = nativeSpinnerWidgets(
                meta.freqOption, "Freq:", meta.colXLabel, 344, meta.colLabelW, meta.colControlX, 56,
                getFurnitureFrequencyV09139(kind), meta.freqTooltip,
                function (v) { setRiverwalkFurnitureFrequency(kind, v); },
                freqDisabled
            );
            spinnerPair[0].isVisible = isPathwaysWalls;
            spinnerPair[1].isVisible = isPathwaysWalls;
            widgets.push(spinnerPair[0], spinnerPair[1]);
        })(RIVERWALK_FURNITURE_KINDS_V09139[i]);
    }
    return widgets;
}

function buildTropicalTreeRowWidgetsV09140(treeStyleMode) {
    var widgets = [];
    var mode = typeof treeStyleMode === "string" ? treeStyleMode : (treeStyleMode ? "tropical" : null);
    var showTrees = !!mode;
    var meta = getTreeStyleMetaV09141(mode || "tropical");
    var resolved = showTrees ? riverResolveSelectedTreesV09141(mode) : [];
    var treeDisabled = landscapingWidth <= 0 || generationInProgress;
    widgets.push({
        type: "label", name: "tropicalTreesCountLabel", x: 218, y: 175, width: 106, height: 14,
        text: resolved.length > 0 ? ("Trees: " + resolved.length + " / " + TROPICAL_TREE_MAX_SLOTS) : "Trees: None",
        isVisible: showTrees, isDisabled: treeDisabled
    });
    for (var s = 0; s < TROPICAL_TREE_MAX_SLOTS; s++) {
        (function (slotIdx) {
            var baseX = 16 + slotIdx * 62;
            var entry = resolved[slotIdx] || null;
            var item = entry ? entry.tree : null;
            var cfg = entry ? entry.config : null;
            var previewId = riverGetTreePreviewImageIdV09140(item, cfg, "slot" + slotIdx, SWATCH_CANVAS_W, SWATCH_CANVAS_H);
            var slots = (showTrees && item)
                ? riverDetectFenceColourSlotsV09132(item)
                : { primary: false, secondary: false, tertiary: false };
            widgets.push(Object.assign({
                type: "button", name: "tropicalTreeSlotButton_" + slotIdx, x: baseX, y: 195,
                width: SWATCH_BTN_WIDTH, height: SWATCH_BTN_HEIGHT, border: true,
                isVisible: showTrees, isDisabled: treeDisabled,
                tooltip: item
                    ? (meta.slotPrefix + " " + (slotIdx + 1) + ": " + item.name + (landscapingWidth <= 0 ? " (set Edge > 0 to enable)" : " (click to change)"))
                    : (meta.slotPrefix + " " + (slotIdx + 1) + ": None" + (landscapingWidth <= 0 ? " (set Edge > 0 to enable)" : " (click to choose trees)")),
                onClick: function () { openTropicalTreePickerV09140(); }
            }, (typeof previewId === "number")
                ? { image: previewId }
                : { text: item ? item.name.slice(0, 6) : "None" }));
            widgets.push({
                type: "colourpicker", name: "tropicalTreeSlotPrimary_" + slotIdx,
                x: baseX + 48, y: 195, width: 12, height: 12,
                colour: cfg ? cfg.primaryColour : TROPICAL_TREE_DEFAULT_PRIMARY,
                isVisible: slots.primary, isDisabled: treeDisabled,
                tooltip: "Tree " + (slotIdx + 1) + " primary color",
                onChange: function (c) { setTropicalTreeSlotColourV09140(slotIdx, 1, c); }
            });
            widgets.push({
                type: "colourpicker", name: "tropicalTreeSlotSecondary_" + slotIdx,
                x: baseX + 48, y: 207, width: 12, height: 12,
                colour: cfg ? cfg.secondaryColour : TROPICAL_TREE_DEFAULT_SECONDARY,
                isVisible: slots.secondary, isDisabled: treeDisabled,
                tooltip: "Tree " + (slotIdx + 1) + " secondary color",
                onChange: function (c) { setTropicalTreeSlotColourV09140(slotIdx, 2, c); }
            });
            widgets.push({
                type: "colourpicker", name: "tropicalTreeSlotTertiary_" + slotIdx,
                x: baseX + 48, y: 219, width: 12, height: 12,
                colour: cfg ? cfg.tertiaryColour : TROPICAL_TREE_DEFAULT_TERTIARY,
                isVisible: slots.tertiary, isDisabled: treeDisabled,
                tooltip: "Tree " + (slotIdx + 1) + " tertiary color",
                onChange: function (c) { setTropicalTreeSlotColourV09140(slotIdx, 3, c); }
            });
        })(s);
    }
    return widgets;
}

function buildRiverTabWidgets() {
    var colorable = isWaterfallColorable();
    var landscapingActive = isLandscapingStyleSelected();
    var isRiverwalkSelected = selectedBankType === "riverwalk" || !!landscapingOptions.pathwaysWalls;
    var isPathwaysWalls = isRiverwalkSelected;
    var treeStyleMode = getActiveTreeStyleModeV09141();
    var yOff = getRiverStyleExtraHeightV09140();
    var densityActive = landscapingActive && landscapingWidth > 0 && !isPathwaysWalls;
    var wallState = riverGetCanalWallDropdownStateV09126();
    var wallPreviewId = wallState.active
        ? riverGetStaticSwatchPreviewImageIdV09140(wallState.active, "wall-btn", SWATCH_CANVAS_W, SWATCH_CANVAS_H) : null;
    var pathState = riverGetPathSurfacePickerStateV09126();
    var pathPreviewId = pathState.active
        ? riverGetStaticSwatchPreviewImageIdV09140(pathState.active, "path-btn", SWATCH_CANVAS_W, SWATCH_CANVAS_H) : null;
    var pathDisabled = pathState.disabled || landscapingWidth <= 0 || generationInProgress;
    var fenceState = riverGetFencePickerStateV09128();
    var fenceDisabled = landscapingWidth <= 0 || generationInProgress;
    var fencePreviewId = fenceState.active
        ? riverGetFencePreviewImageIdV09128(fenceState.active, SWATCH_CANVAS_W, SWATCH_CANVAS_H) : null;
    var fenceSlots = (isPathwaysWalls && fenceState.active && !fenceState.active.isNone)
        ? riverDetectFenceColourSlotsV09132(fenceState.active)
        : { primary: false, secondary: false, tertiary: false };
    return [
        // Group 1: River Dimensions (pure waterway geometry + combined footprint readouts)
        { type:"groupbox", x:8, y:49, width:324, height:82, text:"River Dimensions" },
        ...nativeSpinnerWidgets("riverWidth", "Bed Width:", 16, 65, 74, 92, 70, riverWidth,
            "Flat riverbed width in tiles", function(v){
                riverWidth=v;riverHighlightCache=null;invalidateRiverAnalysis();
                if(riverPoints.length>0&&!riverPreviewDismissedAfterBuild)refreshPathPreview();
                maybeAutoSaveUserSettings();refreshWindow();
            }),
        ...nativeSpinnerWidgets("riverDepth", "Depth:", 178, 65, 72, 254, 70, riverDepth,
            "River depth in height levels", function(v){
                riverDepth=v;if(waterLevel>riverDepth)waterLevel=riverDepth;
                riverHighlightCache=null;invalidateRiverAnalysis();
                if(riverPoints.length>0&&!riverPreviewDismissedAfterBuild)refreshPathPreview();
                maybeAutoSaveUserSettings();refreshWindow();
            }),
        ...nativeSpinnerWidgets("waterLevel", "Water Level:", 16, 85, 74, 92, 70, waterLevel,
            "Water depth above the flat riverbed", function(v){
                waterLevel=v;maybeAutoSaveUserSettings();refreshWindow();
            }),
        { type:"label", name:"totalWidthLabel", x:16, y:108, width:152, height:14,
            text:formatFootprintSummary() },
        { type:"label", name:"landscapingTotalLabel", x:172, y:108, width:152, height:14,
            text:formatEdgeSummary() },

        // Group 2: River Style (unified bank shape + shoreline landscaping)
        { type:"groupbox", name:"riverStyleGroupBox", x:8, y:137, width:324, height:102+yOff, text:"River Style" },
        { type:"label", x:16, y:155, width:36, height:14, text:"Style:" },
        { type:"dropdown", name:"landscapingTypeDropdown", x:54, y:153, width:156, height:15,
            items:["Natural (Plain)","Forest","Rocky Shore","Riverwalk","Tropical Beach","Cliffs"],
            selectedIndex:getLandscapingDropdownIndex(),
            tooltip:"Riverbank shape and shoreline landscaping style",
            onChange:function(i){
                var options=["none","lushVegetation","rockyShore","pathwaysWalls","sandyShore","cliffs"];
                if(i>=0&&i<options.length)setLandscapingOption(options[i],true);
            } },
        ...nativeSpinnerWidgets("landscapingWidth", "Edge:", 218, 153, 34, 254, 70, landscapingWidth,
            "Landscaping / walkway band width outside the riverbanks", function(v){
                if(!isLandscapingStyleSelected())return;
                landscapingWidth=v;riverHighlightCache=null;riverHighlightKeySet={};
                riverHighlightCachedStrokes=0;riverHighlightWidthSignature="";
                if(riverPoints.length>0&&!riverPreviewDismissedAfterBuild)refreshPathPreview();
                maybeAutoSaveUserSettings();refreshWindow();
            }, !landscapingActive),
        { type:"label", name:"landscapingDensityLabel", x:16, y:175, width:48, height:14,
            text:"Density:", isVisible:!isPathwaysWalls, isDisabled:!densityActive },
        { type:"dropdown", name:"landscapingDensityDropdown", x:68, y:173, width:142, height:15,
            items:["Low","Medium","High"],
            selectedIndex:LANDSCAPING_DENSITIES.indexOf(landscapingDensity),
            isVisible:!isPathwaysWalls, isDisabled:!densityActive,
            tooltip:formatDensityTooltipV09141(),
            onChange:function(i){
                if(i>=0&&i<LANDSCAPING_DENSITIES.length)setLandscapingDensity(LANDSCAPING_DENSITIES[i]);
            } },
        { type:"label", name:"riverwalkStraightenLabel", x:16, y:175, width:98, height:14,
            text:"Auto-straighten:", isVisible:isRiverwalkSelected, isDisabled:generationInProgress },
        { type:"dropdown", name:"riverwalkStraightenDropdown", x:116, y:173, width:94, height:15,
            items:["Strong","Medium","Low","Off"],
            selectedIndex:RIVERWALK_STRAIGHTEN_MODES.indexOf(riverwalkStraightenMode),
            isVisible:isRiverwalkSelected, isDisabled:generationInProgress,
            tooltip:"How strongly Riverwalk straightens drawn paths (Strong, Medium, Low, or Off)",
            onChange:function(i){
                if(i>=0&&i<RIVERWALK_STRAIGHTEN_MODES.length)setRiverwalkStraightenMode(RIVERWALK_STRAIGHTEN_MODES[i]);
            } },
        { type:"label", name:"riverStyleHintLabel", x:16, y:207, width:308, height:14,
            text:formatRiverStyleHint(), isVisible:!isRiverwalkSelected&&!treeStyleMode },
        { type:"label", name:"canalWallStyleLabel", x:16, y:222, width:32, height:14,
            text:"Wall:", isVisible:isPathwaysWalls, isDisabled:wallState.disabled||generationInProgress },
        Object.assign({
            type:"button", name:"canalWallStyleButton", x:50, y:195, width:SWATCH_BTN_WIDTH, height:SWATCH_BTN_HEIGHT,
            border:true, isVisible:isPathwaysWalls, isDisabled:wallState.disabled||generationInProgress,
            tooltip:wallState.active?("Canal wall: "+wallState.active.name+" (click to change)"):"Click to choose canal wall style",
            onClick:function(){openCanalWallStylePickerV09126();}
        }, (typeof wallPreviewId==="number")
            ? { image:wallPreviewId }
            : { text:wallState.active?wallState.active.name.slice(0,6):"Wall" }),
        { type:"label", name:"riverwalkPathStyleLabel", x:116, y:222, width:34, height:14,
            text:"Path:", isVisible:isPathwaysWalls, isDisabled:pathDisabled },
        Object.assign({
            type:"button", name:"riverwalkPathStyleButton", x:152, y:195, width:SWATCH_BTN_WIDTH, height:SWATCH_BTN_HEIGHT,
            border:true, isVisible:isPathwaysWalls, isDisabled:pathDisabled,
            tooltip:pathState.active?("Path style: "+pathState.active.name+(landscapingWidth<=0?" (set Edge > 0 to enable)":" (click to change)")):"Click to choose path style",
            onClick:function(){openPathStylePickerV09126();}
        }, (typeof pathPreviewId==="number")
            ? { image:pathPreviewId }
            : { text:pathState.active?pathState.active.name.slice(0,6):"Path" }),
        { type:"label", name:"riverwalkFenceStyleLabel", x:216, y:222, width:42, height:14,
            text:"Fence:", isVisible:isPathwaysWalls, isDisabled:fenceDisabled },
        Object.assign({
            type:"button", name:"riverwalkFenceStyleButton", x:260, y:195, width:SWATCH_BTN_WIDTH, height:SWATCH_BTN_HEIGHT,
            border:true, isVisible:isPathwaysWalls, isDisabled:fenceDisabled,
            tooltip:(fenceState.active&&!fenceState.active.isNone)
                ? ("Fence style: "+fenceState.active.name+(landscapingWidth<=0?" (set Edge > 0 to enable)":" (click to change)"))
                : ("Fence style: None"+(landscapingWidth<=0?" (set Edge > 0 to enable)":" (click to choose canal fence)")),
            onClick:function(){openFenceStylePickerV09128();}
        }, (typeof fencePreviewId==="number")
            ? { image:fencePreviewId }
            : { text:fenceState.active?fenceState.active.name.slice(0,6):"None" }),
        // Native 12x12 stacked colour pickers matching OpenRCT2's Scenery window (3 x 12 = 36px height).
        { type:"colourpicker", name:"riverwalkFencePrimaryColourPicker", x:310, y:195, width:12, height:12,
            colour:riverwalkFencePrimaryColour, isVisible:fenceSlots.primary, isDisabled:fenceDisabled,
            tooltip:"Fence primary color",
            onChange:function(c){setRiverwalkFenceColour(1,c);} },
        { type:"colourpicker", name:"riverwalkFenceSecondaryColourPicker", x:310, y:207, width:12, height:12,
            colour:riverwalkFenceSecondaryColour, isVisible:fenceSlots.secondary, isDisabled:fenceDisabled,
            tooltip:"Fence secondary color",
            onChange:function(c){setRiverwalkFenceColour(2,c);} },
        { type:"colourpicker", name:"riverwalkFenceTertiaryColourPicker", x:310, y:219, width:12, height:12,
            colour:riverwalkFenceTertiaryColour, isVisible:fenceSlots.tertiary, isDisabled:fenceDisabled,
            tooltip:"Fence tertiary color",
            onChange:function(c){setRiverwalkFenceColour(3,c);} },
        ...buildRiverwalkFurnitureRowWidgetsV09139(isPathwaysWalls),
        ...buildTropicalTreeRowWidgetsV09140(treeStyleMode),

        // Group 3: Waterfall Settings (dedicated section for waterfall options)
        { type:"groupbox", name:"waterfallSettingsGroupBox", x:8, y:245+yOff, width:324, height:82, text:"Waterfall Settings" },
        { type:"checkbox", name:"waterfallChurnOption", x:16, y:262+yOff, width:158, height:15,
            text:"Waterfall churn", isChecked:waterfallChurnEnabled,
            tooltip:"Default setting: add animated whitewater churn at waterfall drops",
            onChange:function(checked){setWaterfallChurnEnabled(checked);} },
        { type:"label", name:"waterfallColourLabel", x:214, y:263+yOff, width:92, height:14,
            text:"Waterfall color:", isVisible:colorable },
        { type:"colourpicker", name:"waterfallColourPicker", x:310, y:262+yOff, width:14, height:14,
            colour:WATERFALL_WALL_PRIMARY_COLOUR, isVisible:colorable,
            tooltip:"Waterfall color (used by colorable waterfall objects)",
            onChange:function(colour){setWaterfallWallColour(colour);} },
        { type:"label", name:"waterfallNaturalizeLabel", x:16, y:283+yOff, width:66, height:14,
            text:"Naturalize:" },
        { type:"dropdown", name:"waterfallNaturalizeDropdown", x:84, y:281+yOff, width:88, height:15,
            items:["Off","Low","High"],
            selectedIndex:Math.max(0,WATERFALL_NATURALIZE_MODES.indexOf(waterfallNaturalizeMode)),
            isDisabled:generationInProgress||waterfallBuildBusy||waterfallWizardBusy,
            tooltip:"Default Naturalize setting: randomly indent/protrude interior waterfall tiles (Low: 1 tile, High: up to 2 tiles)",
            onChange:function(i){
                if(i>=0&&i<WATERFALL_NATURALIZE_MODES.length)setWaterfallNaturalizeMode(WATERFALL_NATURALIZE_MODES[i]);
            } },
        { type:"label", name:"waterfallPoolWidthLabel", x:16, y:303+yOff, width:66, height:14,
            text:"Pool width:" },
        { type:"dropdown", name:"waterfallPoolWidthDropdown", x:84, y:301+yOff, width:160, height:15,
            items:WATERFALL_POOL_WIDTH_LABELS.slice(),
            selectedIndex:waterfallDefaultPoolExtra,
            isDisabled:generationInProgress||waterfallBuildBusy||waterfallWizardBusy,
            tooltip:"Default width of intermediate pools on multi-drop waterfalls (Natural, +1, or +2 tiles per side)",
            onChange:function(i){setWaterfallDefaultPoolExtra(i);} },

        // Group 4: Build Waterway
        { type:"groupbox", name:"buildWaterwayGroupBox", x:8, y:333+yOff, width:324, height:74, text:"Build Waterway" },
        { type:"button", name:"selectPathButton", x:16, y:349+yOff, width:184, height:22,
            text:"Select River Path", isPressed:isDrawing, isDisabled:generationInProgress,
            tooltip:"Toggle map drawing tool to drag a river path",
            onClick:toggleDrawingTool },
        { type:"button", name:"undoButton", x:206, y:349+yOff, width:56, height:22,
            text:"Undo", isDisabled:riverPoints.length===0||generationInProgress,
            tooltip:"Remove the last drawn stroke",
            onClick:undoPoint },
        { type:"button", name:"clearButton", x:268, y:349+yOff, width:56, height:22,
            text:"Clear", isDisabled:riverPoints.length===0||generationInProgress,
            tooltip:"Clear the entire selected river path",
            onClick:clearPathWithConfirmV09147 },
        { type:"button", name:"generateButton", x:16, y:377+yOff, width:204, height:24,
            text:"Build River", isDisabled:riverPoints.length<2||generationInProgress||riverUndoBusyV09146,
            tooltip:"Build the river terrain, water, banks, and waterfalls",
            onClick:riverBuildWithFeedback },
        { type:"button", name:"undoRiverButton", x:226, y:377+yOff, width:98, height:24,
            text:riverUndoBusyV09146?"Undoing...":"Undo River",
            isDisabled:!riverCanUndoBuildV09146()||generationInProgress||waterfallBuildBusy||waterfallWizardBusy||waterfallWizardStarting||waterfallWizardUndoing||boardwalkWizardBusyV09138,
            tooltip:"Undo a recently built river (terrain, water, waterfalls, paths & trees)",
            onClick:riverHandleUndoRiverButtonV09147 },

        // Bottom settings persistence row (River tab only)
        { type:"checkbox", name:"autoSaveSettingsCheckbox", x:10, y:416+yOff, width:200, height:15,
            text:"Auto-save settings", isChecked:autoSaveSettings,
            tooltip:"Automatically remember your options whenever you change them",
            onChange:function(checked){setAutoSaveSettings(checked);} },
        { type:"button", name:"saveUserSettingsButton", x:246, y:413+yOff, width:86, height:20,
            text:"Save Now",
            isDisabled:autoSaveSettings||generationInProgress||waterfallBuildBusy||waterfallWizardBusy,
            tooltip:"Save current options as your default settings",
            onClick:function(){saveUserSettings(false);} }
    ];
}

function buildInfoTabWidgets() {
    return [
        { type:"groupbox", x:8, y:49, width:324, height:86, text:"About Water Wizard" },
        { type:"label", x:16, y:65, width:308, height:14, text:PLUGIN_NAME+" (v"+PLUGIN_VERSION+")" },
        { type:"label", x:16, y:81, width:308, height:14, text:"River, bank, waterfall & landscaping builder." },
        { type:"label", x:16, y:97, width:308, height:14, text:"github.com/JeremyRadosh/Water-Wizard" },
        { type:"label", x:16, y:113, width:308, height:14, text:"Authors: Jeremy Radosh & OpenAI | MIT" },

        { type:"groupbox", x:8, y:141, width:324, height:72, text:"Quick Guide" },
        { type:"label", x:16, y:157, width:308, height:14, text:"1. Set river dimensions, bank, and landscaping." },
        { type:"label", x:16, y:173, width:308, height:14, text:"2. Click Select River Path and drag on the map." },
        { type:"label", x:16, y:189, width:308, height:14, text:"3. Click Build River, then configure waterfalls." },

        { type:"groupbox", x:8, y:219, width:324, height:64, text:"Latest Changes" },
        { type:"label", x:16, y:235, width:308, height:14, text:"v"+PLUGIN_VERSION+": Undo River reverts an entire" },
        { type:"label", x:16, y:251, width:308, height:14, text:"river build (terrain, water, waterfalls, trees)." },
        { type:"label", x:16, y:267, width:308, height:14, text:"See CHANGELOG.md on GitHub for full history." }
    ];
}

function openMainWindow() {
    var existing = ui.getWindow(WINDOW_CLASS);
    if (existing) {
        windowWasOpen = true;
        existing.bringToFront();
        refreshWindow();
        return;
    }

    var startTabIndex = activeTab === "info" ? 1 : 0;
    var winDesc = {
        classification: WINDOW_CLASS,
        title: PLUGIN_NAME,
        width: MAIN_WINDOW_WIDTH,
        height: startTabIndex === 1 ? MAIN_WINDOW_INFO_HEIGHT : getRiverTabWindowHeight(),
        colours: [7, 7, 7],
        tabIndex: startTabIndex,
        tabs: [
            { image: "water", widgets: buildRiverTabWidgets() },
            // Animated Information Kiosk "i" tab icon (SPR_TAB_KIOSKS_AND_FACILITIES_0), matching Scenery Manager.
            { image: { frameBase: 5367, frameCount: 8, frameDuration: 4 }, widgets: buildInfoTabWidgets() }
        ],
        onTabChange: function () {
            closeVisualObjectPickerV09126();
            riverCloseConfirmDialogV09147();
            riverCloseUndoPickerV09147(false);
            handleMainWindowTabChange();
        },
        onClose: function () {
            closeVisualObjectPickerV09126();
            riverCloseConfirmDialogV09147();
            riverCloseUndoPickerV09147(true);
            var closing = ui.getWindow(WINDOW_CLASS);
            if (closing && typeof closing.x === "number" && typeof closing.y === "number") {
                lastWindowPosition = { x: closing.x, y: closing.y };
            }
        }
    };
    if (lastWindowPosition) {
        winDesc.x = lastWindowPosition.x;
        winDesc.y = lastWindowPosition.y;
    }
    ui.openWindow(winDesc);
    windowWasOpen = true;
}

function monitorWindowClose() {
    pollWaterWizardTestBridge();
    if (!windowWasOpen) return;
    if (ui.getWindow(WINDOW_CLASS)) return;

    windowWasOpen = false;
    riverPoints = [];
    riverStrokeStarts = [];
    riverHighlightCache = null;
    riverHighlightKeySet = {};
    riverHighlightCachedStrokes = 0;
    riverHighlightWidthSignature = "";
    isDrawing = false;
    dragActive = false;
    lastValidDragMapCoords = null;

    if (ui.tool && ui.tool.id === TOOL_ID) {
        try { ui.tool.cancel(); } catch (err) { log("Could not cancel active map tool after window close: " + err); }
    }
    restoreOriginalTileSelection();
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
        if (typeof globalThis !== "undefined") {
            globalThis.__waterWizardTestBridge = {
                version: PLUGIN_VERSION,
                handle: handleWaterWizardTestBridgeRequest
            };
        }
        ui.registerMenuItem(PLUGIN_NAME, function () {
            openMainWindow();
        });
        if (typeof context.subscribe === "function") {
            context.subscribe("map.change", function () {
                riverClearFencePreviewCacheV09128();
                riverLastBuiltFixtureV09134 = null;
                riverResetBuildUndoStackV09146();
            });
        }
        context.setInterval(monitorWindowClose, 250);
        log("Loaded v" + PLUGIN_VERSION + ". Open it from the Map menu.");
    }
});
