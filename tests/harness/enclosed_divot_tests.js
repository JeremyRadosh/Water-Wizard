'use strict';

// Offline regression tests for v0.9161:
// Normalize enclosed sunken divots (pits + bounding slope walls surrounded inside
// the full river footprint by flat higher ground) alongside enclosed bumps,
// while leaving non-enclosed lower valleys and wet basins untouched.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const pluginPath = process.argv[2] || path.join(__dirname, '../../src/water-wizard.js');
const source = fs.readFileSync(pluginPath, 'utf8');

function createHarness(W, H, tileSetup) {
    const cells = new Array(W * H);
    for (let y = 0; y < H; y++) {
        for (let x = 0; x < W; x++) {
            const c = tileSetup(x, y);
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
    const logs = [];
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
        console: { log(m) { logs.push(String(m)); } }
    };
    vm.createContext(sandbox);
    new vm.Script(source, { filename: pluginPath }).runInContext(sandbox, { timeout: 30000 });
    return { sandbox, cells, logs };
}

function makeLinePoints(x0, y0, x1, y1) {
    const pts = [];
    const steps = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0));
    for (let i = 0; i <= steps; i++) {
        pts.push({
            x: Math.round(x0 + ((x1 - x0) * i) / steps),
            y: Math.round(y0 + ((y1 - y0) * i) / steps)
        });
    }
    return pts;
}

// Test 1: Enclosed pit + surrounding slopes (TC15-style) crossed by centerline
// is normalized in BOTH sync and async enclosed detectors into 1 section.
{
    const tileFn = (x, y) => {
        if (x === 30 && y >= 28 && y <= 31) return { b: 12, s: 0, w: 0 }; // flat bottom Z=96
        if (x === 29 && y >= 28 && y <= 31) return { b: 12, s: 12, w: 0 };
        if (x === 31 && y >= 28 && y <= 31) return { b: 12, s: 3, w: 0 };
        if (x === 30 && y === 27) return { b: 12, s: 6, w: 0 };
        if (x === 30 && y === 32) return { b: 12, s: 9, w: 0 };
        return { b: 14, s: 0, w: 0 }; // flat Z=112
    };
    const { sandbox, cells } = createHarness(64, 64, tileFn);
    sandbox.riverPoints = makeLinePoints(20, 30, 42, 30);
    sandbox.riverStrokeStarts = [0];
    sandbox.riverWidth = 5;
    sandbox.riverDepth = 3;
    sandbox.waterLevel = 2;
    sandbox.selectedBankType = 'gentle_slope';

    const syncBumps = vm.runInContext('findEnclosedRiverBumps()', sandbox);
    const syncDivots = syncBumps.filter(b => b.isDivot);
    assert.equal(syncDivots.length, 14, 'Sync detector must capture entire enclosed pit + slope walls (14 tiles)');
    assert(syncDivots.every(d => d.target === 14), 'Divots normalize up to enclosing height Z=112 (base 14)');

    let asyncRes = null;
    sandbox.__asyncCb = res => { asyncRes = res; };
    vm.runInContext('riverEnclosedPrepareAsyncV09021(__asyncCb, function(e){ throw e; })', sandbox);
    assert(asyncRes, 'Async enclosed preparation must complete');
    const asyncDivots = asyncRes.filter(b => b.isDivot);
    assert.equal(asyncDivots.length, 14, 'Async detector must match sync count (14 tiles)');

    for (const d of syncBumps) {
        cells[d.y * 64 + d.x].baseHeight = d.target;
        cells[d.y * 64 + d.x].slope = 0;
    }
    const plan = vm.runInContext('planFlatRiverSections()', sandbox);
    assert.equal(plan.sections.length, 1, 'Normalizing divot must unify riverbed into 1 flat section');
    assert.equal(plan.skipped.length, 0, 'No skipped sunken pit section should remain');
    sandbox.__sec = plan.sections[0];
    const terrain = vm.runInContext('buildRiverTerrainPlan(__sec.tiles)', sandbox);
    assert(!terrain.error, 'Terrain plan must succeed without error: ' + terrain.error);
}

// Test 2: Off-centerline enclosed divot sitting inside a wide painted riverbed
// (missed by 1-tile centerline) is still caught and leveled via painted seeds.
{
    const { sandbox } = createHarness(64, 64, (x, y) => {
        if (x === 30 && y === 31) return { b: 12, s: 0, w: 0 };
        if (x === 29 && y === 31) return { b: 12, s: 12, w: 0 };
        if (x === 31 && y === 31) return { b: 12, s: 3, w: 0 };
        return { b: 14, s: 0, w: 0 };
    });
    sandbox.riverPoints = makeLinePoints(20, 30, 42, 30); // centerline at y=30, divot at y=31
    sandbox.riverStrokeStarts = [0];
    sandbox.riverWidth = 5;
    sandbox.riverDepth = 3;
    sandbox.waterLevel = 2;

    const res = vm.runInContext('findEnclosedRiverBumps()', sandbox);
    const divots = res.filter(b => b.isDivot);
    assert.equal(divots.length, 3, 'Off-centerline divot within wide riverbed must be normalized');
}

// Test 3: Real downhill slope leading to a lower valley exiting the footprint
// MUST NOT be treated as an enclosed divot (real waterfalls preserved).
{
    const { sandbox } = createHarness(64, 64, (x) => {
        if (x <= 28) return { b: 16, s: 0, w: 0 }; // upper Z=128
        if (x === 29) return { b: 14, s: 12, w: 0 }; // drop slope
        return { b: 14, s: 0, w: 0 }; // lower valley extending outside footprint
    });
    sandbox.riverPoints = makeLinePoints(18, 30, 42, 30);
    sandbox.riverStrokeStarts = [0];
    sandbox.riverWidth = 5;
    sandbox.riverDepth = 3;
    sandbox.waterLevel = 2;

    const res = vm.runInContext('findEnclosedRiverBumps()', sandbox);
    assert.equal(res.filter(b => b.isDivot).length, 0, 'Open lower valley must never be filled as an enclosed divot');
}

// Test 4: Sunken basin containing existing water MUST NOT be normalized away.
{
    const { sandbox } = createHarness(64, 64, (x, y) => {
        if (x >= 29 && x <= 31 && y >= 29 && y <= 31) return { b: 10, s: 0, w: 96 };
        return { b: 14, s: 0, w: 0 };
    });
    sandbox.riverPoints = makeLinePoints(18, 30, 42, 30);
    sandbox.riverStrokeStarts = [0];
    sandbox.riverWidth = 5;
    sandbox.riverDepth = 3;
    sandbox.waterLevel = 2;

    const res = vm.runInContext('findEnclosedRiverBumps()', sandbox);
    assert.equal(res.filter(b => b.isDivot).length, 0, 'Wet pond/lake must not be altered by divot normalization');
}

console.log('PASS: enclosed_divot_tests (all 4 cases passed)');
