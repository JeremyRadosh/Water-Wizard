// Regression tests for the OpenRCT2-native tabbed UI redesign, waterfall colour picker,
// and Auto-save settings + Save Now persistence (Issue #43).
'use strict';

const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const pluginPath = process.argv[2] || path.join(__dirname, '../../src/water-wizard.js');
const source = fs.readFileSync(pluginPath, 'utf8');

function createHarness(opts) {
    const sharedStore = (opts && opts.sharedStore) || {};
    const walls = (opts && opts.walls) || [
        { index: 3, identifier: 'rct2.scenery_wall.wallwf32', name: 'Waterfall', baseImageId: 60001 },
        { index: 7, identifier: 'fidwell.v1.scenery_wall.wallwf32', name: 'Waterfall (Colorable)', baseImageId: 60002 },
        { index: 8, identifier: 'rct2.scenery_wall.wbr1', name: 'Brick Wall', baseImageId: 60010 },
        { index: 9, identifier: 'rct2.scenery_wall.wallwdps', name: 'Wooden Post Fence', baseImageId: 60011 },
        { index: 10, identifier: 'rct2.scenery_wall.wsw', name: 'Railings', baseImageId: 60012 },
        { index: 11, identifier: 'rct2.scenery_wall.whg', name: 'Hedge', baseImageId: 60013 },
        { index: 12, identifier: 'rct2.scenery_wall.door1', name: 'Wooden Door', baseImageId: 60014 },
        { index: 13, identifier: 'custom.scenery_wall.invisible', name: 'Invisible Wall', baseImageId: 60015 }
    ];
    const terrainEdges = (opts && opts.terrainEdges) || [
        { index: 0, identifier: 'rct2.terrain_edge.rock', name: 'Rock', baseImageId: 40001 },
        { index: 1, identifier: 'rct2.terrain_edge.wood_red', name: 'Wood (Red)', baseImageId: 40002 },
        { index: 2, identifier: 'rct1.terrain_edge.brick', name: 'Brick', baseImageId: 40003 },
        { index: 3, identifier: 'rct1ll.terrain_edge.stone_grey', name: 'Stone (Grey)', baseImageId: 40004 },
        { index: 4, identifier: 'official.terrain_edge.void', name: 'Void', baseImageId: 40005 }
    ];
    const footpathSurfaces = (opts && opts.footpathSurfaces) || [
        { index: 0, identifier: 'rct2.footpath_surface.tarmac', name: 'Tarmac', flags: 0, baseImageId: 50001 },
        { index: 1, identifier: 'rct2.footpath_surface.crazy_paving', name: 'Crazy Paving', flags: 0, baseImageId: 50002 },
        { index: 2, identifier: 'rct2.footpath_surface.dirt', name: 'Dirt', flags: 0, baseImageId: 50003 },
        { index: 3, identifier: 'rct2.footpath_surface.queue_blue', name: 'Blue Queue', flags: 1, baseImageId: 50004 },
        { index: 4, identifier: 'openrct2.footpath_surface.invisible', name: 'Invisible Path', flags: 0, baseImageId: 50005 }
    ];
    const footpathAdditions = (opts && opts.footpathAdditions) || [
        { index: 0, identifier: 'rct2.footpath_item.litter1', name: 'Litter Bin', baseImageId: 80001 },
        { index: 1, identifier: 'rct2.footpath_item.littermn', name: 'Mine Bin', baseImageId: 80002 },
        { index: 2, identifier: 'rct2.footpath_item.lamp1', name: 'Lamp', baseImageId: 80003 },
        { index: 3, identifier: 'rct2.footpath_item.lampdsy', name: 'Daisy Lamp', baseImageId: 80004 },
        { index: 4, identifier: 'rct2.footpath_item.bench1', name: 'Bench', baseImageId: 80005 },
        { index: 5, identifier: 'rct2.footpath_item.benchstn', name: 'Stone Bench', baseImageId: 80006 },
        { index: 6, identifier: 'rct2.footpath_item.qtv1', name: 'Queue Line TV', baseImageId: 80007 },
        { index: 7, identifier: 'rct2.footpath_item.jumpfnt1', name: 'Jumping Fountains', baseImageId: 80008 },
        { index: 8, identifier: 'rct2tt.footpath_item.firhydrt', name: 'Fire Hydrant', baseImageId: 80009 }
    ];
    const smallScenery = (opts && opts.smallScenery) || [
        { index: 0, identifier: 'fidwell.v2.scenery_small.th1', name: 'Canary Palm', flags: (1 << 28) | 1, baseImageId: 85001 },
        { index: 1, identifier: 'fidwell.v1.scenery_small.sbh3plm2', name: 'Colorable Palm', flags: (1 << 28) | 1 | (1 << 10) | (1 << 19), baseImageId: 85002 },
        { index: 2, identifier: 'rct2.scenery_small.tpm', name: 'Stock Palm', flags: (1 << 28) | 1, baseImageId: 85003 },
        { index: 3, identifier: 'rct2.scenery_small.tco', name: 'Oak Tree', flags: (1 << 28) | 1, baseImageId: 85004 },
        { index: 4, identifier: 'custom.scenery_small.neonpalm', name: 'Neon Tree', flags: (1 << 28) | 1 | (1 << 10) | (1 << 19) | (1 << 29), baseImageId: 85005 },
        { index: 5, identifier: 'rct2.scenery_small.tcf', name: 'Caucasian Fir', flags: (1 << 28) | 1, baseImageId: 85006 },
        { index: 6, identifier: 'fidwell.v1.scenery_small.sb2palm1', name: 'Cabana Porch', flags: 1, baseImageId: 85007 },
        { index: 7, identifier: 'rct2.scenery_small.tsh0', name: 'Bush', flags: 1 << 10, baseImageId: 85002 },
        { index: 8, identifier: 'custom.scenery_small.rock1', name: 'Boulder', flags: 1, baseImageId: 85001 },
        { index: 9, identifier: 'rct2.scenery_small.tg15', name: 'Gardens', flags: 0x00020064, baseImageId: 85008, sceneryGroups: ['rct2.scenery_group.scggardn'] }
    ];
    const windows = new Map();
    const menuItems = {};
    let activeTool = null;
    let openCount = 0;

    function createWindow(desc) {
        openCount++;
        const tabs = Array.isArray(desc.tabs) ? desc.tabs : null;
        let tabIndex = typeof desc.tabIndex === 'number' ? desc.tabIndex : 0;
        let widgetMap = new Map();
        let activeWidgets = [];

        function rebuild() {
            widgetMap = new Map();
            const raw = (desc.widgets || []).concat(
                tabs && tabs[tabIndex] && Array.isArray(tabs[tabIndex].widgets) ? tabs[tabIndex].widgets : []
            );
            activeWidgets = raw.map(w => {
                const copy = Object.assign({ isVisible: true, isDisabled: false }, w);
                if (copy.type === 'button') {
                    // Mirror OpenRCT2 C++ ButtonWidget union: setting .text clears .image and vice versa.
                    let _img = copy.image;
                    let _txt = copy.text;
                    delete copy.image;
                    delete copy.text;
                    Object.defineProperty(copy, 'image', {
                        enumerable: true, configurable: true,
                        get() { return _img; },
                        set(v) { _img = v; if (v !== undefined) _txt = undefined; }
                    });
                    Object.defineProperty(copy, 'text', {
                        enumerable: true, configurable: true,
                        get() { return _txt; },
                        set(v) { _txt = v; _img = undefined; }
                    });
                }
                if (copy.name) widgetMap.set(copy.name, copy);
                return copy;
            });
        }
        rebuild();

        const win = {
            classification: desc.classification,
            title: desc.title,
            x: typeof desc.x === 'number' ? desc.x : 120,
            y: typeof desc.y === 'number' ? desc.y : 80,
            width: desc.width,
            height: desc.height,
            colours: desc.colours,
            tabs,
            get tabIndex() { return tabIndex; },
            set tabIndex(v) {
                tabIndex = v;
                rebuild();
                if (typeof desc.onTabChange === 'function') desc.onTabChange();
            },
            get widgets() { return activeWidgets; },
            findWidget(name) { return widgetMap.get(name) || null; },
            bringToFront() {},
            close() {
                if (typeof desc.onClose === 'function') desc.onClose();
                windows.delete(desc.classification);
            }
        };
        windows.set(desc.classification, win);
        return win;
    }

    const allocatedImages = new Map();
    let nextAllocImageId = 90000;
    const drawnImages = new Map();
    const mapChangeListeners = [];

    const ui = {
        tileSelection: { range: null, tiles: [] },
        get tool() { return activeTool; },
        imageManager: {
            allocate(count) {
                const start = nextAllocImageId;
                nextAllocImageId += count;
                const range = { start, count };
                allocatedImages.set(start, range);
                return range;
            },
            free(range) {
                if (range && allocatedImages.has(range.start)) {
                    allocatedImages.delete(range.start);
                }
            },
            getPixelData(id) {
                // Helper to build a valid 1-row RCT2 RLE pixel buffer: [rowOffLo, rowOffHi, len|0x80, xOff, ...pixels]
                const makeRle = (pixels) => ({
                    type: 'rle', width: pixels.length, height: 1,
                    data: new Uint8Array([2, 0, 0x80 | pixels.length, 0, ...pixels])
                });
                if (id === 60011) return makeRle([100, 245, 246]);          // Wooden Post Fence: 1 color (Primary)
                if (id === 60012) return makeRle([245, 205, 50, 100]);      // Railings: 3 colors (Primary + Secondary + Tertiary)
                if (id === 60010) return { type: 'raw', width: 2, height: 1, data: new Uint8Array([245, 206]) }; // Brick Wall: 2 colors
                if (id === 60013) return { type: 'raw', width: 2, height: 1, data: new Uint8Array([120, 121]) }; // Hedge: non-colorable (0 colors)
                if (id === 85001) return { type: 'raw', width: 2, height: 1, data: new Uint8Array([120, 121]) }; // Canary Palm: 0 colors
                if (id === 85002) return makeRle([245, 205]); // Colorable Palm: 2 colors (Primary + Secondary)
                if (id === 85005) return makeRle([245, 205, 50]); // Neon Tree: 3 colors
                if (id === 85008) return makeRle([208, 209, 210, 74]); // Gardens (tg15): non-colorable native pink (202..213)
                return { type: 'raw', width: 1, height: 1, data: new Uint8Array([120]) };
            },
            draw(id, size, cb) {
                const ops = [];
                const g = {
                    width: size.width,
                    height: size.height,
                    colour: undefined,
                    secondaryColour: undefined,
                    tertiaryColour: undefined,
                    fill: 0,
                    clear() { ops.push({ op: 'clear', fill: this.fill }); },
                    measureText(t) { return { width: String(t).length * 6, height: 10 }; },
                    getImage(srcId) {
                        if (srcId === 85001) return { id: srcId, width: 40, height: 100, offset: { x: -20, y: -90 } };
                        return { id: srcId, width: 32, height: 24, offset: { x: -16, y: -20 } };
                    },
                    text(t, x, y) { ops.push({ op: 'text', text: t, x, y, colour: this.colour }); },
                    image(srcId, x, y) {
                        ops.push({
                            op: 'image', srcId, x, y,
                            colour: this.colour,
                            secondaryColour: this.secondaryColour,
                            tertiaryColour: this.tertiaryColour
                        });
                    }
                };
                cb(g);
                drawnImages.set(id, { size, ops });
            }
        },
        activateTool(toolDesc) {
            activeTool = {
                id: toolDesc.id,
                cancel() {
                    activeTool = null;
                    if (typeof toolDesc.onFinish === 'function') toolDesc.onFinish();
                }
            };
        },
        getWindow(cls) { return windows.get(cls) || null; },
        openWindow(desc) { return createWindow(desc); },
        registerMenuItem(name, cb) { menuItems[name] = cb; },
        showError() {}
    };

    const context = {
        sharedStorage: {
            get(k) { return Object.prototype.hasOwnProperty.call(sharedStore, k) ? sharedStore[k] : undefined; },
            set(k, v) { sharedStore[k] = JSON.parse(JSON.stringify(v)); }
        },
        subscribe(hook, cb) {
            if (hook === 'map.change') mapChangeListeners.push(cb);
            return { dispose() {} };
        },
        setInterval() { return 1; },
        clearInterval() {},
        setTimeout(fn) { fn(); return 1; },
        clearTimeout() {}
    };

    const map = {
        size: { x: 64, y: 64 },
        getTile() {
            return {
                numElements: 1,
                elements: [{ type: 'surface', baseHeight: 14, slope: 0, waterHeight: 0, hasOwnership: true }],
                getElement(i) { return this.elements[i]; }
            };
        }
    };

    let registered = null;
    const sandbox = {
        ui,
        context,
        map,
        objectManager: {
            getAllObjects(kind) {
                if (kind === 'wall') return walls;
                if (kind === 'terrain_edge') return terrainEdges;
                if (kind === 'footpath_surface') return footpathSurfaces;
                if (kind === 'footpath_addition') return footpathAdditions;
                if (kind === 'small_scenery') return smallScenery;
                return [];
            }
        },
        console: { log() {} },
        registerPlugin(meta) { registered = meta; }
    };
    sandbox.globalThis = sandbox;
    const ctx = vm.createContext(sandbox);
    new vm.Script(source, { filename: pluginPath }).runInContext(ctx, { timeout: 10000 });
    assert(registered && typeof registered.main === 'function', 'Plugin must register main');
    registered.main();

    return {
        ctx, ui, sharedStore, menuItems,
        allocatedImages, drawnImages,
        triggerMapChange: () => mapChangeListeners.forEach(fn => fn()),
        getOpenCount: () => openCount
    };
}

function assertNoNonGroupOverlap(widgets, tabLabel) {
    const items = widgets.filter(w => w.type !== 'groupbox' && w.isVisible !== false);
    for (let i = 0; i < items.length; i++) {
        const a = items[i];
        for (let j = i + 1; j < items.length; j++) {
            const b = items[j];
            const overlapX = a.x < b.x + b.width && a.x + a.width > b.x;
            const overlapY = a.y < b.y + b.height && a.y + a.height > b.y;
            assert(!(overlapX && overlapY),
                `${tabLabel}: widgets overlap: ${(a.name || a.text || a.type)} and ${(b.name || b.text || b.type)}`);
        }
    }
}

// 1. Layout, native tabs, zero overlap, flat 1-level groups, and colour picker visibility (Fidwell park)
{
    const h = createHarness();
    h.menuItems['Water Wizard']();
    const win = h.ui.getWindow('river-waterfall-builder');
    assert(win, 'Main window must open');
    assert.equal(win.width, 340);
    assert.equal(win.height, 622);
    assert.equal(win.findWidget('statusLabel'), null, 'Cramped statusLabel line must be removed from main window');
    assert.equal(win.findWidget('riverBankTypeDropdown'), null, 'Redundant Bank dropdown must be removed in unified Style UI');
    assert.deepEqual(Array.from(win.findWidget('landscapingTypeDropdown').items),
        ['Grassy', 'Forest', 'Rocky Shore', 'Riverwalk', 'Tropical Beach']);
    assert.equal(win.findWidget('landscapingDensityLabel'), null, 'Obsolete single global Density label must be removed');
    assert.equal(win.findWidget('landscapingDensityDropdown'), null, 'Obsolete single global Density dropdown must be removed');
    assert.equal(win.tabs.length, 2);
    assert.equal(win.tabs[0].image, 'water');
    assert.deepEqual(JSON.parse(JSON.stringify(win.tabs[1].image)), { frameBase: 5367, frameCount: 8, frameDuration: 4 });
    assert.equal(win.tabIndex, 0);

    // Three flat 1-level groupboxes on River tab (no blank outer wrapper or blank totals box)
    const groups = win.widgets.filter(w => w.type === 'groupbox');
    assert.deepEqual(groups.map(g => g.text), ['River Dimensions', 'River Style', 'Waterfall Settings', 'Build Waterway']);
    assert.equal(win.findWidget('totalWidthLabel').y, win.findWidget('landscapingTotalLabel').y,
        'Footprint and With edge summaries must sit together on the same row in River Dimensions');
    for (let i = 1; i < groups.length; i++) {
        assert(groups[i].y > groups[i - 1].y + groups[i - 1].height, 'Groupboxes must be stacked cleanly without nesting');
    }

    // All widgets fit inside the tabbed content area (y >= 43) and do not overlap
    for (const w of win.widgets) {
        assert(w.x >= 0 && w.x + w.width <= win.width, 'Widget fits horizontally: ' + (w.name || w.text));
        assert(w.y >= 43 && w.y + w.height <= win.height, 'Widget fits vertically: ' + (w.name || w.text));
    }
    assertNoNonGroupOverlap(win.widgets, 'River tab');

    // Four native OpenRCT2 spinner widgets
    for (const name of ['riverWidthSpinner', 'riverDepthSpinner', 'waterLevelSpinner', 'landscapingWidthSpinner', 'eraserSizeSpinner']) {
        const sp = win.findWidget(name);
        assert(sp && sp.type === 'spinner', 'Expected native spinner: ' + name);
    }

    // Fidwell colorable waterfall present -> colour picker is visible and defaults to Light blue (7)
    const colourLabel = win.findWidget('waterfallColourLabel');
    const colourPicker = win.findWidget('waterfallColourPicker');
    assert(colourLabel && colourLabel.isVisible === true, 'Waterfall colour label must be visible for colorable parks');
    assert.equal(colourLabel.text, 'Waterfall color:', 'Waterfall color label must match owner wording');
    assert(colourPicker && colourPicker.type === 'colourpicker' && colourPicker.isVisible === true);
    assert.equal(colourPicker.colour, 7, 'Default waterfall colour must be Light blue (7)');
    const genBtn = win.findWidget('generateButton');
    const undoRiverBtn = win.findWidget('undoRiverButton');
    assert(genBtn && genBtn.type === 'button' && genBtn.text === 'Build River', 'Build River button expected');
    assert(undoRiverBtn && undoRiverBtn.type === 'button' && undoRiverBtn.text === 'Undo River', 'Undo River button expected');
    assert.equal(undoRiverBtn.isDisabled, true, 'Undo River must be disabled until a river has been built');
    const natDropdown = win.findWidget('waterfallNaturalizeDropdown');
    assert(natDropdown && natDropdown.type === 'dropdown', 'Waterfall Settings must include Naturalize dropdown');
    assert.deepEqual(Array.from(natDropdown.items), ['Off', 'Low', 'High']);
    assert.equal(natDropdown.selectedIndex, 0, 'Naturalize must default to Off');
    assert.equal(natDropdown.isDisabled, false, 'Naturalize must be enabled for user choice');
    const poolWidthDropdown = win.findWidget('waterfallPoolWidthDropdown');
    assert(poolWidthDropdown && poolWidthDropdown.type === 'dropdown', 'Waterfall Settings must include Pool width dropdown');
    assert.deepEqual(Array.from(poolWidthDropdown.items), ['Natural', 'Wider (+1 tile/side)', 'Wider (+2 tiles/side)']);
    assert.equal(poolWidthDropdown.selectedIndex, 0, 'Pool width must default to Natural');
    assert.equal(poolWidthDropdown.isDisabled, false, 'Pool width must be enabled for user choice');

    // Switch to Info tab natively (no close/reopen) and verify layout
    win.tabIndex = 1;
    assert.equal(h.getOpenCount(), 1, 'Native tab switch must not reopen the window');
    assert.equal(win.height, 293, 'Info tab must resize height to 293');
    const infoGroups = win.widgets.filter(w => w.type === 'groupbox');
    assert.deepEqual(infoGroups.map(g => g.text), ['About Water Wizard', 'Quick Guide', 'Latest Changes']);
    for (const g of infoGroups) {
        assert.equal(g.width, 324, 'Info tab groupboxes must fill window width evenly');
    }
    assert.equal(win.findWidget('saveUserSettingsButton'), null, 'Info tab must not include Save Now');
    assertNoNonGroupOverlap(win.widgets, 'Info tab');
}

// 2. Non-colorable park (stock RCT2 waterfall only) -> waterfall colour picker auto-hides
{
    const h = createHarness({
        walls: [{ index: 4, identifier: 'rct2.scenery_wall.wallwf32' }]
    });
    h.menuItems['Water Wizard']();
    const win = h.ui.getWindow('river-waterfall-builder');
    assert.equal(win.findWidget('waterfallColourLabel').isVisible, false,
        'Waterfall colour label must hide on non-colorable parks');
    assert.equal(win.findWidget('waterfallColourPicker').isVisible, false,
        'Waterfall colour picker must hide on non-colorable parks');
}

// 3. Spinners, footprint readout, colour picker, and Auto-save ON vs OFF persistence
{
    const sharedStore = {};
    const h = createHarness({ sharedStore });
    h.menuItems['Water Wizard']();
    const win = h.ui.getWindow('river-waterfall-builder');

    const autoBox = win.findWidget('autoSaveSettingsCheckbox');
    const saveBtn = win.findWidget('saveUserSettingsButton');
    assert.equal(autoBox.isChecked, true, 'Auto-save defaults ON');
    assert.equal(saveBtn.isDisabled, true, 'Save Now is disabled while Auto-save is ON');

    // Style defaults to Grassy -> Edge is enabled, unified scenery rows are visible at 596px, legacy saved Cliffs prefs fall back to Grassy
    assert.equal(win.findWidget('landscapingTypeDropdown').selectedIndex, 0);
    assert.equal(win.findWidget('landscapingWidthLabel').isDisabled, false, 'Edge label enabled when Style is Grassy');
    assert.equal(win.findWidget('landscapingWidthSpinner').isDisabled, false, 'Edge spinner enabled when Style is Grassy');
    assert.equal(win.findWidget('sceneryTreeDensityDropdown').isVisible, true, 'Tree density visible in Grassy');
    assert.equal(win.findWidget('sceneryShrubDensityDropdown').isVisible, true, 'Shrub density visible in Grassy');
    assert.equal(win.findWidget('landscapingTotalLabel').text, 'With edge: 14 tiles');

    // Increment width (4 -> 5), switch Style to Tropical Beach -> Edge & both Density dropdowns stay enabled & footprint includes Edge
    win.findWidget('riverWidthSpinner').onIncrement();
    assert.equal(win.findWidget('riverWidthSpinner').text, '5');
    assert.equal(win.findWidget('totalWidthLabel').text, 'Footprint: 9 tiles wide');
    assert.equal(win.findWidget('landscapingTotalLabel').text, 'With edge: 15 tiles');

    win.findWidget('landscapingTypeDropdown').onChange(4); // Tropical Beach
    assert.equal(win.findWidget('landscapingWidthLabel').isDisabled, false, 'Edge label enabled when Style is Tropical Beach');
    assert.equal(win.findWidget('landscapingWidthSpinner').isDisabled, false, 'Edge spinner enabled when Style is Tropical Beach');
    assert.equal(win.findWidget('sceneryTreeDensityDropdown').isVisible, true, 'Tree density visible in Tropical Beach');
    assert.equal(win.findWidget('sceneryShrubDensityDropdown').isVisible, true, 'Shrub density visible in Tropical Beach');
    assert.equal(win.findWidget('sceneryTreeDensityDropdown').isDisabled, false);
    assert.equal(win.findWidget('sceneryShrubDensityDropdown').isDisabled, false);
    assert.equal(win.findWidget('sceneryTreeDensityDropdown').selectedIndex, 1, 'Tree density defaults to Medium');
    assert.equal(win.findWidget('sceneryShrubDensityDropdown').selectedIndex, 1, 'Shrub density defaults to Medium');
    assert.equal(win.findWidget('landscapingTotalLabel').text, 'With edge: 15 tiles');

    win.findWidget('sceneryTreeDensityDropdown').onChange(2); // High
    win.findWidget('sceneryShrubDensityDropdown').onChange(0); // Low
    assert.equal(win.findWidget('sceneryTreeDensityDropdown').selectedIndex, 2);
    assert.equal(win.findWidget('sceneryShrubDensityDropdown').selectedIndex, 0);

    win.findWidget('waterfallColourPicker').onChange(9);
    assert.equal(h.ctx.WATERFALL_WALL_PRIMARY_COLOUR, 9);
    assert.equal(h.ctx.WATERFALL_WALL_SECONDARY_COLOUR, 9);

    const savedAuto = sharedStore['OpenAI.RiverWaterfallBuilder.UserPreferences.v1'];
    assert(savedAuto, 'Auto-save must persist preferences immediately');
    assert.equal(savedAuto.riverWidth, 5);
    assert.equal(savedAuto.waterfallColour, 9);
    assert.equal(savedAuto.autoSaveSettings, true);
    assert.equal(savedAuto.landscapingOptions.sandyShore, true);
    assert.equal(savedAuto.sceneryStyleDensities.tropical.trees, 'high');
    assert.equal(savedAuto.sceneryStyleDensities.tropical.shrubs, 'low');
    assert.equal(savedAuto.sceneryStyleDensities.forest.trees, 'medium');

    // Switching Style back to Grassy preserves 596px unified layout & Edge without altering stored Tropical values
    win.findWidget('landscapingTypeDropdown').onChange(0); // Grassy
    assert.equal(win.height, 622);
    assert.equal(win.findWidget('landscapingWidthSpinner').isDisabled, false);
    assert.equal(win.findWidget('sceneryTreeDensityDropdown').isVisible, true);
    assert.equal(win.findWidget('sceneryTreeDensityDropdown').selectedIndex, 1, 'Grassy tree density stays independent at Medium');
    assert.equal(win.findWidget('landscapingTotalLabel').text, 'With edge: 15 tiles');
    win.findWidget('landscapingTypeDropdown').onChange(4); // Back to Tropical Beach for Edge=0 test below
    assert.equal(win.findWidget('landscapingWidthSpinner').isDisabled, false);
    assert.equal(win.findWidget('sceneryTreeDensityDropdown').isDisabled, false);

    // Turn Auto-save OFF -> Save Now becomes enabled, subsequent tweaks do NOT overwrite stored defaults
    autoBox.onChange(false);
    assert.equal(win.findWidget('autoSaveSettingsCheckbox').isChecked, false);
    assert.equal(win.findWidget('saveUserSettingsButton').isDisabled, false);
    assert.equal(sharedStore['OpenAI.RiverWaterfallBuilder.UserPreferences.v1'].autoSaveSettings, false);
    assert.equal(sharedStore['OpenAI.RiverWaterfallBuilder.UserPreferences.v1'].riverWidth, 5);

    // Experiment with width (5 -> 6) and edge (3 -> 0) while auto-save is OFF
    win.findWidget('riverWidthSpinner').onIncrement();
    win.findWidget('landscapingWidthSpinner').onDecrement();
    win.findWidget('landscapingWidthSpinner').onDecrement();
    win.findWidget('landscapingWidthSpinner').onDecrement();
    assert.equal(win.findWidget('landscapingWidthSpinner').text, '0');
    assert.equal(win.findWidget('sceneryTreeDensityDropdown').isDisabled, true, 'Tree density disables when Edge drops to 0');
    assert.equal(win.findWidget('sceneryShrubDensityDropdown').isDisabled, true, 'Shrub density disables when Edge drops to 0');
    assert.equal(win.findWidget('landscapingTotalLabel').text, 'No edge halo');
    assert.equal(sharedStore['OpenAI.RiverWaterfallBuilder.UserPreferences.v1'].riverWidth, 5,
        'Manual changes must NOT overwrite stored defaults when Auto-save is OFF');

    // Click Save Now -> explicitly saves new defaults while keeping autoSaveSettings: false
    win.findWidget('saveUserSettingsButton').onClick();
    assert.equal(sharedStore['OpenAI.RiverWaterfallBuilder.UserPreferences.v1'].riverWidth, 6);
    assert.equal(sharedStore['OpenAI.RiverWaterfallBuilder.UserPreferences.v1'].landscapingWidth, 0);
    assert.equal(sharedStore['OpenAI.RiverWaterfallBuilder.UserPreferences.v1'].autoSaveSettings, false);

    // Simulate OpenRCT2 restart and verify persisted state reloads cleanly
    const h2 = createHarness({ sharedStore });
    h2.menuItems['Water Wizard']();
    const win2 = h2.ui.getWindow('river-waterfall-builder');
    assert.equal(win2.findWidget('riverWidthSpinner').text, '6');
    assert.equal(win2.findWidget('landscapingWidthSpinner').text, '0');
    assert.equal(win2.findWidget('waterfallColourPicker').colour, 9);
    assert.equal(win2.findWidget('autoSaveSettingsCheckbox').isChecked, false);
    assert.equal(win2.findWidget('saveUserSettingsButton').isDisabled, false);

    // Toggle Select River Path button -> enters drawing mode (isPressed=true), second click cancels
    const selectBtn = win2.findWidget('selectPathButton');
    assert.equal(selectBtn.isPressed, false);
    selectBtn.onClick();
    assert.equal(win2.findWidget('selectPathButton').isPressed, true);
    win2.findWidget('selectPathButton').onClick();
    assert.equal(win2.findWidget('selectPathButton').isPressed, false);
}

// 4. Pathways & Walls replaces Density with clickable Visual Swatch Buttons (Wall + Path) & Swatch Grid Popup
{
    const sharedStore = {};
    const h = createHarness({ sharedStore });
    h.menuItems['Water Wizard']();
    const win = h.ui.getWindow('river-waterfall-builder');

    // Initially Style=Grassy -> Riverwalk & hint are hidden, dual scenery controls are visible at 596px
    assert.equal(win.findWidget('riverStyleHintLabel').isVisible, false);
    assert.equal(win.findWidget('sceneryTreeDensityDropdown').isVisible, true);
    assert.equal(win.findWidget('sceneryShrubDensityDropdown').isVisible, true);
    assert.equal(win.findWidget('canalWallStyleLabel').isVisible, false);
    assert.equal(win.findWidget('canalWallStyleButton').isVisible, false);
    assert.equal(win.findWidget('riverwalkPathStyleLabel').isVisible, false);
    assert.equal(win.findWidget('riverwalkPathStyleButton').isVisible, false);
    assert.equal(win.findWidget('riverwalkFenceStyleLabel').isVisible, false);
    assert.equal(win.findWidget('riverwalkFenceStyleButton').isVisible, false);
    assert.equal(win.findWidget('riverwalkStraightenLabel').isVisible, false, 'Auto-straighten must hide when Style != Riverwalk');
    assert.equal(win.findWidget('riverwalkStraightenDropdown').isVisible, false, 'Auto-straighten dropdown must hide when Style != Riverwalk');

    // Legacy Cliffs preference falls back cleanly to Grassy
    const cliffsPrefStore = {
        'OpenAI.RiverWaterfallBuilder.UserPreferences.v1': {
            format: 1, selectedBankType: 'cliffs',
            landscapingOptions: { lushVegetation: false, rockyShore: false, pathwaysWalls: false, sandyShore: false, cliffs: true }
        }
    };
    const hLegacyCliffs = createHarness({ sharedStore: cliffsPrefStore });
    hLegacyCliffs.menuItems['Water Wizard']();
    const winCliffs = hLegacyCliffs.ui.getWindow('river-waterfall-builder');
    assert.equal(winCliffs.findWidget('landscapingTypeDropdown').selectedIndex, 0, 'Saved Cliffs prefs must fall back to Grassy');
    assert.equal(winCliffs.height, 622);
    assert.equal(hLegacyCliffs.ctx.selectedBankType, 'gentle_slope');
    assert.equal(hLegacyCliffs.ctx.landscapingOptions.cliffs, false);

    // Switch unified Style to Riverwalk (index 3) -> Auto-straighten & Wall/Path/Fence show, Density & hint hide
    win.findWidget('landscapingTypeDropdown').onChange(3); // Riverwalk
    assert.equal(win.findWidget('riverwalkStraightenLabel').isVisible, true, 'Auto-straighten label must appear for Riverwalk');
    const straightenDd = win.findWidget('riverwalkStraightenDropdown');
    assert.equal(straightenDd.isVisible, true, 'Auto-straighten dropdown must appear for Riverwalk');
    assert.deepEqual(Array.from(straightenDd.items), ['Strong', 'Medium', 'Low', 'Off']);
    assert.equal(straightenDd.selectedIndex, 1, 'Default Auto-straighten must be Medium (index 1)');
    straightenDd.onChange(2); // Low
    assert.equal(win.findWidget('riverwalkStraightenDropdown').selectedIndex, 2);
    assert.equal(sharedStore['OpenAI.RiverWaterfallBuilder.UserPreferences.v1'].riverwalkStraightenMode, 'low');
    assert.equal(win.findWidget('landscapingTypeDropdown').selectedIndex, 3, 'Unified Style dropdown must show Riverwalk');
    assert.equal(win.findWidget('riverStyleHintLabel').isVisible, false, 'Style hint must hide when Riverwalk swatches are visible');
    assert.equal(win.findWidget('sceneryTreeDensityDropdown').isVisible, false, 'Tree density dropdown must hide for Riverwalk');
    assert.equal(win.findWidget('sceneryShrubDensityDropdown').isVisible, false, 'Shrub density dropdown must hide for Riverwalk');
    assert.equal(win.findWidget('canalWallStyleLabel').isVisible, true);
    assert.equal(win.findWidget('riverwalkPathStyleLabel').isVisible, true);
    assert.equal(win.findWidget('riverwalkFenceStyleLabel').isVisible, true);
    const wallBtn = win.findWidget('canalWallStyleButton');
    const pathBtn = win.findWidget('riverwalkPathStyleButton');
    const fenceBtn = win.findWidget('riverwalkFenceStyleButton');
    assert.equal(wallBtn.isVisible, true);
    assert.equal(wallBtn.isDisabled, false);
    assert.equal(wallBtn.width, 47);
    assert.equal(wallBtn.height, 68);
    assert.equal(typeof wallBtn.image, 'number');
    assert(h.drawnImages.get(wallBtn.image).size.width === 43 && h.drawnImages.get(wallBtn.image).size.height === 64);
    assert(h.drawnImages.get(wallBtn.image).ops.some(o => o.op === 'image' && o.srcId === 40003 && o.colour === undefined && o.secondaryColour === 30 && o.tertiaryColour === 18),
        'Default Wall swatch must draw centered Brick sprite (40003) with identity secondary/tertiary colours');
    assert.equal(pathBtn.isVisible, true);
    assert.equal(pathBtn.isDisabled, false);
    assert.equal(pathBtn.width, 47);
    assert.equal(pathBtn.height, 68);
    assert.equal(typeof pathBtn.image, 'number');
    assert(h.drawnImages.get(pathBtn.image).size.width === 43 && h.drawnImages.get(pathBtn.image).size.height === 64);
    assert(h.drawnImages.get(pathBtn.image).ops.some(o => o.op === 'image' && o.srcId === 50002 && o.colour === undefined && o.secondaryColour === 30 && o.tertiaryColour === 18),
        'Default Path swatch must draw centered Crazy Paving sprite (50002) with identity secondary/tertiary colours');
    assert.equal(fenceBtn.isVisible, true);
    assert.equal(fenceBtn.isDisabled, false);
    assert.equal(fenceBtn.width, 47);
    assert.equal(fenceBtn.height, 68);
    assert.equal(typeof fenceBtn.image, 'number', 'Default Fence swatch ("None") must render as an image button via imageManager');
    const noneDraw = h.drawnImages.get(fenceBtn.image);
    assert(noneDraw && noneDraw.ops.some(o => o.op === 'text' && o.text === '{BLACK}None'),
        'Default Fence preview sprite must draw crisp black "{BLACK}None" text');
    assert.equal(fenceBtn.tooltip, 'Fence style: None (click to choose canal fence)');
    assertNoNonGroupOverlap(win.widgets, 'River tab (Pathways & Walls Wall+Path+Fence swatch mode)');

    // Clicking Wall swatch opens Canal Wall Style popup (excluding Void)
    wallBtn.onClick();
    const wallPicker = h.ui.getWindow('rwb-visual-object-picker');
    assert(wallPicker && wallPicker.title === 'Canal Wall Style');
    const wallItems = wallPicker.widgets.filter(w => w.type === 'button');
    assert.equal(wallItems.length, 4, 'Wall popup must exclude Void');
    assert.equal(wallItems[0].width, 66);
    assert.equal(wallItems[0].height, 78);
    assert.deepEqual(
        Array.from(wallItems, b => h.drawnImages.get(b.image).ops.find(o => o.op === 'image').srcId),
        [40001, 40002, 40003, 40004]
    );
    assert.deepEqual(Array.from(wallItems, b => b.tooltip), ['Rock', 'Wood (Red)', 'Brick', 'Stone (Grey)']);
    assert.equal(wallItems[2].isPressed, true);
    assertNoNonGroupOverlap(wallPicker.widgets, 'Canal Wall Style popup');

    // Selecting Stone (Grey) MUST keep button in image mode (not cleared by .text assignment!)
    wallItems[3].onClick();
    assert.equal(h.ui.getWindow('rwb-visual-object-picker'), null);
    assert(h.drawnImages.get(win.findWidget('canalWallStyleButton').image).ops.some(o => o.op === 'image' && o.srcId === 40004),
        'Wall swatch image must update to Stone (Grey) 40004 and remain intact');
    assert.equal(win.findWidget('canalWallStyleButton').tooltip, 'Canal wall: Stone (Grey) (click to change)');
    assert.equal(sharedStore['OpenAI.RiverWaterfallBuilder.UserPreferences.v1'].canalWallEdgeId,
        'rct1ll.terrain_edge.stone_grey');

    // Clicking Path swatch opens Path Style popup (excluding Queue & Invisible paths)
    pathBtn.onClick();
    const pathPicker = h.ui.getWindow('rwb-visual-object-picker');
    assert(pathPicker && pathPicker.title === 'Path Style');
    const pathItems = pathPicker.widgets.filter(w => w.type === 'button');
    assert.equal(pathItems.length, 3, 'Path popup must exclude queue-line and invisible footpath surfaces');
    assert.equal(pathItems[0].width, 66);
    assert.equal(pathItems[0].height, 78);
    assert.deepEqual(
        Array.from(pathItems, b => h.drawnImages.get(b.image).ops.find(o => o.op === 'image').srcId),
        [50001, 50002, 50003]
    );
    assert.deepEqual(Array.from(pathItems, b => b.tooltip), ['Tarmac', 'Crazy Paving', 'Dirt']);
    assert.equal(pathItems[1].isPressed, true, 'Default Crazy Paving must be pressed');
    assertNoNonGroupOverlap(pathPicker.widgets, 'Path Style popup');

    // Selecting Dirt (index 2) updates Path swatch live without clearing image and persists
    pathItems[2].onClick();
    assert.equal(h.ui.getWindow('rwb-visual-object-picker'), null);
    assert(h.drawnImages.get(win.findWidget('riverwalkPathStyleButton').image).ops.some(o => o.op === 'image' && o.srcId === 50003),
        'Path swatch image must update to Dirt 50003 and remain intact');
    assert.equal(win.findWidget('riverwalkPathStyleButton').tooltip, 'Path style: Dirt (click to change)');
    assert.equal(sharedStore['OpenAI.RiverWaterfallBuilder.UserPreferences.v1'].riverwalkPathSurfaceId,
        'rct2.footpath_surface.dirt');

    // Clicking Fence swatch opens Fence Style popup: None first, then fences/railings/hedges, then general walls,
    // excluding waterfall, door, and invisible wall objects.
    fenceBtn.onClick();
    const fencePicker = h.ui.getWindow('rwb-visual-object-picker');
    assert(fencePicker && fencePicker.title === 'Fence Style');
    const fenceItems = fencePicker.widgets.filter(w => w.type === 'button');
    assert.deepEqual(Array.from(fenceItems, b => b.tooltip),
        ['None', 'Wooden Post Fence', 'Railings', 'Hedge', 'Brick Wall'],
        'Fence popup must put None first, then fences/railings/hedges, then other walls, excluding waterfalls/doors/invisible');
    assert.equal(fenceItems[0].isPressed, true, 'Default "None" must be pressed');
    assertNoNonGroupOverlap(fencePicker.widgets, 'Fence Style popup');

    // Selecting Wooden Post Fence (index 1 -> 1-color RLE) updates Fence swatch live, shows Primary picker ONLY, and persists
    assert.equal(win.findWidget('riverwalkFenceColourLabel'), null, 'Fence color pickers must sit directly beside Fence button with no "Color:" label');
    assert.equal(win.findWidget('riverwalkFencePrimaryColourPicker').isVisible, false);
    const noneImgId = fenceBtn.image;
    fenceItems[1].onClick();
    assert.equal(h.ui.getWindow('rwb-visual-object-picker'), null);
    const woodImgId = win.findWidget('riverwalkFenceStyleButton').image;
    assert.equal(typeof woodImgId, 'number');
    assert.notEqual(woodImgId, noneImgId);
    const woodDraw = h.drawnImages.get(woodImgId);
    assert(woodDraw && woodDraw.ops.some(o => o.op === 'image' && o.srcId === 60011 && o.x === 21 && o.y === 40 && o.colour === 24 && o.secondaryColour === 30 && o.tertiaryColour === 18),
        '1-color Fence preview must center sprite 60011 inside 43x64 and preserve native pink/yellow secondary/tertiary channels');
    assert.equal(win.findWidget('riverwalkFencePrimaryColourPicker').isVisible, true, '1-color fence must show Primary picker');
    assert.equal(win.findWidget('riverwalkFenceSecondaryColourPicker').isVisible, false, '1-color fence must hide Secondary picker');
    assert.equal(win.findWidget('riverwalkFenceTertiaryColourPicker').isVisible, false, '1-color fence must hide Tertiary picker');
    assertNoNonGroupOverlap(win.widgets, 'River tab (Riverwalk 1-color fence)');

    // Changing Primary colour redraws preview in-place (zero new allocations) and persists
    const allocBeforeColour = h.allocatedImages.size;
    win.findWidget('riverwalkFencePrimaryColourPicker').onChange(14);
    assert.equal(h.allocatedImages.size, allocBeforeColour, 'Changing fence colour must redraw in-place without leaking image slots');
    assert.equal(win.findWidget('riverwalkFenceStyleButton').image, woodImgId);
    assert(h.drawnImages.get(woodImgId).ops.some(o => o.op === 'image' && o.colour === 14));
    assert.equal(sharedStore['OpenAI.RiverWaterfallBuilder.UserPreferences.v1'].riverwalkFencePrimaryColour, 14);

    // Selecting Railings (index 2 -> 3-color RLE) shows ALL 3 pickers stacked vertically beside Fence button (12x12 each)
    win.findWidget('riverwalkFenceStyleButton').onClick();
    h.ui.getWindow('rwb-visual-object-picker').findWidget('visualPickerItem_2').onClick();
    const fp1 = win.findWidget('riverwalkFencePrimaryColourPicker');
    const fp2 = win.findWidget('riverwalkFenceSecondaryColourPicker');
    const fp3 = win.findWidget('riverwalkFenceTertiaryColourPicker');
    assert.equal(fp1.isVisible, true);
    assert.equal(fp2.isVisible, true, '3-color fence must show Secondary picker');
    assert.equal(fp3.isVisible, true, '3-color fence must show Tertiary picker');
    assert.equal(fp1.x, fp2.x);
    assert.equal(fp2.x, fp3.x);
    assert(fp1.x > fenceBtn.x + fenceBtn.width, 'Stacked colour pickers must sit to the right of the Fence button');
    assert.equal(fp1.y, fenceBtn.y);
    assert.equal(fp2.y, fenceBtn.y + 12);
    assert.equal(fp3.y, fenceBtn.y + 24);
    assertNoNonGroupOverlap(win.widgets, 'River tab (Riverwalk 3-color fence)');
    fp2.onChange(19);
    fp3.onChange(7);
    assert.equal(sharedStore['OpenAI.RiverWaterfallBuilder.UserPreferences.v1'].riverwalkFenceSecondaryColour, 19);
    assert.equal(sharedStore['OpenAI.RiverWaterfallBuilder.UserPreferences.v1'].riverwalkFenceTertiaryColour, 7);

    // Selecting Hedge (index 3 -> non-colorable) hides ALL 3 pickers and draws native un-remapped sprite
    win.findWidget('riverwalkFenceStyleButton').onClick();
    h.ui.getWindow('rwb-visual-object-picker').findWidget('visualPickerItem_3').onClick();
    assert.equal(win.findWidget('riverwalkFencePrimaryColourPicker').isVisible, false, 'Non-colorable fence must hide Primary picker');
    assert.equal(win.findWidget('riverwalkFenceSecondaryColourPicker').isVisible, false);
    assert.equal(win.findWidget('riverwalkFenceTertiaryColourPicker').isVisible, false);
    const hedgeImgId = win.findWidget('riverwalkFenceStyleButton').image;
    assert(h.drawnImages.get(hedgeImgId).ops.some(o => o.op === 'image' && o.srcId === 60013 && o.colour === undefined && o.secondaryColour === 30 && o.tertiaryColour === 18),
        'Non-colorable fence preview must preserve native artwork (g.colour undefined, identity secondary=30, tertiary=18)');

    // Switch back to Wooden Post Fence for Edge=0 and reload persistence checks
    win.findWidget('riverwalkFenceStyleButton').onClick();
    h.ui.getWindow('rwb-visual-object-picker').findWidget('visualPickerItem_1').onClick();
    assert.equal(win.findWidget('riverwalkFenceStyleButton').tooltip, 'Fence style: Wooden Post Fence (click to change)');
    assert.equal(sharedStore['OpenAI.RiverWaterfallBuilder.UserPreferences.v1'].riverwalkFenceId,
        'rct2.scenery_wall.wallwdps');

    // Edge=0 disables both Path and Fence swatches (fences only appear along pathways) while keeping Wall enabled
    win.findWidget('landscapingWidthSpinner').onDecrement();
    win.findWidget('landscapingWidthSpinner').onDecrement();
    win.findWidget('landscapingWidthSpinner').onDecrement();
    assert.equal(win.findWidget('landscapingWidthSpinner').text, '0');
    assert.equal(win.findWidget('canalWallStyleButton').isDisabled, false, 'Wall swatch stays enabled when Edge=0');
    assert.equal(win.findWidget('riverwalkPathStyleButton').isDisabled, true, 'Path swatch disables when Edge=0');
    assert.equal(win.findWidget('riverwalkFenceStyleButton').isDisabled, true, 'Fence swatch disables when Edge=0');
    assert.equal(win.findWidget('riverwalkFencePrimaryColourPicker').isDisabled, true, 'Fence colour picker disables when Edge=0');

    // Restore Edge=1 so Fence swatch is clickable after reload
    win.findWidget('landscapingWidthSpinner').onIncrement();
    assert.equal(win.findWidget('riverwalkFenceStyleButton').isDisabled, false, 'Fence swatch re-enables when Edge > 0');

    // Toggle check on Wall swatch button
    win.findWidget('canalWallStyleButton').onClick();
    assert(h.ui.getWindow('rwb-visual-object-picker'));
    win.findWidget('canalWallStyleButton').onClick();
    assert.equal(h.ui.getWindow('rwb-visual-object-picker'), null);

    // Reload persistence check for Wall, Path, and Fence styles
    const hReload = createHarness({ sharedStore });
    hReload.menuItems['Water Wizard']();
    const winReload = hReload.ui.getWindow('river-waterfall-builder');
    assert(hReload.drawnImages.get(winReload.findWidget('canalWallStyleButton').image).ops.some(o => o.op === 'image' && o.srcId === 40004),
        'Persisted Stone (Grey) wall sprite must reload');
    assert(hReload.drawnImages.get(winReload.findWidget('riverwalkPathStyleButton').image).ops.some(o => o.op === 'image' && o.srcId === 50003),
        'Persisted Dirt path sprite must reload');
    assert.equal(winReload.findWidget('riverwalkFenceStyleButton').tooltip, 'Fence style: Wooden Post Fence (click to change)');
    assert.equal(winReload.findWidget('riverwalkFencePrimaryColourPicker').colour, 14, 'Persisted fence primary colour must reload');
    assert.equal(hReload.ctx.riverwalkFenceSecondaryColour, 19, 'Persisted fence secondary colour must reload');
    assert.equal(hReload.ctx.riverwalkFenceTertiaryColour, 7, 'Persisted fence tertiary colour must reload');
    assert.equal(winReload.findWidget('riverwalkStraightenDropdown').isVisible, true);
    assert.equal(winReload.findWidget('riverwalkStraightenDropdown').selectedIndex, 2, 'Persisted Auto-straighten Low must reload');
    assert.equal(winReload.findWidget('sceneryTreeDensityDropdown').isVisible, false);

    // Switching Fence back to "None" cleanly restores the "None" preview image and clears persisted fence ID
    winReload.findWidget('riverwalkFenceStyleButton').onClick();
    const fencePicker2 = hReload.ui.getWindow('rwb-visual-object-picker');
    const noneBtn2 = fencePicker2.widgets.find(w => w.name === 'visualPickerItem_0');
    noneBtn2.onClick();
    assert.equal(winReload.findWidget('riverwalkFenceStyleButton').tooltip, 'Fence style: None (click to choose canal fence)');
    assert.equal(sharedStore['OpenAI.RiverWaterfallBuilder.UserPreferences.v1'].riverwalkFenceId, '');

    // Switching unified Style away from Riverwalk closes any open picker, hides swatches + Auto-straighten,
    // shows Forest / Rocky Shore / Tropical Beach identically at 596px, and collapses to 442px on Natural (Plain)
    winReload.findWidget('canalWallStyleButton').onClick();
    assert(hReload.ui.getWindow('rwb-visual-object-picker'));
    winReload.findWidget('landscapingTypeDropdown').onChange(1); // Forest
    assert.equal(hReload.ui.getWindow('rwb-visual-object-picker'), null);
    assert.equal(winReload.findWidget('canalWallStyleButton').isVisible, false);
    assert.equal(winReload.findWidget('riverwalkPathStyleButton').isVisible, false);
    assert.equal(winReload.findWidget('riverwalkFenceStyleButton').isVisible, false);
    assert.equal(winReload.findWidget('riverwalkFencePrimaryColourPicker').isVisible, false);
    assert.equal(winReload.findWidget('riverwalkStraightenLabel').isVisible, false);
    assert.equal(winReload.findWidget('riverwalkStraightenDropdown').isVisible, false);
    assert.equal(winReload.height, 622, 'Forest style mode must expand River tab to 596px for Trees + Shrubs & Rocks');
    assert.equal(winReload.findWidget('riverStyleHintLabel').isVisible, false);
    assert.equal(winReload.findWidget('rockyTreesCountLabel').isVisible, true);
    assert.equal(winReload.findWidget('rockyShrubsCountLabel').isVisible, true);
    assert.equal(winReload.findWidget('sceneryTreeDensityDropdown').isVisible, true);
    assert.equal(winReload.findWidget('sceneryShrubDensityDropdown').isVisible, true);
    assert.equal(winReload.findWidget('rockyTreeSlotButton_0').isVisible, true);
    assert.equal(winReload.findWidget('rockyTreeSlotDensity_0').isVisible, true);
    assert.equal(winReload.findWidget('rockyShrubSlotDensity_0').isVisible, true);
    assertNoNonGroupOverlap(winReload.widgets, 'River tab (Forest style mode)');
    winReload.findWidget('landscapingTypeDropdown').onChange(2); // Rocky Shore
    assert.equal(winReload.height, 622, 'Switching to Rocky Shore must keep River tab at 596px');
    assert.equal(winReload.findWidget('rockyTreesCountLabel').isVisible, true);
    assert.equal(winReload.findWidget('rockyShrubsCountLabel').isVisible, true);
    assert.equal(winReload.findWidget('riverStyleHintLabel').isVisible, false);
    assertNoNonGroupOverlap(winReload.widgets, 'River tab (Rocky Shore style mode)');
    winReload.findWidget('landscapingTypeDropdown').onChange(0); // Grassy
    assert.equal(winReload.height, 622, 'Switching to Grassy must keep unified 596px River tab');
    assert.equal(winReload.findWidget('rockyTreesCountLabel').isVisible, true);
    assert.equal(winReload.findWidget('rockyShrubsCountLabel').isVisible, true);
    assert.equal(winReload.findWidget('sceneryTreeDensityDropdown').isVisible, true);
    assert.equal(winReload.findWidget('rockyTreeSlotDensity_0').isVisible, true);
    assert.equal(winReload.findWidget('rockyTreeSlotDensity_0').isDisabled, true);
    assert.equal(winReload.findWidget('riverStyleHintLabel').isVisible, false);
    assertNoNonGroupOverlap(winReload.widgets, 'River tab (Grassy style mode)');

    // Map change frees cached imageManager preview allocations
    assert(hReload.allocatedImages.size > 0);
    hReload.triggerMapChange();
    assert.equal(hReload.allocatedImages.size, 0, 'map.change must free all cached fence preview allocations');
}

// 5. Large park with 35+ wall objects paginates Fence Style picker cleanly (6x4 = 24 per page)
{
    const manyWalls = [];
    for (let i = 0; i < 35; i++) {
        manyWalls.push({
            index: i,
            identifier: 'custom.scenery_wall.fence_' + i,
            name: 'Fence ' + i,
            baseImageId: 70000 + i
        });
    }
    const h = createHarness({ walls: manyWalls });
    h.menuItems['Water Wizard']();
    const win = h.ui.getWindow('river-waterfall-builder');
    win.findWidget('landscapingTypeDropdown').onChange(3); // Riverwalk
    win.findWidget('riverwalkFenceStyleButton').onClick();

    const p1 = h.ui.getWindow('rwb-visual-object-picker');
    assert(p1 && p1.title === 'Fence Style');
    assert.equal(p1.findWidget('visualPickerPageLabel').text, 'Page 1 / 2');
    assert.equal(p1.findWidget('visualPickerPrevPage').isDisabled, true);
    assert.equal(p1.findWidget('visualPickerNextPage').isDisabled, false);
    assert.equal(p1.widgets.filter(w => w.name && w.name.startsWith('visualPickerItem_')).length, 24);
    assertNoNonGroupOverlap(p1.widgets, 'Fence Style paginated page 1');

    // Navigate to Page 2 -> remaining 12 swatches (36 total including None)
    p1.findWidget('visualPickerNextPage').onClick();
    const p2 = h.ui.getWindow('rwb-visual-object-picker');
    assert.equal(p2.findWidget('visualPickerPageLabel').text, 'Page 2 / 2');
    assert.equal(p2.findWidget('visualPickerPrevPage').isDisabled, false);
    assert.equal(p2.findWidget('visualPickerNextPage').isDisabled, true);
    assert.equal(p2.widgets.filter(w => w.name && w.name.startsWith('visualPickerItem_')).length, 12);
    assertNoNonGroupOverlap(p2.widgets, 'Fence Style paginated page 2');

    // Pick item 33 on Page 2 -> reopening picker opens directly on Page 2 with item 33 pressed
    p2.findWidget('visualPickerItem_33').onClick();
    assert.equal(win.findWidget('riverwalkFenceStyleButton').tooltip, 'Fence style: Fence 32 (click to change)');
    win.findWidget('riverwalkFenceStyleButton').onClick();
    const pReopen = h.ui.getWindow('rwb-visual-object-picker');
    assert.equal(pReopen.findWidget('visualPickerPageLabel').text, 'Page 2 / 2');
    assert.equal(pReopen.findWidget('visualPickerItem_33').isPressed, true);
}

// 6. Riverwalk Bin, Light & Bench visual pickers, 1-10 Frequency spinners, dynamic height expansion & persistence
{
    const sharedStore = {};
    const h = createHarness({ sharedStore });
    h.menuItems['Water Wizard']();
    const win = h.ui.getWindow('river-waterfall-builder');

    // Initially Grassy -> window is 596px and Riverwalk furniture controls are hidden
    assert.equal(win.height, 622);
    for (const wName of [
        'riverwalkBinStyleButton', 'riverwalkLightStyleButton', 'riverwalkBenchStyleButton',
        'riverwalkBinFreqSpinner', 'riverwalkLightFreqSpinner', 'riverwalkBenchFreqSpinner'
    ]) {
        assert.equal(win.findWidget(wName).isVisible, false, wName + ' must hide when Style != Riverwalk');
    }

    // Switch to Riverwalk -> expands cleanly to 570px with zero widget overlap and all widgets inside bounds
    win.findWidget('landscapingTypeDropdown').onChange(3);
    assert.equal(win.height, 596, 'Riverwalk mode must expand River tab height cleanly to 570px for 47x68 swatches');
    for (const w of win.widgets) {
        assert(w.x >= 0 && w.x + w.width <= win.width, 'Expanded widget fits horizontally: ' + (w.name || w.text));
        assert(w.y >= 43 && w.y + w.height <= win.height, 'Expanded widget fits vertically: ' + (w.name || w.text));
    }
    assertNoNonGroupOverlap(win.widgets, 'River tab (Riverwalk with furniture pickers)');

    // Defaults to None -> 47x68 preview buttons & disabled Freq spinners until an object is chosen
    assert.equal(win.findWidget('riverwalkBinStyleButton').isVisible, true);
    assert.equal(win.findWidget('riverwalkBinStyleButton').width, 47);
    assert.equal(win.findWidget('riverwalkBinStyleButton').height, 68);
    assert.equal(win.findWidget('riverwalkLightStyleButton').width, 47);
    assert.equal(win.findWidget('riverwalkLightStyleButton').height, 68);
    assert.equal(win.findWidget('riverwalkBenchStyleButton').width, 47);
    assert.equal(win.findWidget('riverwalkBenchStyleButton').height, 68);
    assert.equal(win.findWidget('riverwalkBinStyleButton').tooltip, 'Bin style: None (click to choose)');
    assert.equal(win.findWidget('riverwalkBinFreqSpinner').isVisible, true);
    assert.equal(win.findWidget('riverwalkBinFreqSpinner').isDisabled, true);
    assert.equal(win.findWidget('riverwalkLightFreqSpinner').isDisabled, true);
    assert.equal(win.findWidget('riverwalkBenchFreqSpinner').isDisabled, true);

    // Bin picker excludes TVs/Fountains/Hydrants/Lamps/Benches; keeps None + Litter Bins
    win.findWidget('riverwalkBinStyleButton').onClick();
    const binPicker = h.ui.getWindow('rwb-visual-object-picker');
    assert(binPicker && binPicker.title === 'Bin Style');
    assert.deepEqual(
        Array.from(binPicker.widgets.filter(w => w.type === 'button'), b => b.tooltip),
        ['None', 'Litter Bin', 'Mine Bin']
    );
    binPicker.findWidget('visualPickerItem_1').onClick();
    assert.equal(win.findWidget('riverwalkBinStyleButton').tooltip, 'Bin style: Litter Bin (click to change)');
    assert(h.drawnImages.get(win.findWidget('riverwalkBinStyleButton').image).ops.some(
        o => o.op === 'image' && o.srcId === 80001 && o.colour === undefined && o.secondaryColour === 30 && o.tertiaryColour === 18),
        'Furniture preview must draw native artwork with identity secondary/tertiary colours');
    assert.equal(win.findWidget('riverwalkBinFreqSpinner').isDisabled, false, 'Bin Freq must enable once a bin is selected');

    // Light picker excludes Fire Hydrant, TVs, Fountains
    win.findWidget('riverwalkLightStyleButton').onClick();
    const lightPicker = h.ui.getWindow('rwb-visual-object-picker');
    assert(lightPicker && lightPicker.title === 'Light Style');
    assert.deepEqual(
        Array.from(lightPicker.widgets.filter(w => w.type === 'button'), b => b.tooltip),
        ['None', 'Lamp', 'Daisy Lamp']
    );
    lightPicker.findWidget('visualPickerItem_2').onClick();
    assert.equal(win.findWidget('riverwalkLightFreqSpinner').isDisabled, false);

    // Bench picker shows None + Benches
    win.findWidget('riverwalkBenchStyleButton').onClick();
    const benchPicker = h.ui.getWindow('rwb-visual-object-picker');
    assert(benchPicker && benchPicker.title === 'Bench Style');
    assert.deepEqual(
        Array.from(benchPicker.widgets.filter(w => w.type === 'button'), b => b.tooltip),
        ['None', 'Bench', 'Stone Bench']
    );
    benchPicker.findWidget('visualPickerItem_1').onClick();
    assert.equal(win.findWidget('riverwalkBenchFreqSpinner').isDisabled, false);

    // Step Bin Freq down to 1 and up to 10 (clamped to 1..10)
    const binSpin = win.findWidget('riverwalkBinFreqSpinner');
    for (let s = 0; s < 6; s++) binSpin.onDecrement();
    assert.equal(win.findWidget('riverwalkBinFreqSpinner').text, '1');
    for (let s = 0; s < 12; s++) binSpin.onIncrement();
    assert.equal(win.findWidget('riverwalkBinFreqSpinner').text, '10');
    binSpin.onDecrement(); // 9
    win.findWidget('riverwalkLightFreqSpinner').onDecrement(); // 4 -> 3
    win.findWidget('riverwalkBenchFreqSpinner').onIncrement(); // 5 -> 6

    // Edge=0 disables Bin/Light/Bench buttons and Freq spinners
    for (let e = 0; e < 3; e++) win.findWidget('landscapingWidthSpinner').onDecrement();
    assert.equal(win.findWidget('landscapingWidthSpinner').text, '0');
    assert.equal(win.findWidget('riverwalkBinStyleButton').isDisabled, true);
    assert.equal(win.findWidget('riverwalkBinFreqSpinner').isDisabled, true);
    win.findWidget('landscapingWidthSpinner').onIncrement(); // 1
    assert.equal(win.findWidget('riverwalkBinStyleButton').isDisabled, false);
    assert.equal(win.findWidget('riverwalkBinFreqSpinner').isDisabled, false);

    // Switch to Info tab (height -> 293) and back to River tab (height -> 596), then switch Style to Forest (622) and Natural (442)
    win.tabIndex = 1;
    assert.equal(win.height, 293, 'Info tab must stay 293px even when Riverwalk was active');
    win.tabIndex = 0;
    assert.equal(win.height, 596, 'Returning to River tab must restore Riverwalk 570px height');
    win.findWidget('landscapingTypeDropdown').onChange(1); // Forest
    assert.equal(win.height, 622, 'Switching from Riverwalk to Forest must resize River tab to 596px');
    win.findWidget('landscapingTypeDropdown').onChange(0); // Grassy
    assert.equal(win.height, 622, 'Switching from Forest to Grassy must stay 596px with unified Trees & Shrubs');
    win.findWidget('landscapingTypeDropdown').onChange(3); // Back to Riverwalk before reload check
    assert.equal(win.height, 596);

    // Reload persistence check for Bin, Light, Bench & Frequencies
    const h2 = createHarness({ sharedStore });
    h2.menuItems['Water Wizard']();
    const win2 = h2.ui.getWindow('river-waterfall-builder');
    assert.equal(win2.height, 596, 'Reloading in Riverwalk mode must open directly at 570px');
    assert.equal(win2.findWidget('riverwalkBinStyleButton').tooltip, 'Bin style: Litter Bin (click to change)');
    assert.equal(win2.findWidget('riverwalkLightStyleButton').tooltip, 'Light style: Daisy Lamp (click to change)');
    assert.equal(win2.findWidget('riverwalkBenchStyleButton').tooltip, 'Bench style: Bench (click to change)');
    assert.equal(win2.findWidget('riverwalkBinFreqSpinner').text, '9');
    assert.equal(win2.findWidget('riverwalkLightFreqSpinner').text, '3');
    assert.equal(win2.findWidget('riverwalkBenchFreqSpinner').text, '6');

    h2.triggerMapChange();
    assert.equal(h2.allocatedImages.size, 0, 'map.change must free both fence and furniture preview allocations');
}

// 7. Unified 596px scenery controls across Tropical Beach, Forest & Rocky Shore:
//    Trees + Shrubs & Rocks, two overall Density dropdowns (Trees / Shrubs), 1-5 item frequency ratios, & colour pickers
{
    const sharedStore = {};
    const h = createHarness({ sharedStore });
    h.menuItems['Water Wizard']();
    const win = h.ui.getWindow('river-waterfall-builder');

    // Switch Style to Tropical Beach (index 4) -> expands cleanly to 596px identically to Forest and Rocky Shore
    win.findWidget('landscapingTypeDropdown').onChange(4);
    assert.equal(win.height, 622, 'Tropical Beach must use unified 596px layout with Trees + Shrubs & Rocks');
    for (const w of win.widgets) {
        assert(w.x >= 0 && w.x + w.width <= win.width, 'Tropical Beach widget fits horizontally: ' + (w.name || w.text));
        assert(w.y >= 43 && w.y + w.height <= win.height, 'Tropical Beach widget fits vertically: ' + (w.name || w.text));
    }
    assert.equal(win.findWidget('riverStyleHintLabel').isVisible, false);
    assert.equal(win.findWidget('tropicalTreesCountLabel'), null, 'Obsolete single-row Tropical label must be removed');
    assert.equal(win.findWidget('rockyTreesCountLabel').isVisible, true);
    assert.equal(win.findWidget('rockyTreesCountLabel').text, 'Trees: None');
    assert.equal(win.findWidget('rockyShrubsCountLabel').text, 'Shrubs & Rocks: None');
    assert.equal(win.findWidget('sceneryTreeDensityDropdown').selectedIndex, 1);
    assert.equal(win.findWidget('sceneryShrubDensityDropdown').selectedIndex, 1);
    for (let s = 0; s < 5; s++) {
        const sb = win.findWidget('rockyTreeSlotButton_' + s);
        assert.equal(sb.isVisible, true);
        assert.equal(sb.isDisabled, false);
        assert.equal(sb.width, 47);
        assert.equal(sb.height, 68);
        const draw = h.drawnImages.get(sb.image);
        assert(draw && draw.size.width === 43 && draw.size.height === 64);
        assert(draw.ops.some(o => o.op === 'text' && o.text === '{BLACK}None'),
            'Empty tree slot must draw crisp black "{BLACK}None" text');
        const td = win.findWidget('rockyTreeSlotDensity_' + s);
        assert.deepEqual(Array.from(td.items), ['1', '2', '3', '4', '5']);
        assert.equal(td.selectedIndex, 2, 'Empty slot defaults to ratio 3 (index 2)');
        assert.equal(td.isDisabled, true);
        assert.equal(win.findWidget('rockyShrubSlotDensity_' + s).isDisabled, true);
    }
    assertNoNonGroupOverlap(win.widgets, 'River tab (Tropical Beach empty dual slots)');

    // Click Tree slot 0 -> opens multi-select Tropical Beach Trees popup with larger 66x78 swatches (62x74 canvas)
    win.findWidget('rockyTreeSlotButton_0').onClick();
    const treeWin = h.ui.getWindow('rwb-visual-object-picker');
    assert(treeWin && treeWin.title === 'Tropical Beach Trees');
    const itemBtns = treeWin.widgets.filter(w => w.name && w.name.startsWith('visualPickerItem_'));
    assert.equal(itemBtns.length, 6, 'Must list all 6 loaded trees (palms + non-palms) while excluding non-tree Cabana Porch');
    assert.equal(itemBtns[0].width, 66);
    assert.equal(itemBtns[0].height, 78);
    const tallPalmDraw = h.drawnImages.get(itemBtns[0].image);
    assert(tallPalmDraw && tallPalmDraw.size.width === 62 && tallPalmDraw.size.height === 74);
    assert(tallPalmDraw.ops.some(o => o.op === 'image' && o.srcId === 85001 && o.y === 91),
        'Tall 100px tree sprite must anchor near top (dy = 1 - (-90) = 91) so fronds are not cropped');
    assert.deepEqual(
        Array.from(itemBtns, b => b.tooltip),
        [
            'Canary Palm (click to select)',
            'Colorable Palm (click to select)',
            'Stock Palm (click to select)',
            'Neon Tree (click to select)',
            'Oak Tree (click to select)',
            'Caucasian Fir (click to select)'
        ]
    );
    assertNoNonGroupOverlap(treeWin.widgets, 'Tropical Beach Trees popup');

    // Pick 0-color Canary Palm (0), 2-color Colorable Palm (1), and non-palm Oak Tree (4)
    h.ui.getWindow('rwb-visual-object-picker').findWidget('visualPickerItem_0').onClick();
    h.ui.getWindow('rwb-visual-object-picker').findWidget('visualPickerItem_1').onClick();
    h.ui.getWindow('rwb-visual-object-picker').findWidget('visualPickerItem_4').onClick();
    const afterPick = h.ui.getWindow('rwb-visual-object-picker');
    assert(afterPick && afterPick.title === 'Tropical Beach Trees', 'Multi-select tree picker must remain open while toggling trees');
    assert.equal(afterPick.findWidget('visualPickerFooterLabel').text, 'Selected: 3 / 5');
    assert.equal(win.findWidget('rockyTreesCountLabel').text, 'Trees: 3 / 5');

    // Slot 0 (Canary Palm: 0 colors) hides colour pickers; Slot 1 (Colorable Palm: 2 colors) shows Primary & Secondary only
    assert.equal(win.findWidget('rockyTreeSlotPrimary_0').isVisible, false);
    assert.equal(win.findWidget('rockyTreeSlotPrimary_1').isVisible, true);
    assert.equal(win.findWidget('rockyTreeSlotSecondary_1').isVisible, true);
    assert.equal(win.findWidget('rockyTreeSlotTertiary_1').isVisible, false);
    assertNoNonGroupOverlap(win.widgets, 'River tab (Tropical Beach 3 trees + colour pickers)');

    // Customize Slot 1 colours + Slot 0 ratio weight (5) + overall Tropical Trees/Shrubs Density
    const allocBefore = h.allocatedImages.size;
    win.findWidget('rockyTreeSlotPrimary_1').onChange(21);
    win.findWidget('rockyTreeSlotSecondary_1').onChange(29);
    assert.equal(h.allocatedImages.size, allocBefore, 'Changing tree slot colour must redraw in-place without leaking image slots');
    win.findWidget('rockyTreeSlotDensity_0').onChange(4); // weight 5
    assert.equal(h.ctx.selectedTropicalTrees[0].weight, 5);
    win.findWidget('sceneryTreeDensityDropdown').onChange(2); // High
    assert.equal(h.ctx.sceneryStyleDensities.tropical.trees, 'high');

    // Select 2 more (Stock Palm + Neon Tree -> 5/5) then attempt a 6th (Caucasian Fir) -> capped cleanly at 5
    h.ui.getWindow('rwb-visual-object-picker').findWidget('visualPickerItem_2').onClick();
    h.ui.getWindow('rwb-visual-object-picker').findWidget('visualPickerItem_3').onClick();
    h.ui.getWindow('rwb-visual-object-picker').findWidget('visualPickerItem_5').onClick();
    assert.equal(win.findWidget('rockyTreesCountLabel').text, 'Trees: 5 / 5');
    assert.equal(h.ctx.selectedTropicalTrees.length, 5);
    h.ui.getWindow('rwb-visual-object-picker').findWidget('tropicalTreePickerDone').onClick();
    assert.equal(h.ui.getWindow('rwb-visual-object-picker'), null);

    // Tropical Beach Shrubs & Rocks picker -> add Bush (index 0) and set weight 4 & overall Shrub density Low
    win.findWidget('rockyShrubSlotButton_0').onClick();
    const tbShrubPicker = h.ui.getWindow('rwb-visual-object-picker');
    assert(tbShrubPicker && tbShrubPicker.title === 'Tropical Beach Shrubs & Rocks');
    tbShrubPicker.findWidget('visualPickerItem_0').onClick(); // Bush
    assert.equal(win.findWidget('rockyShrubsCountLabel').text, 'Shrubs & Rocks: 1 / 5');
    win.findWidget('rockyShrubSlotDensity_0').onChange(3); // weight 4
    win.findWidget('sceneryShrubDensityDropdown').onChange(0); // Low
    assert.equal(h.ctx.selectedTropicalShrubs.length, 1);
    assert.equal(h.ctx.selectedTropicalShrubs[0].weight, 4);
    assert.equal(h.ctx.sceneryStyleDensities.tropical.shrubs, 'low');
    tbShrubPicker.findWidget('tropicalTreePickerDone').onClick();

    // Edge=0 disables slots, density dropdowns, colour pickers, and weight selectors
    for (let d = 0; d < 3; d++) win.findWidget('landscapingWidthSpinner').onDecrement();
    assert.equal(win.findWidget('rockyTreeSlotButton_0').isDisabled, true);
    assert.equal(win.findWidget('rockyTreeSlotPrimary_1').isDisabled, true);
    assert.equal(win.findWidget('rockyTreeSlotDensity_0').isDisabled, true);
    assert.equal(win.findWidget('sceneryTreeDensityDropdown').isDisabled, true);
    win.findWidget('landscapingWidthSpinner').onIncrement();

    // Reload persistence check for selectedTropicalTrees, selectedTropicalShrubs, weights, colours & Tropical densities
    const h2 = createHarness({ sharedStore });
    h2.menuItems['Water Wizard']();
    const win2 = h2.ui.getWindow('river-waterfall-builder');
    assert.equal(win2.findWidget('rockyTreesCountLabel').text, 'Trees: 5 / 5');
    assert.equal(win2.findWidget('rockyShrubsCountLabel').text, 'Shrubs & Rocks: 1 / 5');
    assert.equal(win2.findWidget('rockyTreeSlotPrimary_1').colour, 21);
    assert.equal(win2.findWidget('rockyTreeSlotSecondary_1').colour, 29);
    assert.equal(win2.findWidget('rockyTreeSlotDensity_0').selectedIndex, 4, 'Weight 5 must persist across reload');
    assert.equal(win2.findWidget('rockyShrubSlotDensity_0').selectedIndex, 3, 'Tropical shrub weight 4 must persist across reload');
    assert.equal(win2.findWidget('sceneryTreeDensityDropdown').selectedIndex, 2);
    assert.equal(win2.findWidget('sceneryShrubDensityDropdown').selectedIndex, 0);
    assert.equal(win2.findWidget('rockyTreeSlotButton_2').tooltip, 'Tree 3: Oak Tree (click to change)');

    // Switching to Forest keeps 596px, shows Forest's independent Trees, Shrubs & Densities, woodland-first picker, and 1-5 weights
    win2.findWidget('landscapingTypeDropdown').onChange(1); // Forest
    assert.equal(win2.height, 622, 'Forest must use 596px height for 1-5 Trees & Shrubs/Rocks');
    assert.equal(win2.findWidget('riverStyleHintLabel').isVisible, false);
    assert.equal(win2.findWidget('rockyTreesCountLabel').isVisible, true);
    assert.equal(win2.findWidget('rockyTreesCountLabel').text, 'Trees: None', 'Forest must maintain its own independent saved trees');
    assert.equal(win2.findWidget('rockyShrubsCountLabel').text, 'Shrubs & Rocks: None');
    assert.equal(win2.findWidget('sceneryTreeDensityDropdown').selectedIndex, 1, 'Forest overall Tree density must start at Medium independently');
    assert.equal(win2.findWidget('sceneryShrubDensityDropdown').selectedIndex, 1, 'Forest overall Shrub density must start at Medium independently');
    assert.equal(win2.findWidget('rockyTreeSlotButton_0').tooltip, 'Tree 1: None (click to choose)');
    assert.equal(win2.findWidget('rockyTreeSlotDensity_0').isDisabled, true);
    assert.equal(win2.findWidget('rockyShrubSlotDensity_0').isDisabled, true);

    // Clicking Tree slot 0 in Forest opens "Forest Trees" with woodland/non-palm trees listed first
    win2.findWidget('rockyTreeSlotButton_0').onClick();
    const forestPicker = h2.ui.getWindow('rwb-visual-object-picker');
    assert(forestPicker && forestPicker.title === 'Forest Trees');
    const forestItemBtns = forestPicker.widgets.filter(w => w.name && w.name.startsWith('visualPickerItem_'));
    assert.deepEqual(
        Array.from(forestItemBtns, b => b.tooltip),
        [
            'Neon Tree (click to select)',
            'Oak Tree (click to select)',
            'Caucasian Fir (click to select)',
            'Canary Palm (click to select)',
            'Colorable Palm (click to select)',
            'Stock Palm (click to select)'
        ]
    );
    // Select Oak Tree (index 1) and Colorable Palm (index 4), customize Slot 1 colour + Slot 0 weight (5), and set Forest densities
    forestPicker.findWidget('visualPickerItem_1').onClick();
    h2.ui.getWindow('rwb-visual-object-picker').findWidget('visualPickerItem_4').onClick();
    assert.equal(win2.findWidget('rockyTreesCountLabel').text, 'Trees: 2 / 5');
    assert.equal(win2.findWidget('rockyTreeSlotButton_0').tooltip, 'Tree 1: Oak Tree (click to change)');
    win2.findWidget('rockyTreeSlotPrimary_1').onChange(30);
    win2.findWidget('rockyTreeSlotDensity_0').onChange(4); // weight 5
    win2.findWidget('sceneryTreeDensityDropdown').onChange(0); // Low
    assert.equal(h2.ctx.selectedForestTrees.length, 2);
    assert.equal(h2.ctx.selectedForestTrees[0].weight, 5);
    assert.equal(h2.ctx.sceneryStyleDensities.forest.trees, 'low');
    assert.equal(h2.ctx.selectedTropicalTrees.length, 5, 'Editing Forest trees must not alter saved Tropical Beach trees');

    win2.findWidget('rockyShrubSlotButton_0').onClick();
    const fsPicker = h2.ui.getWindow('rwb-visual-object-picker');
    assert(fsPicker && fsPicker.title === 'Forest Shrubs & Rocks');
    fsPicker.findWidget('visualPickerItem_0').onClick(); // Bush
    assert.equal(win2.findWidget('rockyShrubsCountLabel').text, 'Shrubs & Rocks: 1 / 5');
    win2.findWidget('rockyShrubSlotDensity_0').onChange(0); // weight 1
    win2.findWidget('sceneryShrubDensityDropdown').onChange(2); // High
    assert.equal(h2.ctx.selectedForestShrubs[0].weight, 1);
    assert.equal(h2.ctx.sceneryStyleDensities.forest.shrubs, 'high');

    // Non-recolorable pink Gardens (tg15, palette 208..210, flags 0x20064): hides colour pickers and preserves pink preview
    fsPicker.findWidget('visualPickerItem_1').onClick(); // Gardens (tg15)
    assert.equal(win2.findWidget('rockyShrubsCountLabel').text, 'Shrubs & Rocks: 2 / 5');
    assert.equal(win2.findWidget('rockyShrubSlotButton_1').tooltip, 'Shrub/Rock 2: Gardens (click to change)');
    assert.equal(win2.findWidget('rockyShrubSlotPrimary_1').isVisible, false, 'tg15 (no primary flag) must hide Primary picker');
    assert.equal(win2.findWidget('rockyShrubSlotSecondary_1').isVisible, false, 'tg15 must hide Secondary picker even though sprite has 208..210 pixels');
    assert.equal(win2.findWidget('rockyShrubSlotTertiary_1').isVisible, false, 'tg15 must hide Tertiary picker');
    const gardensImgId = win2.findWidget('rockyShrubSlotButton_1').image;
    assert(h2.drawnImages.get(gardensImgId).ops.some(
        o => o.op === 'image' && o.srcId === 85008 && o.colour === undefined && o.secondaryColour === 30 && o.tertiaryColour === 18),
        'Non-recolorable Gardens (tg15) preview must pass BrightPink (30) + Yellow (18) identity maps instead of Colour::black (0)');
    fsPicker.findWidget('visualPickerItem_1').onClick(); // Unselect Gardens before next checks
    assert.equal(win2.findWidget('rockyShrubsCountLabel').text, 'Shrubs & Rocks: 1 / 5');

    // Switching to Tropical Beach closes the "Forest Shrubs & Rocks" picker and restores Beach trees + shrubs; Natural collapses to 442px
    assert(h2.ui.getWindow('rwb-visual-object-picker'));
    win2.findWidget('landscapingTypeDropdown').onChange(4); // Tropical Beach
    assert.equal(h2.ui.getWindow('rwb-visual-object-picker'), null, 'Switching to Tropical Beach must close open Forest popup');
    assert.equal(win2.height, 622);
    assert.equal(win2.findWidget('rockyTreesCountLabel').text, 'Trees: 5 / 5');
    assert.equal(win2.findWidget('rockyShrubsCountLabel').text, 'Shrubs & Rocks: 1 / 5');
    assertNoNonGroupOverlap(win2.widgets, 'River tab (Tropical Beach populated slots)');
    win2.findWidget('landscapingTypeDropdown').onChange(0); // Grassy
    assert.equal(win2.height, 622, 'Switching from Tropical Beach to Grassy must keep unified 596px River tab');
    assert.equal(win2.findWidget('rockyTreeSlotButton_0').isVisible, true);
    assert.equal(win2.findWidget('rockyTreeSlotPrimary_1').isVisible, false);

    // Rocky Shore UI: 596px height, 5 Trees + 5 Shrubs/Rocks + overall density + 1-5 weights + color + persistence (independent!)
    win2.findWidget('landscapingTypeDropdown').onChange(2); // Rocky Shore
    assert.equal(win2.height, 622, 'Rocky Shore must keep River tab at 596px');
    assert.equal(win2.findWidget('rockyTreesCountLabel').text, 'Trees: None');
    assert.equal(win2.findWidget('rockyShrubsCountLabel').text, 'Shrubs & Rocks: None');
    assert.equal(win2.findWidget('rockyTreeSlotDensity_0').isDisabled, true, 'Empty Rocky tree slot ratio must be disabled');
    assert.equal(win2.findWidget('rockyShrubSlotDensity_0').isDisabled, true, 'Empty Rocky shrub slot ratio must be disabled');
    win2.findWidget('rockyTreeSlotButton_0').onClick();
    const rtPicker = h2.ui.getWindow('rwb-visual-object-picker');
    assert(rtPicker && rtPicker.title === 'Rocky Shore Trees');
    rtPicker.findWidget('visualPickerItem_1').onClick(); // Oak Tree
    assert.equal(win2.findWidget('rockyTreesCountLabel').text, 'Trees: 1 / 5');
    assert.equal(win2.findWidget('rockyTreeSlotDensity_0').isDisabled, false);
    win2.findWidget('rockyTreeSlotDensity_0').onChange(4); // weight 5
    win2.findWidget('sceneryTreeDensityDropdown').onChange(2); // High
    assert.equal(h2.ctx.selectedRockyTrees[0].weight, 5);
    assert.equal(h2.ctx.sceneryStyleDensities.rocky.trees, 'high');
    win2.findWidget('rockyShrubSlotButton_0').onClick();
    const rsPicker = h2.ui.getWindow('rwb-visual-object-picker');
    assert(rsPicker && rsPicker.title === 'Rocky Shore Shrubs & Rocks', 'Clicking shrub slot switches picker to Shrubs & Rocks');
    rsPicker.findWidget('visualPickerItem_0').onClick(); // Bush
    h2.ui.getWindow('rwb-visual-object-picker').findWidget('visualPickerItem_2').onClick(); // Boulder (after Bush, Gardens)
    assert.equal(win2.findWidget('rockyShrubsCountLabel').text, 'Shrubs & Rocks: 2 / 5');
    assert.equal(win2.findWidget('rockyShrubSlotPrimary_0').isVisible, true);
    win2.findWidget('rockyShrubSlotPrimary_0').onChange(18);
    win2.findWidget('rockyShrubSlotDensity_1').onChange(0); // weight 1
    win2.findWidget('sceneryShrubDensityDropdown').onChange(0); // Low
    assertNoNonGroupOverlap(win2.widgets, 'River tab (Rocky Shore populated slots)');
    win2.findWidget('landscapingTypeDropdown').onChange(1); // Switch back to Forest before h3 check
    assert.equal(h2.ui.getWindow('rwb-visual-object-picker'), null, 'Switching away from Rocky Shore must close Shrubs & Rocks popup');

    // Reload persistence check in Forest mode: Forest, Tropical Beach, AND Rocky Shore all survive reload independently + Pool width default
    win2.findWidget('waterfallPoolWidthDropdown').onChange(2); // Wider (+2 tiles/side)
    const h3 = createHarness({ sharedStore });
    h3.menuItems['Water Wizard']();
    const win3 = h3.ui.getWindow('river-waterfall-builder');
    assert.equal(win3.height, 622);
    assert.equal(win3.findWidget('waterfallPoolWidthDropdown').selectedIndex, 2, 'Default Pool width must persist across reloads');
    assert.equal(win3.findWidget('rockyTreesCountLabel').text, 'Trees: 2 / 5');
    assert.equal(win3.findWidget('rockyShrubsCountLabel').text, 'Shrubs & Rocks: 1 / 5');
    assert.equal(win3.findWidget('sceneryTreeDensityDropdown').selectedIndex, 0, 'Forest Low tree density must persist');
    assert.equal(win3.findWidget('sceneryShrubDensityDropdown').selectedIndex, 2, 'Forest High shrub density must persist');
    assert.equal(win3.findWidget('rockyTreeSlotButton_0').tooltip, 'Tree 1: Oak Tree (click to change)');
    assert.equal(win3.findWidget('rockyTreeSlotPrimary_1').colour, 30);
    assert.equal(h3.ctx.selectedForestTrees[0].weight, 5);
    assert.equal(h3.ctx.selectedForestShrubs[0].weight, 1);
    assert.equal(h3.ctx.selectedTropicalTrees.length, 5);
    assert.equal(h3.ctx.selectedTropicalShrubs.length, 1);
    assert.equal(h3.ctx.sceneryStyleDensities.tropical.trees, 'high');
    assert.equal(h3.ctx.sceneryStyleDensities.tropical.shrubs, 'low');
    assert.equal(h3.ctx.selectedRockyTrees.length, 1);
    assert.equal(h3.ctx.selectedRockyTrees[0].weight, 5);
    assert.equal(h3.ctx.sceneryStyleDensities.rocky.trees, 'high');
    assert.equal(h3.ctx.sceneryStyleDensities.rocky.shrubs, 'low');
    assert.equal(h3.ctx.selectedRockyShrubs.length, 2);
    assert.equal(h3.ctx.selectedRockyShrubs[0].primaryColour, 18);
    assert.equal(h3.ctx.selectedRockyShrubs[1].weight, 1);

    h3.triggerMapChange();
    assert.equal(h3.allocatedImages.size, 0, 'map.change must free all cached preview allocations including tree slots');
}

// 8. Grassy style: unified 1-5 Trees & Shrubs/Rocks, independent persistence, untouched terrain surfaceStyle, and silent empty build
{
    const sharedStore = {};
    const h = createHarness({ sharedStore });
    h.menuItems['Water Wizard']();
    const win = h.ui.getWindow('river-waterfall-builder');
    assert.equal(win.findWidget('landscapingTypeDropdown').selectedIndex, 0);
    assert.equal(win.findWidget('rockyTreesCountLabel').text, 'Trees: None');
    assert.equal(win.findWidget('rockyShrubsCountLabel').text, 'Shrubs & Rocks: None');

    // Open Grassy Trees picker (woodland-first) & select Oak Tree + Shrubs & Rocks (Bush)
    win.findWidget('rockyTreeSlotButton_0').onClick();
    const gTreePicker = h.ui.getWindow('rwb-visual-object-picker');
    assert(gTreePicker && gTreePicker.title === 'Grassy Trees');
    assert.equal(gTreePicker.findWidget('visualPickerItem_1').tooltip, 'Oak Tree (click to select)');
    gTreePicker.findWidget('visualPickerItem_1').onClick();
    assert.equal(win.findWidget('rockyTreesCountLabel').text, 'Trees: 1 / 5');
    win.findWidget('rockyTreeSlotDensity_0').onChange(4); // weight 5
    win.findWidget('sceneryTreeDensityDropdown').onChange(2); // High

    win.findWidget('rockyShrubSlotButton_0').onClick();
    const gShrubPicker = h.ui.getWindow('rwb-visual-object-picker');
    assert(gShrubPicker && gShrubPicker.title === 'Grassy Shrubs & Rocks');
    gShrubPicker.findWidget('visualPickerItem_0').onClick(); // Bush
    assert.equal(win.findWidget('rockyShrubsCountLabel').text, 'Shrubs & Rocks: 1 / 5');
    win.findWidget('rockyShrubSlotPrimary_0').onChange(14);
    win.findWidget('rockyShrubSlotDensity_0').onChange(0); // weight 1
    win.findWidget('sceneryShrubDensityDropdown').onChange(0); // Low
    gShrubPicker.findWidget('tropicalTreePickerDone').onClick();

    // Reload persistence check for Grassy
    const hReload = createHarness({ sharedStore });
    hReload.menuItems['Water Wizard']();
    const winR = hReload.ui.getWindow('river-waterfall-builder');
    assert.equal(winR.findWidget('landscapingTypeDropdown').selectedIndex, 0);
    assert.equal(winR.findWidget('rockyTreesCountLabel').text, 'Trees: 1 / 5');
    assert.equal(winR.findWidget('rockyShrubsCountLabel').text, 'Shrubs & Rocks: 1 / 5');
    assert.equal(winR.findWidget('rockyTreeSlotDensity_0').selectedIndex, 4);
    assert.equal(winR.findWidget('sceneryTreeDensityDropdown').selectedIndex, 2);
    assert.equal(winR.findWidget('sceneryShrubDensityDropdown').selectedIndex, 0);
    assert.equal(hReload.ctx.selectedGrassyShrubs[0].primaryColour, 14);
    assert.equal(hReload.ctx.selectedForestTrees.length, 0, 'Grassy selections stay independent from Forest');

    // Edge collection leaves terrain surfaceStyle untouched and places scenery on Edge halo; 0 trees + 0 shrubs skips silently with NO popup error
    const grid = {};
    for (let x = 4; x <= 28; x++) {
        for (let y = 4; y <= 24; y++) {
            grid[x + ',' + y] = { type: 'surface', surfaceStyle: 0, baseHeight: 14, slope: 0, waterHeight: 0, edgeStyle: 0, hasOwnership: true };
        }
    }
    const gBed = [], gBank = [];
    for (let x = 8; x <= 22; x++) {
        grid[x + ',10'].waterHeight = 16;
        gBed.push({ x, y: 10 });
        gBank.push({ x, y: 9 }, { x, y: 11 });
    }
    const placedActions = [];
    const errorPopups = [];
    hReload.ctx.getSurface = (x, y) => grid[x + ',' + y] || null;
    hReload.ctx.map.getTile = (x, y) => grid[x + ',' + y] ? { numElements: 1, elements: [grid[x + ',' + y]], getElement(i) { return this.elements[i]; } } : null;
    hReload.ctx.context.queryAction = (act, args, cb) => cb({ error: 0 });
    hReload.ctx.context.executeAction = (act, args, cb) => {
        if (act === 'smallsceneryplace') placedActions.push(args);
        cb({ error: 0 });
    };
    hReload.ctx.ui.showError = (t, m) => errorPopups.push([t, m]);

    hReload.ctx.landscapingWidth = 3;
    const edgeRes = hReload.ctx.riverCollectGrassyEdgeV09153(gBed, gBank, false);
    assert(edgeRes.edgeCount > 0, 'Grassy Edge collection must record outer Edge halo tiles');
    const flushRes = hReload.ctx.riverFlushGrassySceneryV09153('test');
    assert.notEqual(flushRes, 'no_scenery');
    assert(placedActions.length > 0, 'Grassy with selected trees & shrubs must place Edge scenery');
    assert.equal(errorPopups.length, 0);
    for (const k of Object.keys(grid)) {
        assert.equal(grid[k].surfaceStyle, 0, 'Grassy must NOT repaint any terrain surfaceStyle');
    }

    // Clear Grassy trees + shrubs -> empty plain Grassy build skips silently with ZERO error popups
    hReload.ctx.selectedGrassyTrees = [];
    hReload.ctx.selectedGrassyShrubs = [];
    hReload.ctx.riverCollectGrassyEdgeV09153(gBed, gBank, false);
    const silentRes = hReload.ctx.riverFlushGrassySceneryV09153('test-empty');
    assert.equal(silentRes, 'empty_silent', 'Plain Grassy (0 trees + 0 shrubs) must return empty_silent');
    assert.equal(errorPopups.length, 0, 'Plain Grassy (0 trees + 0 shrubs) must NOT show an error popup');
}

console.log('PASS: OpenRCT2-native tabbed UI, colour picker auto-hide, spinners, visual Wall/Path/Fence/Furniture/Tree pickers, Grassy dual scenery, pagination, and auto-save persistence verified');
