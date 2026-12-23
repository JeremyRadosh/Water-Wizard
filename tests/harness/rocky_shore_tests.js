#!/usr/bin/env node
'use strict';

// Regression tests for Rocky Shore style (v0.9149):
// Rock surface painting, 1-5 Trees & Shrubs/Rocks pickers, per-item density,
// random scatter with multi-shrub & full-tile-tree co-occupancy, Undo River & persistence.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const pluginPath = process.argv[2] || path.join(__dirname, '../../src/water-wizard.js');
const source = fs.readFileSync(pluginPath, 'utf8');

function createHarness(opts) {
    const options = opts || {};
    const W = options.W || 44;
    const H = options.H || 36;
    const tiles = [];
    for (let y = 0; y < H; y++) {
        tiles[y] = [];
        for (let x = 0; x < W; x++) {
            const baseHeight = typeof options.heightAt === 'function' ? options.heightAt(x, y) : 14;
            tiles[y][x] = {
                numElements: 1,
                elements: [{
                    type: 'surface',
                    baseHeight,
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

    const sharedStore = options.sharedStore || {};
    const diagnostics = [];
    const logs = [];
    const uiErrors = [];
    const actionLog = [];
    const windows = new Map();
    const menuItems = {};
    let queue = [];

    function syncTile(tile) {
        tile.numElements = tile.elements.length;
    }
    function snapshotSurfaces() {
        const snap = new Map();
        for (let y = 0; y < H; y++) {
            for (let x = 0; x < W; x++) {
                const s = tiles[y][x].elements[0];
                snap.set(x + ',' + y, {
                    baseHeight: s.baseHeight,
                    slope: s.slope,
                    waterHeight: s.waterHeight,
                    surfaceStyle: s.surfaceStyle,
                    edgeStyle: s.edgeStyle
                });
            }
        }
        return snap;
    }

    const map = {
        size: { x: W, y: H },
        rides: [],
        getRide() { return null; },
        getTile(x, y) { return (x >= 0 && y >= 0 && x < W && y < H) ? tiles[y][x] : null; },
        getAllEntitiesOnTile() { return []; }
    };

    const cheats = {
        disableClearanceChecks: options.disableClearanceChecks !== undefined ? !!options.disableClearanceChecks : true,
        disableSupportLimits: true,
        allowSpecialColourSchemes: true
    };

    function createWindow(desc) {
        const activeWidgets = (desc.widgets || []).map(w => Object.assign({ isVisible: true, isDisabled: false }, w));
        const widgetMap = new Map();
        for (const w of activeWidgets) {
            if (w.name) widgetMap.set(w.name, w);
        }
        const tabs = Array.isArray(desc.tabs) ? desc.tabs : null;
        if (tabs && tabs[desc.tabIndex || 0] && Array.isArray(tabs[desc.tabIndex || 0].widgets)) {
            for (const tw of tabs[desc.tabIndex || 0].widgets) {
                const copy = Object.assign({ isVisible: true, isDisabled: false }, tw);
                activeWidgets.push(copy);
                if (copy.name) widgetMap.set(copy.name, copy);
            }
        }
        const win = {
            classification: desc.classification,
            title: desc.title || '',
            x: desc.x || 0,
            y: desc.y || 0,
            width: desc.width,
            height: desc.height,
            widgets: activeWidgets,
            findWidget(name) { return widgetMap.get(name) || null; },
            bringToFront() {},
            close() {
                if (windows.get(desc.classification) === win) windows.delete(desc.classification);
                if (typeof desc.onClose === 'function') desc.onClose();
            }
        };
        windows.set(desc.classification, win);
        return win;
    }

    const ui = {
        width: 1920,
        height: 1080,
        tool: null,
        tileSelection: { range: null, tiles: [] },
        getWindow(cls) { return windows.get(cls) || null; },
        openWindow(desc) { return createWindow(desc); },
        registerMenuItem(name, fn) { menuItems[name] = fn; },
        activateTool(t) { ui.tool = t; },
        showError(t, m) { uiErrors.push({ title: t, message: m }); }
    };

    const defaultSmallScenery = [
        { index: 11, identifier: 'rct2.scenery_small.tcf', name: 'Caucasian Fir', flags: (1 << 28) | 1 },
        { index: 12, identifier: 'rct2.scenery_small.to1', name: 'Oak Tree', flags: (1 << 28) | 1 },
        { index: 20, identifier: 'rct2.scenery_small.tsh0', name: 'Bush', flags: 0 },
        { index: 21, identifier: 'rct2.scenery_small.tsh1', name: 'Shrub', flags: 0 },
        { index: 22, identifier: 'rct2.scenery_small.fern1', name: 'Giant Fern', flags: 1 },
        { index: 23, identifier: 'rct2.scenery_small.tbr', name: 'Bulrushes', flags: 0 },
        { index: 24, identifier: 'rct2.scenery_small.tbc', name: 'Cactus', flags: 0 },
        { index: 25, identifier: 'custom.scenery_small.boulder01', name: 'Mossy Boulder', flags: 1 },
        { index: 26, identifier: 'custom.scenery_small.rock01', name: 'River Rock', flags: 0 },
        { index: 27, identifier: 'rct2.scenery_small.tgs1', name: 'Grave Stone', flags: 0 },
        { index: 28, identifier: 'rct2.scenery_small.tdf', name: 'Dolphin Fountain', flags: 1 },
        { index: 29, identifier: 'rct2.scenery_small.tgs', name: 'Giraffe Statue', flags: 1 },
        { index: 30, identifier: 'rct2.scenery_small.terb', name: 'Stone Block', flags: 0 },
        { index: 31, identifier: 'fidwell.v1.scenery_small.sb2palm1', name: 'Cabana Porch', flags: 1 }
    ];

    const context = {
        sharedStorage: {
            get(k) { return Object.prototype.hasOwnProperty.call(sharedStore, k) ? sharedStore[k] : null; },
            set(k, v) { sharedStore[k] = v; }
        },
        subscribe() {},
        setInterval() { return 0; },
        clearInterval() {},
        setTimeout(fn) {
            const id = queue.length + 1;
            queue.push({ id, fn });
            return id;
        },
        clearTimeout(id) { queue = queue.filter(q => q.id !== id); },
        queryAction(name, args, cb) {
            if (name === 'smallsceneryplace') {
                const tx = Math.floor(args.x / 32), ty = Math.floor(args.y / 32);
                const tile = map.getTile(tx, ty);
                if (tile && !cheats.disableClearanceChecks) {
                    const obj = defaultSmallScenery.find(o => o.index === args.object);
                    const isFull = obj ? (obj.flags & 1) !== 0 : false;
                    const existingFull = tile.elements.some(e => e.type === 'small_scenery' &&
                        ((defaultSmallScenery.find(o => o.index === e.object) || { flags: 0 }).flags & 1) !== 0);
                    const sameQuad = tile.elements.some(e => e.type === 'small_scenery' && e.quadrant === (args.quadrant || 0));
                    if (existingFull || (isFull && tile.elements.length > 1) || sameQuad) {
                        if (cb) cb({ error: 1, errorMessage: 'Scenery in the way' });
                        return;
                    }
                }
            }
            if (cb) cb({ error: 0 });
        },
        executeAction(name, args, cb) {
            actionLog.push(name);
            if (name === 'landlower' || name === 'landraise') {
                const delta = name === 'landlower' ? -2 : 2;
                const x1 = Math.floor((args.x1 !== undefined ? args.x1 : args.x) / 32);
                const y1 = Math.floor((args.y1 !== undefined ? args.y1 : args.y) / 32);
                const x2 = Math.floor((args.x2 !== undefined ? args.x2 : args.x) / 32);
                const y2 = Math.floor((args.y2 !== undefined ? args.y2 : args.y) / 32);
                for (let y = y1; y <= y2; y++) {
                    for (let x = x1; x <= x2; x++) {
                        const tile = map.getTile(x, y);
                        if (tile && tile.elements[0]) tile.elements[0].baseHeight += delta;
                    }
                }
            } else if (name === 'landsetheight') {
                const tile = map.getTile(Math.floor(args.x / 32), Math.floor(args.y / 32));
                if (tile && tile.elements[0]) {
                    tile.elements[0].baseHeight = args.height;
                    tile.elements[0].slope = args.style || 0;
                }
            } else if (name === 'watersetheight') {
                const tile = map.getTile(Math.floor(args.x / 32), Math.floor(args.y / 32));
                if (tile && tile.elements[0]) tile.elements[0].waterHeight = args.height;
            } else if (name === 'smallsceneryplace') {
                const tile = map.getTile(Math.floor(args.x / 32), Math.floor(args.y / 32));
                if (tile) {
                    const sf = tile.elements[0];
                    const bz = args.z > 0 ? args.z : sf.baseHeight * 8;
                    tile.elements.push({
                        type: 'small_scenery',
                        object: args.object,
                        baseZ: bz,
                        direction: args.direction,
                        quadrant: args.quadrant || 0
                    });
                    syncTile(tile);
                }
            } else if (name === 'smallsceneryremove') {
                const tile = map.getTile(Math.floor(args.x / 32), Math.floor(args.y / 32));
                if (tile) {
                    const idx = tile.elements.findIndex(e =>
                        e.type === 'small_scenery' && e.object === args.object &&
                        e.baseZ === args.z && e.quadrant === (args.quadrant || 0));
                    if (idx >= 0) { tile.elements.splice(idx, 1); syncTile(tile); }
                    else { if (cb) cb({ error: 1, errorMessage: 'Missing small scenery' }); return; }
                }
            }
            if (cb) cb({ error: 0 });
        }
    };

    const objectManager = {
        getAllObjects(kind) {
            if (kind === 'terrain_surface') {
                return options.omitRockSurface ? [
                    { index: 0, identifier: 'rct2.terrain_surface.grass', name: 'Grass' }
                ] : [
                    { index: 0, identifier: 'rct2.terrain_surface.grass', name: 'Grass' },
                    { index: 6, identifier: 'rct2.terrain_surface.sand', name: 'Sand' },
                    { index: 8, identifier: 'rct2.terrain_surface.rock', name: 'Rock' }
                ];
            }
            if (kind === 'scenery_group') {
                return [
                    {
                        identifier: 'rct2.scenery_group.scgshrub',
                        items: ['rct2.scenery_small.tsh0', 'rct2.scenery_small.tsh1', 'rct2.scenery_small.tdf', 'rct2.scenery_small.tgs']
                    }
                ];
            }
            if (kind === 'small_scenery') return defaultSmallScenery;
            return [];
        }
    };

    const ctx = {
        map, ui, context, objectManager, cheats,
        network: { mode: 'none' },
        park: { cash: 100000 },
        console: {
            log(m) {
                const s = String(m);
                logs.push(s);
                diagnostics.push(s);
            }
        },
        registerPlugin(def) { if (def && typeof def.main === 'function') def.main(); }
    };
    vm.createContext(ctx);
    vm.runInContext(source, ctx);

    function flush() {
        let guard = 0;
        while (queue.length && guard++ < 5000) {
            queue.shift().fn();
        }
        assert.equal(queue.length, 0, 'timer queue must drain');
    }

    return {
        ctx, map, ui, windows, menuItems, cheats, sharedStore, logs, uiErrors, actionLog, tiles,
        snapshotSurfaces, flush
    };
}

// 1. Shrub & Rock classifier includes bushes, ferns, bulrushes, cacti, and rocks while excluding trees & statues/fountains/blocks
{
    const h = createHarness();
    const shrubsAndRocks = h.ctx.riverGetAvailableShrubsAndRocksV09149();
    const ids = shrubsAndRocks.map(x => x.identifier);
    for (const expected of [
        'rct2.scenery_small.tsh0',
        'rct2.scenery_small.tsh1',
        'rct2.scenery_small.fern1',
        'rct2.scenery_small.tbr',
        'rct2.scenery_small.tbc',
        'custom.scenery_small.boulder01',
        'custom.scenery_small.rock01'
    ]) {
        assert(ids.includes(expected), 'Shrubs & Rocks picker must include ' + expected);
    }
    for (const excluded of [
        'rct2.scenery_small.tcf',
        'rct2.scenery_small.to1',
        'rct2.scenery_small.tgs1',
        'rct2.scenery_small.tdf',
        'rct2.scenery_small.tgs',
        'rct2.scenery_small.terb',
        'fidwell.v1.scenery_small.sb2palm1'
    ]) {
        assert(!ids.includes(excluded), 'Shrubs & Rocks picker must exclude ' + excluded);
    }
}

// 2. Rocky Shore Rock terrain painting (riverbed, banks, Edge halo, water-join preservation, and missing-Rock guard)
{
    const h = createHarness();
    h.menuItems['Water Wizard']();
    h.ctx.setLandscapingOption('rockyShore', true);
    h.ctx.selectedRockyTrees = [];
    h.ctx.selectedRockyShrubs = [];
    h.ctx.landscapingWidth = 2;
    const res = h.ctx.riverPaintRockyShoreV09149(
        [{ x: 10, y: 10 }, { x: 11, y: 10 }],
        [{ x: 10, y: 9 }, { x: 10, y: 11 }],
        false
    );
    assert.equal(res.rockIndex, 8, 'Must use Rock surface index 8');
    assert(res.painted >= 8, 'Must paint bed, banks, and outer Edge ring with Rock texture');
    assert.equal(h.tiles[10][10].elements[0].surfaceStyle, 8);
    assert.equal(h.tiles[8][10].elements[0].surfaceStyle, 8, 'Outer Edge=2 ring must also receive Rock surface');

    // Join mode preserves pre-existing wet surfaces
    h.tiles[20][20].elements[0].waterHeight = 160;
    h.tiles[20][20].elements[0].surfaceStyle = 0;
    const joinRes = h.ctx.riverPaintNewJoinTilesV09101(
        [{ x: 20, y: 20, oldWater: 160 }, { x: 21, y: 20, oldWater: 0 }],
        []
    );
    assert.equal(joinRes.rockIndex, 8);
    assert.equal(h.tiles[20][20].elements[0].surfaceStyle, 0, 'Pre-existing waterway surface unchanged on join');
    assert.equal(h.tiles[21][20] ? h.tiles[20][21].elements[0].surfaceStyle : 0, 8, 'New join tile painted with Rock');

    // Missing Rock surface returns graceful skip message
    const hNoRock = createHarness({ omitRockSurface: true });
    hNoRock.ctx.setLandscapingOption('rockyShore', true);
    const skipRes = hNoRock.ctx.riverPaintRockyShoreV09149([{ x: 5, y: 5 }], [], false);
    assert(skipRes.skipped && skipRes.skipped.includes('Rock terrain surface'));
}

// 3. Clustered 1/3/5 trees, overall density, 1-5 item ratio weights, multiple shrubs per tile, and co-occupancy gated by Disable Clearance Checks
{
    const h = createHarness();
    const eligible = [];
    for (let x = 10; x < 20; x++) {
        for (let y = 10; y < 14; y++) eligible.push({ x, y, slope: 0 }); // 40 tiles
    }
    const resolvedTrees = [{
        tree: { index: 11, identifier: 'rct2.scenery_small.tcf', fullTile: true, requiresFlat: false },
        config: { id: 'rct2.scenery_small.tcf', weight: 1, primaryColour: 13, secondaryColour: 24, tertiaryColour: 16 }
    }, {
        tree: { index: 12, identifier: 'rct2.scenery_small.tco', fullTile: true, requiresFlat: false },
        config: { id: 'rct2.scenery_small.tco', weight: 3, primaryColour: 13, secondaryColour: 24, tertiaryColour: 16 }
    }];
    const resolvedShrubs = [{
        tree: { index: 20, identifier: 'rct2.scenery_small.tsh0', fullTile: false, requiresFlat: false },
        config: { id: 'rct2.scenery_small.tsh0', weight: 4, primaryColour: 13, secondaryColour: 24, tertiaryColour: 16 }
    }, {
        tree: { index: 21, identifier: 'rct2.scenery_small.tsh1', fullTile: false, requiresFlat: false },
        config: { id: 'rct2.scenery_small.tsh1', weight: 2, primaryColour: 15, secondaryColour: 24, tertiaryColour: 16 }
    }];

    let step = 0;
    const rng = () => ((step = (step * 73 + 19) % 997) / 997);

    // With clearance bypass ON: clustered 1/3/5 trees, weighted ratio, multi-shrub stacking, and co-occupancy with full-tile trees
    const planCo = JSON.parse(JSON.stringify(
        h.ctx.riverPlanUnifiedSceneryV09152(eligible, resolvedTrees, resolvedShrubs, 'high', 'high', true, rng)
    ));
    assert.equal(planCo.treeCount, 24, 'High tree density must place ~24 clustered trees on 40 tiles');
    assert.equal(planCo.shrubCount, 36, 'High shrub density must place ~36 shrubs on 40 tiles');
    for (const sz of planCo.clusters) {
        assert([1, 3, 5].includes(sz), `Rocky Shore trees must cluster in 1/3/5 sizes; got ${sz}`);
    }
    assert.equal(planCo.placements.filter(p => p.objectIndex === 11).length, 6, 'Weight 1 vs 3 of 24 = 6');
    assert.equal(planCo.placements.filter(p => p.objectIndex === 12).length, 18, 'Weight 3 vs 1 of 24 = 18');
    assert(planCo.multiShrubTiles >= 1, 'Multiple quarter-tile shrubs must be allowed on the same tile');
    assert(planCo.coOccupiedCount >= 1, 'Quarter-tile shrubs must co-occupy full-tile tree tiles when clearance bypass is ON');

    // Verify no tile puts two items on the exact same quadrant
    const usedQuads = new Map();
    for (const pl of planCo.placements) {
        if (pl.kind === 'shrub') {
            const k = pl.x + ',' + pl.y + ':' + pl.quadrant;
            assert(!usedQuads.has(k), 'Two shrubs must never share the exact same quadrant ' + k);
            usedQuads.set(k, true);
        }
    }

    // With clearance bypass OFF: never places shrubs onto full-tile tree tiles
    const planNoCo = JSON.parse(JSON.stringify(
        h.ctx.riverPlanUnifiedSceneryV09152(eligible, resolvedTrees, resolvedShrubs, 'high', 'high', false, rng)
    ));
    assert.equal(planNoCo.coOccupiedCount, 0, 'With clearance bypass OFF, shrubs must not collide with full-tile trees');
    const fullTreeKeys = new Set(planNoCo.placements.filter(p => p.kind === 'tree').map(p => p.x + ',' + p.y));
    for (const pl of planNoCo.placements.filter(p => p.kind === 'shrub')) {
        assert(!fullTreeKeys.has(pl.x + ',' + pl.y), 'Shrub must skip full-tile tree tile when clearance bypass is OFF');
    }
}

// 4. Trees-only and shrubs-only builds succeed silently; 0 of both shows friendly warning
{
    const h = createHarness();
    h.menuItems['Water Wizard']();
    h.ctx.setLandscapingOption('rockyShore', true);
    h.ctx.selectedRockyTrees = [];
    h.ctx.selectedRockyShrubs = [];
    h.ctx.riverWidth = 2;
    h.ctx.riverDepth = 2;
    h.ctx.waterLevel = 1;
    h.ctx.landscapingWidth = 2;
    const pts = [];
    for (let x = 8; x <= 26; x++) pts.push({ x, y: 18 });

    // 0 trees and 0 shrubs -> 1 friendly warning, Rock terrain still built
    h.ctx.riverPoints = pts.slice();
    h.ctx.riverStrokeStarts = [0];
    h.ctx.riverBuildWithFeedback();
    h.flush();
    assert.equal(h.uiErrors.length, 1);
    assert.equal(h.uiErrors[0].title, 'No Rocky Shore Scenery Selected');
    assert.equal(h.tiles[18][14].elements[0].surfaceStyle, 8, 'Rock texture painted even when no scenery picked');

    // Shrubs-only (0 trees, 1 shrub) on an untouched row -> 0 warnings, shrubs placed
    const pts2 = [];
    for (let x = 8; x <= 26; x++) pts2.push({ x, y: 26 });
    h.uiErrors.length = 0;
    h.actionLog.length = 0;
    h.ctx.setSceneryGroupDensityV09152('rocky', 'shrubs', 'high');
    h.ctx.selectedRockyShrubs = [{ id: 'rct2.scenery_small.tsh0', weight: 3, primaryColour: 13, secondaryColour: 24, tertiaryColour: 16 }];
    h.ctx.riverPoints = pts2;
    h.ctx.riverStrokeStarts = [0];
    h.ctx.riverBuildWithFeedback();
    h.flush();
    assert.equal(h.uiErrors.length, 0, 'Shrubs-only Rocky Shore build must succeed without warning');
    assert(h.actionLog.includes('smallsceneryplace'), 'Must place selected shrubs');
}

// 5. Full build (Rock terrain + trees + co-occupied shrubs) -> Undo River restores all tiles and removes all scenery
{
    const h = createHarness({ disableClearanceChecks: true });
    h.menuItems['Water Wizard']();
    const initial = h.snapshotSurfaces();

    h.ctx.setLandscapingOption('rockyShore', true);
    h.ctx.riverWidth = 2;
    h.ctx.riverDepth = 3;
    h.ctx.waterLevel = 2;
    h.ctx.landscapingWidth = 3;
    h.ctx.setSceneryGroupDensityV09152('rocky', 'trees', 'high');
    h.ctx.setSceneryGroupDensityV09152('rocky', 'shrubs', 'high');
    h.ctx.selectedRockyTrees = [
        { id: 'rct2.scenery_small.tcf', weight: 3, primaryColour: 13, secondaryColour: 24, tertiaryColour: 16 }
    ];
    h.ctx.selectedRockyShrubs = [
        { id: 'rct2.scenery_small.tsh0', weight: 3, primaryColour: 14, secondaryColour: 24, tertiaryColour: 16 },
        { id: 'custom.scenery_small.rock01', weight: 3, primaryColour: 10, secondaryColour: 24, tertiaryColour: 16 }
    ];

    const pts = [];
    for (let x = 8; x <= 32; x++) pts.push({ x, y: 18 });
    h.ctx.riverPoints = pts;
    h.ctx.riverStrokeStarts = [0];
    h.ctx.riverBuildWithFeedback();
    h.flush();

    assert.equal(h.uiErrors.length, 0);
    let rockyTiles = 0, sceneryItems = 0, coOccupiedOrMulti = 0;
    for (let y = 0; y < 36; y++) {
        for (let x = 0; x < 44; x++) {
            const tile = h.tiles[y][x];
            if (tile.elements[0].surfaceStyle === 8) rockyTiles++;
            const cnt = tile.elements.filter(e => e.type === 'small_scenery').length;
            sceneryItems += cnt;
            if (cnt >= 2) coOccupiedOrMulti++;
        }
    }
    assert(rockyTiles > 80, 'Must paint Rock terrain');
    assert(sceneryItems > 10, 'Must place scattered trees and shrubs/rocks');
    assert(coOccupiedOrMulti >= 1, 'At least one tile must hold multiple shrubs or tree+shrub');

    // Trigger Undo River -> Confirm -> full restoration with zero leftovers
    const mainWin = h.ui.getWindow('river-waterfall-builder');
    mainWin.findWidget('undoRiverButton').onClick();
    const dlg = h.ui.getWindow('rwb-confirm-dialog');
    assert(dlg);
    dlg.findWidget('confirmYesButton').onClick();
    h.flush();

    assert.equal(h.uiErrors.length, 0);
    for (let y = 0; y < 36; y++) {
        for (let x = 0; x < 44; x++) {
            const tile = h.tiles[y][x];
            assert.equal(tile.elements.length, 1, `Tile ${x},${y} must have zero leftover scenery after Undo River`);
            const sf = tile.elements[0];
            assert.deepEqual(
                { baseHeight: sf.baseHeight, slope: sf.slope, waterHeight: sf.waterHeight, surfaceStyle: sf.surfaceStyle, edgeStyle: sf.edgeStyle },
                initial.get(x + ',' + y),
                `Rocky Shore tile ${x},${y} must revert cleanly`
            );
        }
    }
}

// 6. UserPreferences persistence for Rocky Shore style, Trees, Shrubs, overall densities, 1-5 weights, & legacy density migration
{
    const sharedStore = {};
    const h1 = createHarness({ sharedStore });
    h1.menuItems['Water Wizard']();
    h1.ctx.setLandscapingOption('rockyShore', true);
    h1.ctx.selectedRockyTrees = [];
    h1.ctx.selectedRockyShrubs = [];
    h1.ctx.setSceneryGroupDensityV09152('rocky', 'trees', 'high');
    h1.ctx.setSceneryGroupDensityV09152('rocky', 'shrubs', 'low');
    h1.ctx.toggleTropicalTreeSelectionV09140('rct2.scenery_small.tcf', 'rocky_trees');
    h1.ctx.setSceneryItemWeightV09152('rocky_trees', 0, 5);
    h1.ctx.toggleTropicalTreeSelectionV09140('custom.scenery_small.boulder01', 'rocky_shrubs');
    h1.ctx.setSceneryItemWeightV09152('rocky_shrubs', 0, 1);
    h1.ctx.setTropicalTreeSlotColourV09140(0, 1, 21, 'rocky_shrubs');

    const h2 = createHarness({ sharedStore });
    h2.menuItems['Water Wizard']();
    assert.equal(h2.ctx.landscapingOptions.rockyShore, true);
    assert.equal(h2.ctx.sceneryStyleDensities.rocky.trees, 'high');
    assert.equal(h2.ctx.sceneryStyleDensities.rocky.shrubs, 'low');
    assert.equal(h2.ctx.selectedRockyTrees.length, 1);
    assert.equal(h2.ctx.selectedRockyTrees[0].weight, 5);
    assert.equal(h2.ctx.selectedRockyShrubs.length, 1);
    assert.equal(h2.ctx.selectedRockyShrubs[0].id, 'custom.scenery_small.boulder01');
    assert.equal(h2.ctx.selectedRockyShrubs[0].weight, 1);
    assert.equal(h2.ctx.selectedRockyShrubs[0].primaryColour, 21);

    // Legacy density -> weight migration (low -> 1, medium -> 3, high -> 5)
    const legacyStore = {
        'OpenAI.RiverWaterfallBuilder.UserPreferences.v1': {
            format: 1,
            selectedRockyTrees: [{ id: 'rct2.scenery_small.tcf', density: 'high', primaryColour: 13, secondaryColour: 24, tertiaryColour: 16 }],
            selectedRockyShrubs: [{ id: 'custom.scenery_small.boulder01', density: 'low', primaryColour: 13, secondaryColour: 24, tertiaryColour: 16 }]
        }
    };
    const hMig = createHarness({ sharedStore: legacyStore });
    hMig.menuItems['Water Wizard']();
    assert.equal(hMig.ctx.selectedRockyTrees[0].weight, 5);
    assert.equal(hMig.ctx.selectedRockyShrubs[0].weight, 1);
}

console.log('PASS: Rocky Shore terrain painting, 1-5 Trees & Shrubs/Rocks pickers, clustered trees, overall density, 1-5 ratio weights, Undo River & persistence verified');
