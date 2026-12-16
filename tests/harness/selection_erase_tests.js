#!/usr/bin/env node
'use strict';

// Regression tests for Selection Erase (Option 1A, configurable 1x1-8x8 brush),
// continue drawing on Select River Path, unified Draw/Erase Undo, and fixture persistence (v0.9155).
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const pluginPath = process.argv[2] || path.join(__dirname, '../../src/water-wizard.js');
const source = fs.readFileSync(pluginPath, 'utf8');

function createHarness(opts) {
    const options = opts || {};
    const W = options.W || 64;
    const H = options.H || 48;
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
                    hasOwnership: typeof options.ownedAt === 'function' ? !!options.ownedAt(x, y) : true
                }],
                getElement(i) { return this.elements[i]; }
            };
        }
    }

    const sharedStore = options.sharedStore || {};
    const windows = new Map();
    const menuItems = {};
    const uiErrors = [];
    let queue = [];

    function createWindow(desc) {
        const activeWidgets = (desc.widgets || []).map(w => Object.assign({ isVisible: true, isDisabled: false }, w));
        const widgetMap = new Map();
        const tabs = Array.isArray(desc.tabs) ? desc.tabs : null;
        if (tabs && tabs[desc.tabIndex || 0] && Array.isArray(tabs[desc.tabIndex || 0].widgets)) {
            for (const tw of tabs[desc.tabIndex || 0].widgets) {
                const copy = Object.assign({ isVisible: true, isDisabled: false }, tw);
                activeWidgets.push(copy);
                if (copy.name) widgetMap.set(copy.name, copy);
            }
        }
        for (const w of activeWidgets) {
            if (w.name) widgetMap.set(w.name, w);
        }
        const win = {
            classification: desc.classification,
            title: desc.title || '',
            x: desc.x || 100,
            y: desc.y || 100,
            width: desc.width,
            height: desc.height,
            tabIndex: desc.tabIndex || 0,
            tabs,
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
        get rides() { return []; },
        getRide() { return null; },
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
    ui.tool = null;

    const context = {
        sharedStorage: {
            get(k, d) { return Object.prototype.hasOwnProperty.call(sharedStore, k) ? sharedStore[k] : d; },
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
        getAllObjects(kind) {
            if (kind === 'terrain_surface') {
                return [
                    { identifier: 'rct2.terrain_surface.sand', name: 'Sand', index: 6 },
                    { identifier: 'rct2.terrain_surface.rock', name: 'Rock', index: 8 }
                ];
            }
            return [];
        },
        queryAction(name, args, cb) { if (cb) cb({ error: 0 }); },
        executeAction(name, args, cb) {
            if (name === 'landsetheight') {
                const tx = Math.floor(args.x / 32), ty = Math.floor(args.y / 32);
                const tile = map.getTile(tx, ty);
                if (tile && tile.elements[0]) {
                    tile.elements[0].baseHeight = args.height;
                    tile.elements[0].slope = args.style || 0;
                }
            } else if (name === 'landlower' || name === 'landraise') {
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
            } else if (name === 'watersetheight') {
                const tx = Math.floor(args.x / 32), ty = Math.floor(args.y / 32);
                const tile = map.getTile(tx, ty);
                if (tile && tile.elements[0]) tile.elements[0].waterHeight = args.height;
            }
            if (cb) cb({ error: 0 });
        }
    };

    const sandbox = {
        ui,
        context,
        map,
        network: { mode: 'none' },
        cheats: { disableClearanceChecks: true },
        objectManager: { getAllObjects: context.getAllObjects },
        console: { log() {} },
        registerPlugin(meta) { meta.main(); }
    };
    sandbox.globalThis = sandbox;
    const ctx = vm.createContext(sandbox);
    new vm.Script(source, { filename: pluginPath }).runInContext(ctx, { timeout: 10000 });

    function flushTimeouts(limit) {
        let count = 0;
        while (queue.length && count < (limit || 200)) {
            const job = queue.shift();
            job.fn();
            count++;
        }
    }

    function makeCancelableTool(t) {
        if (!t.cancel) t.cancel = () => { if (typeof t.onFinish === 'function') t.onFinish(); ui.tool = null; };
    }
    const origActivate = ui.activateTool;
    ui.activateTool = (t) => {
        origActivate(t);
        makeCancelableTool(t);
    };

    function drawStroke(points) {
        const win = ui.getWindow('river-waterfall-builder');
        if (!ctx.isDrawing) win.findWidget('selectPathButton').onClick();
        const tool = ui.tool;
        assert(tool && tool.id === 'river-waterfall-builder-draw', 'Draw tool should be active');
        const first = points[0];
        tool.onDown({ mapCoords: { x: first[0] * 32 + 16, y: first[1] * 32 + 16 }, isDown: true });
        for (let i = 1; i < points.length; i++) {
            tool.onMove({ mapCoords: { x: points[i][0] * 32 + 16, y: points[i][1] * 32 + 16 }, isDown: true });
        }
        const last = points[points.length - 1];
        tool.onUp({ mapCoords: { x: last[0] * 32 + 16, y: last[1] * 32 + 16 }, isDown: false });
        flushTimeouts();
    }

    function eraseStroke(points) {
        const win = ui.getWindow('river-waterfall-builder');
        if (!ctx.isErasing) win.findWidget('erasePathButton').onClick();
        const tool = ui.tool;
        assert(tool && tool.id === 'river-waterfall-builder-erase', 'Erase tool should be active');
        const first = points[0];
        tool.onDown({ mapCoords: { x: first[0] * 32 + 16, y: first[1] * 32 + 16 }, isDown: true });
        for (let i = 1; i < points.length; i++) {
            tool.onMove({ mapCoords: { x: points[i][0] * 32 + 16, y: points[i][1] * 32 + 16 }, isDown: true });
        }
        const last = points[points.length - 1];
        tool.onUp({ mapCoords: { x: last[0] * 32 + 16, y: last[1] * 32 + 16 }, isDown: false });
        flushTimeouts();
    }

    function selectedKeySet() {
        return new Set((ui.tileSelection.tiles || []).map(t => `${t.x / 32},${t.y / 32}`));
    }

    return {
        ctx, ui, map, menuItems, sharedStore, uiErrors,
        flushTimeouts, drawStroke, eraseStroke, selectedKeySet
    };
}

// 1. Eraser brush size helper (1x1..8x8), clamping, spinner bounds, and UserPreferences persistence
{
    const sharedStore = {};
    const h = createHarness({ sharedStore });
    h.menuItems['Water Wizard']();
    const win = h.ui.getWindow('river-waterfall-builder');

    const sp = win.findWidget('eraserSizeSpinner');
    assert.equal(sp.text, '1x1', 'Default eraser size must be 1x1');
    for (let s = 1; s <= 8; s++) {
        const tiles = Array.from(h.ctx.riverGetEraserBrushTilesV09155(20, 20, s));
        assert.equal(tiles.length, s * s, `Brush ${s}x${s} must yield ${s * s} tiles`);
    }
    assert.equal(h.ctx.riverGetEraserBrushTilesV09155(20, 20, 0).length, 1, 'Size < 1 clamps to 1x1');
    assert.equal(h.ctx.riverGetEraserBrushTilesV09155(20, 20, 99).length, 64, 'Size > 8 clamps to 8x8');

    sp.onDecrement();
    assert.equal(win.findWidget('eraserSizeSpinner').text, '1x1', 'Spinner clamps at 1x1');
    sp.onIncrement();
    sp.onIncrement();
    assert.equal(win.findWidget('eraserSizeSpinner').text, '3x3', 'Incrementing twice sets 3x3');
    for (let i = 0; i < 10; i++) sp.onIncrement();
    assert.equal(win.findWidget('eraserSizeSpinner').text, '8x8', 'Spinner clamps at 8x8');
    sp.onDecrement();
    assert.equal(win.findWidget('eraserSizeSpinner').text, '7x7');

    // Restart Water Wizard -> persisted eraserSize loads cleanly
    const h2 = createHarness({ sharedStore });
    h2.menuItems['Water Wizard']();
    assert.equal(h2.ui.getWindow('river-waterfall-builder').findWidget('eraserSizeSpinner').text, '7x7',
        'Auto-saved eraserSize must persist across sessions');
}

// 2. Continue drawing on Select River Path, mutual exclusion, tab switch & window close cleanup
{
    const h = createHarness();
    h.menuItems['Water Wizard']();
    const win = h.ui.getWindow('river-waterfall-builder');
    const selectBtn = win.findWidget('selectPathButton');
    const eraseBtn = win.findWidget('erasePathButton');

    assert.equal(eraseBtn.isDisabled, true, 'Erase must be disabled with no selection');

    h.drawStroke([[10, 20], [18, 20]]);
    assert.equal(eraseBtn.isDisabled, false, 'Erase enables once a selection exists');
    const afterStroke1 = h.ctx.riverPoints.length;
    assert(afterStroke1 >= 2);

    // Toggle Draw off cleanly
    selectBtn.onClick();
    assert.equal(selectBtn.isPressed, false);
    assert.equal(h.ui.tool, null);

    // Click Select River Path again -> must KEEP stroke 1 and add stroke 2
    selectBtn.onClick();
    assert.equal(selectBtn.isPressed, true);
    assert.equal(h.ctx.riverPoints.length, afterStroke1, 'Re-activating Select River Path must NOT wipe existing points');

    h.drawStroke([[25, 20], [32, 20]]);
    assert(h.ctx.riverPoints.length > afterStroke1, 'Second stroke must append to existing riverPoints');
    assert.equal(h.ctx.riverStrokeStarts.length, 2, 'Two strokes must be recorded');

    // Switching between Draw and Erase cancels the other tool
    assert.equal(selectBtn.isPressed, true);
    eraseBtn.onClick();
    assert.equal(eraseBtn.isPressed, true);
    assert.equal(selectBtn.isPressed, false, 'Activating Erase must cancel Draw');
    assert.equal(h.ui.tool.id, 'river-waterfall-builder-erase');

    selectBtn.onClick();
    assert.equal(selectBtn.isPressed, true);
    assert.equal(eraseBtn.isPressed, false, 'Activating Draw must cancel Erase');
    assert.equal(h.ui.tool.id, 'river-waterfall-builder-draw');

    // Window close cancels ERASE_TOOL_ID too
    eraseBtn.onClick();
    assert.equal(h.ui.tool.id, 'river-waterfall-builder-erase');
    win.close();
    h.ctx.monitorWindowClose();
    assert.equal(h.ui.tool, null, 'Closing window must cancel active Erase tool');
    assert.equal(h.ctx.riverErasedTileCountV09155, 0);
}

// 3. Configurable Erase (1x1 + 3x3), ignore non-selected empty tiles, re-draw un-erase, and LIFO Undo
{
    const h = createHarness();
    h.menuItems['Water Wizard']();
    const win = h.ui.getWindow('river-waterfall-builder');
    h.ctx.riverWidth = 2;
    h.ctx.riverDepth = 2;
    h.ctx.landscapingWidth = 2;

    // Draw stroke 1 along y=20, x=15..25
    h.drawStroke([[15, 20], [25, 20]]);
    const initialSet = h.selectedKeySet();
    assert(initialSet.has('20,20'), 'Centerline tile (20,20) must be highlighted');

    // Erase click on unrelated dry tile (5, 5) must NOT add erased tiles or pollute Undo stack
    const histBeforeEmpty = h.ctx.riverSelectionHistoryV09155.length;
    h.eraseStroke([[5, 5]]);
    assert.equal(h.ctx.riverSelectionHistoryV09155.length, histBeforeEmpty,
        'Clicking outside highlighted area must not push an Undo entry');
    assert.equal(h.ctx.riverErasedTileCountV09155, 0);

    // Set brush to 3x3 and erase around (20, 20)
    win.findWidget('eraserSizeSpinner').onIncrement();
    win.findWidget('eraserSizeSpinner').onIncrement();
    assert.equal(win.findWidget('eraserSizeSpinner').text, '3x3');
    h.eraseStroke([[20, 20]]);
    const afterErase1 = h.selectedKeySet();
    for (let dy = -1; dy <= 1; dy++) {
        for (let dx = -1; dx <= 1; dx++) {
            assert(!afterErase1.has(`${20 + dx},${20 + dy}`), `3x3 erase must remove (${20 + dx},${20 + dy})`);
        }
    }
    assert(afterErase1.has('15,20'), 'Unaffected upstream tile must remain highlighted');
    assert(afterErase1.has('25,20'), 'Unaffected downstream tile must remain highlighted');
    assert.equal(h.ctx.riverErasedTileCountV09155, 9, '3x3 erase inside river records 9 erased tiles');

    // Re-draw back over (20, 20) -> previously erased tiles covered by the new stroke are restored!
    h.drawStroke([[19, 20], [21, 20]]);
    const afterRedraw = h.selectedKeySet();
    assert(afterRedraw.has('20,20'), 'Drawing back over erased tile must un-erase (20,20)');
    assert(h.ctx.riverErasedTileCountV09155 < 9, 'Redraw must reduce erased tile count');

    // Undo the redraw stroke -> erased 3x3 hole comes back!
    win.findWidget('undoButton').onClick();
    const afterUndoRedraw = h.selectedKeySet();
    assert(!afterUndoRedraw.has('20,20'), 'Undoing redraw stroke must restore the erased hole');
    assert.equal(h.ctx.riverErasedTileCountV09155, 9);

    // Undo the 3x3 erase -> all 9 erased tiles return!
    win.findWidget('undoButton').onClick();
    const afterUndoErase = h.selectedKeySet();
    assert(afterUndoErase.has('20,20'), 'Undoing erase must restore (20,20)');
    assert.equal(h.ctx.riverErasedTileCountV09155, 0);

    // Undo the initial draw stroke -> selection becomes empty
    win.findWidget('undoButton').onClick();
    assert.equal(h.ctx.riverPoints.length, 0);
    assert.equal(h.ctx.riverSelectionHistoryV09155.length, 0);
    assert.equal(win.findWidget('undoButton').isDisabled, true);
}

// 4. Orphan halo pruning when riverbed tiles are erased + buildRiver respects erased mask + total erase disables Build River
{
    const h = createHarness();
    h.menuItems['Water Wizard']();
    const win = h.ui.getWindow('river-waterfall-builder');
    h.ctx.riverWidth = 2;
    h.ctx.riverDepth = 2;
    h.ctx.landscapingWidth = 3;

    // Straight stroke from (15,24) to (30,24)
    h.drawStroke([[15, 24], [30, 24]]);
    assert(h.selectedKeySet().has('30,24'));
    assert(h.selectedKeySet().has('34,24'), 'Edge halo should initially extend out near x=34');

    // Use 8x8 brush to erase the downstream tail around (29, 24)
    for (let i = 0; i < 7; i++) win.findWidget('eraserSizeSpinner').onIncrement();
    assert.equal(win.findWidget('eraserSizeSpinner').text, '8x8');
    h.eraseStroke([[29, 24]]);

    // Tail riverbed and its orphaned halo past ~x=30 must pull back
    const bedKeys = new Set(Array.from(h.ctx.getPaintedRiverbedTiles()).map(t => `${t.x},${t.y}`));
    assert(!bedKeys.has('29,24'), 'Erased tail tile must be removed from painted riverbed');
    assert(!h.selectedKeySet().has('34,24'), 'Orphaned downstream edge halo must pull back when riverbed tail is erased');

    // Footprints & edge generators also skip erased tiles
    const footprint = h.ctx.waterfallGetAuthorizedFootprint();
    assert(!footprint['29,24'], 'Waterfall authorized footprint must exclude erased tiles');
    const extras = h.ctx.riverLandscapingExtrasV09108([{ x: 24, y: 24 }], [{ x: 25, y: 24 }], false);
    assert(!extras.some(e => h.ctx.riverErasedTileSetV09155[`${e.x},${e.y}`]),
        'Landscaping extras must not enter erased tiles');

    // Build flat river -> erased tail (29,24) stays untouched at original elevation 14 and dry!
    win.findWidget('generateButton').onClick();
    h.flushTimeouts();
    const untouchedTail = h.map.getTile(29, 24).elements[0];
    assert.equal(untouchedTail.baseHeight, 14, 'Erased tile terrain height must remain untouched');
    assert.equal(untouchedTail.waterHeight, 0, 'Erased tile must remain dry');
    const builtHead = h.map.getTile(16, 24).elements[0];
    assert(builtHead.waterHeight > 0, 'Non-erased riverbed must receive water');

    // New selection: erase all remaining riverbed tiles -> Build River disables cleanly
    const hEmpty = createHarness();
    hEmpty.menuItems['Water Wizard']();
    const wEmpty = hEmpty.ui.getWindow('river-waterfall-builder');
    hEmpty.ctx.riverWidth = 2;
    hEmpty.ctx.riverDepth = 1;
    hEmpty.ctx.landscapingWidth = 0;
    hEmpty.drawStroke([[20, 20], [23, 20]]);
    for (let i = 0; i < 7; i++) wEmpty.findWidget('eraserSizeSpinner').onIncrement();
    hEmpty.eraseStroke([[21, 20]]);
    assert.equal(hEmpty.ctx.riverHasBuildableSelectionV09155(), false);
    assert.equal(wEmpty.findWidget('generateButton').isDisabled, true,
        'Build River must disable when < 2 riverbed tiles remain');
}

// 5. Water Wizard Tester fixture round-trip with erasedTiles + Clear resets erase state
{
    const h = createHarness();
    h.menuItems['Water Wizard']();
    const win = h.ui.getWindow('river-waterfall-builder');
    h.ctx.riverWidth = 2;
    h.ctx.riverDepth = 2;
    h.ctx.landscapingWidth = 2;
    h.drawStroke([[15, 24], [25, 24]]);
    h.eraseStroke([[20, 24]]);
    assert.equal(h.ctx.riverErasedTileCountV09155, 1);

    const snap = h.ctx.captureRiverTestFixture();
    assert.equal(snap.ok, true);
    assert.deepEqual(Array.from(snap.fixture.erasedTiles).map(p => [p[0], p[1]]), [[20, 24]]);

    // Clear resets points & erased state
    h.ctx.clearPath();
    assert.equal(h.ctx.riverPoints.length, 0);
    assert.equal(h.ctx.riverErasedTileCountV09155, 0);

    // Reloading fixture restores erased tile + Undo history
    const loaded = h.ctx.loadRiverTestSelection(snap.fixture, 'Erase Case');
    assert.equal(loaded.ok, true);
    assert.equal(h.ctx.riverErasedTileCountV09155, 1);
    assert(!h.selectedKeySet().has('20,24'), 'Loaded fixture highlight must exclude saved erasedTiles');
    win.findWidget('undoButton').onClick();
    assert.equal(h.ctx.riverErasedTileCountV09155, 0, 'Undo after loading erased fixture restores erased tile');
}

console.log('PASS: selection_erase_tests');
