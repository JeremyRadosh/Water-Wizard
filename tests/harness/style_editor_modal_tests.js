// Regression tests for Modal Edit Style popup, pre-populated built-ins, legacy migration,
// custom Save As / rename / delete fallback, and cross-park missing object notices (Issue #138).
'use strict';

const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const pluginPath = process.argv[2] || path.join(__dirname, '../../src/water-wizard.js');
const source = fs.readFileSync(pluginPath, 'utf8');

function createHarness(opts) {
    const sharedStore = (opts && opts.sharedStore) || {};
    const uiErrors = [];
    const walls = (opts && opts.walls) || [
        { index: 3, identifier: 'rct2.scenery_wall.wallwf32', name: 'Waterfall', baseImageId: 60001 },
        { index: 7, identifier: 'fidwell.v1.scenery_wall.wallwf32', name: 'Waterfall (Colorable)', baseImageId: 60002 },
        { index: 8, identifier: 'rct2.scenery_wall.wallwdps', name: 'Wooden Post Fence', baseImageId: 60011 },
        { index: 9, identifier: 'rct2.scenery_wall.wallbb8', name: 'Brick Wall 2', baseImageId: 60012 }
    ];
    const terrainEdges = (opts && opts.terrainEdges) || [
        { index: 0, identifier: 'rct2.terrain_edge.rock', name: 'Rock', baseImageId: 40001 },
        { index: 1, identifier: 'rct1.terrain_edge.brick', name: 'Brick', baseImageId: 40003 },
        { index: 2, identifier: 'rct1ll.terrain_edge.stone_grey', name: 'Stone (Grey)', baseImageId: 40004 },
        { index: 3, identifier: 'rct1.terrain_edge.iron', name: 'Iron', baseImageId: 40006 }
    ];
    const footpathSurfaces = (opts && opts.footpathSurfaces) || [
        { index: 0, identifier: 'rct1.footpath_surface.tarmac', name: 'Tarmac', flags: 0, baseImageId: 50001 },
        { index: 1, identifier: 'rct2.footpath_surface.crazy_paving', name: 'Crazy Paving', flags: 0, baseImageId: 50002 },
        { index: 2, identifier: 'rct2.footpath_surface.dirt', name: 'Dirt', flags: 0, baseImageId: 50003 }
    ];
    const footpathAdditions = (opts && opts.footpathAdditions) || [
        { index: 0, identifier: 'rct2.footpath_item.litter1', name: 'Litter Bin', baseImageId: 80001 },
        { index: 1, identifier: 'rct2.footpath_item.lamp1', name: 'Lamp', baseImageId: 80003 },
        { index: 2, identifier: 'rct2.footpath_item.bench1', name: 'Bench', baseImageId: 80005 }
    ];
    const smallScenery = (opts && Object.prototype.hasOwnProperty.call(opts, 'smallScenery'))
        ? opts.smallScenery
        : [
            { index: 0, identifier: 'rct2.scenery_small.tco', name: 'Oak Tree', flags: (1 << 28) | 1, baseImageId: 85004 },
            { index: 1, identifier: 'rct2.scenery_small.tcl', name: 'Larch', flags: (1 << 28) | 1, baseImageId: 85005 },
            { index: 2, identifier: 'rct2.scenery_small.tsh0', name: 'Bush', flags: 1 << 10, baseImageId: 85006 },
            { index: 3, identifier: 'rct2.scenery_small.tpm', name: 'Stock Palm', flags: (1 << 28) | 1, baseImageId: 85007 },
            { index: 4, identifier: 'custom.scenery_small.park_a_tree', name: 'Park A Exclusive Tree', flags: (1 << 28) | 1, baseImageId: 85008 }
        ];

    const windows = new Map();
    const menuItems = {};
    let nextAlloc = 1000;

    function wrapWidgets(winRef, raw) {
        return raw.map(w => {
            const copy = Object.assign({ isVisible: true, isDisabled: false }, w);
            if (copy.type === 'spinner' && !Object.prototype.hasOwnProperty.call(copy, 'text')) {
                copy.text = String(copy.value || 0);
            }
            if (copy.type === 'textbox' && typeof copy.onChange === 'function') {
                const origChange = copy.onChange;
                copy.setText = (v) => { copy.text = v; origChange(v); };
            }
            return copy;
        });
    }

    function createWindow(desc) {
        let activeTab = desc.tabIndex || 0;
        let activeWidgets = [];
        const win = {
            classification: desc.classification,
            title: desc.title,
            width: desc.width,
            height: desc.height,
            get tabIndex() { return activeTab; },
            set tabIndex(v) {
                activeTab = v;
                if (typeof desc.onTabChange === 'function') desc.onTabChange.call(win);
            },
            get widgets() { return activeWidgets; },
            set widgets(next) { activeWidgets = wrapWidgets(win, next || []); },
            findWidget(name) { return activeWidgets.find(w => w.name === name) || null; },
            close() {
                if (windows.get(desc.classification) === win) {
                    windows.delete(desc.classification);
                }
                if (typeof desc.onClose === 'function') desc.onClose();
            }
        };
        if (desc.tabs && desc.tabs[activeTab]) {
            win.widgets = desc.tabs[activeTab].widgets;
        } else {
            win.widgets = desc.widgets;
        }
        windows.set(desc.classification, win);
        return win;
    }

    const ui = {
        width: 1280,
        height: 800,
        mainViewport: { visibilityFlags: 0 },
        imageManager: {
            allocate(c) { const s = nextAlloc; nextAlloc += c; return { start: s, count: c }; },
            free() {},
            getPixelData() { return { type: 'raw', width: 1, height: 1, data: new Uint8Array([120]) }; },
            draw(id, size, cb) {
                cb({
                    width: size.width, height: size.height, fill: 0,
                    clear() {}, measureText(t) { return { width: String(t).length * 6, height: 10 }; },
                    getImage(srcId) { return { id: srcId, width: 32, height: 24, offset: { x: -16, y: -20 } }; },
                    text() {}, image() {}
                });
            }
        },
        getWindow(cls) { return windows.get(cls) || null; },
        openWindow(desc) { return createWindow(desc); },
        registerMenuItem(name, cb) { menuItems[name] = cb; },
        showError(t, m) { uiErrors.push({ t, m }); }
    };

    const sandbox = {
        ui,
        context: {
            sharedStorage: {
                get(k) { return Object.prototype.hasOwnProperty.call(sharedStore, k) ? sharedStore[k] : undefined; },
                set(k, v) { sharedStore[k] = JSON.parse(JSON.stringify(v)); }
            },
            subscribe() { return { dispose() {} }; },
            setInterval() { return 1; }, clearInterval() {},
            setTimeout(fn) { fn(); return 1; }, clearTimeout() {}
        },
        map: {
            size: { x: 64, y: 64 },
            getTile() {
                return {
                    numElements: 1,
                    elements: [{ type: 'surface', baseHeight: 14, slope: 0, waterHeight: 0, hasOwnership: true }],
                    getElement(i) { return this.elements[i]; }
                };
            }
        },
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
        registerPlugin(meta) { sandbox.__registered = meta; }
    };
    sandbox.globalThis = sandbox;
    const ctx = vm.createContext(sandbox);
    new vm.Script(source, { filename: pluginPath }).runInContext(ctx, { timeout: 10000 });
    sandbox.__registered.main();
    return { ctx, ui, sharedStore, menuItems, uiErrors };
}

// 1. Pre-populated built-in defaults + Legacy format: 1 plugin.store.json migration
{
    const legacyStore = {
        'OpenAI.RiverWaterfallBuilder.UserPreferences.v1': {
            format: 1,
            riverWidth: 5,
            landscapingWidth: 4,
            selectedBankType: 'rocky_shore',
            landscapingOptions: { rockyShore: true, lushVegetation: false, pathwaysWalls: false, sandyShore: false, cliffs: false },
            canalWallEdgeId: 'rct1.terrain_edge.brick',
            riverwalkStraightenMode: 'low',
            selectedRockyTrees: [{ id: 'rct2.scenery_small.tco', primaryColour: 7, secondaryColour: 24, tertiaryColour: 24, weight: 5 }],
            selectedRockyShrubs: [{ id: 'rct2.scenery_small.tsh0', primaryColour: 12, secondaryColour: 24, tertiaryColour: 24, weight: 4 }],
            sceneryStyleDensities: {
                grassy: { trees: 'low', shrubs: 'low' },
                forest: { trees: 'high', shrubs: 'medium' },
                rocky: { trees: 'medium', shrubs: 'low' },
                tropical: { trees: 'medium', shrubs: 'medium' }
            },
            autoSaveSettings: true
        }
    };
    const h = createHarness({ sharedStore: legacyStore });
    h.menuItems['Water Wizard']();
    const win = h.ui.getWindow('river-waterfall-builder');
    assert.equal(win.height, 450);
    assert.deepEqual(Array.from(win.findWidget('landscapingTypeDropdown').items),
        ['-none-', 'Forest', 'Grassy', 'Riverwalk', 'Rocky Shore', 'Tropical Beach']);
    assert.equal(win.findWidget('landscapingTypeDropdown').selectedIndex, 4, 'Legacy rocky_shore must migrate activeStyleId to rocky');
    assert.equal(win.findWidget('deleteStyleButton').isDisabled, true, 'Built-in Rocky Shore cannot be deleted');
    assert.equal(h.ctx.landscapingWidth, 4, 'Legacy edge width must migrate onto active rocky style');
    assert.equal(h.ctx.selectedRockyTrees[0].id, 'rct2.scenery_small.tco');

    // Switch to Riverwalk -> verifies migrated legacy brick wall & straighten mode
    win.findWidget('landscapingTypeDropdown').onChange(3);
    assert.equal(h.ctx.riverGetActiveStyleV09163().canalWallEdgeId, 'rct1.terrain_edge.brick');
    assert.equal(h.ctx.riverwalkStraightenMode, 'low');
}

// 2. Modal locking, Cancel / [X] / Tab-switch / Main-close draft isolation, and Reset Default
{
    const sharedStore = {};
    const h = createHarness({ sharedStore });
    h.menuItems['Water Wizard']();
    const win = h.ui.getWindow('river-waterfall-builder');

    assert.equal(win.findWidget('landscapingTotalLabel').text, 'With edge: 12 tiles');
    win.findWidget('editStyleButton').onClick();
    const ed = h.ui.getWindow('rwb-style-editor');
    assert(ed, 'Edit Style modal opens');
    assert.equal(ed.findWidget('styleEditorNameBox').isDisabled, true, 'Built-in style name is locked');
    assert.equal(ed.findWidget('styleEditorResetButton').isDisabled, true, 'Unmodified built-in starts with Reset Default disabled');

    // Main-window controls are disabled while Edit Style modal is open
    for (const wName of [
        'riverWidthSpinner', 'riverDepthSpinner', 'waterLevelSpinner',
        'landscapingTypeDropdown', 'editStyleButton', 'deleteStyleButton',
        'waterfallNaturalizeDropdown', 'waterfallPoolWidthDropdown',
        'selectPathButton', 'generateButton', 'autoSaveSettingsCheckbox'
    ]) {
        assert.equal(win.findWidget(wName).isDisabled, true, wName + ' must disable while Edit Style modal is open');
    }

    // Mutate draft Edge (2 -> 5) and Cancel -> must revert completely and unlock main window
    for (let i = 0; i < 3; i++) ed.findWidget('landscapingWidthSpinner').onIncrement();
    assert.equal(ed.findWidget('landscapingWidthSpinner').text, '5');
    assert.equal(ed.findWidget('styleEditorResetButton').isDisabled, false, 'Modified built-in enables Reset Default');
    ed.findWidget('styleEditorCancelButton').onClick();
    assert.equal(h.ui.getWindow('rwb-style-editor'), null);
    assert.equal(h.ctx.landscapingWidth, 2, 'Cancel must restore Edge back to 2');
    assert.equal(win.findWidget('landscapingTotalLabel').text, 'With edge: 12 tiles');
    assert.equal(win.findWidget('editStyleButton').isDisabled, false, 'Main window must unlock after Cancel');

    // Mutate draft and simulate [X] close -> must revert cleanly
    win.findWidget('editStyleButton').onClick();
    h.ui.getWindow('rwb-style-editor').findWidget('landscapingWidthSpinner').onIncrement();
    h.ui.getWindow('rwb-style-editor').close();
    assert.equal(h.ctx.landscapingWidth, 2, '[X] close must revert unsaved Edge edit');
    assert.equal(win.findWidget('landscapingTypeDropdown').isDisabled, false);

    // Mutate draft and switch to Info tab -> auto-closes modal & reverts draft
    win.findWidget('editStyleButton').onClick();
    h.ui.getWindow('rwb-style-editor').findWidget('landscapingWidthSpinner').onIncrement();
    win.tabIndex = 1;
    assert.equal(h.ui.getWindow('rwb-style-editor'), null, 'Switching to Info tab must close Edit Style modal');
    win.tabIndex = 0;
    assert.equal(h.ctx.landscapingWidth, 2, 'Tab switch close must revert unsaved draft');

    // Mutate draft and Save, then reopen & click Reset Default
    win.findWidget('editStyleButton').onClick();
    const edSave = h.ui.getWindow('rwb-style-editor');
    edSave.findWidget('landscapingWidthSpinner').onIncrement(); // 2 -> 3
    edSave.findWidget('styleEditorSaveButton').onClick();
    assert.equal(win.findWidget('landscapingTotalLabel').text, 'With edge: 14 tiles');

    win.findWidget('editStyleButton').onClick();
    const edReset = h.ui.getWindow('rwb-style-editor');
    assert.equal(edReset.findWidget('styleEditorResetButton').isDisabled, false);
    edReset.findWidget('styleEditorResetButton').onClick();
    assert.equal(edReset.findWidget('landscapingWidthSpinner').text, '2', 'Reset Default restores Edge to factory 2');
    assert.equal(edReset.findWidget('styleEditorResetButton').isDisabled, true);
    edReset.findWidget('styleEditorSaveButton').onClick();
    assert.equal(win.findWidget('landscapingTotalLabel').text, 'With edge: 12 tiles');
}

// 3. Save As... validation, alphabetical sorting, Auto-save OFF isolation, inline custom rename, & Delete fallback chain
{
    const sharedStore = {};
    const h = createHarness({ sharedStore });
    h.menuItems['Water Wizard']();
    const win = h.ui.getWindow('river-waterfall-builder');

    // Select Riverwalk (index 3), tweak Edge=3 inside Edit Style, click Save As...
    win.findWidget('landscapingTypeDropdown').onChange(3);
    win.findWidget('editStyleButton').onClick();
    const edRw = h.ui.getWindow('rwb-style-editor');
    edRw.findWidget('landscapingWidthSpinner').onIncrement(); // 2 -> 3
    edRw.findWidget('riverwalkStraightenDropdown').onChange(2); // Low
    edRw.findWidget('styleEditorSaveAsButton').onClick();

    const saveAsWin = h.ui.getWindow('rwb-style-save-as');
    assert(saveAsWin, 'Save As... popup opens');

    // Reject blank name & duplicate existing style name
    saveAsWin.findWidget('saveAsNameBox').setText('   ');
    saveAsWin.findWidget('saveAsConfirmButton').onClick();
    assert(h.ui.getWindow('rwb-style-save-as'), 'Blank name must be rejected inline');
    assert(saveAsWin.findWidget('saveAsErrorLabel').text.length > 0);

    saveAsWin.findWidget('saveAsNameBox').setText('  forest ');
    saveAsWin.findWidget('saveAsConfirmButton').onClick();
    assert(h.ui.getWindow('rwb-style-save-as'), 'Duplicate case-insensitive name must be rejected inline');
    assert(saveAsWin.findWidget('saveAsErrorLabel').text.toLowerCase().includes('already in use'));

    // Valid name trims whitespace, inserts alphabetically right after -none-, closes Save As + Edit Style immediately, leaves built-in Riverwalk untouched
    saveAsWin.findWidget('saveAsNameBox').setText('  Alpha Canal  ');
    saveAsWin.findWidget('saveAsConfirmButton').onClick();
    assert.equal(h.ui.getWindow('rwb-style-save-as'), null, 'Save As popup closes immediately');
    assert.equal(h.ui.getWindow('rwb-style-editor'), null, 'Edit Style popup closes immediately on Save As');
    assert.deepEqual(Array.from(win.findWidget('landscapingTypeDropdown').items),
        ['-none-', 'Alpha Canal', 'Forest', 'Grassy', 'Riverwalk', 'Rocky Shore', 'Tropical Beach']);
    assert.equal(win.findWidget('landscapingTypeDropdown').selectedIndex, 1, 'New custom style becomes active at index 1');
    assert.equal(win.findWidget('deleteStyleButton').isDisabled, false, 'Custom style enables trash Delete button');
    assert.equal(win.findWidget('landscapingTotalLabel').text, 'With edge: 10 tiles');

    // Verify original built-in Riverwalk was NOT overwritten
    win.findWidget('landscapingTypeDropdown').onChange(4); // Riverwalk
    assert.equal(h.ctx.landscapingWidth, 2, 'Built-in Riverwalk Edge stays untouched at 2');
    assert.equal(h.ctx.riverwalkStraightenMode, 'strong');
    win.findWidget('landscapingTypeDropdown').onChange(1); // Back to Alpha Canal

    // Turn Auto-save OFF, tweak riverWidth (4 -> 5), and create "Zeta Canal" via Save As -> riverWidth 4 stays intact!
    win.findWidget('autoSaveSettingsCheckbox').onChange(false);
    win.findWidget('riverWidthSpinner').onIncrement(); // 5 (unsaved!)
    assert.equal(sharedStore['OpenAI.RiverWaterfallBuilder.UserPreferences.v1'].riverWidth, 4);

    win.findWidget('editStyleButton').onClick();
    h.ui.getWindow('rwb-style-editor').findWidget('styleEditorSaveAsButton').onClick();
    const saveAs2 = h.ui.getWindow('rwb-style-save-as');
    saveAs2.findWidget('saveAsNameBox').setText('Beta Canal');
    saveAs2.findWidget('saveAsConfirmButton').onClick();
    assert.equal(sharedStore['OpenAI.RiverWaterfallBuilder.UserPreferences.v1'].riverWidth, 4,
        'Save As with Auto-save OFF must NOT leak unsaved riverWidth tweak');

    // Rename "Beta Canal" -> reject duplicate "Alpha Canal", accept "  Zeta Canal "
    win.findWidget('editStyleButton').onClick();
    const edCustom = h.ui.getWindow('rwb-style-editor');
    assert.equal(edCustom.findWidget('styleEditorNameBox').isDisabled, false, 'Custom style Name textbox is editable');
    assert.equal(edCustom.findWidget('styleEditorResetButton').isVisible, false, 'Custom style hides Reset Default');
    edCustom.findWidget('styleEditorNameBox').setText('Alpha Canal');
    edCustom.findWidget('styleEditorSaveButton').onClick();
    assert(h.ui.getWindow('rwb-style-editor'), 'Duplicate rename must keep Edit Style open with inline error');
    assert(edCustom.findWidget('styleEditorErrorLabel').text.length > 0);

    edCustom.findWidget('styleEditorNameBox').setText('  Zeta Canal ');
    edCustom.findWidget('styleEditorSaveButton').onClick();
    assert.equal(h.ui.getWindow('rwb-style-editor'), null);
    assert.deepEqual(Array.from(win.findWidget('landscapingTypeDropdown').items),
        ['-none-', 'Alpha Canal', 'Forest', 'Grassy', 'Riverwalk', 'Rocky Shore', 'Tropical Beach', 'Zeta Canal']);

    // Delete "Alpha Canal" -> Cancel keeps it, Confirm deletes & switches back to Riverwalk
    win.findWidget('landscapingTypeDropdown').onChange(1); // Alpha Canal
    win.findWidget('deleteStyleButton').onClick();
    const confirm1 = h.ui.getWindow('rwb-confirm-dialog');
    assert(confirm1 && confirm1.title === 'Delete Style');
    confirm1.findWidget('confirmCancelButton').onClick();
    assert.equal(win.findWidget('landscapingTypeDropdown').items[1], 'Alpha Canal', 'Canceling Delete preserves style');

    win.findWidget('deleteStyleButton').onClick();
    h.ui.getWindow('rwb-confirm-dialog').findWidget('confirmYesButton').onClick();
    assert.deepEqual(Array.from(win.findWidget('landscapingTypeDropdown').items),
        ['-none-', 'Forest', 'Grassy', 'Riverwalk', 'Rocky Shore', 'Tropical Beach', 'Zeta Canal']);
    assert.equal(win.findWidget('landscapingTypeDropdown').selectedIndex, 3,
        'Deleting Alpha Canal (copied from Riverwalk) must fall back to Riverwalk');

    // Now delete "Zeta Canal" (reparented to Riverwalk) & also check fallback to Grassy when copiedFromId is missing
    win.findWidget('landscapingTypeDropdown').onChange(6); // Zeta Canal
    win.findWidget('deleteStyleButton').onClick();
    h.ui.getWindow('rwb-confirm-dialog').findWidget('confirmYesButton').onClick();
    assert.equal(win.findWidget('landscapingTypeDropdown').selectedIndex, 3, 'Zeta Canal fallback follows reparented Riverwalk');

    // Re-enable Auto-save, then select -none-: forces Edge=0, blocks Edit Style/Delete, preserves Grassy trees, and persists across reload
    win.findWidget('autoSaveSettingsCheckbox').onChange(true);
    win.findWidget('landscapingTypeDropdown').onChange(0); // -none-
    assert.equal(win.findWidget('landscapingTypeDropdown').items[0], '-none-');
    assert.equal(h.ctx.landscapingWidth, 0, '-none- forces Edge=0');
    assert.equal(win.findWidget('editStyleButton').isDisabled, true, '-none- disables Edit Style');
    assert.equal(win.findWidget('deleteStyleButton').isDisabled, true, '-none- cannot be deleted');
    h.ctx.riverOpenStyleEditorV09163();
    assert.equal(h.ui.getWindow('rwb-style-editor'), null, '-none- refuses Edit Style programmatically too');
    assert.equal(h.ctx.riverCollectGrassyEdgeV09153([{ x: 10, y: 10 }], []).skipped, 'option disabled', '-none- skips Grassy edge collection');
    assert(h.ctx.riverFindStyleByIdV09163('grassy').trees.length > 0, '-none- keeps Grassy saved trees intact');

    const hNoneReload = createHarness({ sharedStore });
    hNoneReload.menuItems['Water Wizard']();
    const winNoneReload = hNoneReload.ui.getWindow('river-waterfall-builder');
    assert.equal(winNoneReload.findWidget('landscapingTypeDropdown').selectedIndex, 0, '-none- selection persists across reload');
    assert.equal(winNoneReload.findWidget('editStyleButton').isDisabled, true);
    assert.equal(hNoneReload.ctx.landscapingWidth, 0);
}

// 4. Cross-park missing object preservation, single non-error info notice per session, and zero-object skip
{
    const sharedStore = {};
    // Park A creates custom style containing Park A Exclusive Tree
    const hA = createHarness({ sharedStore });
    hA.menuItems['Water Wizard']();
    const winA = hA.ui.getWindow('river-waterfall-builder');
    winA.findWidget('editStyleButton').onClick();
    const edA = hA.ui.getWindow('rwb-style-editor');
    edA.findWidget('rockyTreeSlotButton_0').onClick();
    const pickA = hA.ui.getWindow('rwb-visual-object-picker');
    const itemsA = pickA.widgets.filter(w => w.name && w.name.startsWith('visualPickerItem_'));
    const exclBtn = itemsA.find(b => b.tooltip.includes('Park A Exclusive Tree'));
    assert(exclBtn, 'Park A must expose exclusive tree');
    exclBtn.onClick();
    edA.findWidget('styleEditorSaveAsButton').onClick();
    const saA = hA.ui.getWindow('rwb-style-save-as');
    saA.findWidget('saveAsNameBox').setText('Custom A Woods');
    saA.findWidget('saveAsConfirmButton').onClick();

    const savedCustomA = sharedStore['OpenAI.RiverWaterfallBuilder.UserPreferences.v1'].styles.find(s => s.name === 'Custom A Woods');
    assert(savedCustomA.trees.some(t => t.id === 'custom.scenery_small.park_a_tree'));
    // Switch to Riverwalk (all Riverwalk objects are present in Park B!) before loading Park B
    const rwIdxA = Array.from(winA.findWidget('landscapingTypeDropdown').items).indexOf('Riverwalk');
    winA.findWidget('landscapingTypeDropdown').onChange(rwIdxA);

    // Park B lacks Park A Exclusive Tree -> non-error info dialog appears once when selecting Custom A Woods, missing object preserved!
    const parkBScenery = [
        { index: 0, identifier: 'rct2.scenery_small.tco', name: 'Oak Tree', flags: (1 << 28) | 1, baseImageId: 85004 },
        { index: 1, identifier: 'rct2.scenery_small.tcl', name: 'Larch', flags: (1 << 28) | 1, baseImageId: 85005 },
        { index: 2, identifier: 'rct2.scenery_small.tsh0', name: 'Bush', flags: 1 << 10, baseImageId: 85006 }
    ];
    const hB = createHarness({ sharedStore, smallScenery: parkBScenery });
    hB.menuItems['Water Wizard']();
    const winB = hB.ui.getWindow('river-waterfall-builder');
    const customAIdxB = Array.from(winB.findWidget('landscapingTypeDropdown').items).indexOf('Custom A Woods');
    const rwIdxB = Array.from(winB.findWidget('landscapingTypeDropdown').items).indexOf('Riverwalk');
    winB.findWidget('landscapingTypeDropdown').onChange(customAIdxB);
    const infoB = hB.ui.getWindow('rwb-style-info-dialog');
    assert(infoB, 'Selecting missing-object custom style in populated Park B must show informational dialog');
    assert.equal(hB.uiErrors.length, 0, 'Missing park items must use info dialog, NEVER ui.showError');
    infoB.findWidget('infoOkButton').onClick();

    // Switching to Riverwalk (zero missing items) and back to Custom A Woods in the SAME Park B session does NOT spam the dialog
    winB.findWidget('landscapingTypeDropdown').onChange(rwIdxB);
    assert.equal(hB.ui.getWindow('rwb-style-info-dialog'), null, 'Riverwalk has all items loaded in Park B');
    winB.findWidget('landscapingTypeDropdown').onChange(customAIdxB);
    assert.equal(hB.ui.getWindow('rwb-style-info-dialog'), null, 'Missing-item notice must notify at most once per park session');

    // Opening Edit Style shows inline missing-item note AND saving keeps the missing Park A tree ID intact!
    winB.findWidget('editStyleButton').onClick();
    const edB = hB.ui.getWindow('rwb-style-editor');
    assert(edB.findWidget('styleEditorMissingLabel').text.includes('not in this park'),
        'Edit Style modal must note missing object IDs safely');
    edB.findWidget('landscapingWidthSpinner').onIncrement();
    edB.findWidget('styleEditorSaveButton').onClick();

    const afterSaveB = sharedStore['OpenAI.RiverWaterfallBuilder.UserPreferences.v1'].styles.find(s => s.name === 'Custom A Woods');
    assert(afterSaveB.trees.some(t => t.id === 'custom.scenery_small.park_a_tree'),
        'Saving Custom A Woods in Park B must preserve unavailable Park A tree ID without wiping it');

    // Park C with 0 small_scenery objects -> selecting Custom A Woods suppresses info dialog cleanly
    const hC = createHarness({ sharedStore, smallScenery: [], walls: [], terrainEdges: [], footpathSurfaces: [], footpathAdditions: [] });
    hC.menuItems['Water Wizard']();
    hC.ui.getWindow('river-waterfall-builder').findWidget('landscapingTypeDropdown').onChange(customAIdxB);
    assert.equal(hC.ui.getWindow('rwb-style-info-dialog'), null, 'Zero-object mock park must suppress missing-item notice');
}

// 5. Dynamic style name propagation (custom styles + renamed built-ins have zero hard-coded UI titles/statuses)
{
    const sharedStore = {};
    const h = createHarness({ sharedStore });
    h.menuItems['Water Wizard']();
    const win = h.ui.getWindow('river-waterfall-builder');

    // Rename built-in Forest & Riverwalk entries in saved store cleanly to simulate future rename support
    h.ctx.riverFindStyleByIdV09163('forest').name = 'Cedar Woods';
    h.ctx.riverFindStyleByIdV09163('riverwalk').name = 'Grand Canal';

    // Select Cedar Woods -> open Edit Style -> tree & shrub picker titles + base/empty metadata use Cedar Woods dynamically
    h.ctx.refreshWindow();
    const cedarIdx = Array.from(win.findWidget('landscapingTypeDropdown').items).indexOf('Cedar Woods');
    assert(cedarIdx >= 0, 'Renamed built-in style must appear dynamically in Style dropdown');
    win.findWidget('landscapingTypeDropdown').onChange(cedarIdx);
    win.findWidget('editStyleButton').onClick();
    const edCedar = h.ui.getWindow('rwb-style-editor');
    assert(edCedar.findWidget('styleEditorBaseLabel').text.includes('Cedar Woods'), 'Base label must reflect renamed style');
    edCedar.findWidget('rockyTreeSlotButton_0').onClick();
    assert.equal(h.ui.getWindow('rwb-visual-object-picker').title, 'Cedar Woods Trees');
    edCedar.findWidget('rockyShrubSlotButton_0').onClick();
    assert.equal(h.ui.getWindow('rwb-visual-object-picker').title, 'Cedar Woods Shrubs & Rocks');
    const forestMeta = h.ctx.getTreeStyleMetaV09141('forest');
    assert.equal(forestMeta.noTreesTitle, 'No Cedar Woods Scenery Selected');
    assert(forestMeta.noTreesStatus.includes('cedar woods'));

    // Save As custom "Custom Woods" from Cedar Woods -> copiedFrom + picker title reflect "Custom Woods"
    edCedar.findWidget('styleEditorSaveAsButton').onClick();
    const sa = h.ui.getWindow('rwb-style-save-as');
    sa.findWidget('saveAsNameBox').setText('Custom Woods');
    sa.findWidget('saveAsConfirmButton').onClick();
    win.findWidget('editStyleButton').onClick();
    const edCustom = h.ui.getWindow('rwb-style-editor');
    assert(edCustom.findWidget('styleEditorBaseLabel').text.includes('Base: Cedar Woods'));
    assert(edCustom.findWidget('styleEditorBaseLabel').text.includes('Copied from: Cedar Woods'));
    edCustom.findWidget('rockyTreeSlotButton_0').onClick();
    assert.equal(h.ui.getWindow('rwb-visual-object-picker').title, 'Custom Woods Trees');
    edCustom.findWidget('styleEditorCancelButton').onClick();

    // Select Grand Canal -> Edit Style tooltip uses Grand Canal dynamically
    const canalIdx = Array.from(win.findWidget('landscapingTypeDropdown').items).indexOf('Grand Canal');
    win.findWidget('landscapingTypeDropdown').onChange(canalIdx);
    win.findWidget('editStyleButton').onClick();
    const edCanal = h.ui.getWindow('rwb-style-editor');
    assert(edCanal.findWidget('riverwalkStraightenDropdown').tooltip.includes('Grand Canal'));
    edCanal.findWidget('styleEditorCancelButton').onClick();
}

console.log('PASS: Modal Edit Style, Save As validation, custom rename/delete fallback, legacy migration, and cross-park preservation verified');
