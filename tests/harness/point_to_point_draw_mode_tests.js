'use strict';

// Offline regression tests for v0.9160:
// Freehand Drag vs Point-to-Point Draw Mode toggle across all river styles,
// live hover straight-line preview, double-click completion, per-segment Undo,
// 1-point stub cleanup, Erase compatibility, and UserPreferences persistence.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const pluginPath = process.argv[2] || path.join(__dirname, '../../src/water-wizard.js');
const source = fs.readFileSync(pluginPath, 'utf8');

function createHarness(W, H, sharedStore) {
    const cells = new Array(W * H);
    for (let y = 0; y < H; y++) {
        for (let x = 0; x < W; x++) {
            cells[y * W + x] = {
                type: 'surface',
                baseHeight: 16,
                slope: 0,
                waterHeight: 0,
                surfaceStyle: 0,
                edgeStyle: 0,
                ownership: 32,
                hasOwnership: true
            };
        }
    }
    const menuItems = {};
    const openWindows = new Map();
    let registered = null;
    let activeToolDesc = null;
    let tileSelection = { range: null, tiles: [] };
    const store = sharedStore || {};

    const ui = {
        width: 1280,
        height: 720,
        get tileSelection() { return tileSelection; },
        set tileSelection(v) { tileSelection = v; },
        get tool() {
            if (!activeToolDesc) return null;
            return {
                id: activeToolDesc.id,
                cursor: activeToolDesc.cursor,
                cancel() {
                    const prev = activeToolDesc;
                    activeToolDesc = null;
                    if (prev && typeof prev.onFinish === 'function') prev.onFinish();
                }
            };
        },
        mainViewport: { scrollTo() {} },
        activateTool(desc) { activeToolDesc = desc; },
        getWindow(cls) { return openWindows.get(cls) || null; },
        openWindow(cfg) {
            const tabIdx = cfg.tabIndex || 0;
            const list = cfg.tabs ? cfg.tabs[tabIdx].widgets.slice() : (cfg.widgets || []).slice();
            const wMap = new Map();
            list.forEach(w => { if (w.name) wMap.set(w.name, w); });
            let curTab = tabIdx;
            const win = {
                ...cfg,
                widgets: list,
                get tabIndex() { return curTab; },
                set tabIndex(v) { curTab = v; },
                findWidget(n) { return wMap.get(n) || null; },
                close() {
                    if (openWindows.get(cfg.classification) === win) openWindows.delete(cfg.classification);
                    if (typeof cfg.onClose === 'function') cfg.onClose();
                },
                bringToFront() {}
            };
            if (cfg.classification) openWindows.set(cfg.classification, win);
            return win;
        },
        showError() {},
        registerMenuItem(name, cb) { menuItems[name] = cb; }
    };

    const sandbox = {
        map: {
            size: { x: W, y: H },
            rides: [],
            getRide() { return null; },
            getTile(x, y) {
                if (x < 0 || y < 0 || x >= W || y >= H) return null;
                return {
                    numElements: 1,
                    elements: [cells[y * W + x]],
                    getElement(i) { return this.elements[i]; }
                };
            },
            getAllEntitiesOnTile() { return []; }
        },
        network: { mode: 'none' },
        cheats: { disableClearanceChecks: true },
        park: { cash: 100000 },
        objectManager: { getAllObjects() { return []; } },
        context: {
            setTimeout(f) { f(); return 1; },
            clearTimeout() {},
            setInterval() { return 1; },
            clearInterval() {},
            sharedStorage: {
                get(k) { return store[k]; },
                set(k, v) { store[k] = v; }
            },
            queryAction(n, a, cb) { if (cb) cb({ error: 0 }); },
            executeAction(n, a, cb) { if (cb) cb({ error: 0 }); }
        },
        ui,
        registerPlugin(def) { registered = def; },
        console: { log() {} }
    };

    vm.createContext(sandbox);
    new vm.Script(source, { filename: pluginPath }).runInContext(sandbox, { timeout: 30000 });
    assert(registered && typeof registered.main === 'function');
    registered.main();
    return {
        ctx: sandbox,
        menuItems,
        ui,
        getActiveTool() { return activeToolDesc; },
        selectedTilesXY() {
            return (ui.tileSelection.tiles || []).map(t => ({ x: Math.round(t.x / 32), y: Math.round(t.y / 32) }));
        }
    };
}

// 1. UI visibility across styles & UserPreferences persistence
const sharedStore = {};
{
    const h = createHarness(80, 80, sharedStore);
    h.menuItems['Water Wizard']();
    const win = h.ui.getWindow('river-waterfall-builder');
    const dd = win.findWidget('drawModeDropdown');
    assert(dd, 'drawModeDropdown must exist in Build Waterway');
    assert.deepEqual(Array.from(dd.items), ['Freehand Drag', 'Point-to-Point']);
    assert.equal(dd.selectedIndex, 0, 'Default Draw Mode must be Freehand Drag');

    // Switch to Riverwalk -> Draw Mode remains visible
    win.findWidget('landscapingTypeDropdown').onChange(3);
    assert.notEqual(dd.isVisible, false, 'Draw Mode dropdown must stay available in Riverwalk style');

    // Switch to Tropical Beach -> still available; toggle to Point-to-Point and verify persistence
    win.findWidget('landscapingTypeDropdown').onChange(4);
    dd.onChange(1);
    assert.equal(h.ctx.riverDrawModeV09160, 'point');

    const h2 = createHarness(80, 80, sharedStore);
    h2.menuItems['Water Wizard']();
    const win2 = h2.ui.getWindow('river-waterfall-builder');
    assert.equal(h2.ctx.riverDrawModeV09160, 'point', 'Point-to-Point mode must persist via UserPreferences');
    assert.equal(win2.findWidget('drawModeDropdown').selectedIndex, 1);
}

// 2. Point-to-Point drawing: anchor, live hover preview, corner chaining, double-click finish
{
    const h = createHarness(80, 80, {});
    h.menuItems['Water Wizard']();
    const win = h.ui.getWindow('river-waterfall-builder');
    win.findWidget('drawModeDropdown').onChange(1); // Point-to-Point
    win.findWidget('selectPathButton').onClick();
    const tool = h.getActiveTool();
    assert(tool, 'Drawing tool must activate');

    // Click 1: anchor at (20, 20)
    tool.onDown({ isDown: true, mapCoords: { x: 20 * 32, y: 20 * 32 } });
    assert.equal(h.ctx.riverPoints.length, 1);
    assert.equal(h.ctx.riverStrokeStarts.length, 1);
    assert.equal(h.ctx.riverPointChainActiveV09160, true);
    assert(h.selectedTilesXY().some(t => t.x === 20 && t.y === 20), 'Anchor pad must be highlighted after Click 1');

    // Hover (not down) to (35, 20): preview stretches straight line without committing points
    tool.onMove({ isDown: false, mapCoords: { x: 35 * 32, y: 20 * 32 } });
    assert.equal(h.ctx.riverPoints.length, 1, 'Hover preview must not mutate committed riverPoints');
    const hovered = h.selectedTilesXY();
    assert(hovered.some(t => t.x === 35 && t.y === 20), 'Hover preview must reach cursor tile (35,20)');
    assert(hovered.some(t => t.x === 28 && t.y === 20), 'Hover preview must span intermediate tiles along straight line');

    // Click 2: lock (35, 20) -> committed segment inside same continuous stroke
    tool.onDown({ isDown: true, mapCoords: { x: 35 * 32, y: 20 * 32 } });
    tool.onUp({ isDown: false, mapCoords: { x: 35 * 32, y: 20 * 32 } });
    assert(h.ctx.riverPoints.length >= 16, 'Click 2 must sample and lock tiles from (20,20) to (35,20)');
    assert.equal(h.ctx.riverStrokeStarts.length, 1, 'Multi-click polyline stays one continuous stroke');

    // Click 3: corner turn to (35, 32)
    tool.onMove({ isDown: false, mapCoords: { x: 35 * 32, y: 32 * 32 } });
    tool.onDown({ isDown: true, mapCoords: { x: 35 * 32, y: 32 * 32 } });
    const countAfterC3 = h.ctx.riverPoints.length;
    assert(countAfterC3 >= 28, 'Click 3 must extend polyline vertically to (35,32)');
    assert.equal(h.ctx.riverStrokeStarts.length, 1);

    // Double-click end tile (35, 32) -> finish polyline cleanly; tool remains ready for next branch
    tool.onDown({ isDown: true, mapCoords: { x: 35 * 32, y: 32 * 32 } });
    assert.equal(h.ctx.riverPointChainActiveV09160, false, 'Repeat click on anchor must finish active chain');
    assert.equal(h.ctx.riverStrokeActiveStart, -1);
    assert.equal(h.ctx.riverPoints.length, countAfterC3);

    // Toggle tool off via button -> selection remains ready to Build River
    win.findWidget('selectPathButton').onClick();
    assert.equal(h.ctx.isDrawing, false);
    assert.equal(h.ctx.riverHasBuildableSelectionV09155(), true);
}

// 3. Per-segment Undo removes only last clicked corner, and unfinished 1-point stub cleans up
{
    const h = createHarness(80, 80, {});
    h.menuItems['Water Wizard']();
    const win = h.ui.getWindow('river-waterfall-builder');
    win.findWidget('drawModeDropdown').onChange(1);
    win.findWidget('selectPathButton').onClick();
    const tool = h.getActiveTool();

    tool.onDown({ isDown: true, mapCoords: { x: 15 * 32, y: 15 * 32 } });
    tool.onDown({ isDown: true, mapCoords: { x: 25 * 32, y: 15 * 32 } });
    const lenSeg1 = h.ctx.riverPoints.length;
    tool.onDown({ isDown: true, mapCoords: { x: 25 * 32, y: 25 * 32 } });
    assert(h.ctx.riverPoints.length > lenSeg1);

    win.findWidget('undoButton').onClick();
    assert.equal(h.ctx.riverPoints.length, lenSeg1, 'Undo must remove only last corner segment');
    assert.equal(h.ctx.riverStrokeStarts.length, 1, 'Continuous stroke must remain buildable after segment undo');
    assert.equal(h.ctx.riverHasBuildableSelectionV09155(), true);

    // Clear, place single start click, then cancel -> 1-point stub stripped automatically
    win.findWidget('clearButton').onClick();
    const confirmWin = h.ui.getWindow(h.ctx.riverConfirmWindowClassV09147);
    assert(confirmWin, 'Confirm dialog must open on Clear');
    confirmWin.findWidget('confirmYesButton').onClick();
    assert.equal(h.ctx.riverPoints.length, 0);

    win.findWidget('selectPathButton').onClick();
    const tool2 = h.getActiveTool();
    tool2.onDown({ isDown: true, mapCoords: { x: 18 * 32, y: 18 * 32 } });
    assert.equal(h.ctx.riverPoints.length, 1);
    tool2.onDown({ isDown: true, mapCoords: { x: 18 * 32, y: 18 * 32 } }); // double-click single point
    assert.equal(h.ctx.riverPoints.length, 0, 'Double-clicking single start point must cancel stub');
    assert.equal(h.ctx.riverStrokeStarts.length, 0);
}

// 4. Riverwalk Point-to-Point respects Auto-straighten=Strong live hover preview
{
    const h = createHarness(80, 80, {});
    h.menuItems['Water Wizard']();
    const win = h.ui.getWindow('river-waterfall-builder');
    win.findWidget('landscapingTypeDropdown').onChange(3); // Riverwalk
    win.findWidget('riverwalkStraightenDropdown').onChange(0); // Strong
    win.findWidget('drawModeDropdown').onChange(1); // Point-to-Point
    win.findWidget('selectPathButton').onClick();
    const tool = h.getActiveTool();

    tool.onDown({ isDown: true, mapCoords: { x: 20 * 32, y: 20 * 32 } });
    // Slight 1-tile vertical wobble over 20 tiles -> Strong snaps cleanly to y=20!
    tool.onMove({ isDown: false, mapCoords: { x: 40 * 32, y: 21 * 32 } });
    tool.onDown({ isDown: true, mapCoords: { x: 40 * 32, y: 21 * 32 } });
    tool.onDown({ isDown: true, mapCoords: { x: 40 * 32, y: 21 * 32 } });

    const bed = vm.runInContext('getPaintedRiverbedTiles()', h.ctx);
    const minY = Math.min(...bed.map(t => t.y));
    const maxY = Math.max(...bed.map(t => t.y));
    assert(bed.length >= 20);
    // Exact riverWidth rows cleanly without stair-step jog
    assert.equal(maxY - minY + 1, h.ctx.riverWidth, 'Riverwalk Strong + Point-to-Point must produce straight horizontal canal matching riverWidth');
}

// 5. Point-to-Point works cleanly over Erase (un-erasing crossed tiles)
{
    const h = createHarness(80, 80, {});
    h.menuItems['Water Wizard']();
    const win = h.ui.getWindow('river-waterfall-builder');
    win.findWidget('drawModeDropdown').onChange(1);
    win.findWidget('selectPathButton').onClick();
    const t1 = h.getActiveTool();
    t1.onDown({ isDown: true, mapCoords: { x: 20 * 32, y: 20 * 32 } });
    t1.onDown({ isDown: true, mapCoords: { x: 32 * 32, y: 20 * 32 } });
    t1.onDown({ isDown: true, mapCoords: { x: 32 * 32, y: 20 * 32 } });

    // Erase middle at (26, 20)
    win.findWidget('erasePathButton').onClick();
    const et = h.getActiveTool();
    et.onDown({ isDown: true, mapCoords: { x: 26 * 32, y: 20 * 32 } });
    et.onUp({ isDown: false, mapCoords: { x: 26 * 32, y: 20 * 32 } });
    assert(h.ctx.riverErasedTileCountV09155 > 0, 'Middle tiles erased');

    // Re-draw across erased gap using Point-to-Point
    win.findWidget('selectPathButton').onClick();
    const t2 = h.getActiveTool();
    t2.onDown({ isDown: true, mapCoords: { x: 24 * 32, y: 20 * 32 } });
    t2.onDown({ isDown: true, mapCoords: { x: 28 * 32, y: 20 * 32 } });
    t2.onDown({ isDown: true, mapCoords: { x: 28 * 32, y: 20 * 32 } });
    assert(!h.ctx.riverErasedTileSetV09155['26,20'], 'Redrawing in Point-to-Point must un-erase crossed riverbed tiles');
}

console.log('PASS: point_to_point_draw_mode_tests (all 5 suites passed)');
