// Regression tests for clean end-user Water Wizard UI, single-park stencil removal,
// and the standalone Water Wizard Tester companion plugin bridge (both direct & sharedStorage modes).
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const wwPath = path.join(__dirname, '../../src/water-wizard.js');
const testerPath = path.join(__dirname, '../../tools/ww-tester/ww-tester.js');
const wwSrc = fs.readFileSync(wwPath, 'utf8');
const testerSrc = fs.readFileSync(testerPath, 'utf8');

// 1. Verify single-park stencil removal
assert(!wwSrc.includes('riverRefineOverlapExampleV09031'), 'Single-park overlap stencil function must be removed');
assert(!wwSrc.includes('referenceEdits'), 'Stencil referenceEdits plumbing must be removed');
assert(!wwSrc.includes('referenceOutside'), 'Stencil referenceOutside plumbing must be removed');

// 2. Verify Tester version header matches WW_TESTER_VERSION
const testerVerMatch = testerSrc.match(/var WW_TESTER_VERSION = "([^"]+)";/);
assert(testerVerMatch, 'WW_TESTER_VERSION must exist');
assert(testerSrc.split(/\r?\n/, 1)[0].includes('v' + testerVerMatch[1]),
    'ww-tester.js header must match WW_TESTER_VERSION');

// 3. Verify Water Wizard main window has NO test/diagnostic buttons and fits cleanly
function makeMockEnv(sharedStore) {
    const windows = new Map();
    const intervals = [];
    let nextIntervalId = 1;
    let textInputCallback = null;
    const menuItems = {};
    const openedConfigs = [];

    function wrapWindow(config) {
        const tabs = Array.isArray(config.tabs) ? config.tabs : null;
        let activeIndex = typeof config.tabIndex === 'number' ? config.tabIndex : 0;
        let widgetMap = new Map();
        let activeWidgets = [];
        function rebuildWidgets() {
            widgetMap = new Map();
            const combined = (config.widgets || []).concat(
                tabs && tabs[activeIndex] && Array.isArray(tabs[activeIndex].widgets) ? tabs[activeIndex].widgets : []
            );
            activeWidgets = combined.map(w => {
                const copy = Object.assign({}, w);
                if (copy.name) widgetMap.set(copy.name, copy);
                return copy;
            });
        }
        rebuildWidgets();
        const win = {
            classification: config.classification,
            x: config.x || 100,
            y: config.y || 100,
            width: config.width,
            height: config.height,
            title: config.title,
            tabs,
            get tabIndex() { return activeIndex; },
            set tabIndex(v) {
                activeIndex = v;
                rebuildWidgets();
            },
            get widgets() { return activeWidgets; },
            findWidget(name) { return widgetMap.get(name) || null; },
            bringToFront() {},
            close() {
                windows.delete(config.classification);
                if (typeof config.onClose === 'function') config.onClose();
            }
        };
        windows.set(config.classification, win);
        openedConfigs.push(config);
        return win;
    }

    const ui = {
        tileSelection: { range: null, tiles: [] },
        tool: null,
        getWindow(cls) { return windows.get(cls) || null; },
        openWindow(cfg) { return wrapWindow(cfg); },
        registerMenuItem(name, cb) { menuItems[name] = cb; },
        showTextInput(cfg) { textInputCallback = cfg.callback; ui._lastTextInput = cfg; },
        showError(title, msg) { ui._errors.push({ title, msg }); },
        _errors: [],
        _lastTextInput: null,
        _submitText(val) {
            const cb = textInputCallback;
            textInputCallback = null;
            if (cb) cb(val);
        }
    };

    const context = {
        sharedStorage: {
            get(k) { return Object.prototype.hasOwnProperty.call(sharedStore, k) ? sharedStore[k] : undefined; },
            set(k, v) { sharedStore[k] = v; }
        },
        setInterval(fn, ms) {
            const id = nextIntervalId++;
            intervals.push({ id, fn, ms, active: true });
            return id;
        },
        clearInterval(id) {
            const item = intervals.find(x => x.id === id);
            if (item) item.active = false;
        },
        setTimeout(fn) { fn(); return 0; }
    };

    const map = {
        size: { x: 64, y: 64 },
        getTile(x, y) {
            return {
                numElements: 1,
                elements: [{ type: 'surface', baseHeight: 14, slope: 0, waterHeight: 0, hasOwnership: true }],
                getElement(i) { return this.elements[i]; }
            };
        }
    };

    return {
        ui, context, map, windows, intervals, menuItems, openedConfigs,
        tickAll() {
            for (const item of intervals.slice()) {
                if (item.active) item.fn();
            }
        }
    };
}

function bootPlugin(src, env, sandboxExtras) {
    let registered = null;
    const sandbox = Object.assign({
        ui: env.ui,
        context: env.context,
        map: env.map,
        console: { log() {} },
        registerPlugin(meta) { registered = meta; }
    }, sandboxExtras || {});
    sandbox.globalThis = sandbox;
    const ctx = vm.createContext(sandbox);
    vm.runInContext(src, ctx);
    assert(registered && typeof registered.main === 'function', 'Plugin must call registerPlugin');
    registered.main();
    return ctx;
}

// Test A: End-user Water Wizard UI check (OpenRCT2-native tabbed layout)
{
    const env = makeMockEnv({});
    const wwCtx = bootPlugin(wwSrc, env);
    env.menuItems['Water Wizard']();
    const riverWin = env.ui.getWindow('river-waterfall-builder');
    assert(riverWin, 'Water Wizard main window should open');
    assert.equal(riverWin.width, 340, 'Main window width should be compact 340px');
    assert.equal(riverWin.height, 450, 'River tab height should be streamlined 450px after moving style editor to popup');
    assert.equal(riverWin.findWidget('statusLabel'), null, 'Main window must not render cramped statusLabel widget');
    assert(Array.isArray(riverWin.tabs) && riverWin.tabs.length === 2, 'Main window must use 2 native OpenRCT2 tabs');
    for (const removed of ['Save Test Data', 'Load Test Data', 'Save Log']) {
        assert.equal(riverWin.widgets.filter(w => w.text === removed).length, 0,
            'End-user UI must not contain: ' + removed);
    }
    for (const kept of ['Select River Path', 'Erase', 'Undo', 'Clear', 'Build River', 'Undo River', 'Auto-save settings', 'Save Now']) {
        assert.equal(riverWin.widgets.filter(w => w.text === kept).length, 1,
            'End-user UI must retain: ' + kept);
    }
    for (const w of riverWin.widgets) {
        assert(w.y >= 43 && w.y + (w.height || 0) <= riverWin.height,
            'Widget must fit inside River tab panel: ' + (w.text || w.name || w.type));
    }
    vm.runInContext('switchTab("info");', wwCtx);
    const infoWin = env.ui.getWindow('river-waterfall-builder');
    assert(infoWin === riverWin, 'Switching tabs must not close/reopen the window');
    assert.equal(infoWin.tabIndex, 1, 'Info tab index must be 1');
    assert.equal(infoWin.height, 293, 'Info tab height should resize cleanly to 293px');
    assert.equal(infoWin.widgets.filter(w => w.text === 'Save Now').length, 0,
        'Info tab must not render a Save button');
}

// Test B: Companion plugin + Water Wizard over BOTH direct globalThis and isolated sharedStorage modes
for (const mode of ['direct', 'sharedStorage']) {
    const sharedStore = {};
    // Seed a legacy test case to verify automatic migration in ww-tester.js
    sharedStore['OpenAI.RiverWaterfallBuilder.TestSelection.v1'] = {
        format: 1,
        mapWidth: 64,
        mapHeight: 64,
        points: [[10, 10], [11, 10], [12, 10]],
        strokeStarts: [0],
        riverWidth: 3,
        riverDepth: 2,
        waterLevel: 2,
        landscapingWidth: 4,
        generateWater: true,
        selectedBankType: 'riverwalk',
        landscapingOptions: { none: false, lushVegetation: true, rockyShore: false, pathwaysWalls: false, sandyShore: false, cliffs: false },
        waterfallSettings: [{ id: '160|128|x|10|8|12|12|8|12', steps: 1, poolExtra: 1 }]
    };

    const env = makeMockEnv(sharedStore);
    const wwCtx = bootPlugin(wwSrc, env);
    const testerExtras = mode === 'direct'
        ? { __waterWizardTestBridge: wwCtx.__waterWizardTestBridge }
        : {}; // Isolated context: no __waterWizardTestBridge global -> forces sharedStorage mailbox!
    const testerCtx = bootPlugin(testerSrc, env, testerExtras);

    if (mode === 'direct') {
        assert(testerCtx.__waterWizardTestBridge, 'Direct mode must see global bridge');
    } else {
        assert(!testerCtx.__waterWizardTestBridge, 'Isolated mode must not see global bridge');
    }

    // Open Water Wizard Tester (while Water Wizard window is still CLOSED)
    env.menuItems['Water Wizard Tester']();
    const testerWin = env.ui.getWindow('ww-tester-window');
    assert(testerWin, 'Water Wizard Tester window should open');
    const dropdown = testerWin.findWidget('wwTesterCaseDropdown');
    assert.deepEqual(Array.from(dropdown.items), ['Original Test Case'], 'Legacy test case must migrate automatically');

    // Load Selected should auto-open Water Wizard and populate its path & settings
    testerWin.findWidget('wwTesterLoadButton').onClick();
    if (mode === 'sharedStorage') {
        env.tickAll(); // Water Wizard polls request and writes response
        env.tickAll(); // Tester reads response
    }
    assert(env.ui.getWindow('river-waterfall-builder'), mode + ': Load Selected should open Water Wizard window');
    const loadedState = vm.runInContext(
        '({ pts: riverPoints.length, w: riverWidth, d: riverDepth, lw: landscapingWidth, bank: selectedBankType, wf: waterfallTestCaseProfile.length })',
        wwCtx
    );
    assert.deepEqual(JSON.parse(JSON.stringify(loadedState)), { pts: 3, w: 3, d: 2, lw: 4, bank: 'riverwalk', wf: 1 },
        mode + ': Water Wizard state must match loaded fixture');

    // Modify river settings in Water Wizard and Save Current... as a new test case
    vm.runInContext('riverWidth = 6; riverPoints.push({ x: 13, y: 10 });', wwCtx);
    testerWin.findWidget('wwTesterSaveButton').onClick();
    if (mode === 'sharedStorage') {
        env.tickAll();
        env.tickAll();
    }
    assert(env.ui._lastTextInput, mode + ': Save Current should open name prompt after capturing fixture');
    env.ui._submitText('Custom Case B');

    const saved = sharedStore['OpenAI.RiverWaterfallBuilder.NamedTestData.v1'];
    assert(saved && saved.names.includes('Custom Case B'), mode + ': Named test case must persist in sharedStorage');
    assert.equal(saved.cases['Custom Case B'].riverWidth, 6);
    assert.equal(saved.cases['Custom Case B'].points.length, 4);

    // Save Water Wizard Log over bridge without opening a popup
    vm.runInContext('addDiagnostic("BRIDGE_LOG_MARKER_' + mode + '", false);', wwCtx);
    const updatedWin = env.ui.getWindow('ww-tester-window');
    updatedWin.findWidget('wwTesterSaveLogButton').onClick();
    if (mode === 'sharedStorage') {
        env.tickAll();
        env.tickAll();
    }
    assert.equal(env.ui._errors.length, 0, mode + ': Save Log must not raise UI error');
    assert(String(sharedStore['OpenAI.RiverWaterfallBuilder.DiagnosticLog']).includes('BRIDGE_LOG_MARKER_' + mode),
        mode + ': Saved diagnostic log must contain Water Wizard entries');

    // Two-click Delete safety on 'Custom Case B' (currently selected after save)
    const delBtn = env.ui.getWindow('ww-tester-window').findWidget('wwTesterDeleteButton');
    delBtn.onClick(); // First click arms confirmation
    assert.equal(env.ui.getWindow('ww-tester-window').findWidget('wwTesterDeleteButton').text, 'Confirm Delete');
    assert(sharedStore['OpenAI.RiverWaterfallBuilder.NamedTestData.v1'].names.includes('Custom Case B'),
        'First click must not delete yet');
    env.ui.getWindow('ww-tester-window').findWidget('wwTesterDeleteButton').onClick(); // Second click deletes
    assert(!sharedStore['OpenAI.RiverWaterfallBuilder.NamedTestData.v1'].names.includes('Custom Case B'),
        mode + ': Second click must delete selected test case');
}

// Test C: Custom style identity (activeStyleId & activeStyleName) persists across Test Case Save/Load
// both for pre-build drawn paths AND post-build riverLastBuiltFixtureV09134 snapshots (TC17 regression).
{
    const sharedStore = {};
    const env = makeMockEnv(sharedStore);
    const wwCtx = bootPlugin(wwSrc, env);
    const testerCtx = bootPlugin(testerSrc, env, { __waterWizardTestBridge: wwCtx.__waterWizardTestBridge });
    env.menuItems['Water Wizard']();
    env.menuItems['Water Wizard Tester']();

    // Select Grassy and create a custom style named "Grassy Spring" via real Save As path
    vm.runInContext(
        'riverSelectStyleByIdV09163("grassy"); riverOpenStyleEditorV09163(); riverSaveAsPendingNameV09163 = "Grassy Spring"; riverConfirmStyleSaveAsV09163();',
        wwCtx
    );
    const createdStyleId = vm.runInContext('activeStyleIdV09163', wwCtx);
    assert.equal(vm.runInContext('riverGetActiveStyleV09163().name', wwCtx), 'Grassy Spring');

    // 1) Pre-build drawn river save/load preserves "Grassy Spring"
    vm.runInContext('riverPoints = [{ x: 20, y: 20 }, { x: 21, y: 20 }]; riverStrokeStarts = [0]; riverErasedPoints = {}; riverLastBuiltFixtureV09134 = null;', wwCtx);
    const testerWin = env.ui.getWindow('ww-tester-window');
    testerWin.findWidget('wwTesterSaveButton').onClick();
    env.ui._submitText('TC17 Style Pre');
    const savedStore = sharedStore['OpenAI.RiverWaterfallBuilder.NamedTestData.v1'];
    assert.equal(savedStore.cases['TC17 Style Pre'].activeStyleId, createdStyleId);
    assert.equal(savedStore.cases['TC17 Style Pre'].activeStyleName, 'Grassy Spring');

    // Switch away to Forest, then Load "TC17 Style Pre" -> must restore "Grassy Spring" instead of resetting to "Grassy"
    vm.runInContext('riverSelectStyleByIdV09163("forest");', wwCtx);
    assert.equal(vm.runInContext('riverGetActiveStyleV09163().name', wwCtx), 'Forest');
    env.ui.getWindow('ww-tester-window').findWidget('wwTesterLoadButton').onClick();
    assert.equal(vm.runInContext('riverGetActiveStyleV09163().name', wwCtx), 'Grassy Spring',
        'Pre-build loaded Test Case must restore custom style Grassy Spring');

    // 2) Post-build snapshot (riverLastBuiltFixtureV09134 after clearing drawn riverPoints) preserves "Grassy Spring"
    vm.runInContext(
        'riverPoints = []; riverStrokeStarts = []; riverLastBuiltFixtureV09134 = buildRiverFixtureSnapshotV09164([[30, 30], [31, 30]], [0], [], []);',
        wwCtx
    );
    env.ui.getWindow('ww-tester-window').findWidget('wwTesterSaveButton').onClick();
    env.ui._submitText('TC17 Style Post');
    assert.equal(savedStore.cases['TC17 Style Post'].activeStyleId, createdStyleId);
    assert.equal(savedStore.cases['TC17 Style Post'].activeStyleName, 'Grassy Spring');

    vm.runInContext('riverSelectStyleByIdV09163("rocky");', wwCtx);
    assert.equal(vm.runInContext('riverGetActiveStyleV09163().name', wwCtx), 'Rocky Shore');
    env.ui.getWindow('ww-tester-window').findWidget('wwTesterLoadButton').onClick();
    assert.equal(vm.runInContext('riverGetActiveStyleV09163().name', wwCtx), 'Grassy Spring',
        'Post-build loaded Test Case must restore custom style Grassy Spring');

    // 3) Fallback match by activeStyleName if activeStyleId differs (e.g. recreated style across parks)
    savedStore.cases['TC17 Style Post'].activeStyleId = 'custom_other_machine_id';
    vm.runInContext('riverSelectStyleByIdV09163("forest");', wwCtx);
    env.ui.getWindow('ww-tester-window').findWidget('wwTesterLoadButton').onClick();
    assert.equal(vm.runInContext('riverGetActiveStyleV09163().name', wwCtx), 'Grassy Spring',
        'Name fallback must match Grassy Spring when activeStyleId belongs to another instance');
    void testerCtx;
}

console.log('PASS: clean end-user UI, stencil removal, and Water Wizard Tester bridge (direct + sharedStorage) verified');
