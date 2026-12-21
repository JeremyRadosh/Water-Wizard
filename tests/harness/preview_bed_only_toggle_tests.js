'use strict';

// Offline regression tests for v0.9162:
// UI toggle between full river highlight (bed + banks/edge, default) and
// riverbed-only highlight across Freehand Drag, Point-to-Point, Erase,
// hollow lake interior gap visibility, and UserPreferences persistence.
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
        ui,
        store,
        menuItems,
        getActiveTool() { return activeToolDesc; }
    };
}

function tileSetFromSelection(ui) {
    const out = new Set();
    for (const pt of (ui.tileSelection && ui.tileSelection.tiles) || []) {
        out.add(Math.floor(pt.x / 32) + ',' + Math.floor(pt.y / 32));
    }
    return out;
}

// 1. Default widget placement, live toggle on a hollow lake ring, and gap visibility
{
    const sharedStore = {};
    const h = createHarness(80, 80, sharedStore);
    h.menuItems['Water Wizard']();
    const win = h.ui.getWindow('river-waterfall-builder');
    const cb = win.findWidget('previewBedOnlyCheckbox');
    const box = win.findWidget('buildWaterwayGroupBox');
    const dd = win.findWidget('drawModeDropdown');
    const selectBtn = win.findWidget('selectPathButton');
    assert(cb, 'previewBedOnlyCheckbox must exist');
    assert.equal(cb.text, 'Highlight riverbed only');
    assert.equal(cb.isChecked, false, 'Must default to full highlight (unchecked)');
    assert(cb.y > dd.y + dd.height && cb.y + cb.height < selectBtn.y,
        'Highlight riverbed only checkbox must sit between Draw Mode and Select River Path');
    assert(cb.y + cb.height < box.y + box.height, 'Must fit inside Build Waterway groupbox');

    // Draw a hollow rectangle (5-tile-wide bed perimeter around an unselected center tile)
    win.findWidget('riverWidthSpinner').onIncrement(); // riverWidth -> 5 (from default 4)
    win.findWidget('selectPathButton').onClick();
    const tool = h.getActiveTool();
    const ring = [
        [20, 20], [32, 20],
        [32, 32],
        [20, 32],
        [20, 20]
    ];
    tool.onDown({ isDown: true, mapCoords: { x: ring[0][0] * 32, y: ring[0][1] * 32 } });
    for (let i = 1; i < ring.length; i++) {
        tool.onMove({ isDown: true, mapCoords: { x: ring[i][0] * 32, y: ring[i][1] * 32 } });
    }
    tool.onUp({ isDown: false, mapCoords: { x: ring[4][0] * 32, y: ring[4][1] * 32 } });

    const bedTiles = vm.runInContext('getPaintedRiverbedTiles()', h.ctx);
    const bedSet = new Set(bedTiles.map(t => t.x + ',' + t.y));
    assert(!bedSet.has('26,26'), 'Sanity: interior tile (26,26) must not be painted in riverbed');

    const fullHighlight = tileSetFromSelection(h.ui);
    assert(fullHighlight.size > bedSet.size, 'Full highlight must include banks + edge outside riverbed');
    assert(fullHighlight.has('26,26') || fullHighlight.has('25,26'),
        'Full highlight masks interior lake gaps with bank halo');

    // Toggle to Riverbed-only live without losing drawn points
    const ptsBefore = h.ctx.riverPoints.length;
    cb.onChange(true);
    assert.equal(win.findWidget('previewBedOnlyCheckbox').isChecked, true);
    assert.equal(h.ctx.riverPoints.length, ptsBefore, 'Toggling highlight mode must preserve drawn path');

    const bedOnlyHighlight = tileSetFromSelection(h.ui);
    assert.equal(bedOnlyHighlight.size, bedSet.size, 'Bed-only highlight count must match exact riverbed tile count');
    for (const k of bedSet) {
        assert(bedOnlyHighlight.has(k), 'Every riverbed tile must stay highlighted: ' + k);
    }
    assert(!bedOnlyHighlight.has('26,26'), 'Hollow interior gap must appear unhighlighted in bed-only mode');

    // Toggle back to Full live
    cb.onChange(false);
    assert.equal(win.findWidget('previewBedOnlyCheckbox').isChecked, false);
    assert.equal(tileSetFromSelection(h.ui).size, fullHighlight.size, 'Toggling back must restore exact full footprint');
}

// 2. Active drag stroke, Erase compatibility, and Point-to-Point hover in bed-only mode + persistence
{
    const sharedStore = {};
    const h = createHarness(80, 80, sharedStore);
    h.menuItems['Water Wizard']();
    const win = h.ui.getWindow('river-waterfall-builder');
    win.findWidget('riverWidthSpinner').onIncrement(); // width 5
    win.findWidget('previewBedOnlyCheckbox').onChange(true);

    // Point-to-Point mode hover preview must respect riverbed-only width
    win.findWidget('drawModeDropdown').onChange(1); // Point-to-Point
    win.findWidget('selectPathButton').onClick();
    const ptTool = h.getActiveTool();
    ptTool.onDown({ isDown: true, mapCoords: { x: 20 * 32, y: 20 * 32 } });
    ptTool.onMove({ isDown: false, mapCoords: { x: 36 * 32, y: 20 * 32 } });
    const ptHoverSet = tileSetFromSelection(h.ui);
    const hoverYs = Array.from(ptHoverSet, k => Number(k.split(',')[1]));
    const hoverSpanY = Math.max(...hoverYs) - Math.min(...hoverYs) + 1;
    assert(hoverSpanY <= h.ctx.riverWidth + 1,
        'Point-to-Point hover in bed-only mode must stay near riverWidth (' + h.ctx.riverWidth + '), got ' + hoverSpanY);

    // Finish Point-to-Point segment cleanly
    ptTool.onDown({ isDown: true, mapCoords: { x: 36 * 32, y: 20 * 32 } });
    ptTool.onDown({ isDown: true, mapCoords: { x: 36 * 32, y: 20 * 32 } });

    const bedBeforeErase = vm.runInContext('getPaintedRiverbedTiles()', h.ctx).length;
    assert.equal(tileSetFromSelection(h.ui).size, bedBeforeErase);

    // Erase middle tiles, exit Erase mode -> erased bed-only cache still matches exact riverbed (no bank expansion!)
    win.findWidget('erasePathButton').onClick();
    const et = h.getActiveTool();
    et.onDown({ isDown: true, mapCoords: { x: 28 * 32, y: 20 * 32 } });
    et.onUp({ isDown: false, mapCoords: { x: 28 * 32, y: 20 * 32 } });
    win.findWidget('erasePathButton').onClick(); // Back to Draw preview

    const bedAfterErase = vm.runInContext('getPaintedRiverbedTiles()', h.ctx).length;
    assert(bedAfterErase < bedBeforeErase);
    assert.equal(tileSetFromSelection(h.ui).size, bedAfterErase,
        'Post-erase preview in bed-only mode must remain exact riverbed without bank expansion');

    // Toggle full highlight back on post-erase -> expands with banks & edge
    win.findWidget('previewBedOnlyCheckbox').onChange(false);
    assert(tileSetFromSelection(h.ui).size > bedAfterErase,
        'Toggling bed-only OFF post-erase must re-expand banks & edge');

    // Toggle back ON for persistence check across plugin reload
    win.findWidget('previewBedOnlyCheckbox').onChange(true);
    assert.equal(sharedStore['OpenAI.RiverWaterfallBuilder.UserPreferences.v1'].previewBedOnly, true);

    const h2 = createHarness(80, 80, sharedStore);
    h2.menuItems['Water Wizard']();
    const win2 = h2.ui.getWindow('river-waterfall-builder');
    assert.equal(win2.findWidget('previewBedOnlyCheckbox').isChecked, true,
        'previewBedOnly preference must persist across restart');
}

console.log('PASS: preview_bed_only_toggle_tests (all 2 suites passed)');
