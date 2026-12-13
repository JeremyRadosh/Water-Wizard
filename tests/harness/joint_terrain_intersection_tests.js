// Synthetic offline regression test for same-level river intersection shore smoothing
// in JOINT TERRAIN v0.9008 (Issue #45): verifies 0 cliff seams, 0 dry underwater holes,
// intact original water height, and smooth diagonal-bank boundary tapering.
'use strict';

const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const pluginPath = process.argv[2] || path.join(__dirname, '../../src/water-wizard.js');
const source = fs.readFileSync(pluginPath, 'utf8');

function buildWorld(W, H) {
    const tiles = [];
    for (let y = 0; y < H; y++) {
        tiles[y] = [];
        for (let x = 0; x < W; x++) {
            tiles[y][x] = {
                numElements: 1,
                elements: [{
                    type: 'surface',
                    baseHeight: 14,
                    slope: 0,
                    waterHeight: 0,
                    surfaceStyle: 0,
                    edgeStyle: 0,
                    hasOwnership: true
                }],
                getElement(i) { return this.elements[i]; }
            };
        }
    }

    const logs = [];
    let timers = [];
    let nextTimerId = 1;
    const map = {
        size: { x: W, y: H },
        getTile(x, y) { return (x >= 0 && y >= 0 && x < W && y < H) ? tiles[y][x] : null; },
        getAllEntitiesOnTile() { return []; }
    };
    const ui = {
        tileSelection: { range: null, tiles: [] },
        tool: null,
        getWindow() { return null; },
        openWindow() { return { close() {}, bringToFront() {}, findWidget() { return null; } }; },
        registerMenuItem() {},
        showError(t, m) { logs.push('SHOW_ERROR: ' + m); }
    };
    const context = {
        sharedStorage: { get() {}, set() {} },
        setInterval() { return 0; },
        clearInterval() {},
        setTimeout(fn) { const id = nextTimerId++; timers.push({ id, fn }); return id; },
        clearTimeout(id) { timers = timers.filter(t => t.id !== id); },
        executeAction(action, args, cb) {
            if (action === 'watersetheight') {
                const tx = Math.floor(args.x / 32), ty = Math.floor(args.y / 32);
                const s = map.getTile(tx, ty).elements[0];
                s.waterHeight = args.height > s.baseHeight ? args.height * 8 : 0;
            }
            if (cb) cb({ error: 0 });
        },
        queryAction(action, args, cb) { if (cb) cb({ error: 0 }); }
    };
    const objectManager = {
        getAllObjects(kind) {
            if (kind === 'terrain_surface') return [
                { identifier: 'rct2.terrain_surface.grass', index: 0 },
                { identifier: 'rct2.terrain_surface.grass_clumps', index: 6 },
                { identifier: 'rct2.terrain_surface.rock', index: 9 }
            ];
            return [];
        }
    };
    const sandbox = {
        map, ui, context, objectManager,
        network: { mode: 'none' },
        cheats: { disableSupportLimits: true },
        park: { cash: 100000 },
        console: { log(msg) { logs.push(String(msg)); } },
        registerPlugin() {}
    };
    sandbox.globalThis = sandbox;
    const ctx = vm.createContext(sandbox);
    new vm.Script(source, { filename: pluginPath }).runInContext(ctx, { timeout: 10000 });

    function flush() {
        let guard = 0;
        while (timers.length && guard++ < 5000) {
            for (const t of timers.splice(0, timers.length)) t.fn();
        }
    }

    function countSeams() {
        const pairs = ctx.RWB_EDGE_PAIRS_2;
        let count = 0, maxGap = 0;
        for (let y = 1; y < H - 1; y++) {
            for (let x = 1; x < W - 1; x++) {
                const sa = tiles[y][x].elements[0];
                const sbX = tiles[y][x + 1].elements[0];
                const gX = ctx.rwbPhysicalEdgeMaxGap({ b: sa.baseHeight, m: sa.slope }, { b: sbX.baseHeight, m: sbX.slope }, pairs[0]);
                if (gX > 0) { count++; if (gX > maxGap) maxGap = gX; }
                const sbY = tiles[y + 1][x].elements[0];
                const gY = ctx.rwbPhysicalEdgeMaxGap({ b: sa.baseHeight, m: sa.slope }, { b: sbY.baseHeight, m: sbY.slope }, pairs[1]);
                if (gY > 0) { count++; if (gY > maxGap) maxGap = gY; }
            }
        }
        return { count, maxGap };
    }

    function countDryUnderwaterHoles(waterZ) {
        const dirs = [[1, 0], [-1, 0], [0, 1], [0, -1]];
        const holes = [];
        for (let y = 1; y < H - 1; y++) {
            for (let x = 1; x < W - 1; x++) {
                const s = tiles[y][x].elements[0];
                if (s.waterHeight === 0 && s.baseHeight < waterZ / 8) {
                    if (dirs.some(([dx, dy]) => tiles[y + dy][x + dx].elements[0].waterHeight === waterZ)) {
                        holes.push({ x, y, b: s.baseHeight, m: s.slope });
                    }
                }
            }
        }
        return holes;
    }

    return { ctx, tiles, logs, flush, countSeams, countDryUnderwaterHoles };
}

// Construct a clean synthetic world with TWO diagonal existing rivers (depth=3, waterLevel=2, Z=96),
// then build a crossing river straight through both at the same water level (Z=96).
{
    const W = 80, H = 64;
    const w = buildWorld(W, H);

    // 1. Build existing river #1 (diagonal SW->NE across left half)
    const r1Pts = [];
    for (let i = 0; i < 36; i++) r1Pts.push([14 + Math.round(i * 0.35), 10 + i]);
    w.ctx.loadRiverTestSelection({
        format: 1, mapWidth: W, mapHeight: H,
        points: r1Pts, strokeStarts: [0],
        riverWidth: 2, riverDepth: 3, waterLevel: 2, landscapingWidth: 0,
        generateWater: true, selectedBankType: 'gentle_slope',
        landscapingOptions: { lushVegetation: false, rockyShore: false, pathwaysWalls: false, sandyShore: false, cliffs: false },
        waterfallSettings: []
    }, 'Existing River 1');
    w.ctx.riverBuildWithFeedback();
    w.flush();

    // 2. Build existing river #2 (diagonal NW->SE across right half, well separated from river #1)
    const r2Pts = [];
    for (let i = 0; i < 36; i++) r2Pts.push([60 - Math.round(i * 0.35), 10 + i]);
    w.ctx.loadRiverTestSelection({
        format: 1, mapWidth: W, mapHeight: H,
        points: r2Pts, strokeStarts: [0],
        riverWidth: 2, riverDepth: 3, waterLevel: 2, landscapingWidth: 0,
        generateWater: true, selectedBankType: 'gentle_slope',
        landscapingOptions: { lushVegetation: false, rockyShore: false, pathwaysWalls: false, sandyShore: false, cliffs: false },
        waterfallSettings: []
    }, 'Existing River 2');
    w.ctx.riverBuildWithFeedback();
    w.flush();

    assert.equal(w.countSeams().count, 0, 'Existing rivers must start with 0 cliff seams');

    // Snapshot original existing-water tiles to verify water level is never altered
    const origWater = [];
    for (let y = 0; y < H; y++) {
        for (let x = 0; x < W; x++) {
            const wh = w.tiles[y][x].elements[0].waterHeight;
            if (wh > 0) origWater.push({ x, y, wh });
        }
    }

    // 3. Build new crossing river horizontally through BOTH existing rivers (with Forest landscaping)
    w.logs.length = 0;
    const crossPts = [];
    for (let x = 8; x <= 70; x++) crossPts.push([x, 28]);
    w.ctx.loadRiverTestSelection({
        format: 1, mapWidth: W, mapHeight: H,
        points: crossPts, strokeStarts: [0],
        riverWidth: 2, riverDepth: 3, waterLevel: 2, landscapingWidth: 3,
        generateWater: true, selectedBankType: 'gentle_slope',
        landscapingOptions: { lushVegetation: true, rockyShore: false, pathwaysWalls: false, sandyShore: false, cliffs: false },
        waterfallSettings: []
    }, 'Crossing River');
    w.ctx.riverBuildWithFeedback();
    w.flush();

    const seams = w.countSeams();
    const holes = w.countDryUnderwaterHoles(96);
    const jtComplete = w.logs.find(l => l.includes('JOINT TERRAIN v0.9008: COMPLETE:'));
    assert(jtComplete && jtComplete.includes('2/2 combined mouth(s)'),
        'JOINT TERRAIN v0.9008 must accept both crossing mouths cleanly; got: ' + jtComplete);
    assert.equal(seams.count, 0, 'River intersections must have 0 cliff seams; got ' + JSON.stringify(seams));
    assert.equal(holes.length, 0, 'River intersections must have 0 dry underwater pockets; got ' + JSON.stringify(holes));

    for (const ow of origWater) {
        assert.equal(w.tiles[ow.y][ow.x].elements[0].waterHeight, ow.wh,
            `Original water height at ${ow.x},${ow.y} must remain ${ow.wh}`);
    }
}

console.log('PASS: JOINT TERRAIN v0.9008 same-level river intersection produces 0 seams, 0 dry holes, and preserves original water');
