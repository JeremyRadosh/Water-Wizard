// Synthetic offline regression test for hybrid lake-entry joins on deep rivers (depth >= 3)
// ending 1 tile inside an existing diagonal lake shoreline (Issue #39).
'use strict';

const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const pluginPath = process.argv[2] || path.join(__dirname, '../../src/water-wizard.js');
const source = fs.readFileSync(pluginPath, 'utf8');

// Build a clean synthetic 80x80 park:
// - Upper plateau x <= 25 at baseHeight 20 (Z=160)
// - Gentle 3-tile slope x = 26..28 descending to lower plateau baseHeight 14 (Z=112)
// - Existing diagonal lake on lower right (x + y >= 82) with waterHeight 96 (base 12 -> 10 -> 8)
const W = 80, H = 80;
const cells = new Array(W * H);
for (let y = 0; y < H; y++) {
    for (let x = 0; x < W; x++) {
        let baseHeight = 14, slope = 0, waterHeight = 0;
        if (x <= 25) {
            baseHeight = 20; slope = 0;
        } else if (x === 26) {
            baseHeight = 18; slope = 12;
        } else if (x === 27) {
            baseHeight = 16; slope = 12;
        } else if (x === 28) {
            baseHeight = 14; slope = 12;
        } else {
            const d = x + y - 80;
            if (d === 0) { baseHeight = 12; slope = 14; }
            else if (d === 1) { baseHeight = 12; slope = 4; }
            else if (d === 2) { baseHeight = 10; slope = 14; waterHeight = 96; }
            else if (d === 3) { baseHeight = 10; slope = 4; waterHeight = 96; }
            else if (d === 4) { baseHeight = 8; slope = 14; waterHeight = 96; }
            else if (d === 5) { baseHeight = 8; slope = 4; waterHeight = 96; }
            else if (d >= 6) { baseHeight = 8; slope = 0; waterHeight = 96; }
        }
        cells[y * W + x] = {
            type: 'surface',
            baseHeight,
            slope,
            waterHeight,
            ownership: 32,
            hasOwnership: true
        };
    }
}

const logs = [];
const stopDialogs = [];
const map = {
    size: { x: W, y: H },
    getTile(x, y) {
        if (x < 0 || y < 0 || x >= W || y >= H) return null;
        return {
            numElements: 1,
            elements: [cells[y * W + x]],
            getElement(i) { return this.elements[i]; }
        };
    },
    getAllEntitiesOnTile() { return []; }
};

const sandbox = {
    map,
    network: { mode: 'none' },
    context: {
        setTimeout(f) { f(); return 1; },
        clearTimeout() {},
        setInterval() { return 1; },
        clearInterval() {},
        getRandom() { return 0.5; },
        sharedStorage: { get() { return undefined; }, set() {} },
        executeAction(n, a, cb) { if (cb) cb({ error: 0 }); }
    },
    ui: {
        tileSelection: { range: null, tiles: [] },
        getWindow() { return null; },
        openWindow(cfg) {
            if (cfg.title === 'River construction stopped') stopDialogs.push(cfg);
            return { close() {}, findWidget() { return null; } };
        },
        showError(t, m) { throw new Error('Unexpected UI error: ' + t + ': ' + m); },
        registerMenuItem() {}
    },
    objectManager: {
        getAllObjects(kind) {
            return kind === 'wall' ? [{ index: 0, identifier: 'rct2.scenery_wall.wallwf32' }] : [];
        }
    },
    registerPlugin() {},
    console: { log(...a) { logs.push(a.join(' ')); } }
};

vm.createContext(sandbox);
new vm.Script(source, { filename: pluginPath }).runInContext(sandbox, { timeout: 25000 });

// Draw a depth-3, waterLevel-2 river across the plateau drop and stopping 1 tile inside the lake (x=52, y=30 -> x+y=82, d=2, wet Z=96)
const pts = [];
for (let x = 14; x <= 52; x++) pts.push({ x, y: 30 });
Object.assign(sandbox, {
    riverPoints: pts,
    riverStrokeStarts: [0],
    riverWidth: 2,
    riverDepth: 3,
    waterLevel: 2,
    landscapingWidth: 0,
    generateWater: true,
    selectedBankType: 'gentle_slope',
    landscapingOptions: {
        lushVegetation: false,
        rockyShore: false,
        pathwaysWalls: false,
        sandyShore: false,
        cliffs: false
    }
});

vm.runInContext('riverBuildWithFeedback()', sandbox, { timeout: 25000 });

assert.equal(stopDialogs.length, 0, 'Hybrid deep-river lake entry must not fail construction');
assert(logs.some(l => l.includes('HYBRID ROUTE: bypassing legacy lake-mouth passes')),
    'Legacy lake-mouth passes must be bypassed while hybrid route owns the mouth');
assert(!logs.some(l => l.includes('LAKE SHALLOW RAMPS v0.890:')),
    'Legacy shallow-ramp pass must not mutate protected hybrid mouths');
assert(logs.some(l => l.includes('HYBRID MOUTH BANK FALLBACK: entry-to-water-1 retrying with full riverDepth radius=3.')),
    'Narrow entry-to-water radius must fall back to full riverDepth when depth >= 3');
const completeLog = logs.find(l => l.includes('HYBRID RJ v0.9038 COMPLETE:'));
assert(completeLog, 'Hybrid water join must complete');
assert(completeLog.includes('"severe":0'), 'Joined shoreline must have 0 severe gaps');
assert(completeLog.includes('"newSeams":0'), 'Joined shoreline must have 0 new seams');
assert(completeLog.includes('"worsenedSeams":0'), 'Joined shoreline must have 0 worsened seams');

const candidateCount = vm.runInContext('riverWaterfallCandidates.length', sandbox);
assert.equal(candidateCount, 1, 'Expected 1 waterfall candidate across plateau slope');
const wfPlan = vm.runInContext('waterfallPlanCandidate(riverWaterfallCandidates[0])', sandbox);
assert.equal(wfPlan.valid, true, 'Detected waterfall candidate must have a valid build plan');

// Issue #50: Hybrid exit-from-water joins must not falsely fail with 'no two-sided wet connection'
// on curved/bent exits, short flat exit/entry terraces before another waterfall drop, or short strokes.
function runHybridCrossingTest(pts, buildTerrain) {
    const TW = 90, TH = 80;
    const tCells = new Array(TW * TH);
    for (let y = 0; y < TH; y++) {
        for (let x = 0; x < TW; x++) {
            const t = buildTerrain(x, y);
            tCells[y * TW + x] = {
                type: 'surface', baseHeight: t.b, slope: t.s, waterHeight: t.w,
                ownership: 32, hasOwnership: true
            };
        }
    }
    const tLogs = [];
    const tStops = [];
    const tMap = {
        size: { x: TW, y: TH },
        getTile(x, y) {
            if (x < 0 || y < 0 || x >= TW || y >= TH) return null;
            return {
                numElements: 1,
                elements: [tCells[y * TW + x]],
                getElement(i) { return this.elements[i]; }
            };
        },
        getAllEntitiesOnTile() { return []; }
    };
    const tSandbox = {
        map: tMap,
        network: { mode: 'none' },
        context: {
            setTimeout(f) { f(); return 1; },
            clearTimeout() {},
            setInterval() { return 1; },
            clearInterval() {},
            getRandom() { return 0.5; },
            sharedStorage: { get() { return undefined; }, set() {} },
            executeAction(n, a, cb) { if (cb) cb({ error: 0 }); }
        },
        ui: {
            tileSelection: { range: null, tiles: [] },
            getWindow() { return null; },
            openWindow(cfg) {
                if (cfg.title === 'River construction stopped') tStops.push(cfg);
                return { close() {}, findWidget() { return null; } };
            },
            showError(t, m) { throw new Error('Unexpected UI error: ' + t + ': ' + m); },
            registerMenuItem() {}
        },
        objectManager: {
            getAllObjects(kind) {
                return kind === 'wall' ? [{ index: 0, identifier: 'rct2.scenery_wall.wallwf32' }] : [];
            }
        },
        registerPlugin() {},
        console: { log(...a) { tLogs.push(a.join(' ')); } }
    };
    vm.createContext(tSandbox);
    new vm.Script(source, { filename: pluginPath }).runInContext(tSandbox, { timeout: 25000 });
    Object.assign(tSandbox, {
        riverPoints: pts,
        riverStrokeStarts: [0],
        riverWidth: 2,
        riverDepth: 3,
        waterLevel: 2,
        landscapingWidth: 0,
        generateWater: true,
        selectedBankType: 'gentle_slope',
        landscapingOptions: {
            lushVegetation: false, rockyShore: false, pathwaysWalls: false, sandyShore: false, cliffs: false
        }
    });
    vm.runInContext('riverBuildWithFeedback()', tSandbox, { timeout: 25000 });
    return { sandbox: tSandbox, logs: tLogs, stops: tStops };
}

function makeCrossingTerrain(dropAfterX, upperEndX) {
    return function (x) {
        if (x <= upperEndX) return { b: 20, s: 0, w: 0 };
        if (x === upperEndX + 1) return { b: 18, s: 12, w: 0 };
        if (x === upperEndX + 2) return { b: 16, s: 12, w: 0 };
        if (x === upperEndX + 3) return { b: 14, s: 12, w: 0 };
        if (x === 40) return { b: 12, s: 12, w: 0 };
        if (x === 41) return { b: 10, s: 12, w: 96 };
        if (x === 42) return { b: 8, s: 12, w: 96 };
        if (x >= 43 && x <= 49) return { b: 8, s: 0, w: 96 };
        if (x === 50) return { b: 8, s: 3, w: 96 };
        if (x === 51) return { b: 10, s: 3, w: 96 };
        if (x === 52) return { b: 12, s: 3, w: 0 };
        if (dropAfterX && x === dropAfterX + 1) return { b: 12, s: 12, w: 0 };
        if (dropAfterX && x === dropAfterX + 2) return { b: 10, s: 12, w: 0 };
        if (dropAfterX && x >= dropAfterX + 3) return { b: 10, s: 0, w: 0 };
        return { b: 14, s: 0, w: 0 };
    };
}

// 2. Bend right after exiting existing water (previously rolled back with 'no two-sided wet connection')
{
    const pts = [];
    for (let x = 10; x <= 55; x++) pts.push({ x, y: 35 });
    pts.push({ x: 55, y: 36 });
    for (let x = 56; x <= 62; x++) pts.push({ x, y: 36 });
    const res = runHybridCrossingTest(pts, makeCrossingTerrain(0, 20));
    assert.equal(res.stops.length, 0, 'Curved exit-from-water must not fail or roll back');
    const done = res.logs.find(l => l.includes('HYBRID RJ v0.9038 COMPLETE:'));
    assert(done && done.includes('"exit-from-water-1"') && done.includes('"severe":0'),
        'Curved exit-from-water must complete both entry and exit joins with 0 severe gaps');
    assert.equal(vm.runInContext('riverWaterfallCandidates.length', res.sandbox), 1,
        'Curved crossing must detect upper waterfall candidate');
}

// 3. Short 4-tile & 5-tile flat exit terrace before a second waterfall drop
for (const dropAfterX of [56, 57]) {
    const pts = [];
    for (let x = 10; x <= 68; x++) pts.push({ x, y: 35 });
    const res = runHybridCrossingTest(pts, makeCrossingTerrain(dropAfterX, 20));
    assert.equal(res.stops.length, 0, `Short exit terrace (dropAfterX=${dropAfterX}) must not fail`);
    const done = res.logs.find(l => l.includes('HYBRID RJ v0.9038 COMPLETE:'));
    assert(done && done.includes('"exit-from-water-1"') && done.includes('"severe":0') && done.includes('"newSeams":0'),
        `Short exit terrace (dropAfterX=${dropAfterX}) must complete cleanly with 0 severe gaps and 0 new seams`);
    assert.equal(vm.runInContext('riverWaterfallCandidates.length', res.sandbox), 2,
        `Short exit terrace (dropAfterX=${dropAfterX}) must detect both upper and lower waterfall candidates`);
}

// 4. Short 4-tile flat entry terrace after an upper waterfall drop before existing water
{
    const pts = [];
    for (let x = 10; x <= 68; x++) pts.push({ x, y: 35 });
    const res = runHybridCrossingTest(pts, makeCrossingTerrain(0, 32));
    assert.equal(res.stops.length, 0, 'Short entry terrace before lake must not fail');
    const done = res.logs.find(l => l.includes('HYBRID RJ v0.9038 COMPLETE:'));
    assert(done && done.includes('"entry-to-water-1"') && done.includes('"severe":0') && done.includes('"newSeams":0'),
        'Short entry terrace must complete cleanly with 0 severe gaps and 0 new seams');
    assert.equal(vm.runInContext('riverWaterfallCandidates.length', res.sandbox), 1,
        'Short entry terrace must detect the upper waterfall candidate');
}

// 5. Curved wide/deep hill-to-river join (width=4, depth=3, waterLevel=2, Forest style):
//    Reproduces the outer-bend Chebyshev vs circular-brush bank clipping that previously tripped
//    fixedImpossible/no-raise rollback when Stage 1 dug deep banks right up against the mouth mask.
{
    const CW = 70, CH = 50;
    const cCells = new Array(CW * CH);
    for (let y = 0; y < CH; y++) {
        for (let x = 0; x < CW; x++) {
            let baseHeight = 20, slope = 0, waterHeight = 0;
            if (x <= 16) {
                baseHeight = 40; slope = 0;
            } else if (x >= 17 && x <= 26) {
                baseHeight = 40 - 2 * (x - 16);
                slope = 12;
            } else {
                // Diagonal existing normal river at water Z=144 (baseHeight 14, banks 16/18 -> 20)
                // running diagonally across the lower right terrace
                const d = (x - 36) + (y - 25);
                if (d === -2) { baseHeight = 18; slope = 14; }
                else if (d === -1) { baseHeight = 18; slope = 4; }
                else if (d === 0) { baseHeight = 16; slope = 14; waterHeight = 144; }
                else if (d === 1) { baseHeight = 16; slope = 4; waterHeight = 144; }
                else if (d === 2) { baseHeight = 14; slope = 14; waterHeight = 144; }
                else if (d === 3) { baseHeight = 14; slope = 4; waterHeight = 144; }
                else if (d >= 4) { baseHeight = 14; slope = 0; waterHeight = 144; }
            }
            cCells[y * CW + x] = {
                type: 'surface', baseHeight, slope, waterHeight,
                surfaceStyle: 0, edgeStyle: 0, ownership: 32, hasOwnership: true
            };
        }
    }
    const cLogs = [], cStops = [];
    const cMap = {
        size: { x: CW, y: CH },
        getTile(x, y) {
            if (x < 0 || y < 0 || x >= CW || y >= CH) return null;
            return { numElements: 1, elements: [cCells[y * CW + x]], getElement(i) { return this.elements[i]; } };
        },
        getAllEntitiesOnTile() { return []; }
    };
    const cSandbox = {
        map: cMap,
        network: { mode: 'none' },
        context: {
            setTimeout(f) { f(); return 1; },
            clearTimeout() {},
            setInterval() { return 1; },
            clearInterval() {},
            getRandom() { return 0.5; },
            sharedStorage: { get() { return undefined; }, set() {} },
            executeAction(n, a, cb) { if (cb) cb({ error: 0 }); }
        },
        ui: {
            tileSelection: { range: null, tiles: [] },
            getWindow() { return null; },
            openWindow(cfg) {
                if (cfg.title === 'River construction stopped') cStops.push(cfg);
                return { close() {}, findWidget() { return null; } };
            },
            showError(t, m) { throw new Error('Unexpected UI error: ' + t + ': ' + m); },
            registerMenuItem() {}
        },
        objectManager: {
            getAllObjects(kind) {
                if (kind === 'wall') return [{ index: 0, identifier: 'rct2.scenery_wall.wallwf32' }];
                if (kind === 'terrain_surface') return [
                    { index: 0, identifier: 'rct2.terrain_surface.grass', name: 'Grass' },
                    { index: 2, identifier: 'rct2.terrain_surface.grass_clumps', name: 'Dirt & Grass Clumps' },
                    { index: 3, identifier: 'rct2.terrain_surface.rock', name: 'Rock' }
                ];
                return [];
            }
        },
        registerPlugin() {},
        console: { log(...a) { cLogs.push(a.join(' ')); } }
    };
    vm.createContext(cSandbox);
    new vm.Script(source, { filename: pluginPath }).runInContext(cSandbox, { timeout: 25000 });
    // Curved path descending hill and jogging +1 in Y right before entering diagonal existing river
    const curvedPts = [
        { x: 11, y: 24 }, { x: 12, y: 24 }, { x: 13, y: 24 }, { x: 14, y: 24 }, { x: 15, y: 24 }, { x: 16, y: 24 },
        { x: 17, y: 24 }, { x: 18, y: 24 }, { x: 19, y: 24 }, { x: 20, y: 24 }, { x: 21, y: 24 }, { x: 21, y: 23 },
        { x: 22, y: 23 }, { x: 23, y: 23 }, { x: 24, y: 23 }, { x: 25, y: 23 }, { x: 26, y: 23 }, { x: 27, y: 23 },
        { x: 28, y: 23 }, { x: 29, y: 23 }, { x: 30, y: 23 }, { x: 31, y: 24 }, { x: 32, y: 24 }, { x: 33, y: 24 },
        { x: 34, y: 25 }, { x: 35, y: 25 }, { x: 36, y: 25 }
    ];
    Object.assign(cSandbox, {
        riverPoints: curvedPts,
        riverStrokeStarts: [0],
        riverWidth: 4,
        riverDepth: 3,
        waterLevel: 2,
        landscapingWidth: 4,
        generateWater: true,
        selectedBankType: 'gentle_slope',
        landscapingOptions: {
            lushVegetation: true, rockyShore: false, pathwaysWalls: false, sandyShore: false, cliffs: false
        }
    });
    vm.runInContext('riverBuildWithFeedback()', cSandbox, { timeout: 25000 });

    assert.equal(cStops.length, 0, 'Curved wide/deep Forest hill-to-river join must not fail or roll back');
    const cDone = cLogs.find(l => l.includes('HYBRID RJ v0.9038 COMPLETE:'));
    assert(cDone && cDone.includes('"severe":0') && cDone.includes('"newSeams":0') && cDone.includes('"worsenedSeams":0') && cDone.includes('"totalAfter":0'),
        'Curved wide/deep Forest hill-to-river join must achieve 0 severe gaps, 0 new seams, and totalAfter=0');
    assert(cLogs.some(l => l.includes('FOREST hybrid mouths:')),
        'Forest texture must paint across the completed hybrid mouth');
    assert.equal(vm.runInContext('riverWaterfallCandidates.length', cSandbox), 1,
        'Curved hill-to-river join must detect the upper hill waterfall candidate');
    const cWfPlan = vm.runInContext('waterfallPlanCandidate(riverWaterfallCandidates[0])', cSandbox);
    assert.equal(cWfPlan.valid, true, 'Detected upper hill waterfall candidate must be valid');

    // Verify exact zero-seam continuity across the entire lower confluence (x=28..39, y=18..31)
    const corner = (b, s, c) => cSandbox.rwbWJCorner(b, s, c);
    for (let y = 18; y <= 31; y++) {
        for (let x = 28; x <= 39; x++) {
            const a = cCells[y * CW + x], r = cCells[y * CW + (x + 1)], d = cCells[(y + 1) * CW + x];
            const gx = Math.max(Math.abs(corner(a.baseHeight, a.slope, 3) - corner(r.baseHeight, r.slope, 0)),
                Math.abs(corner(a.baseHeight, a.slope, 2) - corner(r.baseHeight, r.slope, 1)));
            const gy = Math.max(Math.abs(corner(a.baseHeight, a.slope, 1) - corner(d.baseHeight, d.slope, 0)),
                Math.abs(corner(a.baseHeight, a.slope, 2) - corner(d.baseHeight, d.slope, 3)));
            assert.equal(gx, 0, `Expected 0 horizontal seam gap at ${x},${y} -> ${x + 1},${y}, got ${gx}`);
            assert.equal(gy, 0, `Expected 0 vertical seam gap at ${x},${y} -> ${x},${y + 1}, got ${gy}`);
        }
    }
}

console.log('PASS: hybrid deep-river lake entry, curved hill-to-river mouth join & exit-from-water regressions (Issue #39 & #50: 0 severe gaps, valid waterfalls)');
