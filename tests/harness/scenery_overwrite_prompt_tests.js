// Regression harness for Issue #146: pre-build scenery overwrite confirmation,
// conflict-tile highlight, hard-obstacle protection, Edge wiping, Undo River restore,
// and pre-commit spillover-cancel rollback.
'use strict';

const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const pluginPath = process.argv[2] || path.join(__dirname, '../../src/water-wizard.js');
const source = fs.readFileSync(pluginPath, 'utf8');

function createHarness(opts) {
    const W = (opts && opts.W) || 48;
    const H = (opts && opts.H) || 40;
    const heightAt = (opts && opts.heightAt) || (() => 14);
    const tiles = [];
    for (let y = 0; y < H; y++) {
        tiles[y] = [];
        for (let x = 0; x < W; x++) {
            const b = heightAt(x, y);
            tiles[y][x] = {
                numElements: 1,
                elements: [{
                    type: 'surface',
                    baseHeight: b,
                    baseZ: b * 8,
                    slope: 0,
                    waterHeight: 0,
                    surfaceStyle: 0,
                    edgeStyle: 0,
                    hasOwnership: true,
                    ownership: 32
                }],
                getElement(i) { return this.elements[i]; }
            };
        }
    }

    const syncTile = (tile) => { tile.numElements = tile.elements.length; };
    const windows = new Map();
    const menuItems = {};
    const uiErrors = [];
    const logs = [];
    const actionLog = [];
    let timers = [];
    let nextTimerId = 1;

    const map = {
        size: { x: W, y: H },
        getTile(x, y) { return (x >= 0 && y >= 0 && x < W && y < H) ? tiles[y][x] : null; },
        getAllEntitiesOnTile() { return []; },
        getRide() { return null; }
    };

    const ui = {
        tileSelection: { range: null, tiles: [] },
        tool: null,
        mainViewport: { scrollTo() {} },
        activateTool() {},
        getWindow(cls) { return windows.get(cls) || null; },
        openWindow(cfg) {
            const widgets = (cfg.widgets || []).map(w => Object.assign({ isVisible: true, isDisabled: false }, w));
            const win = {
                classification: cfg.classification,
                title: cfg.title,
                x: cfg.x || 100,
                y: cfg.y || 100,
                width: cfg.width,
                height: cfg.height,
                widgets,
                tabs: cfg.tabs,
                findWidget(n) { return widgets.find(w => w.name === n) || null; },
                bringToFront() {},
                close() {
                    if (windows.get(cfg.classification) === win) windows.delete(cfg.classification);
                    if (typeof cfg.onClose === 'function') cfg.onClose();
                }
            };
            if (cfg.tabs && cfg.tabs[cfg.tabIndex || 0]) {
                win.widgets = (cfg.tabs[cfg.tabIndex || 0].widgets || []).map(w =>
                    Object.assign({ isVisible: true, isDisabled: false }, w));
                win.findWidget = (n) => win.widgets.find(w => w.name === n) || null;
            }
            if (cfg.classification) windows.set(cfg.classification, win);
            return win;
        },
        registerMenuItem(name, cb) { menuItems[name] = cb; },
        showError(t, m) { uiErrors.push({ title: t, message: m }); }
    };

    const context = {
        sharedStorage: { get() {}, set() {} },
        setInterval() { return 0; },
        clearInterval() {},
        setTimeout(fn) { const id = nextTimerId++; timers.push({ id, fn }); return id; },
        clearTimeout(id) { timers = timers.filter(t => t.id !== id); },
        queryAction(action, args, cb) { if (cb) cb({ error: 0 }); },
        executeAction(name, args, cb) {
            actionLog.push(name);
            const tx = Math.floor(args.x / 32), ty = Math.floor(args.y / 32);
            const tile = map.getTile(tx, ty);
            if (tile) {
                if (name === 'landlower' || name === 'landraise') {
                    const delta = name === 'landlower' ? -2 : 2;
                    const x1 = Math.floor((args.x1 !== undefined ? args.x1 : args.x) / 32);
                    const y1 = Math.floor((args.y1 !== undefined ? args.y1 : args.y) / 32);
                    const x2 = Math.floor((args.x2 !== undefined ? args.x2 : args.x) / 32);
                    const y2 = Math.floor((args.y2 !== undefined ? args.y2 : args.y) / 32);
                    for (let ly = y1; ly <= y2; ly++) {
                        for (let lx = x1; lx <= x2; lx++) {
                            const lt = map.getTile(lx, ly);
                            if (lt && lt.elements[0]) lt.elements[0].baseHeight += delta;
                        }
                    }
                } else if (name === 'landsetheight') {
                    tile.elements[0].baseHeight = args.height;
                    tile.elements[0].slope = args.style || 0;
                } else if (name === 'watersetheight') {
                    tile.elements[0].waterHeight = args.height;
                } else if (name === 'smallsceneryplace') {
                    const bz = args.z > 0 ? args.z : tile.elements[0].baseHeight * 8;
                    tile.elements.push({
                        type: 'small_scenery',
                        object: args.object,
                        baseZ: bz,
                        direction: args.direction || 0,
                        quadrant: args.quadrant || 0,
                        primaryColour: args.primaryColour || 0,
                        secondaryColour: args.secondaryColour || 0,
                        tertiaryColour: args.tertiaryColour || 0
                    });
                    syncTile(tile);
                } else if (name === 'smallsceneryremove') {
                    const idx = tile.elements.findIndex(e =>
                        e.type === 'small_scenery' && e.object === args.object &&
                        e.baseZ === args.z && (e.quadrant || 0) === (args.quadrant || 0));
                    if (idx < 0) { if (cb) cb({ error: 1, errorMessage: 'Missing small scenery' }); return; }
                    tile.elements.splice(idx, 1);
                    syncTile(tile);
                } else if (name === 'wallplace') {
                    const bz = args.z > 0 ? args.z : tile.elements[0].baseHeight * 8;
                    tile.elements.push({
                        type: 'wall',
                        object: args.object,
                        baseZ: bz,
                        direction: args.edge || 0,
                        primaryColour: args.primaryColour || 0,
                        secondaryColour: args.secondaryColour || 0,
                        tertiaryColour: args.tertiaryColour || 0
                    });
                    syncTile(tile);
                } else if (name === 'wallremove') {
                    const idx = tile.elements.findIndex(e =>
                        e.type === 'wall' && e.baseZ === args.z && (e.direction || 0) === (args.direction || 0));
                    if (idx < 0) { if (cb) cb({ error: 1, errorMessage: 'Missing wall' }); return; }
                    tile.elements.splice(idx, 1);
                    syncTile(tile);
                }
            }
            if (cb) cb({ error: 0 });
        }
    };

    const objectManager = {
        getAllObjects(kind) {
            if (kind === 'wall') return [
                { index: 3, identifier: 'rct2.scenery_wall.wallwf32', name: 'Waterfall' },
                { index: 8, identifier: 'rct2.scenery_wall.wallwdps', name: 'Wooden Post Fence' }
            ];
            if (kind === 'small_scenery') return [
                { index: 11, identifier: 'rct2.scenery_small.tcf', name: 'Conifer', flags: (1 << 28) | 1 },
                { index: 12, identifier: 'rct2.scenery_small.tsh0', name: 'Shrub', flags: 1 << 10 }
            ];
            if (kind === 'terrain_surface') return [
                { index: 0, identifier: 'rct2.terrain_surface.grass' },
                { index: 7, identifier: 'rct2.terrain_surface.grass_clumps' }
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
        registerPlugin(meta) { if (meta && typeof meta.main === 'function') meta.main(); }
    };
    sandbox.globalThis = sandbox;
    const ctx = vm.createContext(sandbox);
    new vm.Script(source, { filename: pluginPath }).runInContext(ctx, { timeout: 10000 });
    flush();

    function flush() {
        let guard = 0;
        while (timers.length && guard++ < 5000) {
            for (const t of timers.splice(0, timers.length)) t.fn();
        }
    }

    return { ctx, tiles, ui, uiErrors, logs, actionLog, menuItems, syncTile, flush };
}

// Test 1: Open ground shows no overwrite prompt; UI has no toggle
{
    const h = createHarness();
    h.menuItems['Water Wizard']();
    const mainWin = h.ui.getWindow('river-waterfall-builder');
    assert.equal(mainWin.widgets.filter(w => /overwrite/i.test(w.text || '')).length, 0,
        'Main window must stay free of any extra overwrite toggle');

    h.ctx.riverWidth = 2;
    h.ctx.riverDepth = 2;
    h.ctx.waterLevel = 1;
    h.ctx.landscapingWidth = 2;
    h.ctx.riverPoints = [{ x: 10, y: 20 }, { x: 24, y: 20 }];
    h.ctx.riverStrokeStarts = [0];
    h.ctx.riverBuildWithFeedback();
    h.flush();

    assert.equal(h.ui.getWindow('rwb-scenery-overwrite'), null, 'Clean ground must not show conflict prompt');
    assert(h.tiles[20][15].elements[0].waterHeight > 0, 'Clean river builds directly');
}

// Test 2: Conflict highlight + Cancel + [X] + Continue across bed/bank/Edge + hard obstacle protection + Undo River restore
{
    const h = createHarness();
    h.menuItems['Water Wizard']();
    h.ctx.riverWidth = 2;
    h.ctx.riverDepth = 2;
    h.ctx.waterLevel = 1;
    h.ctx.landscapingWidth = 2;
    h.ctx.setSceneryGroupDensityV09152('grassy', 'trees', 'high');

    // Removable items in riverbed (15,20), sloped bank (15,18), and outer Edge (15,16):
    // Two quarter-tile shrubs on same Edge tile (15,16) + full tree on bed (15,20) + ground fence on bank (15,18)
    h.tiles[20][15].elements.push({
        type: 'small_scenery', object: 11, baseZ: 14 * 8, direction: 2, quadrant: 0,
        primaryColour: 5, secondaryColour: 9, tertiaryColour: 12
    });
    h.syncTile(h.tiles[20][15]);

    h.tiles[18][15].elements.push({
        type: 'wall', object: 8, baseZ: 14 * 8, direction: 1,
        primaryColour: 4, secondaryColour: 10, tertiaryColour: 0
    });
    h.syncTile(h.tiles[18][15]);

    h.tiles[16][15].elements.push(
        { type: 'small_scenery', object: 12, baseZ: 14 * 8, direction: 0, quadrant: 1, primaryColour: 7, secondaryColour: 11, tertiaryColour: 13 },
        { type: 'small_scenery', object: 12, baseZ: 14 * 8, direction: 3, quadrant: 3, primaryColour: 18, secondaryColour: 20, tertiaryColour: 22 }
    );
    h.syncTile(h.tiles[16][15]);

    // Safe outside tree beyond Edge (15,10) -> must never be counted or deleted
    h.tiles[10][15].elements.push({ type: 'small_scenery', object: 11, baseZ: 14 * 8, quadrant: 0 });
    h.syncTile(h.tiles[10][15]);

    // Hard-protected obstacles inside footprint:
    // - (20,20) track + ground shrub sharing that track tile (both untouched!)
    h.tiles[20][20].elements.push(
        { type: 'small_scenery', object: 12, baseZ: 14 * 8, quadrant: 0 },
        { type: 'track', ride: 7, trackType: 2, baseZ: 14 * 8 + 32, direction: 0 }
    );
    h.syncTile(h.tiles[20][20]);
    // - (21,20) footpath
    h.tiles[20][21].elements.push({ type: 'footpath', object: 0, baseZ: 14 * 8 });
    h.syncTile(h.tiles[20][21]);
    // - (22,20) large_scenery
    h.tiles[20][22].elements.push({ type: 'large_scenery', object: 1, baseZ: 14 * 8 });
    h.syncTile(h.tiles[20][22]);
    // - (23,18) existing waterfall wall (index 3)
    h.tiles[18][23].elements.push({ type: 'wall', object: 3, baseZ: 14 * 8, direction: 2 });
    h.syncTile(h.tiles[18][23]);
    // - (24,18) elevated overhead scenery bridge/roof (baseZ > maxGroundZ)
    h.tiles[18][24].elements.push({ type: 'small_scenery', object: 11, baseZ: 14 * 8 + 48, quadrant: 0 });
    h.syncTile(h.tiles[18][24]);

    const pts = [];
    for (let x = 10; x <= 28; x++) pts.push({ x, y: 20 });
    h.ctx.riverPoints = pts;
    h.ctx.riverStrokeStarts = [0];

    // First attempt -> prompt highlights exact 3 conflicting tiles for 4 removable items; Cancel leaves everything intact
    h.ctx.riverBuildWithFeedback();
    h.flush();

    let ow = h.ui.getWindow('rwb-scenery-overwrite');
    assert(ow, 'Conflict prompt opens for removable scenery');
    assert.equal(ow.widgets.filter(w => w.type === 'button').length, 2, 'Only Continue and Cancel buttons shown');
    const labels = ow.widgets.filter(w => w.type === 'label');
    for (const lbl of labels) {
        assert(lbl.text.length <= 60, 'Label must stay short enough to avoid OpenRCT2 truncation: ' + lbl.text);
    }
    const labelText = labels.map(w => w.text).join(' ');
    assert(labelText.includes('4 existing scenery items across 3 highlighted tiles'),
        'Exact item/tile count must appear: ' + labelText);
    const hlKeys = Array.from(h.ui.tileSelection.tiles, t => `${t.x / 32},${t.y / 32}`).sort();
    assert.deepEqual(hlKeys, ['15,16', '15,18', '15,20'], 'Must highlight only exact conflicting tiles');

    ow.findWidget('sceneryOverwriteCancelButton').onClick();
    h.flush();
    assert.equal(h.tiles[20][15].elements[0].waterHeight, 0, 'Cancel leaves terrain untouched');
    assert.equal(h.tiles[16][15].elements.filter(e => e.type === 'small_scenery').length, 2, 'Cancel preserves Edge shrubs');
    assert(h.ui.tileSelection.tiles.length > 3, 'Cancel restores normal river path highlight');
    assert.equal(h.ui.getWindow('river-waterfall-builder').findWidget('undoRiverButton').isDisabled, true);

    // Second attempt -> close via [X] also cancels safely
    h.ctx.riverBuildWithFeedback();
    h.flush();
    h.ui.getWindow('rwb-scenery-overwrite').close();
    h.flush();
    assert.equal(h.tiles[20][15].elements.some(e => e.type === 'small_scenery' && e.object === 11), true, '[X] preserves bed tree');

    // Third attempt -> click Continue: removable items cleared, river builds over (15,20)/(15,18)/(15,16),
    // protected tiles (20..22,20), (23,18), (24,18) keep every protected element intact and don't block the river
    h.ctx.riverBuildWithFeedback();
    h.flush();
    h.ui.getWindow('rwb-scenery-overwrite').findWidget('sceneryOverwriteContinueButton').onClick();
    h.flush();

    assert.equal(h.uiErrors.length, 0, 'Build after Continue must produce 0 errors');
    assert(h.tiles[20][15].elements[0].waterHeight > 0, 'Cleared riverbed tile (15,20) must become water');
    assert.equal(h.tiles[20][15].elements.some(e => e.object === 11), false, 'Old bed tree must be removed');
    assert.equal(h.tiles[18][15].elements.some(e => e.type === 'wall' && e.object === 8), false, 'Old bank wall must be removed');
    assert.equal(h.tiles[16][15].elements.some(e => e.primaryColour === 7 || e.primaryColour === 18), false,
        'Old Edge shrubs in (15,16) must be wiped before Grassy Edge placement');
    assert.equal(h.tiles[10][15].elements.some(e => e.type === 'small_scenery' && e.object === 11), true, 'Outside tree untouched');

    // Hard protected checks: none of the protected elements (or co-located ground shrub) were deleted
    assert.equal(h.tiles[20][20].elements.some(e => e.type === 'track' && e.ride === 7), true, 'Track must stay intact');
    assert.equal(h.tiles[20][20].elements.some(e => e.type === 'small_scenery' && e.object === 12), true,
        'Shrub sharing tile with coaster track must NOT be deleted');
    assert.equal(h.tiles[20][21].elements.some(e => e.type === 'footpath' && e.object === 0), true, 'Footpath must stay intact');
    assert.equal(h.tiles[20][22].elements.some(e => e.type === 'large_scenery' && e.object === 1), true, 'Large scenery must stay intact');
    assert.equal(h.tiles[18][23].elements.some(e => e.type === 'wall' && e.object === 3), true, 'Existing waterfall wall preserved');
    assert.equal(h.tiles[18][24].elements.some(e => e.type === 'small_scenery' && e.baseZ === 14 * 8 + 48), true,
        'Overhead bridge scenery preserved');

    // Undo River restores ALL removed pre-existing items with exact colors/quadrants/heights
    h.ui.getWindow('river-waterfall-builder').findWidget('undoRiverButton').onClick();
    h.ui.getWindow('rwb-confirm-dialog').findWidget('confirmYesButton').onClick();
    h.flush();

    const restoredBedTree = h.tiles[20][15].elements.find(e => e.type === 'small_scenery' && e.object === 11);
    assert(restoredBedTree, 'Undo River must restore removed bed tree');
    assert.equal(restoredBedTree.primaryColour, 5);
    assert.equal(restoredBedTree.secondaryColour, 9);
    assert.equal(restoredBedTree.tertiaryColour, 12);
    assert.equal(restoredBedTree.direction, 2);

    const restoredWall = h.tiles[18][15].elements.find(e => e.type === 'wall' && e.object === 8);
    assert(restoredWall, 'Undo River must restore removed bank wall');
    assert.equal(restoredWall.direction, 1);
    assert.equal(restoredWall.primaryColour, 4);
    assert.equal(restoredWall.secondaryColour, 10);

    const restoredEdgeShrubs = h.tiles[16][15].elements.filter(e => e.type === 'small_scenery' && e.object === 12);
    assert.equal(restoredEdgeShrubs.length, 2, 'Undo River must restore both quarter-tile shrubs in Edge');
    const q1 = restoredEdgeShrubs.find(e => e.quadrant === 1);
    const q3 = restoredEdgeShrubs.find(e => e.quadrant === 3);
    assert(q1 && q3, 'Both exact quadrants 1 and 3 must be restored');
    assert.equal(q1.primaryColour, 7);
    assert.equal(q3.primaryColour, 18);
}

// Test 3A: Pre-commit flat-build error (cliff-edge bank rejection) rolls back removed scenery automatically
{
    const h = createHarness({
        heightAt: (x, y) => (y <= 15 ? 20 : 12)
    });
    h.menuItems['Water Wizard']();
    h.ctx.riverWidth = 2;
    h.ctx.riverDepth = 3;
    h.ctx.waterLevel = 2;
    h.ctx.landscapingWidth = 1;
    h.tiles[14][14].elements.push({
        type: 'small_scenery', object: 11, baseZ: 20 * 8, quadrant: 0, primaryColour: 14
    });
    h.syncTile(h.tiles[14][14]);

    const pts = [];
    for (let x = 10; x <= 22; x++) pts.push({ x, y: 14 });
    h.ctx.riverPoints = pts;
    h.ctx.riverStrokeStarts = [0];

    h.ctx.riverBuildWithFeedback();
    h.flush();

    const ow = h.ui.getWindow('rwb-scenery-overwrite');
    assert(ow, 'Conflict prompt opens before flat-build bank failure');
    ow.findWidget('sceneryOverwriteContinueButton').onClick();
    h.flush();

    const rolledBack = h.tiles[14][14].elements.find(e => e.type === 'small_scenery' && e.object === 11);
    assert(rolledBack, 'Failed pre-commit flat build must restore temporarily removed scenery');
    assert.equal(rolledBack.primaryColour, 14);
}

// Test 3B: Confirm Continue -> Spillover review Cancel rolls back removed scenery automatically
{
    const h = createHarness({
        // Isolated 1-tile ridge (x=10..20, y=14) at z=20 surrounded on all 4 sides by z=16 (and z=14 at x>=21):
        // allBanks.length === 0 triggers bank-slope spillover wizard cleanly!
        heightAt: (x, y) => (y === 14 && x >= 10 && x <= 20 ? 20 : (y === 14 && x > 20 ? 14 : 16))
    });
    h.menuItems['Water Wizard']();
    h.ctx.riverWidth = 1;
    h.ctx.riverDepth = 3;
    h.ctx.waterLevel = 2;
    h.ctx.landscapingWidth = 1;
    h.tiles[14][14].elements.push({
        type: 'small_scenery', object: 11, baseZ: 20 * 8, quadrant: 0, primaryColour: 21
    });
    h.syncTile(h.tiles[14][14]);

    const pts = [];
    for (let x = 10; x <= 28; x++) pts.push({ x, y: 14 });
    h.ctx.riverPoints = pts;
    h.ctx.riverStrokeStarts = [0];

    h.ctx.riverBuildWithFeedback();
    h.flush();

    const ow = h.ui.getWindow('rwb-scenery-overwrite');
    assert(ow, 'Conflict prompt opens before multi-elevation spillover review');
    ow.findWidget('sceneryOverwriteContinueButton').onClick();
    h.flush();

    const spillWin = h.ui.getWindow('rwb-river-spillover');
    assert(spillWin, 'Spillover review window must open for multi-elevation blocked cliff section');
    assert.equal(h.tiles[14][14].elements.some(e => e.object === 11), false, 'Tree temporarily cleared before terrain');
    spillWin.widgets.find(w => w.type === 'button' && w.text === 'Cancel').onClick();
    h.flush();
    const rolledBack = h.tiles[14][14].elements.find(e => e.type === 'small_scenery' && e.object === 11);
    assert(rolledBack, 'Cancelling spillover review must restore temporarily removed scenery');
    assert.equal(rolledBack.primaryColour, 21);
}

console.log('PASS: scenery_overwrite_prompt_tests');
