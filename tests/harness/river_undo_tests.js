#!/usr/bin/env node
'use strict';

// Regression tests for Full River Build Undo, Option B Multi-River Picker, Overlap Guard & Confirm Prompts (v0.9148, RWR-07).
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const pluginPath = process.argv[2] || path.join(__dirname, '../../src/water-wizard.js');
const source = fs.readFileSync(pluginPath, 'utf8');

function createHarness(opts) {
    const options = opts || {};
    const W = options.W || 48;
    const H = options.H || 40;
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

    const logs = [];
    const uiErrors = [];
    const actionLog = [];
    const windows = new Map();
    const menuItems = {};
    const rides = {};
    let nextRideId = 10;
    let mapChangeCb = null;
    let queue = [];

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

    const map = {
        size: { x: W, y: H },
        get rides() { return Object.keys(rides).map(id => rides[id]); },
        getRide(id) { return rides[id] || null; },
        getTile(x, y) { return (x >= 0 && y >= 0 && x < W && y < H) ? tiles[y][x] : null; },
        getAllEntitiesOnTile() { return []; }
    };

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

    function syncTile(tile) {
        tile.numElements = tile.elements.length;
    }

    function applyLandAction(actionName, args) {
        const delta = actionName === 'landlower' ? -2 : 2;
        const x1 = Math.floor((args.x1 !== undefined ? args.x1 : args.x) / 32);
        const y1 = Math.floor((args.y1 !== undefined ? args.y1 : args.y) / 32);
        const x2 = Math.floor((args.x2 !== undefined ? args.x2 : args.x) / 32);
        const y2 = Math.floor((args.y2 !== undefined ? args.y2 : args.y) / 32);
        for (let y = y1; y <= y2; y++) {
            for (let x = x1; x <= x2; x++) {
                const tile = map.getTile(x, y);
                if (tile && tile.elements[0]) {
                    tile.elements[0].baseHeight += delta;
                }
            }
        }
    }

    const context = {
        sharedStorage: { get() { return null; }, set() {} },
        subscribe(ev, fn) { if (ev === 'map.change') mapChangeCb = fn; },
        setInterval() { return 0; },
        clearInterval() {},
        setTimeout(fn) {
            const id = queue.length + 1;
            queue.push({ id, fn });
            return id;
        },
        clearTimeout(id) { queue = queue.filter(q => q.id !== id); },
        getAllObjects(kind) {
            if (kind === 'ride') return [{ index: 0, type: 24, rideType: 24, name: 'River Rapids' }];
            return [];
        },
        queryAction(name, args, cb) {
            if (cb) cb({ error: 0 });
        },
        executeAction(name, args, cb) {
            actionLog.push(name);
            if (name === 'landlower' || name === 'landraise') {
                applyLandAction(name, args);
            } else if (name === 'landsetheight') {
                const tx = Math.floor(args.x / 32), ty = Math.floor(args.y / 32);
                const tile = map.getTile(tx, ty);
                if (tile && tile.elements[0]) {
                    tile.elements[0].baseHeight = args.height;
                    tile.elements[0].slope = args.style || 0;
                }
            } else if (name === 'watersetheight') {
                const tx = Math.floor(args.x / 32), ty = Math.floor(args.y / 32);
                const tile = map.getTile(tx, ty);
                if (tile && tile.elements[0]) tile.elements[0].waterHeight = args.height;
            } else if (name === 'smallsceneryplace') {
                const tx = Math.floor(args.x / 32), ty = Math.floor(args.y / 32);
                const tile = map.getTile(tx, ty);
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
                const tx = Math.floor(args.x / 32), ty = Math.floor(args.y / 32);
                const tile = map.getTile(tx, ty);
                if (tile) {
                    const idx = tile.elements.findIndex(e =>
                        e.type === 'small_scenery' && e.object === args.object &&
                        e.baseZ === args.z && e.quadrant === (args.quadrant || 0));
                    if (idx >= 0) { tile.elements.splice(idx, 1); syncTile(tile); }
                    else { if (cb) cb({ error: 1, errorMessage: 'Missing small scenery' }); return; }
                }
            } else if (name === 'wallplace') {
                const tx = Math.floor(args.x / 32), ty = Math.floor(args.y / 32);
                const tile = map.getTile(tx, ty);
                if (tile) {
                    const sf = tile.elements[0];
                    const bz = args.z > 0 ? args.z : sf.baseHeight * 8;
                    tile.elements.push({
                        type: 'wall',
                        object: args.object,
                        baseZ: bz,
                        direction: args.edge
                    });
                    syncTile(tile);
                }
            } else if (name === 'wallremove') {
                const tx = Math.floor(args.x / 32), ty = Math.floor(args.y / 32);
                const tile = map.getTile(tx, ty);
                if (tile) {
                    const idx = tile.elements.findIndex(e =>
                        e.type === 'wall' && e.baseZ === args.z && e.direction === args.direction);
                    if (idx >= 0) { tile.elements.splice(idx, 1); syncTile(tile); }
                    else { if (cb) cb({ error: 1, errorMessage: 'Missing wall' }); return; }
                }
            } else if (name === 'footpathplace') {
                const tx = Math.floor(args.x / 32), ty = Math.floor(args.y / 32);
                const tile = map.getTile(tx, ty);
                if (tile) {
                    tile.elements.push({
                        type: 'footpath',
                        baseZ: args.z,
                        object: args.object,
                        isSloped: args.slopeType === 1,
                        slopeDirection: args.slopeDirection || 0,
                        addition: null
                    });
                    syncTile(tile);
                }
            } else if (name === 'footpathremove') {
                const tx = Math.floor(args.x / 32), ty = Math.floor(args.y / 32);
                const tile = map.getTile(tx, ty);
                if (tile) {
                    const idx = tile.elements.findIndex(e => e.type === 'footpath' && e.baseZ === args.z);
                    if (idx >= 0) { tile.elements.splice(idx, 1); syncTile(tile); }
                    else { if (cb) cb({ error: 1, errorMessage: 'Missing footpath' }); return; }
                }
            } else if (name === 'footpathadditionplace') {
                const tx = Math.floor(args.x / 32), ty = Math.floor(args.y / 32);
                const tile = map.getTile(tx, ty);
                if (tile) {
                    const fp = tile.elements.find(e => e.type === 'footpath' && e.baseZ === args.z);
                    if (fp) { fp.addition = args.object; }
                    else { if (cb) cb({ error: 1, errorMessage: 'Missing footpath for addition' }); return; }
                }
            } else if (name === 'footpathadditionremove') {
                const tx = Math.floor(args.x / 32), ty = Math.floor(args.y / 32);
                const tile = map.getTile(tx, ty);
                if (tile) {
                    const fp = tile.elements.find(e => e.type === 'footpath' && e.baseZ === args.z && e.addition !== null && e.addition !== undefined);
                    if (fp) { fp.addition = null; }
                    else { if (cb) cb({ error: 1, errorMessage: 'Missing footpath addition' }); return; }
                }
            } else if (name === 'ridecreate') {
                const id = nextRideId++;
                rides[id] = { id, type: args.rideType, name: 'Ride ' + id, colourSchemes: [{ main: 54, additional: 54, supports: 54 }] };
                if (cb) cb({ error: 0, ride: id });
                return;
            } else if (name === 'ridesetname') {
                if (rides[args.ride]) rides[args.ride].name = args.name;
            } else if (name === 'ridesetappearance') {
                if (rides[args.ride]) {
                    const cs = rides[args.ride].colourSchemes[0];
                    if (args.type === 0) cs.main = args.value;
                    if (args.type === 1) cs.additional = args.value;
                    if (args.type === 2) cs.supports = args.value;
                }
            } else if (name === 'ridedemolish') {
                delete rides[args.ride];
            } else if (name === 'trackplace') {
                const tx = Math.floor(args.x / 32), ty = Math.floor(args.y / 32);
                const tile = map.getTile(tx, ty);
                if (tile) {
                    tile.elements.push({ type: 'track', ride: args.ride, trackType: args.trackType, baseZ: args.z, direction: args.direction });
                    syncTile(tile);
                }
            } else if (name === 'trackremove') {
                const tx = Math.floor(args.x / 32), ty = Math.floor(args.y / 32);
                const tile = map.getTile(tx, ty);
                if (tile) {
                    const idx = tile.elements.findIndex(e => e.type === 'track' && e.trackType === args.trackType);
                    if (idx >= 0) { tile.elements.splice(idx, 1); syncTile(tile); }
                    else { if (cb) cb({ error: 1, errorMessage: 'Missing track' }); return; }
                }
            }
            if (cb) cb({ error: 0 });
        }
    };

    const objectManager = {
        getAllObjects(kind) {
            if (kind === 'small_scenery') return [
                { index: 11, identifier: 'rct2.scenery_small.tcf', name: 'Caucasian Fir', flags: (1 << 28) | 1, price: 10 },
                { index: 12, identifier: 'rct2.scenery_small.tpm', name: 'Palm Tree', flags: (1 << 28) | 1, price: 10 }
            ];
            if (kind === 'terrain_surface') return [
                { index: 0, identifier: 'rct2.terrain_surface.grass', name: 'Grass' },
                { index: 6, identifier: 'rct2.terrain_surface.sand', name: 'Sand' },
                { index: 7, identifier: 'rct2.terrain_surface.grass_clumps', name: 'Grass Clumps' },
                { index: 8, identifier: 'rct2.terrain_surface.rock', name: 'Rock' }
            ];
            if (kind === 'terrain_edge') return [
                { index: 0, identifier: 'rct2.terrain_edge.rock', name: 'Rock' },
                { index: 2, identifier: 'rct1.terrain_edge.brick', name: 'Brick' }
            ];
            if (kind === 'wall') return [
                { index: 0, identifier: 'fidwell.v1.scenery_wall.wallwf32', name: 'Waterfall', flags: 0 },
                { index: 5, identifier: 'rct2.scenery_wall.wmf', name: 'Mesh Fence', flags: 0 }
            ];
            if (kind === 'footpath_surface') return [
                { index: 0, identifier: 'rct2.footpath_surface.tarmac', name: 'Tarmac', flags: 0 }
            ];
            if (kind === 'footpath_railings') return [
                { index: 0, identifier: 'rct2.footpath_railings.wood', name: 'Wood Railings' }
            ];
            if (kind === 'footpath_addition') return [
                { index: 2, identifier: 'rct2.footpath_item.litter1', name: 'Litter Bin', flags: 0x03 },
                { index: 3, identifier: 'rct2.footpath_item.lamp1', name: 'Lamp', flags: 0x04 },
                { index: 4, identifier: 'rct2.footpath_item.bench1', name: 'Bench', flags: 0x01 }
            ];
            return [];
        }
    };

    const ctx = {
        map, ui, context, objectManager,
        network: { mode: 'none' },
        cheats: { disableClearanceChecks: true, disableSupportLimits: true, allowSpecialColourSchemes: true },
        park: { cash: 100000 },
        console: { log(m) { logs.push(String(m)); } },
        registerPlugin(def) { if (def && typeof def.main === 'function') def.main(); }
    };
    vm.createContext(ctx);
    vm.runInContext(source, ctx);

    function flush() {
        let guard = 0;
        while (queue.length && guard++ < 5000) {
            const item = queue.shift();
            item.fn();
        }
        assert.equal(queue.length, 0, 'timer queue must drain completely');
    }

    return {
        ctx, map, ui, windows, menuItems, rides, logs, uiErrors, actionLog, tiles,
        snapshotSurfaces, flush, triggerMapChange() { if (mapChangeCb) mapChangeCb(); }
    };
}

function confirmDialog(h, accept = true) {
    const dlg = h.ui.getWindow('rwb-confirm-dialog');
    assert(dlg, 'Confirmation dialog rwb-confirm-dialog must open');
    const btn = dlg.findWidget(accept ? 'confirmYesButton' : 'confirmCancelButton');
    assert(btn, 'Confirmation dialog must include Yes and Cancel buttons');
    btn.onClick();
    assert.equal(h.ui.getWindow('rwb-confirm-dialog'), null, 'Confirmation dialog closes after click');
}

// Test 1: Flat Forest river build -> Undo River confirm Cancel preserves build -> confirm Undo reverts + zero stale highlight
{
    const h = createHarness();
    h.menuItems['Water Wizard']();

    // Place unrelated pre-existing tree & wall beside the river path (must survive Undo River)
    h.tiles[18][10].elements.push({ type: 'small_scenery', object: 11, baseZ: 14 * 8, quadrant: 2 });
    h.tiles[18][10].numElements = h.tiles[18][10].elements.length;
    h.tiles[18][12].elements.push({ type: 'wall', object: 5, baseZ: 14 * 8, direction: 1 });
    h.tiles[18][12].numElements = h.tiles[18][12].elements.length;

    const initial = h.snapshotSurfaces();
    h.ctx.riverWidth = 3;
    h.ctx.riverDepth = 3;
    h.ctx.waterLevel = 2;
    h.ctx.landscapingWidth = 2;
    h.ctx.setLandscapingDensity('high');
    h.ctx.setLandscapingOption('lushVegetation', true);
    h.ctx.selectedForestTrees = [{ id: 'rct2.scenery_small.tcf', primaryColour: 13, secondaryColour: 24, tertiaryColour: 16 }];

    const mainWin = h.ui.getWindow('river-waterfall-builder');
    assert.equal(mainWin.findWidget('undoRiverButton').isDisabled, true, 'Undo River disabled before any build');

    const pts = [];
    for (let x = 8; x <= 32; x++) pts.push({ x, y: 20 });
    h.ctx.riverPoints = pts;
    h.ctx.riverStrokeStarts = [0];
    h.ctx.riverBuildWithFeedback();
    h.flush();

    const owWin = h.ui.getWindow('rwb-scenery-overwrite');
    assert(owWin, 'Pre-existing ground tree/wall in river footprint must prompt Continue/Cancel');
    assert.equal(h.ui.tileSelection.tiles.length, 2, 'Scenery conflict must highlight only the 2 conflicting tiles');
    owWin.findWidget('sceneryOverwriteContinueButton').onClick();
    h.flush();

    assert.equal(h.uiErrors.length, 0, 'Flat Forest build must produce 0 popup errors');
    assert(h.actionLog.includes('smallsceneryplace'), 'Forest build must plant trees');
    assert.equal(mainWin.findWidget('undoRiverButton').isDisabled, false, 'Undo River enabled after river build');
    assert.equal(h.ctx.riverPoints.length, 0, 'Post-build clears selected river path');

    // Verify terrain & surface styles actually changed and trees were placed
    let wetCount = 0, treeCount = 0;
    for (let y = 0; y < 40; y++) {
        for (let x = 0; x < 48; x++) {
            const tile = h.tiles[y][x];
            if (tile.elements[0].waterHeight > 0) wetCount++;
            treeCount += tile.elements.filter(e => e.type === 'small_scenery').length;
        }
    }
    assert(wetCount > 40, 'Built river must contain water');
    assert(treeCount > 1, 'Built river must have newly planted Forest trees');

    // Click Undo River -> Cancel must preserve river and clear highlight
    mainWin.findWidget('undoRiverButton').onClick();
    assert(h.ui.tileSelection.tiles.length > 0, 'Undo River highlights target river during confirmation');
    confirmDialog(h, false);
    h.flush();
    assert.equal(mainWin.findWidget('undoRiverButton').isDisabled, false, 'Cancel keeps river on undo stack');
    assert.equal(h.ui.tileSelection.tiles.length, 0, 'Canceling single-river Undo clears highlight');

    // Click Undo River -> confirm Undo reverts cleanly with ZERO stale highlight
    h.actionLog.length = 0;
    mainWin.findWidget('undoRiverButton').onClick();
    confirmDialog(h, true);
    h.flush();

    assert(h.actionLog.includes('smallsceneryremove'), 'Undo River must remove planted Forest trees');
    assert.equal(mainWin.findWidget('undoRiverButton').isDisabled, true, 'Undo River disabled after stack emptied');
    assert.equal(h.ctx.riverPoints.length, 0, 'Undo River leaves riverPoints clear (no stale path restored)');
    assert.equal(h.ui.tileSelection.tiles.length, 0, 'Undo River clears highlight cleanly with zero stale tiles');

    // Unrelated pre-existing tree & wall preserved; zero leftover plugin trees; all surfaces match initial state
    let leftoverTrees = 0;
    for (let y = 0; y < 40; y++) {
        for (let x = 0; x < 48; x++) {
            const tile = h.tiles[y][x];
            const sf = tile.elements[0];
            const exp = initial.get(x + ',' + y);
            assert.deepEqual(
                { baseHeight: sf.baseHeight, slope: sf.slope, waterHeight: sf.waterHeight, surfaceStyle: sf.surfaceStyle, edgeStyle: sf.edgeStyle },
                exp,
                `Tile ${x},${y} must match exact pre-build surface state`
            );
            leftoverTrees += tile.elements.filter(e => e.type === 'small_scenery').length;
        }
    }
    assert.equal(leftoverTrees, 1, 'Only the pre-existing unrelated tree must remain');
    assert.equal(h.tiles[18][12].elements.some(e => e.type === 'wall' && e.object === 5), true, 'Pre-existing wall preserved');
}

// Test 2: Stepped Riverwalk with Waterfall + Churn + Boardwalk paths + fences (z:0 resolved) + furniture -> Undo River
{
    const h = createHarness({
        heightAt: (x) => (x <= 18 ? 22 : (x <= 24 ? 22 - (x - 18) * 2 : 10))
    });
    h.menuItems['Water Wizard']();
    const initial = h.snapshotSurfaces();

    h.ctx.riverWidth = 2;
    h.ctx.riverDepth = 3;
    h.ctx.waterLevel = 2;
    h.ctx.landscapingWidth = 2;
    h.ctx.waterfallChurnEnabled = true;
    h.ctx.selectedRiverwalkFenceId = 'rct2.scenery_wall.wmf';
    h.ctx.selectedRiverwalkBinId = 'rct2.footpath_item.litter1';
    h.ctx.selectedRiverwalkLightId = 'rct2.footpath_item.lamp1';
    h.ctx.selectedRiverwalkBenchId = 'rct2.footpath_item.bench1';
    h.ctx.riverwalkBinFrequency = 1;
    h.ctx.riverwalkLightFrequency = 1;
    h.ctx.riverwalkBenchFrequency = 2;
    h.ctx.setLandscapingOption('pathwaysWalls', true);

    const pts = [];
    for (let x = 6; x <= 38; x++) pts.push({ x, y: 20 });
    h.ctx.riverPoints = pts;
    h.ctx.riverStrokeStarts = [0];
    h.ctx.riverBuildWithFeedback();
    h.flush();

    // Build waterfall in Waterfall Construction, then finish Wizard to trigger Boardwalk Wizard
    const wfWin = h.ui.getWindow('rwb-waterfall-layout-preview');
    assert(wfWin, 'Waterfall Construction popup must open for stepped Riverwalk river');
    wfWin.findWidget('waterfallBuildAction').onClick();
    h.flush();
    wfWin.findWidget('waterfallFinishAction').onClick();
    h.flush();

    // Add all boardwalk sections (paths + canal fences + furniture)
    const bwWin = h.ui.getWindow('rwb_boardwalk');
    assert(bwWin, 'Boardwalk Wizard must open after Waterfall Done');
    bwWin.widgets.find(w => w.text === 'Add All').onClick();
    h.flush();
    h.ui.getWindow('rwb_boardwalk').widgets.find(w => w.text === 'Done').onClick();
    h.flush();

    assert(h.actionLog.includes('trackplace'), 'Must have placed churn tracks');
    assert(h.actionLog.includes('footpathplace'), 'Must have placed boardwalk footpaths');
    assert(h.actionLog.includes('wallplace'), 'Must have placed waterfall walls and canal fences');
    assert(h.actionLog.includes('footpathadditionplace'), 'Must have placed footpath furniture');

    // Now click Undo River on main window + confirm dialog
    h.actionLog.length = 0;
    const mainWin = h.ui.getWindow('river-waterfall-builder');
    mainWin.findWidget('undoRiverButton').onClick();
    confirmDialog(h, true);
    h.flush();
    assert.equal(h.ui.tileSelection.tiles.length, 0, 'Riverwalk Undo leaves zero stale highlight');

    assert.equal(h.uiErrors.length, 0, 'Full Undo River on Riverwalk + Waterfall + Churn + Boardwalk must succeed without warnings');
    // Strict order check: trackremove -> ridedemolish -> footpathadditionremove -> footpathremove -> wallremove
    const idxTrack = h.actionLog.indexOf('trackremove');
    const idxDemolish = h.actionLog.indexOf('ridedemolish');
    const idxAdd = h.actionLog.indexOf('footpathadditionremove');
    const idxPath = h.actionLog.indexOf('footpathremove');
    const idxWall = h.actionLog.indexOf('wallremove');
    assert(idxTrack >= 0 && idxDemolish > idxTrack && idxAdd > idxDemolish && idxPath > idxAdd && idxWall > idxPath,
        'Strict undo removal order required: track -> demolish -> addition -> footpath -> wall; got ' + h.actionLog.join(','));
    assert.equal(Object.keys(h.rides).length, 0, 'Hidden churn ride must be demolished');

    for (let y = 0; y < 40; y++) {
        for (let x = 0; x < 48; x++) {
            const tile = h.tiles[y][x];
            assert.equal(tile.elements.length, 1, `Tile ${x},${y} must have zero leftover elements after Undo River`);
            const sf = tile.elements[0];
            const exp = initial.get(x + ',' + y);
            assert.deepEqual(
                { baseHeight: sf.baseHeight, slope: sf.slope, waterHeight: sf.waterHeight, surfaceStyle: sf.surfaceStyle, edgeStyle: sf.edgeStyle },
                exp,
                `Stepped Riverwalk tile ${x},${y} must be restored completely`
            );
        }
    }
}

// Test 3: Per-waterfall Undo followed by Full Undo River, AND clicking Undo River while Waterfall popup is open
{
    const h = createHarness({
        heightAt: (x) => (x <= 18 ? 22 : (x <= 24 ? 22 - (x - 18) * 2 : 10))
    });
    h.menuItems['Water Wizard']();
    const initial = h.snapshotSurfaces();

    h.ctx.riverWidth = 2;
    h.ctx.riverDepth = 3;
    h.ctx.waterLevel = 2;
    h.ctx.landscapingWidth = 0;
    h.ctx.waterfallChurnEnabled = true;

    const pts = [];
    for (let x = 6; x <= 38; x++) pts.push({ x, y: 20 });
    h.ctx.riverPoints = pts;
    h.ctx.riverStrokeStarts = [0];
    h.ctx.riverBuildWithFeedback();
    h.flush();

    const wfWin = h.ui.getWindow('rwb-waterfall-layout-preview');
    assert(wfWin);
    wfWin.findWidget('waterfallBuildAction').onClick();
    h.flush();
    // Per-waterfall Undo (with confirm prompt) first, then Rebuild, then Undo River while popup is still open!
    h.ui.getWindow('rwb-waterfall-layout-preview').findWidget('waterfallUndoAction').onClick();
    confirmDialog(h, true);
    h.flush();
    h.ui.getWindow('rwb-waterfall-layout-preview').findWidget('waterfallBuildAction').onClick();
    h.flush();

    assert(h.ui.getWindow('rwb-waterfall-layout-preview'), 'Waterfall Construction still open');
    h.ui.getWindow('river-waterfall-builder').findWidget('undoRiverButton').onClick();
    confirmDialog(h, true);
    h.flush();
    assert.equal(h.ui.tileSelection.tiles.length, 0, 'Waterfall + River undo leaves zero stale highlight');

    assert.equal(h.ui.getWindow('rwb-waterfall-layout-preview'), null, 'Undo River must close Waterfall Construction without onClose reopening it');
    assert.equal(h.uiErrors.length, 0, 'Undo River after per-waterfall Undo + open popup must emit 0 errors');
    for (let y = 0; y < 40; y++) {
        for (let x = 0; x < 48; x++) {
            assert.equal(h.tiles[y][x].elements.length, 1);
            assert.equal(h.tiles[y][x].elements[0].baseHeight, initial.get(x + ',' + y).baseHeight);
            assert.equal(h.tiles[y][x].elements[0].waterHeight, initial.get(x + ',' + y).waterHeight);
        }
    }
}

// Test 4: Preflight failure does not push to stack, up to 3 builds LIFO, map.change clears undo stack
{
    const h = createHarness();
    h.menuItems['Water Wizard']();
    const mainWin = h.ui.getWindow('river-waterfall-builder');

    // Too short path -> popup error, stack stays empty
    h.ctx.riverPoints = [{ x: 10, y: 20 }];
    h.ctx.riverStrokeStarts = [0];
    h.ctx.riverBuildWithFeedback();
    h.flush();
    assert.equal(h.uiErrors.length, 1);
    assert.equal(mainWin.findWidget('undoRiverButton').isDisabled, true);

    // 4 valid builds on non-overlapping Y rows -> stack caps at 3 and reverts in LIFO order
    const rows = [8, 16, 24, 32];
    const snapBefore4 = h.snapshotSurfaces();
    for (const ry of rows) {
        h.ctx.riverWidth = 1;
        h.ctx.riverDepth = 2;
        h.ctx.waterLevel = 1;
        h.ctx.landscapingWidth = 0;
        const p = [];
        for (let x = 6; x <= 18; x++) p.push({ x, y: ry });
        h.ctx.riverPoints = p;
        h.ctx.riverStrokeStarts = [0];
        h.ctx.riverBuildWithFeedback();
        h.flush();
    }
    assert.equal(mainWin.findWidget('undoRiverButton').isDisabled, false);
    // Undoing 3 times via Option B picker reverts rows 32, 24, 16 (and leaves row 8 built since cap is 3)
    mainWin.findWidget('undoRiverButton').onClick();
    for (let u = 0; u < 3; u++) {
        const picker = h.ui.getWindow('rwb-river-undo-picker');
        assert(picker, `Undo River picker must remain open for build ${3 - u} remaining`);
        picker.findWidget('riverUndoPickerUndoAction').onClick();
        confirmDialog(h, true);
        h.flush();
    }
    assert.equal(h.ui.getWindow('rwb-river-undo-picker'), null, 'Undo River picker closes after last river is undone');
    assert.equal(h.ui.tileSelection.tiles.length, 0, 'No stale highlight after emptying picker');
    assert.equal(mainWin.findWidget('undoRiverButton').isDisabled, true, 'Stack capped at 3 builds');
    assert(h.tiles[8][12].elements[0].waterHeight > 0, '4th-oldest river remains outside 3-build cap');
    assert.equal(h.tiles[32][12].elements[0].waterHeight, snapBefore4.get('12,32').waterHeight, 'Newest river undone');
    assert.equal(h.tiles[24][12].elements[0].waterHeight, snapBefore4.get('12,24').waterHeight, '2nd-newest river undone');
    assert.equal(h.tiles[16][12].elements[0].waterHeight, snapBefore4.get('12,16').waterHeight, '3rd-newest river undone');

    // Rebuild once then trigger map.change -> undo stack resets
    const pReset = [];
    for (let x = 26; x <= 38; x++) pReset.push({ x, y: 16 });
    h.ctx.riverPoints = pReset;
    h.ctx.riverStrokeStarts = [0];
    h.ctx.riverBuildWithFeedback();
    h.flush();
    assert.equal(mainWin.findWidget('undoRiverButton').isDisabled, false);
    h.triggerMapChange();
    assert.equal(h.ctx.riverCanUndoBuildV09146(), false, 'map.change must clear undo stack');
}

// Test 5: Option B Multi-River Picker — browse Previous/Next with live highlight switch, out-of-order non-overlapping undo, zero stale highlight
{
    const h = createHarness();
    h.menuItems['Water Wizard']();
    const initial = h.snapshotSurfaces();
    const mainWin = h.ui.getWindow('river-waterfall-builder');

    function buildRow(yRow) {
        h.ctx.riverWidth = 1;
        h.ctx.riverDepth = 2;
        h.ctx.waterLevel = 1;
        h.ctx.landscapingWidth = 0;
        const pts = [];
        for (let x = 8; x <= 24; x++) pts.push({ x, y: yRow });
        h.ctx.riverPoints = pts;
        h.ctx.riverStrokeStarts = [0];
        h.ctx.riverBuildWithFeedback();
        h.flush();
    }

    buildRow(10); // River #1 (older, sits inside River #2's 28-tile bbox!)
    buildRow(28); // River #2 (newer, non-overlapping)

    mainWin.findWidget('undoRiverButton').onClick();
    let picker = h.ui.getWindow('rwb-river-undo-picker');
    assert(picker, 'Multi-river Undo must open Option B picker');
    assert.equal(picker.title, 'Undo River (2 of 2)');
    assert(h.ui.tileSelection.tiles.some(t => t.y === 28 * 32) && !h.ui.tileSelection.tiles.some(t => t.y === 10 * 32),
        'Picker 2 of 2 highlights River #2 only');

    // Navigate << Previous to River #1
    picker.findWidget('riverUndoPickerPrevAction').onClick();
    picker = h.ui.getWindow('rwb-river-undo-picker');
    assert.equal(picker.title, 'Undo River (1 of 2)');
    assert.equal(picker.findWidget('riverUndoPickerUndoAction').isDisabled, false,
        'Non-overlapping older River #1 must be undoable out of order');
    assert(h.ui.tileSelection.tiles.some(t => t.y === 10 * 32) && !h.ui.tileSelection.tiles.some(t => t.y === 28 * 32),
        'Picker 1 of 2 switches highlight cleanly to River #1');

    // Undo River #1 out of order -> River #1 reverted completely, River #2 100% preserved!
    picker.findWidget('riverUndoPickerUndoAction').onClick();
    confirmDialog(h, true);
    h.flush();

    for (let x = 6; x <= 26; x++) {
        for (let y = 7; y <= 13; y++) {
            const sf = h.tiles[y][x].elements[0];
            assert.deepEqual(
                { baseHeight: sf.baseHeight, slope: sf.slope, waterHeight: sf.waterHeight, surfaceStyle: sf.surfaceStyle, edgeStyle: sf.edgeStyle },
                initial.get(x + ',' + y),
                `Out-of-order River #1 tile ${x},${y} must be completely restored`
            );
        }
    }
    assert(h.tiles[28][16].elements[0].waterHeight > 0, 'Newer non-overlapping River #2 must stay completely intact');

    // Picker remains open at 1 of 1 highlighting ONLY River #2 (never undone River #1!) -> Undo River #2 -> picker closes, zero stale highlight
    picker = h.ui.getWindow('rwb-river-undo-picker');
    assert(picker && picker.title === 'Undo River (1 of 1)', 'Picker stays open on remaining River #2');
    assert(h.ui.tileSelection.tiles.some(t => t.y === 28 * 32) && !h.ui.tileSelection.tiles.some(t => t.y === 10 * 32),
        'Remaining River #2 highlight must NOT include undone River #1');
    picker.findWidget('riverUndoPickerUndoAction').onClick();
    confirmDialog(h, true);
    h.flush();

    assert.equal(h.ui.getWindow('rwb-river-undo-picker'), null, 'Picker closes when all rivers are undone');
    assert.equal(h.ui.tileSelection.tiles.length, 0, 'Zero stale highlight after second Undo River');
    for (let y = 0; y < 40; y++) {
        for (let x = 0; x < 48; x++) {
            const sf = h.tiles[y][x].elements[0];
            assert.deepEqual(
                { baseHeight: sf.baseHeight, slope: sf.slope, waterHeight: sf.waterHeight, surfaceStyle: sf.surfaceStyle, edgeStyle: sf.edgeStyle },
                initial.get(x + ',' + y),
                `Full map tile ${x},${y} must match initial state after 2-river out-of-order undo`
            );
        }
    }

    // 3-river out-of-order scenario matching in-game repro: all 3 inside each other's 28-tile bbox -> undo #2 -> undo #1 -> verify #3 highlight excludes #1 and #2 -> undo #3
    buildRow(8);  // River #1 (oldest)
    buildRow(18); // River #2 (middle)
    buildRow(28); // River #3 (newest)

    mainWin.findWidget('undoRiverButton').onClick();
    picker = h.ui.getWindow('rwb-river-undo-picker');
    assert.equal(picker.title, 'Undo River (3 of 3)');
    // Navigate to River #2 and undo it first
    picker.findWidget('riverUndoPickerPrevAction').onClick();
    picker = h.ui.getWindow('rwb-river-undo-picker');
    assert.equal(picker.title, 'Undo River (2 of 3)');
    picker.findWidget('riverUndoPickerUndoAction').onClick();
    confirmDialog(h, true);
    h.flush();

    // Navigate to River #1 and undo it second
    picker = h.ui.getWindow('rwb-river-undo-picker');
    assert(picker && picker.title === 'Undo River (2 of 2)');
    assert(!h.ui.tileSelection.tiles.some(t => t.y === 18 * 32), 'Picker for #3 must NOT highlight undone #2');
    picker.findWidget('riverUndoPickerPrevAction').onClick();
    picker = h.ui.getWindow('rwb-river-undo-picker');
    assert.equal(picker.title, 'Undo River (1 of 2)');
    picker.findWidget('riverUndoPickerUndoAction').onClick();
    confirmDialog(h, true);
    h.flush();

    // Picker now shows 1 of 1 (River #3 ONLY) - undone #1 and #2 must NOT be highlighted!
    picker = h.ui.getWindow('rwb-river-undo-picker');
    assert(picker && picker.title === 'Undo River (1 of 1)');
    assert(h.ui.tileSelection.tiles.some(t => t.y === 28 * 32), 'River #3 highlighted');
    assert(!h.ui.tileSelection.tiles.some(t => t.y === 8 * 32), 'Undone River #1 must NOT remain highlighted');
    assert(!h.ui.tileSelection.tiles.some(t => t.y === 18 * 32), 'Undone River #2 must NOT remain highlighted');

    // Undo final River #3 -> whole map matches initial state cleanly
    picker.findWidget('riverUndoPickerUndoAction').onClick();
    confirmDialog(h, true);
    h.flush();
    assert.equal(h.ui.getWindow('rwb-river-undo-picker'), null);
    assert.equal(h.ui.tileSelection.tiles.length, 0);
    for (let y = 0; y < 40; y++) {
        for (let x = 0; x < 48; x++) {
            const sf = h.tiles[y][x].elements[0];
            assert.deepEqual(
                { baseHeight: sf.baseHeight, slope: sf.slope, waterHeight: sf.waterHeight, surfaceStyle: sf.surfaceStyle, edgeStyle: sf.edgeStyle },
                initial.get(x + ',' + y),
                `Full map tile ${x},${y} must match initial state after 3-river out-of-order undo`
            );
        }
    }
}

// Test 6: Option B Overlap Safety Guard blocks overlapping older river until newer river is undone
{
    const h = createHarness();
    h.menuItems['Water Wizard']();
    const initial = h.snapshotSurfaces();
    const mainWin = h.ui.getWindow('river-waterfall-builder');

    h.ctx.riverWidth = 1;
    h.ctx.riverDepth = 2;
    h.ctx.waterLevel = 1;
    h.ctx.landscapingWidth = 0;

    // River #1 horizontal along y=20
    const p1 = [];
    for (let x = 10; x <= 34; x++) p1.push({ x, y: 20 });
    h.ctx.riverPoints = p1;
    h.ctx.riverStrokeStarts = [0];
    h.ctx.riverBuildWithFeedback();
    h.flush();

    // River #2 vertical crossing x=22 (overlaps River #1)
    const p2 = [];
    for (let y = 10; y <= 30; y++) p2.push({ x: 22, y });
    h.ctx.riverPoints = p2;
    h.ctx.riverStrokeStarts = [0];
    h.ctx.riverBuildWithFeedback();
    h.flush();

    mainWin.findWidget('undoRiverButton').onClick();
    let picker = h.ui.getWindow('rwb-river-undo-picker');
    assert.equal(picker.findWidget('riverUndoPickerUndoAction').isDisabled, false, 'Newer crossing River #2 is undoable');

    picker.findWidget('riverUndoPickerPrevAction').onClick();
    picker = h.ui.getWindow('rwb-river-undo-picker');
    assert.equal(picker.title, 'Undo River (1 of 2)');
    assert.equal(picker.findWidget('riverUndoPickerUndoAction').isDisabled, true,
        'Overlapping older River #1 must have Undo disabled');
    assert(picker.findWidget('riverUndoPickerStatusLabel').text.includes('Overlaps River #'),
        'Overlap guard explains which newer river blocks undo');

    // Undo River #2 first -> River #1 immediately unlocks
    picker.findWidget('riverUndoPickerNextAction').onClick();
    picker = h.ui.getWindow('rwb-river-undo-picker');
    picker.findWidget('riverUndoPickerUndoAction').onClick();
    confirmDialog(h, true);
    h.flush();

    picker = h.ui.getWindow('rwb-river-undo-picker');
    assert(picker && picker.title === 'Undo River (1 of 1)');
    assert.equal(picker.findWidget('riverUndoPickerUndoAction').isDisabled, false,
        'Once overlapping River #2 is undone, River #1 becomes undoable');
    picker.findWidget('riverUndoPickerUndoAction').onClick();
    confirmDialog(h, true);
    h.flush();

    assert.equal(h.ui.getWindow('rwb-river-undo-picker'), null);
    assert.equal(h.ui.tileSelection.tiles.length, 0);
    for (let y = 0; y < 40; y++) {
        for (let x = 0; x < 48; x++) {
            const sf = h.tiles[y][x].elements[0];
            assert.deepEqual(
                { baseHeight: sf.baseHeight, slope: sf.slope, waterHeight: sf.waterHeight, surfaceStyle: sf.surfaceStyle, edgeStyle: sf.edgeStyle },
                initial.get(x + ',' + y),
                `Overlapping duo tile ${x},${y} restored cleanly in order`
            );
        }
    }
}

// Test 7: Confirmation prompts on destructive Clear buttons (Path Clear + Tree Picker Clear)
{
    const h = createHarness();
    h.menuItems['Water Wizard']();
    const mainWin = h.ui.getWindow('river-waterfall-builder');

    h.ctx.riverPoints = [{ x: 10, y: 10 }, { x: 14, y: 10 }];
    h.ctx.riverStrokeStarts = [0];
    mainWin.findWidget('clearButton').onClick();
    confirmDialog(h, false);
    assert.equal(h.ctx.riverPoints.length, 2, 'Canceling Path Clear keeps points');

    mainWin.findWidget('clearButton').onClick();
    confirmDialog(h, true);
    assert.equal(h.ctx.riverPoints.length, 0, 'Confirming Path Clear removes points');

    // Single-stroke Undo remains immediate 1-click (no confirmation dialog)
    h.ctx.riverPoints = [{ x: 10, y: 10 }, { x: 14, y: 10 }, { x: 18, y: 10 }];
    h.ctx.riverStrokeStarts = [0, 2];
    mainWin.findWidget('undoButton').onClick();
    assert.equal(h.ui.getWindow('rwb-confirm-dialog'), null, 'Single-stroke Undo must remain immediate without confirm dialog');
    assert.equal(h.ctx.riverPoints.length, 2);

    // Tree picker Clear confirmation
    h.ctx.setLandscapingOption('lushVegetation', true);
    h.ctx.selectedForestTrees = [{ id: 'rct2.scenery_small.tcf', primaryColour: 13, secondaryColour: 24, tertiaryColour: 16 }];
    h.ctx.openTropicalTreePickerV09140(0, 'forest');
    const pickerWin = h.ui.getWindow('rwb-visual-object-picker');
    assert(pickerWin, 'Forest tree picker window must open');
    pickerWin.findWidget('tropicalTreePickerClear').onClick();
    confirmDialog(h, false);
    assert.equal(h.ctx.selectedForestTrees.length, 1, 'Canceling Tree Clear keeps selected trees');
    h.ui.getWindow('rwb-visual-object-picker').findWidget('tropicalTreePickerClear').onClick();
    confirmDialog(h, true);
    assert.equal(h.ctx.selectedForestTrees.length, 0, 'Confirming Tree Clear empties selected trees');
}

console.log('PASS: river_undo_tests');
