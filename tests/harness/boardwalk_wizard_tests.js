// Offline regression tests for Issue #56 / v0.9138:
// Step-by-step Riverwalk Boardwalk Selection Wizard ("Add a boardwalk here?" / Option B):
// - Separates Left and Right banks with open river start/end tips
// - Splits sharp ~60-90 deg corners into independent legs (Option B) while keeping diagonal runs whole
// - Places footpaths AND water-edge fences ONLY for accepted sections (Add / Add All / Skip / Previous / Next / Done)
// - Runs cleanly after Waterfall Wizard Done on stepped Riverwalks and preserves highlight until Done
'use strict';

const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const pluginPath = process.argv[2] || path.join(__dirname, '../../src/water-wizard.js');
const source = fs.readFileSync(pluginPath, 'utf8');

function buildSandbox(W, H, initCell) {
    const cells = new Array(W * H);
    const tileExtras = new Array(W * H);
    for (let y = 0; y < H; y++) {
        for (let x = 0; x < W; x++) {
            const c = initCell(x, y);
            cells[y * W + x] = {
                type: 'surface',
                baseHeight: c.b,
                baseZ: c.b * 8,
                slope: c.s || 0,
                waterHeight: c.w || 0,
                surfaceStyle: 0,
                edgeStyle: 0,
                ownership: 32,
                hasOwnership: true
            };
            tileExtras[y * W + x] = [];
        }
    }
    const logs = [];
    const footpathsPlaced = [];
    const wallsPlaced = [];
    let wfWin = null;
    let bwWin = null;
    const map = {
        size: { x: W, y: H },
        rides: [],
        getTile(x, y) {
            if (x < 0 || y < 0 || x >= W || y >= H) return null;
            const elems = [cells[y * W + x]].concat(tileExtras[y * W + x]);
            return {
                numElements: elems.length,
                elements: elems,
                getElement(i) { return this.elements[i]; }
            };
        },
        getAllEntitiesOnTile() { return []; }
    };
    const sandbox = {
        map,
        network: { mode: 'none' },
        cheats: { disableClearanceChecks: true, disableSupportLimits: true },
        park: { cash: 100000 },
        context: {
            setTimeout(f) { f(); return 1; },
            clearTimeout() {},
            setInterval() { return 1; },
            clearInterval() {},
            getRandom() { return 0.5; },
            sharedStorage: { get() { return undefined; }, set() {} },
            queryAction(n, a, cb) { if (cb) cb({ error: 0 }); },
            executeAction(action, args, cb) {
                if (action === 'landsetheight') {
                    const tx = Math.floor(args.x / 32), ty = Math.floor(args.y / 32);
                    const c = (tx >= 0 && ty >= 0 && tx < W && ty < H) ? cells[ty * W + tx] : null;
                    if (c) { c.baseHeight = args.height; c.baseZ = args.height * 8; c.slope = args.style; }
                } else if (action === 'watersetheight') {
                    const tx = Math.floor(args.x / 32), ty = Math.floor(args.y / 32);
                    const c = (tx >= 0 && ty >= 0 && tx < W && ty < H) ? cells[ty * W + tx] : null;
                    if (c) c.waterHeight = args.height * 8;
                } else if (action === 'surfacesetstyle') {
                    const x1 = Math.floor(args.x1 / 32), y1 = Math.floor(args.y1 / 32);
                    const x2 = Math.floor(args.x2 / 32), y2 = Math.floor(args.y2 / 32);
                    for (let ty = y1; ty <= y2; ty++) {
                        for (let tx = x1; tx <= x2; tx++) {
                            const c = (tx >= 0 && ty >= 0 && tx < W && ty < H) ? cells[ty * W + tx] : null;
                            if (c && args.edgeStyle !== undefined) c.edgeStyle = args.edgeStyle;
                        }
                    }
                } else if (action === 'footpathplace') {
                    footpathsPlaced.push(args);
                    const tx = Math.floor(args.x / 32), ty = Math.floor(args.y / 32);
                    if (tx >= 0 && ty >= 0 && tx < W && ty < H) {
                        tileExtras[ty * W + tx].push({ type: 'footpath', baseZ: args.z, slopeType: args.slopeType, slopeDirection: args.slopeDirection });
                    }
                } else if (action === 'wallplace') {
                    wallsPlaced.push(args);
                    const tx = Math.floor(args.x / 32), ty = Math.floor(args.y / 32);
                    if (tx >= 0 && ty >= 0 && tx < W && ty < H) {
                        tileExtras[ty * W + tx].push({ type: 'wall', object: args.object, direction: args.edge });
                    }
                }
                if (cb) cb({ error: 0 });
            }
        },
        ui: {
            tileSelection: { range: null, tiles: [] },
            tool: null,
            mainViewport: { scrollTo() {} },
            activateTool() {},
            getWindow(cls) {
                if (cls === 'rwb_boardwalk' && bwWin) return bwWin;
                return null;
            },
            openWindow(cfg) {
                if (cfg.classification && cfg.classification.indexOf('waterfall') >= 0) wfWin = cfg;
                if (cfg.classification === 'rwb_boardwalk') {
                    bwWin = { ...cfg, close() { bwWin = null; }, bringToFront() {}, findWidget() { return null; } };
                }
                return { close() {}, bringToFront() {}, findWidget() { return null; } };
            },
            showError(t, m) { logs.push('ERROR: ' + m); },
            registerMenuItem() {}
        },
        objectManager: {
            getAllObjects(kind) {
                if (kind === 'terrain_edge') return [{ index: 0, identifier: 'rct2.terrain_edge.rock', name: 'Rock' }];
                if (kind === 'wall') return [
                    { index: 0, identifier: 'rct2.scenery_wall.wallwf32', name: 'Waterfall', baseImageId: 60001 },
                    { index: 9, identifier: 'rct2.scenery_wall.wallwdps', name: 'Wooden Post Fence', baseImageId: 60011 }
                ];
                if (kind === 'footpath_surface') return [
                    { index: 0, identifier: 'rct2.footpath_surface.tarmac', name: 'Tarmac', flags: 0, baseImageId: 3001 }
                ];
                if (kind === 'footpath_railings') return [
                    { index: 0, identifier: 'rct2.footpath_railings.space', name: 'Space' }
                ];
                return [];
            }
        },
        registerPlugin() {},
        console: { log(...a) { logs.push(a.join(' ')); } }
    };
    const ctx = vm.createContext(sandbox);
    new vm.Script(source, { filename: pluginPath }).runInContext(ctx, { timeout: 25000 });
    return { ctx, cells, logs, footpathsPlaced, wallsPlaced, getWfWin: () => wfWin, getBwWin: () => bwWin };
}

function btn(win, text) {
    return win.widgets.find(w => w.type === 'button' && w.text === text);
}

// 1. Straight flat Riverwalk: 2 sections (Left & Right, open tips); Add on Section 1 places ONLY Section 1 + its fences.
{
    const h = buildSandbox(40, 30, () => ({ b: 14 }));
    const pts = [];
    for (let x = 10; x <= 20; x++) pts.push({ x, y: 15 });
    h.ctx.riverPoints = pts;
    h.ctx.riverStrokeStarts = [0];
    h.ctx.riverWidth = 2;
    h.ctx.riverDepth = 3;
    h.ctx.waterLevel = 2;
    h.ctx.landscapingWidth = 1;
    h.ctx.generateWater = true;
    h.ctx.selectBankType('riverwalk');
    h.ctx.setRiverwalkFenceByIndex(1); // Wooden Post Fence
    h.ctx.riverBuildWithFeedback();

    const bw = h.getBwWin();
    assert(bw, 'Boardwalk Wizard must open');
    assert.equal(h.footpathsPlaced.length, 0, 'Must not place footpaths before user accepts a section');
    assert.equal(h.wallsPlaced.length, 0, 'Must not place fences before user accepts a section');
    assert.equal(h.ctx.boardwalkWizardSectionsV09138.length, 4, 'Straight canal must offer 4 sections (Left, Right, Start end, End end)');
    const sec1Count = h.ctx.boardwalkWizardSectionsV09138[0].tiles.length;
    assert.equal(h.ctx.ui.tileSelection.tiles.length, sec1Count, 'Section 1 must be highlighted on map');

    btn(bw, 'Add').onClick();
    assert.equal(h.footpathsPlaced.length, 12, 'North section x=10..21 (12 tiles) must be placed');
    assert.equal(h.wallsPlaced.length, 12, 'Only North section fences (12) must be placed');
    assert(h.footpathsPlaced.every(fp => fp.y / 32 === 14), 'Only North bank (y=14) must receive footpaths');

    const bw2 = h.getBwWin();
    assert.equal(h.ctx.boardwalkWizardIndexV09138, 1, 'Wizard must advance to pending South bank');
    btn(bw2, 'Skip').onClick();

    // Now on Section 3 (West river end): Left side was added, Right side was skipped -> smart corner trim must include (9,14) and skip (9,17)!
    const bw3 = h.getBwWin();
    assert.equal(h.ctx.boardwalkWizardIndexV09138, 2, 'Wizard must advance to Start river end');
    const hlKeys = new Set(h.ctx.ui.tileSelection.tiles.map(t => `${t.x / 32},${t.y / 32}`));
    assert(hlKeys.has('9,14') && hlKeys.has('9,15') && hlKeys.has('9,16'), 'Start river end must include added Left corner (9,14)');
    assert(!hlKeys.has('9,17'), 'Start river end must trim corner beside skipped Right side (9,17)');
    btn(bw3, 'Add').onClick();

    // Skip Section 4 (East river end) and Finish
    btn(h.getBwWin(), 'Skip').onClick();
    btn(h.getBwWin(), 'Done').onClick();
    assert.equal(h.footpathsPlaced.length, 15, 'North bank (12) + smart Start end cap (3) = 15 footpaths');
    const finalKeys = new Set(h.footpathsPlaced.map(fp => `${fp.x / 32},${fp.y / 32}`));
    assert(!finalKeys.has('9,17') && !finalKeys.has('22,15'), 'Skipped Right corner (9,17) and skipped East end must stay bare');
    assert.equal(h.ctx.ui.tileSelection.tiles.length, 0, 'Done must clear map highlight');
    assert.equal(h.getBwWin(), null, 'Done must close Boardwalk Wizard window');
}

// 2. Option B sharp L-turn Riverwalk (90 deg corner): splits each side into 2 corner legs (4 sections total).
{
    const hL = buildSandbox(45, 45, () => ({ b: 14 }));
    const lPts = [];
    for (let x = 10; x <= 24; x++) lPts.push({ x, y: 15 });
    for (let y = 16; y <= 28; y++) lPts.push({ x: 24, y });
    hL.ctx.riverPoints = lPts;
    hL.ctx.riverStrokeStarts = [0];
    hL.ctx.riverWidth = 2;
    hL.ctx.riverDepth = 3;
    hL.ctx.waterLevel = 2;
    hL.ctx.landscapingWidth = 1;
    hL.ctx.generateWater = true;
    hL.ctx.selectBankType('riverwalk');
    hL.ctx.setRiverwalkStraightenMode('strong');
    hL.ctx.setRiverwalkFenceByIndex(1);
    hL.ctx.riverBuildWithFeedback();

    const secs = JSON.parse(JSON.stringify(hL.ctx.boardwalkWizardSectionsV09138));
    assert.equal(secs.length, 6, `L-shaped canal must split into 6 Option B sections (4 side legs + 2 river ends), got ${secs.length}`);
    assert.equal(secs[0].legIdx, 0);
    assert.equal(secs[2].legIdx, 1);
    assert.equal(secs[4].isEndCap, true);
    assert.equal(secs[5].isEndCap, true);

    // Accept Leg 0 Left & Leg 1 Left, skip Leg 0 Right, Leg 1 Right, and both end caps -> outer corner connects seamlessly!
    btn(hL.getBwWin(), 'Add').onClick(); // sec 0 (leg 0 L)
    btn(hL.getBwWin(), 'Skip').onClick(); // sec 1 (leg 0 R)
    btn(hL.getBwWin(), 'Add').onClick(); // sec 2 (leg 1 L)
    btn(hL.getBwWin(), 'Skip').onClick(); // sec 3 (leg 1 R)
    btn(hL.getBwWin(), 'Skip').onClick(); // sec 4 (Start end)
    btn(hL.getBwWin(), 'Skip').onClick(); // sec 5 (End end)
    btn(hL.getBwWin(), 'Done').onClick();

    const placedSet = new Set(hL.footpathsPlaced.map(fp => `${fp.x / 32},${fp.y / 32}`));
    assert(placedSet.has('15,14') && placedSet.has('25,14') && placedSet.has('26,14') && placedSet.has('26,22'),
        'Accepted outer L-bend boardwalk legs must meet cleanly around the outer corner');
    assert(!placedSet.has('15,17') && !placedSet.has('23,22'),
        'Skipped inner L-bend bank legs must remain completely bare');
}

// 3. Diagonal Riverwalk in Medium straighten mode: staircase steps must NOT chop diagonal banks into extra fragments.
{
    const hDiag = buildSandbox(55, 55, () => ({ b: 14 }));
    const diagPts = [];
    for (let i = 0; i <= 24; i++) diagPts.push({ x: 12 + i, y: 12 + i });
    hDiag.ctx.riverPoints = diagPts;
    hDiag.ctx.riverStrokeStarts = [0];
    hDiag.ctx.riverWidth = 2;
    hDiag.ctx.riverDepth = 3;
    hDiag.ctx.waterLevel = 2;
    hDiag.ctx.landscapingWidth = 1;
    hDiag.ctx.generateWater = true;
    hDiag.ctx.selectBankType('riverwalk');
    hDiag.ctx.setRiverwalkStraightenMode('medium');
    hDiag.ctx.riverBuildWithFeedback();

    const diagSecs = JSON.parse(JSON.stringify(hDiag.ctx.boardwalkWizardSectionsV09138));
    assert.equal(diagSecs.length, 4, `45-degree diagonal Riverwalk must stay 4 sections (2 continuous sides + 2 river ends), got ${diagSecs.length}`);
    assert.equal(diagSecs.filter(s => !s.isEndCap).length, 2, 'Diagonal sides must remain 2 continuous banks');
    btn(hDiag.getBwWin(), 'Add All').onClick();
    btn(hDiag.getBwWin(), 'Done').onClick();
    assert(hDiag.footpathsPlaced.length >= 30, 'Diagonal Add All must build both sides cleanly');
}

// 4. Stepped Riverwalk with waterfall: separates flat terraces from sloped ramps, supports Skip -> Previous -> Add -> Add All -> Done.
{
    const hStep = buildSandbox(60, 40, (x) => {
        if (x <= 24) return { b: 20, s: 0 };
        if (x === 25) return { b: 18, s: 12 };
        if (x === 26) return { b: 16, s: 12 };
        if (x === 27) return { b: 14, s: 12 };
        return { b: 14, s: 0 };
    });
    const stepPts = [];
    for (let x = 10; x <= 45; x++) stepPts.push({ x, y: 20 });
    hStep.ctx.riverPoints = stepPts;
    hStep.ctx.riverStrokeStarts = [0];
    hStep.ctx.riverWidth = 2;
    hStep.ctx.riverDepth = 3;
    hStep.ctx.waterLevel = 2;
    hStep.ctx.landscapingWidth = 1;
    hStep.ctx.generateWater = true;
    hStep.ctx.waterfallChurnEnabled = false;
    hStep.ctx.selectBankType('riverwalk');
    hStep.ctx.setRiverwalkFenceByIndex(1);
    hStep.ctx.riverBuildWithFeedback();

    assert.equal(hStep.getBwWin(), null, 'Boardwalk Wizard must NOT open while Waterfall Wizard is active');
    btn(hStep.getWfWin(), 'Build').onClick();
    hStep.ctx.waterfallWizardFinish();

    assert(hStep.getBwWin(), 'Boardwalk Wizard must open after Waterfall Wizard Done');
    const stepSecs = JSON.parse(JSON.stringify(hStep.ctx.boardwalkWizardSectionsV09138));
    // 3 elevation groups (upper flat, sloped waterfall ramp, lower flat) x 2 sides + 2 river ends = 8 sections!
    assert.equal(stepSecs.length, 8, `Stepped Riverwalk must split into 8 elevation/side + river-end sections (got ${stepSecs.length})`);
    assert.equal(stepSecs.filter(s => s.isEndCap).length, 2, 'Must include Start and End river-end sections');
    assert(hStep.ctx.ui.tileSelection.tiles.length > 0, 'Section 1 highlight must survive Waterfall Done cleanup');

    // Skip section 0, navigate back with << Previous, Add section 0, then Add All remaining pending sections.
    btn(hStep.getBwWin(), 'Skip').onClick();
    btn(hStep.getBwWin(), '<< Previous').onClick();
    assert.equal(hStep.ctx.boardwalkWizardIndexV09138, 0, 'Previous must return to skipped Section 1');
    btn(hStep.getBwWin(), 'Add').onClick();
    btn(hStep.getBwWin(), 'Add All').onClick();
    btn(hStep.getBwWin(), 'Done').onClick();

    assert(hStep.ctx.boardwalkWizardSectionsV09138.length === 0, 'Done must finalize wizard state');
    assert.equal(hStep.ctx.ui.tileSelection.tiles.length, 0, 'Done must clear highlight');
    assert(hStep.footpathsPlaced.some(fp => fp.slopeType === 1), 'Add All must place sloped ramp boardwalks');
    assert(hStep.wallsPlaced.length > 0, 'Added sections must receive canal fences');
}

console.log('PASS: Issue #56 Boardwalk Selection Wizard (Option B sharp corners, Left/Right split, diagonal preservation, open tips, Add/Skip/AddAll/Nav/Done) verified');
