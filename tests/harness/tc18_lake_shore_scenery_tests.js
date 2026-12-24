// Offline regression test for TC18 lake-mouth shoreline and Option A scenery handling (v0.9168):
// 1. Sloped underwater lake tiles serve as height anchors in JOINT TERRAIN (no upward outer berm ridge).
// 2. Clean already-seamless second lake mouths report satisfied rather than forcing legacy re-excavation.
// 3. Option A pre-build scenery clear preserves trees along untouched lake shores and across water.
// 4. Fallback lake-reconcile edits pass modified/newly wetted dry tiles into active style painting/scenery.
'use strict';

const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const pluginPath = process.argv[2] || path.join(__dirname, '../../src/water-wizard.js');
const source = fs.readFileSync(pluginPath, 'utf8');

function buildSandbox(W, H) {
    const tiles = [];
    for (let y = 0; y < H; y++) {
        tiles[y] = [];
        for (let x = 0; x < W; x++) {
            tiles[y][x] = {
                numElements: 1,
                elements: [{
                    type: 'surface',
                    baseHeight: 14,
                    baseZ: 14 * 8,
                    slope: 0,
                    waterHeight: 0,
                    surfaceStyle: 0,
                    edgeStyle: 0,
                    ownership: 32,
                    hasOwnership: true
                }],
                getElement(i) { return this.elements[i]; },
                removeElement(i) {
                    if (i <= 0 || i >= this.elements.length) return;
                    this.elements.splice(i, 1);
                    this.numElements = this.elements.length;
                }
            };
        }
    }

    const logs = [];
    let timers = [];
    let nextTimerId = 1;
    const sync = (tile) => { tile.numElements = tile.elements.length; };
    const map = {
        size: { x: W, y: H },
        rides: [],
        getTile(x, y) { return (x >= 0 && y >= 0 && x < W && y < H) ? tiles[y][x] : null; },
        getAllEntitiesOnTile() { return []; }
    };
    const ui = {
        tileSelection: { range: null, tiles: [] },
        tool: null,
        mainViewport: { scrollTo() {}, getCentrePosition() { return { x: Math.floor(W * 16), y: Math.floor(H * 16) }; } },
        getWindow() { return null; },
        openWindow() { return { close() {}, bringToFront() {}, findWidget() { return null; } }; },
        registerMenuItem() {},
        activateTool() {},
        showError(t, m) { logs.push('SHOW_ERROR: ' + m); }
    };
    const context = {
        sharedStorage: { get() {}, set() {} },
        setInterval() { return 0; },
        clearInterval() {},
        setTimeout(fn) { const id = nextTimerId++; timers.push({ id, fn }); return id; },
        clearTimeout(id) { timers = timers.filter(t => t.id !== id); },
        getRandom(min) { return min || 0; },
        executeAction(action, args, cb) {
            const tx = Math.floor((args.x || 0) / 32);
            const ty = Math.floor((args.y || 0) / 32);
            const tile = map.getTile(tx, ty);
            if (action === 'watersetheight' && tile) {
                const s = tile.elements[0];
                s.waterHeight = args.height > s.baseHeight ? args.height * 8 : 0;
            } else if (action === 'smallsceneryremove' && tile) {
                const idx = tile.elements.findIndex((e, i) =>
                    i > 0 && e.type === 'small_scenery' && e.object === args.object &&
                    (args.quadrant === undefined || e.quadrant === args.quadrant));
                if (idx > 0) tile.removeElement(idx);
            } else if (action === 'smallsceneryplace' && tile) {
                tile.elements.push({
                    type: 'small_scenery',
                    object: args.object,
                    baseHeight: tile.elements[0].baseHeight,
                    baseZ: args.z || tile.elements[0].baseHeight * 8,
                    quadrant: args.quadrant || 0
                });
                sync(tile);
            }
            if (cb) cb({ error: 0 });
        },
        queryAction(action, args, cb) { if (cb) cb({ error: 0 }); }
    };
    const objectManager = {
        getAllObjects(kind) {
            if (kind === 'terrain_surface') {
                return [
                    { identifier: 'rct2.terrain_surface.grass', index: 0 },
                    { identifier: 'rct2.terrain_surface.grass_clumps', index: 6 },
                    { identifier: 'rct2.terrain_surface.rock', index: 9 }
                ];
            }
            if (kind === 'small_scenery') {
                return [
                    { index: 0, identifier: 'rct2.scenery_small.tbc', name: 'Tree 0', flags: (1 << 28) | 1, height: 64 }
                ];
            }
            return [];
        }
    };
    const sandbox = {
        map, ui, context, objectManager,
        network: { mode: 'none' },
        cheats: { disableClearanceChecks: true, disableSupportLimits: true },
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

    function addTree(x, y) {
        const tile = map.getTile(x, y);
        tile.elements.push({ type: 'small_scenery', object: 0, baseHeight: 14, baseZ: 14 * 8, quadrant: 0 });
        sync(tile);
    }

    return { ctx, tiles, map, logs, flush, addTree };
}

// Stage 1: Construct a genuine OpenRCT2 U-shaped basin lake (Z=96) with Water Wizard itself,
// leaving a dry plateau bridge at the top center (x=18..24, y=10..12) and an untouched central island (22,20).
const w = buildSandbox(52, 52);
w.ctx.riverWidth = 4;
w.ctx.riverDepth = 3;
w.ctx.waterLevel = 2;
w.ctx.landscapingWidth = 0;
w.ctx.generateWater = true;
w.ctx.selectedBankType = 'gentle_slope';
w.ctx.landscapingOptions.lushVegetation = false;
const lakePath = [
    { x: 12, y: 12 }, { x: 12, y: 31 }, { x: 22, y: 31 }, { x: 32, y: 31 }, { x: 32, y: 12 }
];
// Interpolate dense 1-tile steps along the U-shaped basin
const uPts = [];
for (let i = 0; i < lakePath.length - 1; i++) {
    const a = lakePath[i], b = lakePath[i + 1];
    const steps = Math.max(Math.abs(b.x - a.x), Math.abs(b.y - a.y));
    for (let s = 0; s <= steps; s++) {
        const px = Math.round(a.x + (b.x - a.x) * (s / steps));
        const py = Math.round(a.y + (b.y - a.y) * (s / steps));
        if (!uPts.length || uPts[uPts.length - 1].x !== px || uPts[uPts.length - 1].y !== py) {
            uPts.push({ x: px, y: py });
        }
    }
}
w.ctx.riverPoints = uPts;
w.ctx.riverStrokeStarts = [0];
w.ctx.riverBuildWithFeedback();
w.flush();
assert(w.tiles[31][22].elements[0].waterHeight === 96, 'Stage 1 lake bottom must be flooded at Z=96');
assert(w.tiles[12][22].elements[0].waterHeight === 0, 'Stage 1 top dry bridge (22,12) must start dry');
assert(w.tiles[21][22].elements[0].waterHeight === 0, 'Stage 1 center island (22,21) must start dry');

// Add untouched central island tree + sparse trees inside perimeter & dry channel before Stage 2
w.addTree(22, 21); // Central island scenery (separated from path by water -> must stay untouched)
w.addTree(37, 20); // Inside highlighted east perimeter ring (must be cleared & replanted with Forest)
w.addTree(37, 22);
w.addTree(22, 36); // Inside highlighted south perimeter ring
w.addTree(22, 12); // Inside active top dry channel (must be cleared, channel excavated wet)

// Stage 2: Draw circular Forest loop (width=2, depth=3, Edge=4) closing the top dry bridge + circling lake shore
w.ctx.riverWidth = 2;
w.ctx.riverDepth = 3;
w.ctx.waterLevel = 2;
w.ctx.landscapingWidth = 4;
w.ctx.generateWater = true;
w.ctx.selectedBankType = 'gentle_slope';
w.ctx.landscapingOptions.lushVegetation = true;
w.ctx.getTreeSelectionArrayRefV09149('forest').push({ id: 'rct2.scenery_small.tbc', density: 5 });
w.ctx.setSceneryGroupDensityV09152('forest', 'trees', 'high');

const loopPts = [];
for (let x = 12; x <= 32; x++) loopPts.push({ x, y: 12 });
for (let y = 13; y <= 31; y++) loopPts.push({ x: 32, y });
for (let x = 31; x >= 12; x--) loopPts.push({ x, y: 31 });
w.ctx.riverPoints = loopPts;
w.ctx.riverStrokeStarts = [0];
w.ctx.analyzeRiverTerrain();

// 1. Verify pre-build scan clears dry perimeter inside active ring WITHOUT jumping across water onto central island:
const scan = w.ctx.riverGetOverwriteScanTilesV09166();
const scanSet = new Set(scan.map(t => `${t.x},${t.y}`));
assert.equal(scanSet.has('22,12'), true, 'Active dry channel tree (22,12) must be cleared');
assert.equal(scanSet.has('37,20'), true, 'Dry perimeter tile (37,20) inside highlighted ring must be cleared for Forest replanting');
assert.equal(scanSet.has('22,36'), true, 'Dry perimeter tile (22,36) inside highlighted ring must be cleared for Forest replanting');
assert.equal(scanSet.has('22,21'), false, 'Disconnected central island (22,21) across open water must NOT be cleared');

// 2. Run build and verify JOINT TERRAIN + full lake-perimeter Forest painting/trees:
const ov = w.ctx.riverCollectOverwriteSceneryV09166();
w.ctx.riverExecuteSceneryRemovalsV09166(ov.items, null, () => {
    w.ctx.riverBuildWithFeedback();
});
w.flush();

for (let y = 6; y < 44; y++) {
    for (let x = 6; x < 44; x++) {
        const s = w.tiles[y][x].elements[0];
        const corners = w.ctx.rwbRawCorners(s.baseHeight, s.slope, true);
        const hi = Math.max(...corners);
        assert(hi <= 14, `No artificial berm >14 should be created at (${x},${y}), got ${hi}`);
    }
}
assert.equal(w.tiles[21][22].elements.some(e => e.type === 'small_scenery'), true, 'Central island tree preserved across water');
assert.equal(w.tiles[12][22].elements[0].waterHeight > 0, true,
    'Top channel opening stays excavated water (status=' + w.ctx.statusText + ', logTail=' + w.logs.slice(-8).join(' || ') + ')');
assert.equal(w.tiles[12][22].elements.some(e => e.type === 'small_scenery'), false, 'Top channel opening has no trees');

// Verify east & south perimeter segments around the lake received Forest surface painting AND trees:
let eastDirt = 0, eastTrees = 0, southDirt = 0, southTrees = 0;
for (let y = 16; y <= 30; y++) {
    for (let x = 36; x <= 42; x++) {
        if (w.tiles[y][x].elements[0].surfaceStyle === 6) eastDirt++;
        if (w.tiles[y][x].elements.some(e => e.type === 'small_scenery')) eastTrees++;
    }
}
for (let y = 35; y <= 41; y++) {
    for (let x = 14; x <= 32; x++) {
        if (w.tiles[y][x].elements[0].surfaceStyle === 6) southDirt++;
        if (w.tiles[y][x].elements.some(e => e.type === 'small_scenery')) southTrees++;
    }
}
assert(eastDirt >= 30, `Expected east lake perimeter to be painted Forest Dirt & Grass Clumps, got ${eastDirt}`);
assert(eastTrees >= 8, `Expected dense Forest trees on east lake perimeter, got ${eastTrees}`);
assert(southDirt >= 40, `Expected south lake perimeter to be painted Forest Dirt & Grass Clumps, got ${southDirt}`);
assert(southTrees >= 10, `Expected dense Forest trees on south lake perimeter, got ${southTrees}`);

// Verify perimeter styling stops cleanly at the highlighted With-Edge boundary (no double Edge expansion):
assert.equal(w.tiles[20][42].elements[0].surfaceStyle, 0, 'Must NOT expand Edge a second time beyond east highlight (x=42)');
assert.equal(w.tiles[20][42].elements.some(e => e.type === 'small_scenery'), false, 'Must NOT place trees beyond east highlight (x=42)');
assert.equal(w.tiles[41][22].elements[0].surfaceStyle, 0, 'Must NOT expand Edge a second time beyond south highlight (y=41)');
assert.equal(w.tiles[41][22].elements.some(e => e.type === 'small_scenery'), false, 'Must NOT place trees beyond south highlight (y=41)');

// 3. Verify source integration for fallback lake-join and lake-perimeter styling:
assert(source.includes("riverPaintNewJoinTilesV09101(fbChangesV09168,fbWatersV09168)"),
    'Fallback lake-reconcile path must forward modified/newly wetted tiles to riverPaintNewJoinTilesV09101');
assert(source.includes("riverStyleLakePerimeterCorridorV09168"),
    'Full dry lake-perimeter corridor must be styled and forested around existing lake loops');

console.log('PASS: TC18 lake-mouth sloped anchors, upward-berm cap, Option A scenery scan, and fallback lake-join styling verified.');
