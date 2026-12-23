// Offline regression tests for Forest 1-5 selectable Trees & Shrubs/Rocks placement,
// woodland-first ordering, custom per-item colours, per-item density, zero-scenery warning guard,
// post-waterfall ordering, rock/edge safety, multi-shrub/tree co-occupancy, and random scatter.
'use strict';

const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const pluginPath = process.argv[2] || path.join(__dirname, '../../src/water-wizard.js');
const source = fs.readFileSync(pluginPath, 'utf8');

const FLAG_FULL = 1;
const FLAG_TREE = 1 << 28;

function buildSandbox(smallSceneryObjects, W = 50, H = 40) {
    const tiles = [];
    for (let y = 0; y < H; y++) {
        tiles[y] = [];
        for (let x = 0; x < W; x++) {
            tiles[y][x] = {
                numElements: 1,
                elements: [{
                    type: 'surface',
                    baseHeight: 14,
                    slope: 0,
                    waterHeight: 0,
                    surfaceStyle: 0,
                    edgeStyle: 0,
                    hasOwnership: true
                }],
                getElement(i) { return this.elements[i]; }
            };
        }
    }
    const placedScenery = [];
    const logs = [];
    const uiErrors = [];
    let timers = [];
    let nextTimerId = 1;

    const map = {
        size: { x: W, y: H },
        getTile(x, y) { return (x >= 0 && y >= 0 && x < W && y < H) ? tiles[y][x] : null; },
        getAllEntitiesOnTile() { return []; }
    };
    const ui = {
        tileSelection: { range: null, tiles: [] },
        tool: null,
        getWindow() { return null; },
        openWindow() { return { close() {}, bringToFront() {}, findWidget() { return null; } }; },
        registerMenuItem() {},
        showError(t, m) { uiErrors.push({ title: t, message: m }); logs.push('SHOW_ERROR: ' + m); }
    };
    const context = {
        sharedStorage: { get() {}, set() {} },
        setInterval() { return 0; },
        clearInterval() {},
        setTimeout(fn) { const id = nextTimerId++; timers.push({ id, fn }); return id; },
        clearTimeout(id) { timers = timers.filter(t => t.id !== id); },
        queryAction(action, args, cb) { if (cb) cb({ error: 0 }); },
        executeAction(action, args, cb) {
            if (action === 'smallsceneryplace') {
                const tx = Math.floor(args.x / 32), ty = Math.floor(args.y / 32);
                placedScenery.push(Object.assign({ tx, ty }, args));
                const tile = map.getTile(tx, ty);
                if (tile) {
                    tile.elements.push({ type: 'small_scenery', object: args.object, direction: args.direction, quadrant: args.quadrant });
                    tile.numElements = tile.elements.length;
                }
            }
            if (cb) cb({ error: 0 });
        }
    };
    const objectManager = {
        getAllObjects(kind) {
            if (kind === 'small_scenery') return smallSceneryObjects;
            if (kind === 'terrain_surface') return [
                { identifier: 'rct2.terrain_surface.grass', index: 0 },
                { identifier: 'rct2.terrain_surface.sand', index: 6 },
                { identifier: 'rct2.terrain_surface.grass_clumps', index: 7 },
                { identifier: 'rct2.terrain_surface.rock', index: 8 }
            ];
            return [];
        }
    };
    const sandbox = {
        map, ui, context, objectManager,
        network: { mode: 'none' },
        cheats: { disableSupportLimits: true, disableClearanceChecks: true },
        park: { cash: 100000 },
        console: { log(m) { logs.push(String(m)); } },
        registerPlugin() {}
    };
    sandbox.globalThis = sandbox;
    const ctx = vm.createContext(sandbox);
    new vm.Script(source, { filename: pluginPath }).runInContext(ctx, { timeout: 10000 });

    function flush() {
        let guard = 0;
        while (timers.length && guard++ < 5000) {
            for (const t of timers.splice(0, timers.length)) t.fn();
        }
    }
    return { ctx, tiles, placedScenery, logs, uiErrors, flush };
}

// 1. Woodland-first ordering for Forest vs palms-first ordering for Tropical Beach (filtering out non-trees)
{
    const mixed = [
        { index: 1, identifier: 'rct2.scenery_small.th1', name: 'Canary Palm', flags: FLAG_TREE | FLAG_FULL },
        { index: 2, identifier: 'rct2.scenery_small.tco', name: 'Oak Tree', flags: FLAG_TREE | FLAG_FULL },
        { index: 3, identifier: 'custom.scenery_small.birch', name: 'Silver Birch', flags: FLAG_TREE | FLAG_FULL },
        { index: 4, identifier: 'fidwell.v1.scenery_small.sb2palm1', name: 'Cabana Porch', flags: FLAG_FULL },
        { index: 5, identifier: 'fidwell.v2.scenery_small.th2', name: 'Coconut Palm', flags: FLAG_TREE | FLAG_FULL }
    ];
    const h = buildSandbox(mixed);
    const forestOrder = JSON.parse(JSON.stringify(h.ctx.riverGetAvailableTreesV09140('forest')));
    assert.deepEqual(forestOrder.map(t => t.index), [3, 2, 5, 1],
        'Forest must list custom woodland then stock woodland before custom & stock palms, excluding Cabana Porch');
    const beachOrder = JSON.parse(JSON.stringify(h.ctx.riverGetAvailableTreesV09140('tropical')));
    assert.deepEqual(beachOrder.map(t => t.index), [5, 1, 3, 2],
        'Tropical Beach must keep custom & stock palms before woodland trees');
}

// 2. End-to-end Forest build: Edge=3 places selected trees ONLY in dry Grass Clumps Edge tiles with chosen colours; Edge=0 places 0 trees
{
    const trees = [
        { index: 12, identifier: 'rct2.scenery_small.tco', name: 'Oak Tree', flags: FLAG_TREE | FLAG_FULL },
        { index: 14, identifier: 'custom.scenery_small.pine', name: 'Alpine Pine', flags: FLAG_TREE | FLAG_FULL }
    ];
    const h = buildSandbox(trees, 50, 40);
    const beforeTropical = JSON.stringify(h.ctx.selectedTropicalTrees);
    h.ctx.toggleTropicalTreeSelectionV09140('rct2.scenery_small.tco', 'forest');
    h.ctx.toggleTropicalTreeSelectionV09140('custom.scenery_small.pine', 'forest');
    h.ctx.setTropicalTreeSlotColourV09140(0, 1, 18, 'forest');
    h.ctx.setTropicalTreeSlotColourV09140(1, 1, 22, 'forest');
    assert.equal(JSON.stringify(h.ctx.selectedTropicalTrees), beforeTropical, 'Selecting Forest trees must leave Tropical Beach list unchanged');

    // Protect one unowned tile and one occupied tile inside Edge
    h.tiles[14][20].elements[0].hasOwnership = false;
    h.tiles[14][22].elements.push({ type: 'small_scenery', object: 99 });
    h.tiles[14][22].numElements = 2;

    const pts = [];
    for (let x = 10; x <= 38; x++) pts.push([x, 20]);
    h.ctx.setSceneryGroupDensityV09152('forest', 'trees', 'high');
    h.ctx.loadRiverTestSelection({
        format: 1, mapWidth: 50, mapHeight: 40,
        points: pts, strokeStarts: [0],
        riverWidth: 2, riverDepth: 2, waterLevel: 1, landscapingWidth: 3,
        generateWater: true, selectedBankType: 'gentle_slope',
        landscapingOptions: { lushVegetation: true, rockyShore: false, pathwaysWalls: false, sandyShore: false, cliffs: false },
        waterfallSettings: []
    }, 'Forest River');
    h.ctx.riverBuildWithFeedback();
    h.flush();

    assert(h.placedScenery.length > 0, 'Forest with Edge=3 and selected trees must place trees');
    for (const sc of h.placedScenery) {
        const surf = h.tiles[sc.ty][sc.tx].elements[0];
        assert.equal(surf.waterHeight, 0, 'Forest tree must never be placed in water');
        assert.equal(surf.baseHeight, 14, 'Forest tree must be placed on flat outer Edge, not lowered riverbed/banks');
        assert.equal(surf.slope, 0, 'Forest tree must be placed in Edge, not sloped riverbanks');
        assert.equal(surf.surfaceStyle, 7, 'Forest tree must sit on Grass Clumps Edge tile, never Rock outcrop or bare Grass');
        assert.equal(surf.hasOwnership, true, 'Forest tree must never be placed on unowned land');
        assert(!(sc.tx === 22 && sc.ty === 14), 'Forest tree must never overwrite pre-existing scenery');
        assert.equal(sc.z, 0);
        if (sc.object === 12) assert.equal(sc.primaryColour, 18);
        else if (sc.object === 14) assert.equal(sc.primaryColour, 22);
        else assert.fail('Unexpected tree object index ' + sc.object);
    }

    // Edge=0 with Forest trees selected -> places 0 trees and raises 0 errors
    const hZero = buildSandbox(trees, 50, 40);
    hZero.ctx.toggleTropicalTreeSelectionV09140('rct2.scenery_small.tco', 'forest');
    hZero.ctx.setSceneryGroupDensityV09152('forest', 'trees', 'high');
    hZero.ctx.loadRiverTestSelection({
        format: 1, mapWidth: 50, mapHeight: 40,
        points: pts, strokeStarts: [0],
        riverWidth: 2, riverDepth: 2, waterLevel: 1, landscapingWidth: 0,
        generateWater: true, selectedBankType: 'gentle_slope',
        landscapingOptions: { lushVegetation: true, rockyShore: false, pathwaysWalls: false, sandyShore: false, cliffs: false },
        waterfallSettings: []
    }, 'Forest Edge 0');
    hZero.ctx.riverBuildWithFeedback();
    hZero.flush();
    assert.equal(hZero.placedScenery.length, 0, 'Forest with Edge=0 must place 0 trees');
    assert.equal(hZero.uiErrors.length, 0, 'Forest with Edge=0 must not show a missing-trees alert');
}

// 3. Post-waterfall ordering: 0 Forest trees placed before Waterfall Wizard finishes; skips waterfall-reshaped/walled tiles
{
    const trees = [
        { index: 12, identifier: 'rct2.scenery_small.tco', name: 'Oak Tree', flags: FLAG_TREE | FLAG_FULL },
        { index: 14, identifier: 'custom.scenery_small.pine', name: 'Alpine Pine', flags: FLAG_TREE | FLAG_FULL }
    ];
    const h = buildSandbox(trees, 60, 40);
    h.ctx.toggleTropicalTreeSelectionV09140('rct2.scenery_small.tco', 'forest');
    h.ctx.toggleTropicalTreeSelectionV09140('custom.scenery_small.pine', 'forest');
    for (let y = 0; y < 40; y++) {
        for (let x = 0; x < 60; x++) {
            h.tiles[y][x].elements[0].baseHeight = x < 30 ? 20 : 12;
        }
    }
    const pts = [];
    for (let x = 8; x <= 50; x++) pts.push([x, 20]);
    h.ctx.setSceneryGroupDensityV09152('forest', 'trees', 'high');
    h.ctx.loadRiverTestSelection({
        format: 1, mapWidth: 60, mapHeight: 40,
        points: pts, strokeStarts: [0],
        riverWidth: 2, riverDepth: 2, waterLevel: 1, landscapingWidth: 3,
        generateWater: true, selectedBankType: 'gentle_slope',
        landscapingOptions: { lushVegetation: true, rockyShore: false, pathwaysWalls: false, sandyShore: false, cliffs: false },
        waterfallSettings: []
    }, 'Stepped Forest Waterfall River');
    h.ctx.riverBuildWithFeedback();
    h.flush();

    assert(h.ctx.riverWaterfallCandidates.length >= 1, 'Stepped Forest river must produce waterfall candidates');
    assert.equal(h.placedScenery.length, 0, 'ZERO Forest trees may be placed before Waterfall Wizard finishes');

    const pendingKeys = Object.keys(h.ctx.riverPendingForestEdgeV09141);
    assert(pendingKeys.length >= 20, `Expected pending Forest Edge tiles; got ${pendingKeys.length}`);
    const [rx, ry] = pendingKeys[0].split(',').map(Number);
    const [wx, wy] = pendingKeys[1].split(',').map(Number);
    h.tiles[ry][rx].elements[0].baseHeight -= 2;
    h.tiles[wy][wx].elements.push({ type: 'wall', object: 55 });
    h.tiles[wy][wx].numElements = h.tiles[wy][wx].elements.length;

    h.ctx.waterfallWizardFinish();
    h.flush();

    assert(h.placedScenery.length > 0, 'Forest trees must be placed once Waterfall Wizard finishes (Done)');
    for (const sc of h.placedScenery) {
        assert(!(sc.tx === rx && sc.ty === ry), 'Forest tree must skip Edge tile reshaped by waterfall construction');
        assert(!(sc.tx === wx && sc.ty === wy), 'Forest tree must skip Edge tile occupied by waterfall wall');
    }
    assert(h.logs.some(l => l.indexOf('FOREST TREES post-waterfall:') >= 0),
        'Diagnostic log must record post-waterfall Forest tree placement');
}

// 4. Zero-scenery guard (Edge > 0, 0 Forest trees & 0 shrubs selected): builds Forest terrain/rocks + warns user; shrubs-only succeeds silently
{
    const trees = [
        { index: 12, identifier: 'rct2.scenery_small.tco', name: 'Oak Tree', flags: FLAG_TREE | FLAG_FULL },
        { index: 20, identifier: 'rct2.scenery_small.tsh0', name: 'Bush', flags: 0 }
    ];
    const h = buildSandbox(trees, 50, 40);
    h.ctx.selectedForestTrees = [];
    h.ctx.selectedForestShrubs = [];
    const pts = [];
    for (let x = 10; x <= 32; x++) pts.push([x, 20]);
    h.ctx.setSceneryGroupDensityV09152('forest', 'trees', 'high');
    h.ctx.loadRiverTestSelection({
        format: 1, mapWidth: 50, mapHeight: 40,
        points: pts, strokeStarts: [0],
        riverWidth: 2, riverDepth: 2, waterLevel: 1, landscapingWidth: 3,
        generateWater: true, selectedBankType: 'gentle_slope',
        landscapingOptions: { lushVegetation: true, rockyShore: false, pathwaysWalls: false, sandyShore: false, cliffs: false },
        waterfallSettings: []
    }, 'Forest No Scenery Selected');
    h.ctx.riverBuildWithFeedback();
    h.flush();

    assert.equal(h.placedScenery.length, 0, 'Must place 0 scenery items when no Forest trees or shrubs are selected');
    assert.equal(h.tiles[15][20].elements[0].surfaceStyle, 7, 'Forest Grass Clumps shore terrain must still be painted');
    assert.equal(h.uiErrors.length, 1, 'Must show in-game message when 0 Forest trees & shrubs are selected');
    assert.equal(h.uiErrors[0].title, 'No Forest Scenery Selected');
    assert.equal(h.ctx.statusText, 'No forest trees or shrubs selected; forest shore built without scenery.');

    // Shrubs-only (0 trees, 1 shrub) on a fresh row succeeds cleanly with 0 alerts
    const hShrub = buildSandbox(trees, 50, 40);
    hShrub.ctx.selectedForestTrees = [];
    hShrub.ctx.selectedForestShrubs = [];
    hShrub.ctx.toggleTropicalTreeSelectionV09140('rct2.scenery_small.tsh0', 'forest_shrubs');
    hShrub.ctx.setSceneryGroupDensityV09152('forest', 'shrubs', 'high');
    hShrub.ctx.loadRiverTestSelection({
        format: 1, mapWidth: 50, mapHeight: 40,
        points: pts, strokeStarts: [0],
        riverWidth: 2, riverDepth: 2, waterLevel: 1, landscapingWidth: 3,
        generateWater: true, selectedBankType: 'gentle_slope',
        landscapingOptions: { lushVegetation: true, rockyShore: false, pathwaysWalls: false, sandyShore: false, cliffs: false },
        waterfallSettings: []
    }, 'Forest Shrubs Only');
    hShrub.ctx.riverBuildWithFeedback();
    hShrub.flush();
    assert.equal(hShrub.uiErrors.length, 0, 'Forest shrubs-only build must succeed without warning');
    assert(hShrub.placedScenery.length > 0, 'Forest shrubs-only build must scatter shrubs');
    assert(hShrub.placedScenery.every(sc => sc.object === 20), 'Must place selected Bush only');
}

// 5. Built waterfall corridor landscaping & trees: painted Forest textures + trees along built waterfalls, skipped ignored, Edge=0 paints 0 trees
{
    const trees = [
        { index: 12, identifier: 'rct2.scenery_small.tco', name: 'Oak Tree', flags: FLAG_TREE | FLAG_FULL },
        { index: 14, identifier: 'custom.scenery_small.pine', name: 'Alpine Pine', flags: FLAG_TREE | FLAG_FULL }
    ];
    const h = buildSandbox(trees, 60, 40);
    h.ctx.toggleTropicalTreeSelectionV09140('rct2.scenery_small.tco', 'forest');
    h.ctx.toggleTropicalTreeSelectionV09140('custom.scenery_small.pine', 'forest');
    for (let y = 0; y < 40; y++) {
        for (let x = 0; x < 60; x++) {
            h.tiles[y][x].elements[0].baseHeight = x < 24 ? 20 : (x < 36 ? 16 : 12);
        }
    }
    const pts = [];
    for (let x = 8; x <= 50; x++) pts.push([x, 20]);
    h.ctx.setSceneryGroupDensityV09152('forest', 'trees', 'high');
    h.ctx.loadRiverTestSelection({
        format: 1, mapWidth: 60, mapHeight: 40,
        points: pts, strokeStarts: [0],
        riverWidth: 2, riverDepth: 2, waterLevel: 1, landscapingWidth: 3,
        generateWater: true, selectedBankType: 'gentle_slope',
        landscapingOptions: { lushVegetation: true, rockyShore: false, pathwaysWalls: false, sandyShore: false, cliffs: false },
        waterfallSettings: []
    }, 'Forest Built Waterfall Corridor');
    h.ctx.riverBuildWithFeedback();
    h.flush();

    const candCount = h.ctx.riverWaterfallCandidates.length;
    assert(candCount >= 1, `Expected >=1 waterfall candidate; got ${candCount}`);
    const cand = h.ctx.riverWaterfallCandidates[0];
    // Simulate candidate 0 built with a narrow wet drop/pool down y=20..21 inside a wider corridor,
    // plus outer dry Edge outside the painted flat sections at midX
    const midX = Math.round((cand.upperContact[0].x + cand.lowerContact[0].x) / 2);
    const builtTiles = [];
    for (let x = Math.min(cand.upperContact[0].x, cand.lowerContact[0].x); x <= Math.max(cand.upperContact[0].x, cand.lowerContact[0].x); x++) {
        for (let y = 20; y <= 21; y++) {
            builtTiles.push({ x, y });
            h.tiles[y][x].elements[0].waterHeight = 16;
            h.tiles[y][x].elements[0].surfaceStyle = 0;
        }
    }
    cand.builtTilesV09141 = builtTiles;
    h.ctx.waterfallWizardSelections[0].state = 'built';
    if (candCount > 1) {
        h.ctx.waterfallWizardSelections[1].state = 'skipped';
    }

    h.ctx.waterfallWizardFinish();
    h.flush();

    // Verify waterfall wet bed, flanking corridor banks, and outer Edge hillside around midX were painted with Forest textures
    assert([7, 8].includes(h.tiles[20][midX].elements[0].surfaceStyle), 'Built waterfall bed must be Forest-painted');
    assert([7, 8].includes(h.tiles[18][midX].elements[0].surfaceStyle), 'Flanking waterfall corridor bank must be Forest-painted');
    assert([7, 8].includes(h.tiles[16][midX].elements[0].surfaceStyle), 'Waterfall Edge hillside must be Forest-painted');
    // Verify trees were placed in the flanking Edge band along the waterfall (and never on water, rock, or dist<=1 rim)
    const wfEdgeTrees = h.placedScenery.filter(sc => Math.abs(sc.tx - midX) <= 3 && (sc.ty <= 18 || sc.ty >= 23));
    assert(wfEdgeTrees.length >= 1, 'Expected Forest trees in the Edge band flanking the built waterfall');
    for (const sc of h.placedScenery) {
        const surf = h.tiles[sc.ty][sc.tx].elements[0];
        assert.equal(surf.waterHeight, 0, 'Tree must never sit in waterfall water');
        assert.equal(surf.surfaceStyle, 7, 'Tree must never sit on Rock outcrop');
        const touchesWater = builtTiles.some(bt => Math.max(Math.abs(bt.x - sc.tx), Math.abs(bt.y - sc.ty)) <= 1);
        assert.equal(touchesWater, false, 'Tree must never sit on the 1-tile rim directly touching waterfall water');
    }
    assert(h.logs.some(l => l.indexOf('FOREST waterfalls:') >= 0), 'Diagnostic log must record FOREST waterfalls paint');

    // Also verify Edge=0 paints the built waterfall corridor cleanly with 0 trees and 0 spill outside corridor
    const hZero = buildSandbox(trees, 60, 40);
    hZero.ctx.toggleTropicalTreeSelectionV09140('rct2.scenery_small.tco', 'forest');
    for (let y = 0; y < 40; y++) {
        for (let x = 0; x < 60; x++) {
            hZero.tiles[y][x].elements[0].baseHeight = x < 24 ? 20 : (x < 36 ? 16 : 12);
        }
    }
    hZero.ctx.setSceneryGroupDensityV09152('forest', 'trees', 'high');
    hZero.ctx.loadRiverTestSelection({
        format: 1, mapWidth: 60, mapHeight: 40,
        points: pts, strokeStarts: [0],
        riverWidth: 2, riverDepth: 2, waterLevel: 1, landscapingWidth: 0,
        generateWater: true, selectedBankType: 'gentle_slope',
        landscapingOptions: { lushVegetation: true, rockyShore: false, pathwaysWalls: false, sandyShore: false, cliffs: false },
        waterfallSettings: []
    }, 'Forest Built Waterfall Edge 0');
    hZero.ctx.riverBuildWithFeedback();
    hZero.flush();
    const zCand = hZero.ctx.riverWaterfallCandidates[0];
    const zMidX = Math.round((zCand.upperContact[0].x + zCand.lowerContact[0].x) / 2);
    const zBuilt = [];
    for (let x = Math.min(zCand.upperContact[0].x, zCand.lowerContact[0].x); x <= Math.max(zCand.upperContact[0].x, zCand.lowerContact[0].x); x++) {
        zBuilt.push({ x, y: 20 });
        hZero.tiles[20][x].elements[0].waterHeight = 16;
    }
    zCand.builtTilesV09141 = zBuilt;
    hZero.ctx.waterfallWizardSelections[0].state = 'built';
    hZero.ctx.waterfallWizardFinish();
    hZero.flush();
    assert([7, 8].includes(hZero.tiles[20][zMidX].elements[0].surfaceStyle), 'Edge=0 built waterfall corridor must still be painted');
    assert.equal(hZero.tiles[14][zMidX].elements[0].surfaceStyle, 0, 'Edge=0 must not spill outside waterfall corridor');
    assert.equal(hZero.placedScenery.length, 0, 'Edge=0 built waterfall must place 0 trees');
}

// 6. Unified Forest clustered 1/3/5 trees, overall Low/Medium/High rates, 1-5 item ratio weights,
//    multi-shrub stacking, co-occupancy, & diagonal steep-slope placement
{
    const trees = [
        { index: 12, identifier: 'rct2.scenery_small.tco', name: 'Oak Tree', flags: FLAG_TREE | FLAG_FULL },
        { index: 14, identifier: 'custom.scenery_small.pine', name: 'Alpine Pine', flags: FLAG_TREE | FLAG_FULL },
        { index: 15, identifier: 'rct2.scenery_small.tcf', name: 'Caucasian Fir', flags: FLAG_TREE | FLAG_FULL },
        { index: 16, identifier: 'rct2.scenery_small.tce', name: 'Cedar', flags: FLAG_TREE | FLAG_FULL },
        { index: 17, identifier: 'rct2.scenery_small.twh', name: 'Birch', flags: FLAG_TREE | FLAG_FULL }
    ];
    const shrubs = [
        { tree: { index: 20, identifier: 'rct2.scenery_small.tsh0', fullTile: false, requiresFlat: false },
          config: { id: 'rct2.scenery_small.tsh0', weight: 3, primaryColour: 13, secondaryColour: 24, tertiaryColour: 16 } },
        { tree: { index: 21, identifier: 'rct2.scenery_small.tsh1', fullTile: false, requiresFlat: false },
          config: { id: 'rct2.scenery_small.tsh1', weight: 3, primaryColour: 14, secondaryColour: 24, tertiaryColour: 16 } }
    ];
    const h = buildSandbox(trees, 50, 40);
    const grid = [];
    for (let x = 0; x < 20; x++) for (let y = 0; y < 5; y++) grid.push({ x, y, slope: 0 }); // 100 tiles

    let seed = 101;
    function detRng() {
        seed = (Math.imul(1664525, seed) + 1013904223) >>> 0;
        return seed / 4294967296;
    }

    for (const [density, expected] of [['low', 12], ['medium', 30], ['high', 60]]) {
        const resolved1 = [{
            tree: { index: 12, identifier: 'rct2.scenery_small.tco', fullTile: true, requiresFlat: false },
            config: { id: 'rct2.scenery_small.tco', weight: 1, primaryColour: 13, secondaryColour: 24, tertiaryColour: 16 }
        }];
        const fPlan = h.ctx.riverPlanUnifiedSceneryV09152(grid, resolved1, [], density, 'medium', true, detRng);
        assert.equal(fPlan.treeCount, expected, `Forest overall tree ${density} must place ${expected} clustered trees on 100 tiles`);
        for (const sz of fPlan.clusters) {
            assert([1, 3, 5].includes(sz), `Forest tree clusters must be size 1, 3, or 5; got ${sz}`);
        }
    }

    // Check 3/5 non-linear cluster validity + 1-5 relative ratio weights without altering overall Medium total (30)
    const weighted2 = [
        { tree: { index: 12, identifier: 'rct2.scenery_small.tco', fullTile: true, requiresFlat: false },
          config: { id: 'rct2.scenery_small.tco', weight: 1, primaryColour: 13, secondaryColour: 24, tertiaryColour: 16 } },
        { tree: { index: 14, identifier: 'custom.scenery_small.pine', fullTile: true, requiresFlat: false },
          config: { id: 'custom.scenery_small.pine', weight: 5, primaryColour: 13, secondaryColour: 24, tertiaryColour: 16 } }
    ];
    const wPlan = h.ctx.riverPlanUnifiedSceneryV09152(grid, weighted2, [], 'medium', 'medium', true, detRng);
    assert.equal(wPlan.treeCount, 30);
    assert.equal(wPlan.placements.filter(p => p.objectIndex === 12).length, 5);
    assert.equal(wPlan.placements.filter(p => p.objectIndex === 14).length, 25);

    // 5 equal-weight trees on High overall density + High shrubs -> even tree split, multi-shrub stacking, co-occupancy
    const resolved5 = trees.map(t => ({
        tree: { index: t.index, identifier: t.identifier, fullTile: true, requiresFlat: false },
        config: { id: t.identifier, weight: 3, primaryColour: 13, secondaryColour: 24, tertiaryColour: 16 }
    }));
    const multiPlan = h.ctx.riverPlanUnifiedSceneryV09152(grid, resolved5, shrubs, 'high', 'high', true, detRng);
    assert.equal(multiPlan.treeCount, 60);
    assert.equal(multiPlan.shrubCount, 90);
    for (const t of trees) {
        const cnt = multiPlan.placements.filter(p => p.objectIndex === t.index).length;
        assert.equal(cnt, 12, `Equal-weight 5 tree slots on 60 trees must get 12 each; got ${cnt}`);
    }
    assert(multiPlan.multiShrubTiles >= 1, 'Forest must allow multiple quarter-tile shrubs on the same tile');
    assert(multiPlan.coOccupiedCount >= 1, 'Forest quarter-tile shrubs must co-occupy full-tile trees when clearance bypass is ON');

    const noCoPlan = h.ctx.riverPlanUnifiedSceneryV09152(grid, resolved1Only(trees[0]), shrubs, 'high', 'high', false, detRng);
    function resolved1Only(t) {
        return [{ tree: { index: t.index, identifier: t.identifier, fullTile: true, requiresFlat: false }, config: { id: t.identifier, weight: 3, primaryColour: 13, secondaryColour: 24, tertiaryColour: 16 } }];
    }
    assert.equal(noCoPlan.coOccupiedCount, 0, 'With clearance bypass OFF, Forest shrubs skip full-tile tree tiles');

    // Diagonal steep-slope Edge hillside (slope=0x1D, bit 16 set) must receive Forest trees too
    const hSteep = buildSandbox(trees, 50, 40);
    hSteep.ctx.toggleTropicalTreeSelectionV09140('rct2.scenery_small.tco', 'forest');
    hSteep.ctx.setSceneryGroupDensityV09152('forest', 'trees', 'high');
    // Set upper Edge band (y=13..15) along x=12..34 to diagonal steep slopes (0x1D)
    for (let y = 13; y <= 15; y++) {
        for (let x = 12; x <= 34; x++) {
            hSteep.tiles[y][x].elements[0].slope = 0x1d;
        }
    }
    const pts = [];
    for (let x = 10; x <= 38; x++) pts.push([x, 20]);
    hSteep.ctx.loadRiverTestSelection({
        format: 1, mapWidth: 50, mapHeight: 40,
        points: pts, strokeStarts: [0],
        riverWidth: 2, riverDepth: 2, waterLevel: 1, landscapingWidth: 3,
        generateWater: true, selectedBankType: 'gentle_slope',
        landscapingOptions: { lushVegetation: true, rockyShore: false, pathwaysWalls: false, sandyShore: false, cliffs: false },
        waterfallSettings: []
    }, 'Forest Diagonal Steep Slope');
    hSteep.ctx.riverBuildWithFeedback();
    hSteep.flush();

    const steepTrees = hSteep.placedScenery.filter(sc => (hSteep.tiles[sc.ty][sc.tx].elements[0].slope & 16) !== 0);
    assert(steepTrees.length >= 1, 'Expected Forest trees on diagonal steep-slope Edge tiles (0x1D)');
}

console.log('PASS: Forest 1-5 Trees & Shrubs/Rocks pickers, clustered trees, overall density, 1-5 ratio weights, zero-scenery guard, post-waterfall ordering, built-waterfall landscaping, multi-shrub/tree co-occupancy, diagonal steep slopes, and Edge safety verified');
