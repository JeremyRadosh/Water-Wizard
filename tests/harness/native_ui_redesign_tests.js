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
        { index: 3, identifier: 'rct2.scenery_wall.wallwf32' },
        { index: 7, identifier: 'fidwell.v1.scenery_wall.wallwf32' }
    ];
    const terrainEdges = (opts && opts.terrainEdges) || [
        { index: 0, identifier: 'rct2.terrain_edge.rock', name: 'Rock', baseImageId: 40001 },
        { index: 1, identifier: 'rct2.terrain_edge.wood_red', name: 'Wood (Red)', baseImageId: 40002 },
        { index: 2, identifier: 'rct1.terrain_edge.brick', name: 'Brick', baseImageId: 40003 },
        { index: 3, identifier: 'rct1ll.terrain_edge.stone_grey', name: 'Stone (Grey)', baseImageId: 40004 },
        { index: 4, identifier: 'official.terrain_edge.void', name: 'Void', baseImageId: 40005 }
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

    const ui = {
        tileSelection: { range: null, tiles: [] },
        get tool() { return activeTool; },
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
    assert.equal(win.height, 386);
    assert.equal(win.tabs.length, 2);
    assert.equal(win.tabs[0].image, 'water');
    assert.deepEqual(JSON.parse(JSON.stringify(win.tabs[1].image)), { frameBase: 5367, frameCount: 8, frameDuration: 4 });
    assert.equal(win.tabIndex, 0);

    // Three flat 1-level groupboxes on River tab (no blank outer wrapper or blank totals box)
    const groups = win.widgets.filter(w => w.type === 'groupbox');
    assert.deepEqual(groups.map(g => g.text), ['River Dimensions', 'Landscaping & Waterfalls', 'Build Waterway']);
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
    for (const name of ['riverWidthSpinner', 'riverDepthSpinner', 'waterLevelSpinner', 'landscapingWidthSpinner']) {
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

    // Style defaults to None -> Edge & Density controls must be disabled/grayed out
    assert.equal(win.findWidget('landscapingTypeDropdown').selectedIndex, 0);
    assert.equal(win.findWidget('landscapingWidthLabel').isDisabled, true, 'Edge label disabled when Style is None');
    assert.equal(win.findWidget('landscapingWidthSpinner').isDisabled, true, 'Edge spinner disabled when Style is None');
    assert.equal(win.findWidget('landscapingDensityLabel').isDisabled, true, 'Density label disabled when Style is None');
    assert.equal(win.findWidget('landscapingDensityDropdown').isDisabled, true, 'Density dropdown disabled when Style is None');
    assert.equal(win.findWidget('landscapingDensityDropdown').selectedIndex, 1, 'Density defaults to Medium');
    assert.equal(win.findWidget('landscapingTotalLabel').text, 'Edge: off');

    // Increment width (4 -> 5), switch Style to Forest -> Edge & Density enable & footprint includes Edge
    win.findWidget('riverWidthSpinner').onIncrement();
    assert.equal(win.findWidget('riverWidthSpinner').text, '5');
    assert.equal(win.findWidget('totalWidthLabel').text, 'Footprint: 9 tiles wide');
    assert.equal(win.findWidget('landscapingTotalLabel').text, 'Edge: off');

    win.findWidget('landscapingTypeDropdown').onChange(1); // Forest
    assert.equal(win.findWidget('landscapingWidthLabel').isDisabled, false, 'Edge label enabled when Style is Forest');
    assert.equal(win.findWidget('landscapingWidthSpinner').isDisabled, false, 'Edge spinner enabled when Style is Forest');
    assert.equal(win.findWidget('landscapingDensityLabel').isDisabled, false, 'Density label enabled when Style!=None & Edge>0');
    assert.equal(win.findWidget('landscapingDensityDropdown').isDisabled, false, 'Density dropdown enabled when Style!=None & Edge>0');
    assert.equal(win.findWidget('landscapingTotalLabel').text, 'With edge: 15 tiles');

    win.findWidget('landscapingDensityDropdown').onChange(2); // High
    assert.equal(win.findWidget('landscapingDensityDropdown').selectedIndex, 2);

    win.findWidget('waterfallColourPicker').onChange(9);
    assert.equal(h.ctx.WATERFALL_WALL_PRIMARY_COLOUR, 9);
    assert.equal(h.ctx.WATERFALL_WALL_SECONDARY_COLOUR, 9);

    const savedAuto = sharedStore['OpenAI.RiverWaterfallBuilder.UserPreferences.v1'];
    assert(savedAuto, 'Auto-save must persist preferences immediately');
    assert.equal(savedAuto.riverWidth, 5);
    assert.equal(savedAuto.waterfallColour, 9);
    assert.equal(savedAuto.autoSaveSettings, true);
    assert.equal(savedAuto.landscapingOptions.lushVegetation, true);
    assert.equal(savedAuto.landscapingDensity, 'high');

    // Switching Style back to None disables Edge & Density again without erasing stored values
    win.findWidget('landscapingTypeDropdown').onChange(0); // None
    assert.equal(win.findWidget('landscapingWidthSpinner').isDisabled, true);
    assert.equal(win.findWidget('landscapingDensityDropdown').isDisabled, true);
    assert.equal(win.findWidget('landscapingTotalLabel').text, 'Edge: off');
    win.findWidget('landscapingTypeDropdown').onChange(1); // Back to Forest for Edge=0 test below
    assert.equal(win.findWidget('landscapingWidthSpinner').isDisabled, false);
    assert.equal(win.findWidget('landscapingDensityDropdown').isDisabled, false);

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
    assert.equal(win.findWidget('landscapingDensityDropdown').isDisabled, true, 'Density disables when Edge drops to 0');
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

// 4. Pathways & Walls replaces Density with clickable Visual Swatch Button + Swatch Grid Popup
{
    const sharedStore = {};
    const h = createHarness({ sharedStore });
    h.menuItems['Water Wizard']();
    const win = h.ui.getWindow('river-waterfall-builder');

    // Initially Style=None -> Density is visible, Wall style swatch & label are hidden
    assert.equal(win.findWidget('landscapingDensityLabel').isVisible, true);
    assert.equal(win.findWidget('landscapingDensityDropdown').isVisible, true);
    assert.equal(win.findWidget('canalWallStyleLabel').isVisible, false);
    assert.equal(win.findWidget('canalWallStyleButton').isVisible, false);
    assert.equal(win.findWidget('canalWallStyleNameLabel').isVisible, false);

    // Switch Bank to Riverwalk -> auto-selects Pathways and Walls -> Density hides, Wall swatch shows
    win.findWidget('riverBankTypeDropdown').onChange(1); // Riverwalk
    assert.equal(win.findWidget('landscapingTypeDropdown').selectedIndex, 3, 'Riverwalk must auto-select Pathways and Walls');
    assert.equal(win.findWidget('landscapingDensityLabel').isVisible, false, 'Density label must hide for Pathways and Walls');
    assert.equal(win.findWidget('landscapingDensityDropdown').isVisible, false, 'Density dropdown must hide for Pathways and Walls');
    assert.equal(win.findWidget('canalWallStyleLabel').isVisible, true, 'Wall style label must show');
    const wallBtn = win.findWidget('canalWallStyleButton');
    const wallName = win.findWidget('canalWallStyleNameLabel');
    assert.equal(wallBtn.isVisible, true, 'Visual wall swatch button must show');
    assert.equal(wallBtn.isDisabled, false, 'Visual wall swatch button must be enabled');
    assert.equal(wallBtn.width, 47, 'Swatch button must use OpenRCT2 47px land-edge width');
    assert.equal(wallBtn.height, 36, 'Swatch button must use OpenRCT2 36px land-edge height');
    assert.equal(wallBtn.image, 40003, 'Default swatch image must be Brick baseImageId (40003)');
    assert.equal(wallName.isVisible, true);
    assert.equal(wallName.text, 'Brick');
    assertNoNonGroupOverlap(win.widgets, 'River tab (Pathways & Walls visual swatch mode)');

    // Wall style swatch stays enabled even when Edge is reduced to 0
    win.findWidget('landscapingWidthSpinner').onDecrement();
    win.findWidget('landscapingWidthSpinner').onDecrement();
    win.findWidget('landscapingWidthSpinner').onDecrement();
    assert.equal(win.findWidget('landscapingWidthSpinner').text, '0');
    assert.equal(win.findWidget('canalWallStyleButton').isDisabled, false, 'Wall swatch stays enabled when Edge=0');

    // Clicking the swatch opens the reusable Visual Grid Popup with 4 loaded non-Void wall icons
    wallBtn.onClick();
    const pickerWin = h.ui.getWindow('rwb-visual-object-picker');
    assert(pickerWin, 'Clicking wall swatch button must open visual swatch grid popup');
    assert.equal(pickerWin.title, 'Canal Wall Style');
    const itemBtns = pickerWin.widgets.filter(w => w.type === 'button');
    assert.equal(itemBtns.length, 4, 'Popup must show all 4 loaded non-Void wall swatches (excluding Void)');
    assert.deepEqual(Array.from(itemBtns, b => b.image), [40001, 40002, 40003, 40004], 'Popup swatches must render real baseImageId sprites');
    assert.deepEqual(Array.from(itemBtns, b => b.tooltip), ['Rock', 'Wood (Red)', 'Brick', 'Stone (Grey)']);
    assert.equal(itemBtns[2].isPressed, true, 'Currently active Brick swatch must appear pressed');
    assertNoNonGroupOverlap(pickerWin.widgets, 'Visual Swatch Picker popup');

    // Clicking Stone (Grey) swatch (index 3) selects it, updates main swatch + label, persists, and closes popup
    itemBtns[3].onClick();
    assert.equal(h.ui.getWindow('rwb-visual-object-picker'), null, 'Selecting a swatch must close the popup');
    assert.equal(win.findWidget('canalWallStyleButton').image, 40004, 'Main swatch image must update live to Stone (Grey)');
    assert.equal(win.findWidget('canalWallStyleNameLabel').text, 'Stone (Grey)', 'Main label must update live to Stone (Grey)');
    assert.equal(sharedStore['OpenAI.RiverWaterfallBuilder.UserPreferences.v1'].canalWallEdgeId,
        'rct1ll.terrain_edge.stone_grey');

    // Toggle check: opening and clicking swatch button a second time closes the popup cleanly
    win.findWidget('canalWallStyleButton').onClick();
    assert(h.ui.getWindow('rwb-visual-object-picker'), 'Popup opens on click');
    win.findWidget('canalWallStyleButton').onClick();
    assert.equal(h.ui.getWindow('rwb-visual-object-picker'), null, 'Second click toggles popup closed');

    // Reload persistence check
    const hReload = createHarness({ sharedStore });
    hReload.menuItems['Water Wizard']();
    const winReload = hReload.ui.getWindow('river-waterfall-builder');
    assert.equal(winReload.findWidget('canalWallStyleButton').isVisible, true);
    assert.equal(winReload.findWidget('canalWallStyleButton').image, 40004, 'Persisted Stone (Grey) sprite must reload');
    assert.equal(winReload.findWidget('canalWallStyleNameLabel').text, 'Stone (Grey)');
    assert.equal(winReload.findWidget('landscapingDensityDropdown').isVisible, false);

    // Switching Style away from Pathways & Walls closes any open visual picker and restores Density
    winReload.findWidget('canalWallStyleButton').onClick();
    assert(hReload.ui.getWindow('rwb-visual-object-picker'));
    winReload.findWidget('landscapingTypeDropdown').onChange(1); // Forest
    assert.equal(hReload.ui.getWindow('rwb-visual-object-picker'), null, 'Leaving Pathways & Walls must close visual picker');
    assert.equal(winReload.findWidget('canalWallStyleLabel').isVisible, false);
    assert.equal(winReload.findWidget('canalWallStyleButton').isVisible, false);
    assert.equal(winReload.findWidget('canalWallStyleNameLabel').isVisible, false);
    assert.equal(winReload.findWidget('landscapingDensityLabel').isVisible, true);
    assert.equal(winReload.findWidget('landscapingDensityDropdown').isVisible, true);
}

console.log('PASS: OpenRCT2-native tabbed UI, colour picker auto-hide, spinners, visual wall style picker, and auto-save persistence verified');
