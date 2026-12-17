'use strict';

// Offline regression tests for v0.9158:
// Prevent backup 'painted path' waterfall recovery from stitching multiple
// hillsides across off-canal raw mouse drift (e.g. Riverwalk Auto-straighten)
// or leapfrogging over existing downhill waterfall chains.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const pluginPath = process.argv[2] || path.join(__dirname, '../../src/water-wizard.js');
const source = fs.readFileSync(pluginPath, 'utf8');

function createHarness(W, H, setupTile) {
    const cells = new Array(W * H);
    for (let y = 0; y < H; y++) {
        for (let x = 0; x < W; x++) {
            const c = setupTile(x, y);
            cells[y * W + x] = {
                type: 'surface',
                baseHeight: c.b,
                slope: c.s || 0,
                waterHeight: c.w || 0,
                surfaceStyle: 0,
                edgeStyle: 0,
                ownership: 32,
                hasOwnership: true
            };
        }
    }
    const map = {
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
    };
    const logs = [];
    const sandbox = {
        map,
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
            tileSelection: { range: null, tiles: [] },
            tool: null,
            mainViewport: { scrollTo() {} },
            activateTool() {},
            getWindow() { return null; },
            openWindow() { return { findWidget() { return null; }, close() {}, bringToFront() {} }; },
            showError() {},
            registerMenuItem() {}
        },
        console: { log(msg) { logs.push(String(msg)); } }
    };
    vm.createContext(sandbox);
    new vm.Script(source, { filename: pluginPath }).runInContext(sandbox, { timeout: 30000 });
    return { sandbox, logs };
}

function rectTiles(x0, x1, y0, y1) {
    const out = [];
    for (let y = y0; y <= y1; y++) {
        for (let x = x0; x <= x1; x++) out.push({ x, y });
    }
    return out;
}

// Test 1: Riverwalk Auto-straighten across 3 terraces where raw mouse drag
// bows north outside the straightened canal around the middle terrace (TC14).
{
    const { sandbox, logs } = createHarness(140, 80, (x, y) => {
        if (x === 105) return { b: 16, s: 12, w: 0 };
        if (x === 111) return { b: 14, s: 12, w: 0 };
        if (x <= 104) return (y >= 58 && y <= 60) ? { b: 18, s: 0, w: 160 } : { b: 21, s: 0, w: 0 };
        if (x <= 110) return (y >= 58 && y <= 60) ? { b: 16, s: 0, w: 144 } : { b: 19, s: 0, w: 0 };
        const inLower = (y >= 58 && y <= 60) || (x >= 123 && x <= 125 && y >= 58 && y <= 70);
        return inLower ? { b: 14, s: 0, w: 128 } : { b: 17, s: 0, w: 0 };
    });
    const sections = [
        { z: 14, tiles: rectTiles(112, 125, 58, 60).concat(rectTiles(123, 125, 61, 70)), banks: [] },
        { z: 16, tiles: rectTiles(106, 110, 58, 60), banks: [] },
        { z: 18, tiles: rectTiles(93, 104, 58, 60), banks: [] }
    ];
    sandbox.riverWidth = 3;
    sandbox.riverDepth = 3;
    sandbox.waterLevel = 2;
    sandbox.selectedBankType = 'riverwalk';
    sandbox.riverwalkStraightenMode = 'strong';
    sandbox.riverStrokeStarts = [0];
    sandbox.riverPoints = [
        { x: 94, y: 59 }, { x: 98, y: 59 },
        { x: 104, y: 57 }, { x: 108, y: 56 }, { x: 112, y: 57 },
        { x: 118, y: 59 }, { x: 124, y: 59 }, { x: 124, y: 70 }
    ];
    sandbox.__sec = sections;
    vm.runInContext('detectRiverWaterfallCandidates(__sec, false)', sandbox);
    const cands = sandbox.riverWaterfallCandidates;
    assert.equal(cands.length, 2, 'Riverwalk 3-tier bow must emit exactly 2 real waterfall candidates, not 3');
    assert(!cands.some(c => c.upper.region === 3 && c.lower.region === 1),
        'Phantom Z=144 -> Z=112 leapfrog candidate must not be created');
    assert(!sandbox.riverWaterfallCandidateTiles.some(t => t.y < 58),
        'Off-canal grass tiles (y<58) must not appear in waterfall candidate highlight');
    assert(!logs.some(l => l.indexOf('source=painted path') >= 0),
        'Test 1 off-canal drift must produce zero painted-path candidates');
}

// Test 2: Fast draw sample jumping straight from Region 3 -> Slope 1 -> Slope 2 -> Region 1
// inside the painted bed without hitting a Region 2 centerline sample.
{
    const { sandbox, logs } = createHarness(140, 80, (x, y) => {
        if (x === 105) return { b: 16, s: 12, w: 0 };
        if (x === 111) return { b: 14, s: 12, w: 0 };
        if (x <= 104) return (y >= 58 && y <= 60) ? { b: 18, s: 0, w: 160 } : { b: 21, s: 0, w: 0 };
        if (x <= 110) return (y >= 58 && y <= 60) ? { b: 16, s: 0, w: 144 } : { b: 19, s: 0, w: 0 };
        return (y >= 58 && y <= 60) ? { b: 14, s: 0, w: 128 } : { b: 17, s: 0, w: 0 };
    });
    const sections = [
        { z: 14, tiles: rectTiles(112, 120, 58, 60), banks: [] },
        { z: 16, tiles: rectTiles(106, 110, 58, 60), banks: [] },
        { z: 18, tiles: rectTiles(93, 104, 58, 60), banks: [] }
    ];
    sandbox.riverWidth = 3;
    sandbox.riverDepth = 3;
    sandbox.waterLevel = 2;
    sandbox.selectedBankType = 'forest';
    sandbox.riverStrokeStarts = [0];
    sandbox.riverPoints = [
        { x: 93, y: 59 }, { x: 104, y: 59 }, { x: 105, y: 59 },
        { x: 111, y: 59 }, { x: 112, y: 59 }, { x: 120, y: 59 }
    ];
    sandbox.__sec = sections;
    vm.runInContext('detectRiverWaterfallCandidates(__sec, false)', sandbox);
    const cands = sandbox.riverWaterfallCandidates;
    assert.equal(cands.length, 2, 'Fast draw over 2 accepted falls must emit exactly 2 candidates');
    assert(!cands.some(c => c.upper.region === 3 && c.lower.region === 1),
        'Painted path must not create a phantom leapfrog candidate across accepted waterfall chain');
    assert(logs.some(l => l.indexOf('WATERFALL SUPPLEMENTARY SKIP: painted path upper region 3 -> lower region 1 skipped') >= 0),
        'Skip reason must be logged for diagnostics');
}

// Test 3: Genuine painted-path recovery over an unconnected 3-tile dry shelf
// inside the painted bed (too wide for 'nearby mouth') MUST still succeed.
{
    const { sandbox } = createHarness(140, 80, (x, y) => {
        if (x === 105) return { b: 16, s: 12, w: 0 };
        if (x >= 106 && x <= 108) return { b: 16, s: 0, w: 0 }; // flat dry shelf (not in sections)
        if (x === 109) return { b: 14, s: 12, w: 0 };
        if (x <= 104) return (y >= 58 && y <= 60) ? { b: 18, s: 0, w: 160 } : { b: 21, s: 0, w: 0 };
        return (y >= 58 && y <= 60) ? { b: 14, s: 0, w: 128 } : { b: 17, s: 0, w: 0 };
    });
    const sections = [
        { z: 14, tiles: rectTiles(110, 120, 58, 60), banks: [] },
        { z: 18, tiles: rectTiles(93, 104, 58, 60), banks: [] }
    ];
    sandbox.riverWidth = 3;
    sandbox.riverDepth = 3;
    sandbox.waterLevel = 2;
    sandbox.selectedBankType = 'forest';
    sandbox.riverStrokeStarts = [0];
    sandbox.riverPoints = [
        { x: 93, y: 59 }, { x: 104, y: 59 }, { x: 105, y: 59 },
        { x: 107, y: 59 }, { x: 109, y: 59 }, { x: 110, y: 59 }, { x: 120, y: 59 }
    ];
    sandbox.__sec = sections;
    vm.runInContext('detectRiverWaterfallCandidates(__sec, false)', sandbox);
    const cands = sandbox.riverWaterfallCandidates;
    assert.equal(cands.length, 1, 'Dry-shelf two-slope bridge must still recover 1 painted-path waterfall');
    assert.equal(cands[0].source, 'painted path');
    assert.equal(cands[0].upper.region, 2);
    assert.equal(cands[0].lower.region, 1);
}

// Test 4: An independent distant parallel branch between shared elevation sections
// that relies on painted-path recovery must NOT be suppressed by another branch's chain.
{
    const { sandbox } = createHarness(140, 80, (x, y) => {
        const branchA = (y >= 18 && y <= 22);
        const branchB = (y >= 58 && y <= 62);
        if (branchA) {
            if (x === 105) return { b: 16, s: 12, w: 0 };
            if (x === 111) return { b: 14, s: 12, w: 0 };
            if (x <= 104) return (y >= 19 && y <= 21) ? { b: 18, s: 0, w: 160 } : { b: 21, s: 0, w: 0 };
            if (x <= 110) return (y >= 19 && y <= 21) ? { b: 16, s: 0, w: 144 } : { b: 19, s: 0, w: 0 };
            return (y >= 19 && y <= 21) ? { b: 14, s: 0, w: 128 } : { b: 17, s: 0, w: 0 };
        }
        if (branchB) {
            if (x === 105) return { b: 16, s: 12, w: 0 };
            if (x >= 106 && x <= 108) return { b: 16, s: 0, w: 0 };
            if (x === 109) return { b: 14, s: 12, w: 0 };
            if (x <= 104) return (y >= 59 && y <= 61) ? { b: 18, s: 0, w: 160 } : { b: 21, s: 0, w: 0 };
            return (y >= 59 && y <= 61) ? { b: 14, s: 0, w: 128 } : { b: 17, s: 0, w: 0 };
        }
        return { b: 21, s: 0, w: 0 };
    });
    const sections = [
        { z: 14, tiles: rectTiles(112, 120, 19, 21).concat(rectTiles(110, 120, 59, 61)), banks: [] },
        { z: 16, tiles: rectTiles(106, 110, 19, 21), banks: [] },
        { z: 18, tiles: rectTiles(93, 104, 19, 21).concat(rectTiles(93, 104, 59, 61)), banks: [] }
    ];
    sandbox.riverWidth = 3;
    sandbox.riverDepth = 3;
    sandbox.waterLevel = 2;
    sandbox.selectedBankType = 'forest';
    sandbox.riverStrokeStarts = [0, 6];
    sandbox.riverPoints = [
        // Branch A stroke (y=20)
        { x: 93, y: 20 }, { x: 104, y: 20 }, { x: 105, y: 20 },
        { x: 108, y: 20 }, { x: 111, y: 20 }, { x: 120, y: 20 },
        // Branch B stroke (y=60)
        { x: 93, y: 60 }, { x: 104, y: 60 }, { x: 105, y: 60 },
        { x: 107, y: 60 }, { x: 109, y: 60 }, { x: 110, y: 60 }, { x: 120, y: 60 }
    ];
    sandbox.__sec = sections;
    vm.runInContext('detectRiverWaterfallCandidates(__sec, false)', sandbox);
    const cands = sandbox.riverWaterfallCandidates;
    assert.equal(cands.length, 3, 'Distant parallel branch painted-path waterfall must not be suppressed');
    assert(cands.some(c => c.source === 'painted path' && c.upper.region === 3 && c.lower.region === 1),
        'Branch B painted-path candidate must remain active');
}

console.log('PASS: painted_path_phantom_waterfall_tests (all 4 cases passed)');
