'use strict';

// Offline regression tests for v0.9159:
// Waterfall Construction and Boardwalk Construction share one screen position,
// preserve user-dragged placement across steps/builds, and re-anchor when the
// main Water Wizard window moves.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const pluginPath = process.argv[2] || path.join(__dirname, '../../src/water-wizard.js');
const source = fs.readFileSync(pluginPath, 'utf8');

const mainWin = {
    classification: 'river-waterfall-builder',
    x: 0,
    y: 500,
    width: 340,
    height: 596,
    findWidget() { return null; },
    close() {},
    bringToFront() {}
};

const openWindows = new Map();
openWindows.set('river-waterfall-builder', mainWin);

const sandbox = {
    map: {
        size: { x: 64, y: 64 },
        rides: [],
        getRide() { return null; },
        getTile() {
            return {
                numElements: 1,
                elements: [{ type: 'surface', baseHeight: 14, slope: 0, waterHeight: 0, ownership: 32, hasOwnership: true }],
                getElement(i) { return this.elements[i]; }
            };
        },
        getAllEntitiesOnTile() { return []; }
    },
    registerPlugin() {},
    network: { mode: 'none' },
    cheats: { disableClearanceChecks: true },
    park: { cash: 100000 },
    context: {
        setTimeout(f) { f(); return 1; },
        clearTimeout() {},
        setInterval() { return 1; },
        clearInterval() {},
        sharedStorage: { get() { return undefined; }, set() {} },
        queryAction(n, a, cb) { if (cb) cb({ error: 0 }); },
        executeAction(n, a, cb) { if (cb) cb({ error: 0 }); }
    },
    ui: {
        width: 1280,
        height: 720,
        tileSelection: { range: null, tiles: [] },
        tool: null,
        mainViewport: { scrollTo() {} },
        activateTool() {},
        getWindow(cls) { return openWindows.get(cls) || null; },
        openWindow(cfg) {
            const wMap = new Map();
            const list = (cfg.widgets || []).map(w => Object.assign({}, w));
            list.forEach(w => { if (w.name) wMap.set(w.name, w); });
            const win = {
                ...cfg,
                widgets: list,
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
        registerMenuItem() {}
    },
    console: { log() {} }
};

vm.createContext(sandbox);
new vm.Script(source, { filename: pluginPath }).runInContext(sandbox, { timeout: 30000 });

function run(code) {
    return vm.runInContext(code, sandbox, { timeout: 30000 });
}

function makeWaterfallCandidate(upperZ, lowerZ) {
    return {
        upper: { z: upperZ, region: 2 },
        lower: { z: lowerZ, region: 1 },
        geometry: {
            axis: 'x',
            upperMouth: { long: 20, left: 10, right: 12 },
            lowerMouth: { long: 24, left: 10, right: 12 },
            span: 4
        },
        stepPlan: {
            valid: true, heightLevels: 1, span: 2, steps: 1, maxSteps: 1,
            overlapWidth: 2, warnings: [], allTiles: [], dropTiles: [], poolTiles: []
        }
    };
}

const plain = p => (p ? { x: p.x, y: p.y } : null);

// Test 1: Default resolved position matches identically for Waterfall (396x300)
// and Boardwalk (396x196) even when main window sits near the bottom edge.
{
    mainWin.x = 0;
    mainWin.y = 500;
    const wfPos = run('riverWizardResolvePositionV09159(396, 300)');
    const bwPos = run('riverWizardResolvePositionV09159(396, 196)');
    assert.deepEqual(plain(wfPos), { x: 352, y: 412 }, 'Waterfall default clamps bottom-aligned at y=412');
    assert.deepEqual(plain(bwPos), plain(wfPos), 'Boardwalk default must match Waterfall exact (x, y)');
}

// Test 2: Drag Waterfall popup -> Finish -> Boardwalk opens at exact same spot.
{
    mainWin.x = 0;
    mainWin.y = 40;
    run(`
        riverWizardSharedPositionV09159 = null;
        waterfallWizardLastPosition = null;
        boardwalkWizardLastPositionV09138 = null;
        riverWizardSharedMainAnchorV09159 = null;
        riverWaterfallCandidates = [${JSON.stringify(makeWaterfallCandidate(144, 128))}];
        waterfallWizardOrder();
        waterfallWizardRefresh = function() {};
        waterfallPreviewRefresh = function() {};
        waterfallPreviewOpen();
    `);
    const wfWin = sandbox.ui.getWindow(sandbox.waterfallPreviewWindowClass);
    assert(wfWin, 'Waterfall window should open');
    wfWin.x = 610;
    wfWin.y = 140;
    wfWin.onUpdate();
    run('waterfallWizardFinish()');
    run(`
        boardwalkWizardActiveV09138 = true;
        boardwalkWizardBusyV09138 = false;
        boardwalkWizardBatchActiveV09138 = false;
        boardwalkWizardIndexV09138 = 0;
        boardwalkWizardSectionsV09138 = [{ id: 1, kindLabel: 'Left bank', tiles: [{ x: 10, y: 10 }], state: 'pending' }];
        boardwalkPreviewOpenV09138();
    `);
    const bwWin = sandbox.ui.getWindow(sandbox.boardwalkWindowClassV09138);
    assert(bwWin, 'Boardwalk window should open');
    assert.equal(bwWin.x, 610, 'Boardwalk must open at dragged Waterfall x');
    assert.equal(bwWin.y, 140, 'Boardwalk must open at dragged Waterfall y');
}

// Test 3: Drag Boardwalk popup -> Finish -> next build Waterfall opens there.
{
    const bwWin = sandbox.ui.getWindow(sandbox.boardwalkWindowClassV09138);
    assert(bwWin, 'Boardwalk window active');
    bwWin.x = 470;
    bwWin.y = 210;
    bwWin.onUpdate();
    run('boardwalkWizardFinishV09138()');
    run(`
        riverWaterfallCandidates = [${JSON.stringify(makeWaterfallCandidate(144, 128))}];
        waterfallWizardOrder();
        waterfallPreviewOpen();
    `);
    const wfWin2 = sandbox.ui.getWindow(sandbox.waterfallPreviewWindowClass);
    assert(wfWin2, 'Second-build Waterfall window should open');
    assert.equal(wfWin2.x, 470, 'Next Waterfall build must inherit dragged Boardwalk x');
    assert.equal(wfWin2.y, 210, 'Next Waterfall build must inherit dragged Boardwalk y');
    run('waterfallWizardFinish()');
}

// Test 4: Moving the main Water Wizard window clears dragged offset so both
// popups re-anchor together beside the new main window spot.
{
    mainWin.x = 850;
    mainWin.y = 40;
    run(`
        riverWaterfallCandidates = [${JSON.stringify(makeWaterfallCandidate(144, 128))}];
        waterfallWizardOrder();
        waterfallPreviewOpen();
    `);
    const wfWinMoved = sandbox.ui.getWindow(sandbox.waterfallPreviewWindowClass);
    assert.equal(wfWinMoved.x, 442, 'Moved main window re-anchors Waterfall to left side x=442');
    assert.equal(wfWinMoved.y, 40, 'Moved main window re-anchors Waterfall to y=40');
    run('waterfallWizardFinish()');

    run(`
        boardwalkWizardActiveV09138 = true;
        boardwalkWizardIndexV09138 = 0;
        boardwalkWizardSectionsV09138 = [{ id: 1, kindLabel: 'Left bank', tiles: [{ x: 10, y: 10 }], state: 'pending' }];
        boardwalkPreviewOpenV09138();
    `);
    const bwWinMoved = sandbox.ui.getWindow(sandbox.boardwalkWindowClassV09138);
    assert.equal(bwWinMoved.x, 442, 'Boardwalk must also open at moved anchor x=442');
    assert.equal(bwWinMoved.y, 40, 'Boardwalk must also open at moved anchor y=40');
    run('boardwalkWizardFinishV09138()');
}

// Test 5: Shared position clamps safely inside 1280x720 viewport bounds.
{
    run('riverWizardRememberPositionV09159({ x: 1200, y: 650 });');
    const clamped = run('riverWizardResolvePositionV09159(396, 300);');
    assert.deepEqual(plain(clamped), { x: 876, y: 412 }, 'Oversized position clamps cleanly inside screen');
}

console.log('PASS: wizard_popup_position_tests (all 5 cases passed)');
