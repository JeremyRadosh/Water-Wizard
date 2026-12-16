#!/usr/bin/env node
'use strict';

// Regression tests for Selection Erase (Option 1A, configurable 1x1-8x8 riverbed-driven brush),
// riverbed-only live erase view, full bank/walkway/edge re-wrapping, Boardwalk end-cap trimming,
// continue drawing on Select River Path, unified Draw/Erase Undo, and fixture persistence (v0.9156).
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
                    baseZ: baseHeight * 8,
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
    const footpathsPlaced = [];
    const wallsPlaced = [];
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
        mainViewport: { scrollTo() {} },
        getWindow(cls) { return windows.get(cls) || null; },
        openWindow(desc) { return createWindow(desc); },
        registerMenuItem(name, fn) { menuItems[name] = fn; },
        activateTool(t) { ui.tool = t; },
        showError(t, m) { uiErrors.push({ title: t, message: m }); }
    };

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
            if (kind === 'terrain_edge') {
                return [{ identifier: 'rct2.terrain_edge.wood_black', name: 'Wood (black)', index: 2 }];
            }
            if (kind === 'footpath_surface') {
                return [{ identifier: 'rct2.footpath_surface.crazy_paving', name: 'Crazy Paving', index: 3 }];
            }
            if (kind === 'footpath_railings') {
                return [{ identifier: 'rct2.footpath_railings.wood', name: 'Wood', index: 0 }];
            }
            if (kind === 'wall') {
                return [{ identifier: 'rct2.scenery_wall.wmf', name: 'Mesh Fence', index: 18 }];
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
                    tile.elements[0].baseZ = args.height * 8;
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
                        if (tile && tile.elements[0]) {
                            tile.elements[0].baseHeight += delta;
                            tile.elements[0].baseZ = tile.elements[0].baseHeight * 8;
                        }
                    }
                }
            } else if (name === 'watersetheight') {
                const tx = Math.floor(args.x / 32), ty = Math.floor(args.y / 32);
                const tile = map.getTile(tx, ty);
                if (tile && tile.elements[0]) tile.elements[0].waterHeight = args.height * 8;
            } else if (name === 'surfacesetstyle') {
                const x1 = Math.floor(args.x1 / 32), y1 = Math.floor(args.y1 / 32);
                const x2 = Math.floor(args.x2 / 32), y2 = Math.floor(args.y2 / 32);
                for (let y = y1; y <= y2; y++) {
                    for (let x = x1; x <= x2; x++) {
                        const tile = map.getTile(x, y);
                        if (tile && tile.elements[0] && args.edgeStyle !== undefined) {
                            tile.elements[0].edgeStyle = args.edgeStyle;
                        }
                    }
                }
            } else if (name === 'footpathplace') {
                const tx = Math.floor(args.x / 32), ty = Math.floor(args.y / 32);
                footpathsPlaced.push({ x: tx, y: ty, args });
                const tile = map.getTile(tx, ty);
                if (tile) {
                    tile.elements.push({ type: 'footpath', baseZ: args.z, slopeType: args.slopeType, slopeDirection: args.slopeDirection });
                    tile.numElements = tile.elements.length;
                }
            } else if (name === 'wallplace') {
                const tx = Math.floor(args.x / 32), ty = Math.floor(args.y / 32);
                wallsPlaced.push({ x: tx, y: ty, direction: args.edge });
                const tile = map.getTile(tx, ty);
                if (tile) {
                    tile.elements.push({ type: 'wall', object: args.object, direction: args.edge });
                    tile.numElements = tile.elements.length;
                }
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
        park: { cash: 100000 },
        objectManager: { getAllObjects: context.getAllObjects },
        console: { log() {} },
        registerPlugin(meta) { meta.main(); }
    };
    sandbox.globalThis = sandbox;
    const ctx = vm.createContext(sandbox);
    new vm.Script(source, { filename: pluginPath }).runInContext(ctx, { timeout: 10000 });

    function flushTimeouts(limit) {
        let count = 0;
        while (queue.length && count < (limit || 400)) {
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

    function eraseStroke(points, keepEraseActive) {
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
        if (!keepEraseActive && ctx.isErasing) {
            win.findWidget('erasePathButton').onClick();
            flushTimeouts();
        }
    }

    function selectedKeySet() {
        return new Set((ui.tileSelection.tiles || []).map(t => `${t.x / 32},${t.y / 32}`));
    }

    return {
        ctx, ui, map, menuItems, sharedStore, uiErrors,
        footpathsPlaced, wallsPlaced,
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

    const h2 = createHarness({ sharedStore });
    h2.menuItems['Water Wizard']();
    assert.equal(h2.ui.getWindow('river-waterfall-builder').findWidget('eraserSizeSpinner').text, '7x7',
        'Auto-saved eraserSize must persist across sessions');
}

// 2. Continue drawing on Select River Path, riverbed-only live view during Erase, mutual exclusion & close cleanup
{
    const h = createHarness();
    h.menuItems['Water Wizard']();
    const win = h.ui.getWindow('river-waterfall-builder');
    h.ctx.riverWidth = 2;
    h.ctx.riverDepth = 2;
    h.ctx.landscapingWidth = 2;
    const selectBtn = win.findWidget('selectPathButton');
    const eraseBtn = win.findWidget('erasePathButton');

    assert.equal(eraseBtn.isDisabled, true, 'Erase must be disabled with no selection');

    h.drawStroke([[10, 20], [18, 20]]);
    assert.equal(eraseBtn.isDisabled, false, 'Erase enables once a selection exists');
    const fullHaloBeforeErase = h.selectedKeySet();
    const bedCountBeforeErase = h.ctx.getPaintedRiverbedTiles().length;
    assert(fullHaloBeforeErase.size > bedCountBeforeErase, 'Draw view shows full Bed+Bank+Edge halo');

    // Toggle Draw off cleanly
    selectBtn.onClick();
    assert.equal(selectBtn.isPressed, false);
    assert.equal(h.ui.tool, null);

    // Click Select River Path again -> must KEEP stroke 1 and add stroke 2
    selectBtn.onClick();
    assert.equal(selectBtn.isPressed, true);
    h.drawStroke([[25, 20], [32, 20]]);
    assert.equal(h.ctx.riverStrokeStarts.length, 2, 'Two strokes must be recorded');

    // Activating Erase switches map highlight to surviving riverbed-only tiles!
    eraseBtn.onClick();
    assert.equal(eraseBtn.isPressed, true);
    assert.equal(selectBtn.isPressed, false, 'Activating Erase must cancel Draw');
    assert.equal(h.ui.tool.id, 'river-waterfall-builder-erase');
    const eraseViewSet = h.selectedKeySet();
    assert.equal(eraseViewSet.size, h.ctx.getPaintedRiverbedTiles().length,
        'Erase view must show ONLY surviving riverbed tiles');

    // Toggling Erase off restores full Bed+Bank+Edge halo
    eraseBtn.onClick();
    assert.equal(eraseBtn.isPressed, false);
    assert(h.selectedKeySet().size > eraseViewSet.size, 'Exiting Erase must restore full Bed+Bank+Edge halo');

    // Switching back to Draw keeps selection; Window close cancels ERASE_TOOL_ID
    eraseBtn.onClick();
    assert.equal(h.ui.tool.id, 'river-waterfall-builder-erase');
    win.close();
    h.ctx.monitorWindowClose();
    assert.equal(h.ui.tool, null, 'Closing window must cancel active Erase tool');
    assert.equal(h.ctx.riverErasedTileCountV09155, 0);
}

// 3. Configurable Erase (1x1 + 3x3), ignore outer non-riverbed tiles, re-draw un-erase, and LIFO Undo
{
    const h = createHarness();
    h.menuItems['Water Wizard']();
    const win = h.ui.getWindow('river-waterfall-builder');
    h.ctx.riverWidth = 2;
    h.ctx.riverDepth = 2;
    h.ctx.landscapingWidth = 3;

    // Draw stroke along y=20..21 (width=2: rows y=20,21), x=15..25
    h.drawStroke([[15, 20], [25, 20]]);

    // Clicking on outer edge-only tile (20, 24) or dry grass (5, 5) must NOT push an Undo entry
    const histBeforeOuter = h.ctx.riverSelectionHistoryV09155.length;
    h.eraseStroke([[20, 24]]);
    h.eraseStroke([[5, 5]]);
    assert.equal(h.ctx.riverSelectionHistoryV09155.length, histBeforeOuter,
        'Clicking outer edge/empty tiles with 1x1 must not pollute erased mask or Undo stack');
    assert.equal(h.ctx.riverErasedTileCountV09155, 0);

    // Set brush to 3x3 and erase riverbed around (20, 20)
    win.findWidget('eraserSizeSpinner').onIncrement();
    win.findWidget('eraserSizeSpinner').onIncrement();
    assert.equal(win.findWidget('eraserSizeSpinner').text, '3x3');
    h.eraseStroke([[20, 20]]);
    // Riverbed occupies y=20..21; 3x3 centered at (20,20) covers y=19..21, so 6 riverbed tiles (x=19..21, y=20..21) are erased
    assert.equal(h.ctx.riverErasedTileCountV09155, 6, '3x3 erase over 2-wide riverbed records 6 riverbed tiles');
    const bedAfterErase = new Set(Array.from(h.ctx.getPaintedRiverbedTiles()).map(t => `${t.x},${t.y}`));
    assert(!bedAfterErase.has('20,20') && !bedAfterErase.has('20,21'), 'Erased riverbed tiles must be removed');

    // Re-draw back over (20, 20) -> previously erased riverbed tiles covered by the new stroke are restored!
    h.drawStroke([[19, 20], [21, 20]]);
    const bedAfterRedraw = new Set(Array.from(h.ctx.getPaintedRiverbedTiles()).map(t => `${t.x},${t.y}`));
    assert(bedAfterRedraw.has('20,20') && bedAfterRedraw.has('20,21'), 'Drawing back over erased riverbed must restore it');
    assert.equal(h.ctx.riverErasedTileCountV09155, 0);

    // Undo the redraw stroke -> erased 6-tile gap returns!
    win.findWidget('undoButton').onClick();
    assert.equal(h.ctx.riverErasedTileCountV09155, 6, 'Undoing redraw must restore erased gap');

    // Undo the 3x3 erase -> all 6 riverbed tiles return!
    win.findWidget('undoButton').onClick();
    assert.equal(h.ctx.riverErasedTileCountV09155, 0, 'Undoing erase must restore riverbed');

    // Undo the initial draw stroke -> selection becomes empty
    win.findWidget('undoButton').onClick();
    assert.equal(h.ctx.riverPoints.length, 0);
    assert.equal(h.ctx.riverSelectionHistoryV09155.length, 0);
    assert.equal(win.findWidget('undoButton').isDisabled, true);
}

// 4. Trimmed tail re-wraps banks, Tropical/Forest Edge, and footprint cleanly without bald gaps
{
    const h = createHarness();
    h.menuItems['Water Wizard']();
    const win = h.ui.getWindow('river-waterfall-builder');
    h.ctx.riverWidth = 2;
    h.ctx.riverDepth = 2;
    h.ctx.landscapingWidth = 3;

    h.drawStroke([[15, 24], [30, 24]]);
    for (let i = 0; i < 7; i++) win.findWidget('eraserSizeSpinner').onIncrement();
    assert.equal(win.findWidget('eraserSizeSpinner').text, '8x8');
    // Erase downstream tail (x=27..30) while staying in Erase view, then exit Erase to verify re-wrap
    h.eraseStroke([[30, 24]], true);
    const eraseBed = h.selectedKeySet();
    assert(!eraseBed.has('29,24') && !eraseBed.has('30,24'), 'Live erase view removes tail riverbed');
    assert(!eraseBed.has('16,21'), 'Live erase view shows only riverbed, not outer banks');
    win.findWidget('erasePathButton').onClick(); // Toggle back to full view

    // Full view wraps around surviving tail cleanly AND pulls back past orphan halo near x=34
    const rewrappedHalo = h.selectedKeySet();
    assert(!rewrappedHalo.has('34,24'), 'Orphan halo far downstream must pull back when riverbed is shortened');
    const footprint = h.ctx.waterfallGetAuthorizedFootprint();
    assert(!footprint['30,24'] && !footprint['29,24'], 'Trimmed tail must not remain in waterfall footprint');

    // Verify Tropical/Forest edge wraps completely around newly trimmed end of built riverbed
    // (simulate surviving bed+bank tiles at the trimmed end near x=25 -> (27,24) and (27,25) must receive Edge!)
    const builtBed = Array.from(h.ctx.getPaintedRiverbedTiles());
    const maxSurvX = Math.max(...builtBed.map(t => t.x));
    const extras = h.ctx.riverLandscapingExtrasV09108(builtBed, [], false);
    const extraKeys = new Set(extras.map(e => `${e.x},${e.y}`));
    assert(extraKeys.has(`${maxSurvX + 1},24`),
        'Decorative edge must wrap completely around the newly trimmed downstream end');

    // Build flat river -> erased tail (30,24) stays untouched and dry
    win.findWidget('generateButton').onClick();
    h.flushTimeouts();
    assert.equal(h.map.getTile(30, 24).elements[0].waterHeight, 0, 'Erased tail remains dry');
    assert(h.map.getTile(16, 24).elements[0].waterHeight > 0, 'Surviving riverbed receives water');

    // Erasing all riverbed tiles disables Build River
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
    assert.equal(wEmpty.findWidget('generateButton').isDisabled, true);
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

    h.ctx.clearPath();
    assert.equal(h.ctx.riverPoints.length, 0);
    assert.equal(h.ctx.riverErasedTileCountV09155, 0);

    const loaded = h.ctx.loadRiverTestSelection(snap.fixture, 'Erase Case');
    assert.equal(loaded.ok, true);
    assert.equal(h.ctx.riverErasedTileCountV09155, 1);
    win.findWidget('undoButton').onClick();
    assert.equal(h.ctx.riverErasedTileCountV09155, 0, 'Undo after loading erased fixture restores erased tile');
}

// 6. X-shaped Riverwalk canal + 3x3 arm trim: 100% perimeter walkway coverage + 4 distinct end-cap sections
{
    const h = createHarness({ W: 64, H: 64 });
    h.menuItems['Water Wizard']();
    const win = h.ui.getWindow('river-waterfall-builder');
    h.ctx.setLandscapingOption('pathwaysWalls', true);
    h.ctx.riverWidth = 2;
    h.ctx.riverDepth = 3;
    h.ctx.waterLevel = 2;
    h.ctx.landscapingWidth = 1;
    h.ctx.riverwalkStraightenMode = 'strong';

    // Two crossing strokes forming a clean + / X intersection centered at (30, 30)
    h.drawStroke([[18, 30], [42, 30]]);
    h.drawStroke([[30, 18], [30, 42]]);

    // Use 3x3 brush to shorten the x=18..24 portion of the left arm down to x=25
    win.findWidget('eraserSizeSpinner').onIncrement();
    win.findWidget('eraserSizeSpinner').onIncrement();
    assert.equal(win.findWidget('eraserSizeSpinner').text, '3x3');
    h.eraseStroke([[18, 30], [23, 30]]);

    // Build River -> Boardwalk Wizard opens -> Add All
    win.findWidget('generateButton').onClick();
    h.flushTimeouts();

    assert.equal(h.ctx.boardwalkWizardActiveV09138, true, 'Boardwalk Wizard must open after Riverwalk build');
    const sections = Array.from(h.ctx.boardwalkWizardSectionsV09138);
    // Must detect all 4 end caps (top, bottom, right, AND newly trimmed left tip at x=24!)
    assert(sections.some(s => s.side === 'START' && s.tiles.some(t => t.x === 24 && t.y === 30)),
        'Newly trimmed arm tip at x=24 must get its own ENDCAP_START section');
    assert(sections.some(s => s.side === 'END' && s.tiles.some(t => t.x === 44 && t.y === 30)),
        'Opposite horizontal tip must have ENDCAP_END');
    assert(sections.some(s => s.side === 'START' && s.tiles.some(t => t.x === 30 && t.y === 17)),
        'Top vertical tip must have ENDCAP_START');
    assert(sections.some(s => s.side === 'END' && s.tiles.some(t => t.x === 30 && t.y === 44)),
        'Bottom vertical tip must have ENDCAP_END');

    h.ctx.boardwalkWizardAddAllV09138();
    h.flushTimeouts();

    // Every 8-neighbor dry tile around every built water tile must have a footpath (0 missing walkway tiles!)
    const pathKeys = new Set(h.footpathsPlaced.map(p => `${p.x},${p.y}`));
    const waterCoords = [];
    for (let y = 1; y < 63; y++) {
        for (let x = 1; x < 63; x++) {
            if (h.map.getTile(x, y).elements[0].waterHeight > 0) waterCoords.push({ x, y });
        }
    }
    assert(waterCoords.length > 0, 'Canal water must exist');
    for (const w of waterCoords) {
        for (let dy = -1; dy <= 1; dy++) {
            for (let dx = -1; dx <= 1; dx++) {
                if (!dx && !dy) continue;
                const nx = w.x + dx, ny = w.y + dy;
                if (h.map.getTile(nx, ny).elements[0].waterHeight === 0) {
                    assert(pathKeys.has(`${nx},${ny}`),
                        `Every dry perimeter tile next to trimmed X-canal must have a walkway; missing at (${nx},${ny})`);
                }
            }
        }
    }
}

console.log('PASS: selection_erase_tests');
