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

console.log('PASS: hybrid deep-river 1-tile lake entry regression (0 severe gaps, 0 seams, 1 valid waterfall)');
