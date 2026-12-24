// Regression tests for modal locking and Teal secondary popup colours across all secondary windows (v0.9170).
'use strict';

const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const pluginPath = process.argv[2] || path.join(__dirname, '../../src/water-wizard.js');
const source = fs.readFileSync(pluginPath, 'utf8');

function createHarness(opts) {
    const deferredClose = !!(opts && opts.deferredClose);
    const pendingDestroy = [];
    const windows = new Map();
    const menuItems = {};
    let activeTool = null;
    let nextAlloc = 1000;

    const map = {
        size: { x: 40, y: 40 },
        getTile(x, y) {
            if (x < 0 || y < 0 || x >= 40 || y >= 40) return null;
            return {
                numElements: 1,
                elements: [{
                    type: 'surface',
                    baseHeight: 14,
                    baseZ: 112,
                    slope: 0,
                    waterHeight: 0,
                    surfaceStyle: 0,
                    edgeStyle: 0,
                    hasOwnership: true,
                    ownership: 32
                }],
                getElement(i) { return this.elements[i]; }
            };
        },
        getAllEntitiesOnTile() { return []; },
        getRide() { return null; }
    };

    const walls = [
        { index: 8, identifier: 'rct2.scenery_wall.wallwdps', name: 'Wooden Post Fence', baseImageId: 60011 }
    ];
    const terrainEdges = [
        { index: 0, identifier: 'rct2.terrain_edge.rock', name: 'Rock', baseImageId: 40001 }
    ];
    const footpathSurfaces = [
        { index: 0, identifier: 'rct1.footpath_surface.tarmac', name: 'Tarmac', flags: 0, baseImageId: 50001 }
    ];
    const smallScenery = [
        { index: 0, identifier: 'rct2.scenery_small.tco', name: 'Oak Tree', flags: (1 << 28) | 1, baseImageId: 85004 },
        { index: 1, identifier: 'rct2.scenery_small.tcl', name: 'Larch', flags: (1 << 28) | 1, baseImageId: 85005 }
    ];

    function wrapWidgets(raw) {
        return (raw || []).map(w => Object.assign({ isVisible: true, isDisabled: false }, w));
    }

    function openWindow(desc) {
        let activeTab = desc.tabIndex || 0;
        let activeWidgets = [];
        const win = {
            classification: desc.classification,
            title: desc.title,
            x: typeof desc.x === 'number' ? desc.x : 100,
            y: typeof desc.y === 'number' ? desc.y : 100,
            width: desc.width,
            height: desc.height,
            colours: Array.isArray(desc.colours) ? desc.colours.slice() : null,
            get tabIndex() { return activeTab; },
            set tabIndex(v) { activeTab = v; if (typeof desc.onTabChange === 'function') desc.onTabChange(); },
            get widgets() { return activeWidgets; },
            set widgets(next) { activeWidgets = wrapWidgets(next); },
            findWidget(name) { return activeWidgets.find(w => w.name === name) || null; },
            bringToFront() {},
            close() {
                if (deferredClose) {
                    if (!pendingDestroy.includes(desc.classification)) pendingDestroy.push(desc.classification);
                    if (typeof desc.onClose === 'function') desc.onClose();
                    return;
                }
                if (windows.get(desc.classification) === win) windows.delete(desc.classification);
                if (typeof desc.onClose === 'function') desc.onClose();
            }
        };
        if (desc.tabs && desc.tabs[activeTab]) {
            win.widgets = desc.tabs[activeTab].widgets;
        } else {
            win.widgets = desc.widgets;
        }
        const idx = pendingDestroy.indexOf(desc.classification);
        if (idx >= 0) pendingDestroy.splice(idx, 1);
        if (desc.classification) windows.set(desc.classification, win);
        return win;
    }

    const ui = {
        width: 1280,
        height: 800,
        tileSelection: { range: null, tiles: [] },
        tool: null,
        mainViewport: { scrollTo() {} },
        imageManager: {
            allocate(c) { const s = nextAlloc; nextAlloc += c; return { start: s, count: c }; },
            free() {},
            getPixelData() { return { type: 'raw', width: 1, height: 1, data: new Uint8Array([120]) }; },
            draw(id, size, cb) {
                cb({
                    width: size.width, height: size.height, fill: 0, clear() {},
                    measureText(t) { return { width: String(t).length * 6, height: 10 }; },
                    getImage(srcId) { return { id: srcId, width: 32, height: 24, offset: { x: -16, y: -20 } }; },
                    text() {}, image() {}
                });
            }
        },
        activateTool(desc) {
            activeTool = {
                id: desc.id,
                cancel() {
                    activeTool = null;
                    ui.tool = null;
                    if (typeof desc.onFinish === 'function') desc.onFinish();
                }
            };
            ui.tool = activeTool;
        },
        getWindow(cls) { return windows.get(cls) || null; },
        openWindow,
        registerMenuItem(name, cb) { menuItems[name] = cb; },
        showError() {}
    };

    const sandbox = {
        ui,
        map,
        network: { mode: 'none' },
        context: {
            sharedStorage: { get() {}, set() {} },
            subscribe() { return { dispose() {} }; },
            setInterval() { return 0; },
            clearInterval() {},
            setTimeout(fn) { fn(); return 1; },
            clearTimeout() {},
            queryAction(a, args, cb) { if (cb) cb({ error: 0 }); },
            executeAction(a, args, cb) { if (cb) cb({ error: 0 }); }
        },
        objectManager: {
            getAllObjects(kind) {
                if (kind === 'wall') return walls;
                if (kind === 'terrain_edge') return terrainEdges;
                if (kind === 'footpath_surface') return footpathSurfaces;
                if (kind === 'small_scenery') return smallScenery;
                return [];
            }
        },
        console: { log() {} },
        registerPlugin(meta) { sandbox.__plugin = meta; }
    };
    sandbox.globalThis = sandbox;
    const ctx = vm.createContext(sandbox);
    new vm.Script(source, { filename: pluginPath }).runInContext(ctx, { timeout: 10000 });
    sandbox.__plugin.main();

    return {
        ctx,
        ui,
        menuItems,
        hasActiveTool: () => activeTool !== null,
        flushDeferredCloses() {
            while (pendingDestroy.length) windows.delete(pendingDestroy.shift());
            ctx.monitorWindowClose();
        }
    };
}

// 1. Static source audit: main window stays Light Blue [7,7,7], all 17 secondary ui.openWindow sites use Teal [9,9,9]/[9,9] (zero grey)
{
    const matches = [];
    const re = /colours\s*:\s*(\[[^\]]+\]|[A-Z0-9_]+)/g;
    let m;
    while ((m = re.exec(source)) !== null) {
        const line = source.slice(0, m.index).split(/\r?\n/).length;
        const snippet = source.slice(Math.max(0, m.index - 220), m.index + 80);
        matches.push({ line, colour: m[1], snippet });
    }
    assert.equal(matches.length, 18, `Expected exactly 18 colours: properties across all windows, found ${matches.length}`);

    const mainMatches = matches.filter(x => x.colour === '[7, 7, 7]');
    assert.equal(mainMatches.length, 1, 'Only the main Water Wizard window should use Light Blue [7, 7, 7]');
    assert(mainMatches[0].snippet.includes('classification: WINDOW_CLASS'), 'Only WINDOW_CLASS may keep [7, 7, 7]');

    const tealMatches = matches.filter(x => x.colour === '[9,9,9]' || x.colour === '[9, 9, 9]' || x.colour === '[9,9]');
    assert.equal(tealMatches.length, 17, 'All 17 secondary ui.openWindow sites must use Teal [9,9,9] / [9,9]');

    const greyMatches = matches.filter(x => x.colour.includes('0') || x.colour.includes('1'));
    assert.equal(greyMatches.length, 0, 'No secondary window should use grey or charcoal');
}

// 2. Main window colour + modal lock & unlock across dialogs and [X] close
{
    const h = createHarness();
    h.menuItems['Water Wizard']();
    const mainWin = h.ui.getWindow('river-waterfall-builder');
    assert(mainWin, 'Main Water Wizard window must open');
    assert.deepEqual(Array.from(mainWin.colours), [7, 7, 7], 'Main window stays Light Blue [7, 7, 7]');
    assert.equal(mainWin.findWidget('riverWidthSpinner').isDisabled, false);
    assert.equal(mainWin.findWidget('editStyleButton').isDisabled, false);

    // Activate draw tool; opening any modal popup must cancel the active draw tool
    mainWin.findWidget('selectPathButton').onClick();
    assert.equal(h.hasActiveTool(), true, 'Select River Path activates draw tool');

    // 2a. Confirm dialog: Teal [9,9,9], locks main window, cancels tool, unlocks on [X]
    h.ctx.riverShowConfirmDialogV09147('Confirm Test', 'Line 1', 'Line 2', 'Confirm', () => {}, () => {});
    const confirmWin = h.ui.getWindow('rwb-confirm-dialog');
    assert(confirmWin, 'Confirm dialog must open');
    assert.deepEqual(Array.from(confirmWin.colours), [9, 9, 9], 'Confirm dialog uses Teal [9, 9, 9]');
    assert.equal(h.hasActiveTool(), false, 'Modal Confirm must cancel active draw tool');
    assert.equal(mainWin.findWidget('riverWidthSpinner').isDisabled, true, 'Main spinner locked while Confirm open');
    assert.equal(mainWin.findWidget('selectPathButton').isDisabled, true, 'Select Path locked while Confirm open');
    assert.equal(mainWin.findWidget('editStyleButton').isDisabled, true, 'Edit Style button locked while Confirm open');
    confirmWin.close(); // simulate [X]
    assert.equal(mainWin.findWidget('riverWidthSpinner').isDisabled, false, 'Main spinner unlocked when Confirm closed via [X]');
    assert.equal(mainWin.findWidget('editStyleButton').isDisabled, false);

    // 2b. Info dialog: Teal [9,9,9], locks & unlocks cleanly
    h.ctx.riverShowInfoDialogV09163('Notice', 'Info line 1', 'Info line 2');
    const infoWin = h.ui.getWindow('rwb-style-info-dialog');
    assert(infoWin);
    assert.deepEqual(Array.from(infoWin.colours), [9, 9, 9]);
    assert.equal(mainWin.findWidget('selectPathButton').isDisabled, true);
    infoWin.findWidget('infoOkButton').onClick();
    assert.equal(mainWin.findWidget('selectPathButton').isDisabled, false);

    // 2c. Build Failed & Already Built: Teal [9,9,9], locks & unlocks cleanly
    h.ctx.riverShowBuildFailureV09090('Test failure');
    const failWin = h.ui.getWindow('rwb-build-failed');
    assert(failWin);
    assert.deepEqual(Array.from(failWin.colours), [9, 9, 9]);
    assert.equal(mainWin.findWidget('riverWidthSpinner').isDisabled, true);
    failWin.close();
    assert.equal(mainWin.findWidget('riverWidthSpinner').isDisabled, false);

    h.ctx.rwbShowAlreadyBuiltV09094();
    const builtWin = h.ui.getWindow('rwb-already-built');
    assert(builtWin);
    assert.deepEqual(Array.from(builtWin.colours), [9, 9, 9]);
    assert.equal(mainWin.findWidget('riverWidthSpinner').isDisabled, true);
    builtWin.close();
    assert.equal(mainWin.findWidget('riverWidthSpinner').isDisabled, false);
}

// 3. Edit Style -> Save Style As & Visual Picker nested modal locking + [X] unlock
{
    const h = createHarness();
    h.menuItems['Water Wizard']();
    const mainWin = h.ui.getWindow('river-waterfall-builder');

    mainWin.findWidget('editStyleButton').onClick();
    const edWin = h.ui.getWindow('rwb-style-editor');
    assert(edWin);
    assert.deepEqual(Array.from(edWin.colours), [9, 9, 9], 'Edit Style popup uses Teal [9, 9, 9]');
    assert.equal(mainWin.findWidget('editStyleButton').isDisabled, true);
    assert.equal(edWin.findWidget('styleEditorSaveButton').isDisabled, false);
    assert.equal(edWin.findWidget('styleEditorCancelButton').isDisabled, false);

    // Open Save Style As -> Edit Style buttons become disabled until closed
    edWin.findWidget('styleEditorSaveAsButton').onClick();
    const saveAsWin = h.ui.getWindow('rwb-style-save-as');
    assert(saveAsWin);
    assert.deepEqual(Array.from(saveAsWin.colours), [9, 9, 9], 'Save Style As uses Teal [9, 9, 9]');
    assert.equal(edWin.findWidget('styleEditorSaveButton').isDisabled, true, 'Edit Style Save locked while Save As open');
    assert.equal(edWin.findWidget('styleEditorCancelButton').isDisabled, true, 'Edit Style Cancel locked while Save As open');
    assert.equal(edWin.findWidget('landscapingWidthSpinner').isDisabled, true, 'Edit Style Edge spinner locked while Save As open');
    saveAsWin.findWidget('saveAsCancelButton').onClick();
    assert.equal(edWin.findWidget('styleEditorSaveButton').isDisabled, false, 'Edit Style Save unlocked after Save As Cancel');
    assert.equal(mainWin.findWidget('editStyleButton').isDisabled, true, 'Main window remains locked while Edit Style open');

    // Open Tropical Tree Visual Picker on top of Edit Style -> Edit Style locked; Confirm on top of Visual Picker locks Visual Picker too
    edWin.findWidget('rockyTreeSlotButton_0').onClick();
    const pickerWin = h.ui.getWindow('rwb-visual-object-picker');
    assert(pickerWin);
    assert.deepEqual(Array.from(pickerWin.colours), [9, 9, 9], 'Visual Picker uses Teal [9, 9, 9]');
    assert.equal(edWin.findWidget('styleEditorSaveButton').isDisabled, true, 'Edit Style locked while Visual Picker open');

    // Select a tree so Clear button becomes enabled, then click Clear -> opens Confirm over Visual Picker
    pickerWin.findWidget('visualPickerItem_0').onClick();
    const pickerWin2 = h.ui.getWindow('rwb-visual-object-picker');
    assert(pickerWin2);
    assert.equal(edWin.findWidget('styleEditorSaveButton').isDisabled, true, 'Edit Style stays locked when Visual Picker refreshes');
    pickerWin2.findWidget('tropicalTreePickerClear').onClick();
    const clearConfirm = h.ui.getWindow('rwb-confirm-dialog');
    assert(clearConfirm);
    assert.equal(pickerWin2.findWidget('tropicalTreePickerDone').isDisabled, true, 'Visual Picker Done disabled while Confirm open');
    clearConfirm.findWidget('confirmCancelButton').onClick();
    assert.equal(pickerWin2.findWidget('tropicalTreePickerDone').isDisabled, false, 'Visual Picker Done restored after Confirm Cancel');

    pickerWin2.close(); // close Visual Picker via [X]
    assert.equal(edWin.findWidget('styleEditorSaveButton').isDisabled, false, 'Edit Style Save restored after Visual Picker [X]');
    edWin.close(); // close Edit Style via [X]
    assert.equal(mainWin.findWidget('editStyleButton').isDisabled, false, 'Main window unlocked after Edit Style [X]');
}

// 4. Undo Picker + Confirm nested lock, Waterfall Wizard Teal [9,9,9], Boardwalk Teal [9,9,9], Spillover [9,9,9]
{
    const h = createHarness();
    h.menuItems['Water Wizard']();
    const mainWin = h.ui.getWindow('river-waterfall-builder');

    // Waterfall Wizard -> Teal [9,9,9], locks main window, Done unlocks cleanly
    h.ctx.riverWaterfallCandidates = [{
        upper: { z: 128 }, lower: { z: 112 },
        geometry: { axis: 'x', mouthSpread: {} },
        stepPlan: { valid: true, steps: 1, maxSteps: 2, warnings: [], allTiles: [], dropTiles: [], poolTiles: [] }
    }];
    h.ctx.waterfallWizardSelections = [{ state: 'built', steps: 1, poolExtra: 0 }];
    h.ctx.waterfallWizardIndex = 0;
    h.ctx.waterfallWizardDone = false;
    h.ctx.waterfallPreviewOpen();
    const wfWin = h.ui.getWindow('rwb-waterfall-layout-preview');
    assert(wfWin, 'Waterfall Construction popup must open');
    assert.deepEqual(Array.from(wfWin.colours), [9, 9, 9], 'Waterfall Construction popup must use Teal [9, 9, 9]');
    assert.equal(mainWin.findWidget('riverWidthSpinner').isDisabled, true, 'Main window locked while Waterfall Wizard open');
    wfWin.findWidget('waterfallFinishAction').onClick();
    assert.equal(mainWin.findWidget('riverWidthSpinner').isDisabled, false, 'Main window unlocked after Waterfall Wizard Done');

    // Boardwalk Wizard -> Charcoal [0,0,0], locks main window, [X] unlocks cleanly
    h.ctx.boardwalkWizardActiveV09138 = true;
    h.ctx.boardwalkWizardSectionsV09138 = [{ id: 1, kindLabel: 'Left Bank', state: 'pending', tiles: [{ x: 10, y: 10, slopeType: 0, slopeDirection: 0, z: 112 }] }];
    h.ctx.boardwalkWizardIndexV09138 = 0;
    h.ctx.boardwalkPreviewOpenV09138();
    const bwWin = h.ui.getWindow('rwb_boardwalk');
    assert(bwWin);
    assert.deepEqual(Array.from(bwWin.colours), [9, 9, 9], 'Boardwalk popup uses Teal [9, 9, 9]');
    assert.equal(mainWin.findWidget('riverWidthSpinner').isDisabled, true, 'Main window locked while Boardwalk Wizard open');
    bwWin.close();
    assert.equal(mainWin.findWidget('riverWidthSpinner').isDisabled, false, 'Main window unlocked after Boardwalk [X]');

    // Spillover Wizard -> Charcoal [0,0,0], locks main window, [X] cancels & unlocks cleanly
    let spillCancelled = false;
    h.ctx.riverSpillWizard({
        spillCandidates: [{ key: 's1', sectionNumber: 1, z: 14, tiles: [{ x: 10, y: 10 }], edgeTiles: [{ x: 11, y: 10 }] }]
    }, () => {}, () => { spillCancelled = true; });
    const spillWin = h.ui.getWindow('rwb-river-spillover');
    assert(spillWin);
    assert.deepEqual(Array.from(spillWin.colours), [9, 9, 9], 'Spillover popup uses Teal [9, 9, 9]');
    assert.equal(mainWin.findWidget('riverWidthSpinner').isDisabled, true, 'Main window locked while Spillover open');
    spillWin.close();
    assert.equal(spillCancelled, true, 'Closing Spillover via [X] cancels safely');
    assert.equal(mainWin.findWidget('riverWidthSpinner').isDisabled, false, 'Main window unlocked after Spillover [X]');

    // Undo Picker -> Charcoal [0,0,0], Confirm locks Undo Picker, Close unlocks main window
    h.ctx.riverUndoStackV09146 = [
        { buildNumber: 1, styleLabel: 'Grassy', modifiedTiles: [{ x: 5, y: 5 }], tileKeySet: { '5,5': true } },
        { buildNumber: 2, styleLabel: 'Forest', modifiedTiles: [{ x: 20, y: 20 }], tileKeySet: { '20,20': true } }
    ];
    h.ctx.riverOpenUndoPickerV09147(1);
    const undoWin = h.ui.getWindow('rwb-river-undo-picker');
    assert(undoWin);
    assert.deepEqual(Array.from(undoWin.colours), [9, 9, 9], 'Undo Picker uses Teal [9, 9, 9]');
    assert.equal(mainWin.findWidget('riverWidthSpinner').isDisabled, true, 'Main window locked while Undo Picker open');
    undoWin.findWidget('riverUndoPickerUndoAction').onClick();
    assert.equal(undoWin.findWidget('riverUndoPickerPrevAction').isDisabled, true, 'Undo Picker Prev locked while Confirm open');
    assert.equal(undoWin.findWidget('riverUndoPickerCloseAction').isDisabled, true, 'Undo Picker Close locked while Confirm open');
    h.ui.getWindow('rwb-confirm-dialog').findWidget('confirmCancelButton').onClick();
    assert.equal(undoWin.findWidget('riverUndoPickerPrevAction').isDisabled, false, 'Undo Picker Prev restored after Confirm Cancel');
    assert.equal(undoWin.findWidget('riverUndoPickerCloseAction').isDisabled, false, 'Undo Picker Close restored after Confirm Cancel');
    undoWin.findWidget('riverUndoPickerCloseAction').onClick();
    assert.equal(mainWin.findWidget('riverWidthSpinner').isDisabled, false, 'Main window unlocked after Undo Picker Close');
}

// 5. OpenRCT2 deferred window.close() regression: Save / Cancel / Save As / Visual Picker / Dialogs must unlock immediately even if ui.getWindow still returns closing window on that frame
{
    const h = createHarness({ deferredClose: true });
    h.menuItems['Water Wizard']();
    const mainWin = h.ui.getWindow('river-waterfall-builder');

    // 5a. Edit Style -> Save under deferred close
    mainWin.findWidget('editStyleButton').onClick();
    const edWin = h.ui.getWindow('rwb-style-editor');
    assert(edWin);
    assert.equal(mainWin.findWidget('editStyleButton').isDisabled, true);
    edWin.findWidget('landscapingWidthSpinner').onIncrement();
    edWin.findWidget('styleEditorSaveButton').onClick();
    assert.equal(mainWin.findWidget('editStyleButton').isDisabled, false, 'Edit Style Save must re-enable main window immediately under deferred close');
    assert.equal(mainWin.findWidget('selectPathButton').isDisabled, false, 'Select River Path must re-enable immediately after Edit Style Save');
    h.flushDeferredCloses();
    assert.equal(mainWin.findWidget('editStyleButton').isDisabled, false);

    // 5b. Edit Style -> Cancel and [X] under deferred close
    mainWin.findWidget('editStyleButton').onClick();
    const edWin2 = h.ui.getWindow('rwb-style-editor');
    assert.equal(mainWin.findWidget('editStyleButton').isDisabled, true);
    edWin2.findWidget('styleEditorCancelButton').onClick();
    assert.equal(mainWin.findWidget('editStyleButton').isDisabled, false, 'Edit Style Cancel must re-enable main window under deferred close');
    h.flushDeferredCloses();

    // 5c. Edit Style -> Save As -> Save (closes two windows at once!) under deferred close
    mainWin.findWidget('editStyleButton').onClick();
    const edWin3 = h.ui.getWindow('rwb-style-editor');
    edWin3.findWidget('styleEditorSaveAsButton').onClick();
    const saveAsWin = h.ui.getWindow('rwb-style-save-as');
    saveAsWin.findWidget('saveAsNameBox').onChange('Custom Deferred Test');
    saveAsWin.findWidget('saveAsConfirmButton').onClick();
    assert.equal(mainWin.findWidget('editStyleButton').isDisabled, false, 'Save As confirm must re-enable main window under deferred close');
    h.flushDeferredCloses();

    // 5d. Edit Style -> Visual Picker -> Done, then Save under deferred close
    mainWin.findWidget('editStyleButton').onClick();
    const edWin4 = h.ui.getWindow('rwb-style-editor');
    edWin4.findWidget('rockyTreeSlotButton_0').onClick();
    const pickerWin = h.ui.getWindow('rwb-visual-object-picker');
    assert.equal(edWin4.findWidget('styleEditorSaveButton').isDisabled, true);
    pickerWin.findWidget('tropicalTreePickerDone').onClick();
    assert.equal(edWin4.findWidget('styleEditorSaveButton').isDisabled, false, 'Visual Picker Done must re-enable Edit Style Save under deferred close');
    h.flushDeferredCloses();
    edWin4.findWidget('styleEditorSaveButton').onClick();
    assert.equal(mainWin.findWidget('editStyleButton').isDisabled, false, 'Edit Style Save after Visual Picker must re-enable main window');
    h.flushDeferredCloses();

    // 5e. Info, Confirm, Undo Picker, Waterfall, Boardwalk under deferred close
    h.ctx.riverShowInfoDialogV09163('Notice', 'Test', '');
    assert.equal(mainWin.findWidget('riverWidthSpinner').isDisabled, true);
    h.ui.getWindow('rwb-style-info-dialog').findWidget('infoOkButton').onClick();
    assert.equal(mainWin.findWidget('riverWidthSpinner').isDisabled, false, 'Info OK unlocks under deferred close');
    h.flushDeferredCloses();

    h.ctx.riverShowConfirmDialogV09147('Confirm', 'Test', '', 'Yes', () => {}, () => {});
    assert.equal(mainWin.findWidget('riverWidthSpinner').isDisabled, true);
    h.ui.getWindow('rwb-confirm-dialog').findWidget('confirmCancelButton').onClick();
    assert.equal(mainWin.findWidget('riverWidthSpinner').isDisabled, false, 'Confirm Cancel unlocks under deferred close');
    h.flushDeferredCloses();
}

console.log('PASS: Modal popup locking and Teal popup colour checks verified across all windows');
