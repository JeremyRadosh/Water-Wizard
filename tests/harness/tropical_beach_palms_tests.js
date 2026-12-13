// Offline regression tests for Tropical Beach palm tree identification,
// 1/3/5 adjacent-tile clustering, Low/Medium/High density, random rotation,
// and end-to-end river Edge placement safety (Issue #48).
'use strict';

const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const pluginPath = process.argv[2] || path.join(__dirname, '../../src/water-wizard.js');
const source = fs.readFileSync(pluginPath, 'utf8');

const FLAG_FULL = 1;
const FLAG_TREE = 1 << 28;

function makeDeterministicRng(seed) {
    let s = seed >>> 0;
    return function () {
        s = (Math.imul(1664525, s) + 1013904223) >>> 0;
        return s / 4294967296;
    };
}

function buildSandbox(smallSceneryObjects, W = 50, H = 40) {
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
    const placedScenery = [];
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
        queryAction(action, args, cb) { if (cb) cb({ error: 0 }); },
        executeAction(action, args, cb) {
            if (action === 'smallsceneryplace') {
                const tx = Math.floor(args.x / 32), ty = Math.floor(args.y / 32);
                placedScenery.push(Object.assign({ tx, ty }, args));
                const tile = map.getTile(tx, ty);
                if (tile) {
                    tile.elements.push({ type: 'small_scenery', object: args.object, direction: args.direction, quadrant: args.quadrant });
                    tile.numElements = tile.elements.length;
                }
            }
            if (cb) cb({ error: 0 });
        }
    };
    const objectManager = {
        getAllObjects(kind) {
            if (kind === 'small_scenery') return smallSceneryObjects;
            if (kind === 'terrain_surface') return [
                { identifier: 'rct2.terrain_surface.grass', index: 0 },
                { identifier: 'rct2.terrain_surface.sand', index: 6 },
                { identifier: 'rct2.terrain_surface.grass_clumps', index: 7 },
                { identifier: 'rct2.terrain_surface.rock', index: 8 }
            ];
            return [];
        }
    };
    const sandbox = {
        map, ui, context, objectManager,
        network: { mode: 'none' },
        cheats: { disableSupportLimits: true },
        park: { cash: 100000 },
        console: { log(m) { logs.push(String(m)); } },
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
    return { ctx, tiles, placedScenery, logs, flush };
}

// 1. Palm tree object detection: filters out Cabana Porch/Top & Baths, prefers Fidwell/custom over stock
{
    const mixed = [
        { index: 1, identifier: 'rct2.scenery_small.th1', name: 'Canary Palm Tree', flags: FLAG_TREE | FLAG_FULL },
        { index: 2, identifier: 'rct2.scenery_small.tcf', name: 'Conifer Tree', flags: FLAG_TREE | FLAG_FULL },
        { index: 3, identifier: 'fidwell.v1.scenery_small.sb2palm1', name: 'Cabana Porch', flags: FLAG_FULL },
        { index: 4, identifier: 'fidwell.v1.scenery_small.sbwplm01', name: 'Cabana Top', flags: FLAG_FULL },
        { index: 5, identifier: 'fidwell.v1.scenery_small.hevbth10', name: 'Heavenly Baths Architecture', flags: FLAG_FULL },
        { index: 6, identifier: 'fidwell.v2.scenery_small.th1', name: 'Canary Palm Tree', flags: FLAG_TREE | FLAG_FULL },
        { index: 7, identifier: 'fidwell.v1.scenery_small.sbh3plm2', name: 'Palm Tree', flags: FLAG_TREE | FLAG_FULL },
        { index: 8, identifier: 'zeemaji.scenery_small.tpm_remap', name: 'Palm Tree', flags: FLAG_TREE } // quarter-tile
    ];
    const h = buildSandbox(mixed);
    const found = JSON.parse(JSON.stringify(h.ctx.riverFindPalmTreeObjectsV09123()));
    assert.deepEqual(found.map(o => o.index), [6, 7, 8],
        'Must prefer Fidwell/custom palm trees and exclude non-tree cabana/baths & conifer');
    assert.equal(found[0].fullTile, true);
    assert.equal(found[2].fullTile, false, 'Quarter-tile palm flag must be detected');
}

// 2. Fallback to stock RCT2 / Wacky Worlds palms when no Fidwell/custom palms are loaded
{
    const stockOnly = [
        { index: 10, identifier: 'rct2.scenery_small.th1', name: 'Canary Palm Tree', flags: FLAG_TREE | FLAG_FULL },
        { index: 11, identifier: 'rct2.scenery_small.tpm', name: 'Palm Tree', flags: FLAG_TREE | FLAG_FULL },
        { index: 12, identifier: 'rct2ww.scenery_small.sb2palm1', name: 'Cabana Porch', flags: FLAG_FULL },
        { index: 13, identifier: 'rct2ww.scenery_small.sbh3plm1', name: 'Palm Tree', flags: FLAG_TREE | FLAG_FULL }
    ];
    const h = buildSandbox(stockOnly);
    const found = JSON.parse(JSON.stringify(h.ctx.riverFindPalmTreeObjectsV09123()));
    assert.deepEqual(found.map(o => o.index), [10, 11, 13], 'Must fall back to stock palms while ignoring Cabana Porch');
}

// 3. Clustering (strictly 1, 3, or 5 adjacent tiles), density ratios (1/15, 1/10, 1/5), rotation, colours
{
    const h = buildSandbox([]);
    const edgeTiles = [];
    for (let x = 0; x < 30; x++) for (let y = 0; y < 5; y++) edgeTiles.push({ x, y, slope: 0 }); // 150 edge tiles
    const palms = [
        { index: 6, identifier: 'fidwell.v2.scenery_small.th1', fullTile: true, requiresFlat: false },
        { index: 8, identifier: 'zeemaji.scenery_small.tpm_remap', fullTile: false, requiresFlat: false }
    ];

    for (const [density, expectedRatio, expectedTarget] of [
        ['low', 15, 10],
        ['medium', 10, 15],
        ['high', 5, 30]
    ]) {
        const plan = JSON.parse(JSON.stringify(
            h.ctx.riverPlanTropicalPalmsV09123(edgeTiles, palms, density, makeDeterministicRng(42 + expectedTarget))
        ));
        assert.equal(plan.tilesPerTree, expectedRatio);
        assert.equal(plan.targetCount, expectedTarget);
        assert.equal(plan.placements.length, expectedTarget, `Density ${density} should place ${expectedTarget} trees on 150 tiles`);
        // Every cluster size must be strictly 1, 3, or 5
        for (const sz of plan.clusters) {
            assert([1, 3, 5].includes(sz), `Cluster size must be 1, 3, or 5; got ${sz}`);
        }
        // Verify each multi-tree cluster is a connected group of adjacent tiles
        let offset = 0;
        for (const sz of plan.clusters) {
            const slice = plan.placements.slice(offset, offset + sz);
            offset += sz;
            if (sz > 1) {
                const visited = new Set([0]);
                const queue = [0];
                while (queue.length) {
                    const cur = slice[queue.shift()];
                    for (let j = 0; j < slice.length; j++) {
                        if (visited.has(j)) continue;
                        if (Math.max(Math.abs(cur.x - slice[j].x), Math.abs(cur.y - slice[j].y)) <= 1) {
                            visited.add(j);
                            queue.push(j);
                        }
                    }
                }
                assert.equal(visited.size, sz, `Cluster of ${sz} must consist of adjacent tiles`);
            }
        }
        // Verify natural colours (never black=0) and valid direction/quadrant
        for (const p of plan.placements) {
            assert([0, 1, 2, 3].includes(p.direction), 'Direction must be 0..3');
            assert([13, 15, 16].includes(p.primaryColour), 'Leaf colour must be natural green');
            assert([23, 24].includes(p.secondaryColour), 'Trunk colour must be natural brown');
            if (p.objectIndex === 6) assert.equal(p.quadrant, 0, 'Full-tile palm must use quadrant 0');
            else assert([0, 1, 2, 3].includes(p.quadrant), 'Quarter-tile palm must use quadrant 0..3');
        }
    }
}

// 4. End-to-end river build: Tropical Beach + Edge=3 places palms ONLY in dry Edge tiles; Edge=0 places 0 palms
{
    const palms = [
        { index: 6, identifier: 'fidwell.v2.scenery_small.th1', name: 'Canary Palm Tree', flags: FLAG_TREE | FLAG_FULL },
        { index: 7, identifier: 'fidwell.v2.scenery_small.th2', name: 'Palm Tree', flags: FLAG_TREE | FLAG_FULL }
    ];
    const h = buildSandbox(palms, 50, 40);
    // Mark one Edge tile unowned and one occupied to prove safety
    h.tiles[13][20].elements[0].hasOwnership = false;
    h.tiles[13][22].elements.push({ type: 'small_scenery', object: 99 });
    h.tiles[13][22].numElements = 2;

    const pts = [];
    for (let x = 10; x <= 38; x++) pts.push([x, 20]);
    h.ctx.landscapingDensity = 'high';
    h.ctx.loadRiverTestSelection({
        format: 1, mapWidth: 50, mapHeight: 40,
        points: pts, strokeStarts: [0],
        riverWidth: 2, riverDepth: 2, waterLevel: 1, landscapingWidth: 3,
        generateWater: true, selectedBankType: 'gentle_slope',
        landscapingOptions: { lushVegetation: false, rockyShore: false, pathwaysWalls: false, sandyShore: true, cliffs: false },
        waterfallSettings: []
    }, 'Tropical Beach River');
    h.ctx.riverBuildWithFeedback();
    h.flush();

    assert(h.placedScenery.length > 0, 'Tropical Beach with Edge=3 must place palm trees');
    for (const sc of h.placedScenery) {
        const surf = h.tiles[sc.ty][sc.tx].elements[0];
        assert.equal(surf.waterHeight, 0, 'Palm must never be placed in water');
        assert.equal(surf.baseHeight, 14, 'Palm must be placed on flat outer Edge, not lowered riverbed/banks');
        assert.equal(surf.slope, 0, 'Palm must be placed in Edge, not sloped riverbanks');
        assert.equal(surf.surfaceStyle, 6, 'Palm must sit on sand-painted Edge tile');
        assert.equal(surf.hasOwnership, true, 'Palm must never be placed on unowned land');
        assert(!(sc.tx === 22 && sc.ty === 13), 'Palm must never overwrite pre-existing scenery');
        assert.equal(sc.z, 0, 'smallsceneryplace must use z=0 ground placement');
    }

    // Now test Edge=0 -> 0 palms placed
    const hZero = buildSandbox(palms, 50, 40);
    hZero.ctx.landscapingDensity = 'high';
    hZero.ctx.loadRiverTestSelection({
        format: 1, mapWidth: 50, mapHeight: 40,
        points: pts, strokeStarts: [0],
        riverWidth: 2, riverDepth: 2, waterLevel: 1, landscapingWidth: 0,
        generateWater: true, selectedBankType: 'gentle_slope',
        landscapingOptions: { lushVegetation: false, rockyShore: false, pathwaysWalls: false, sandyShore: true, cliffs: false },
        waterfallSettings: []
    }, 'Tropical Beach Edge 0');
    hZero.ctx.riverBuildWithFeedback();
    hZero.flush();
    assert.equal(hZero.placedScenery.length, 0, 'Tropical Beach with Edge=0 must place 0 palm trees');
}

console.log('PASS: Tropical Beach palm detection, 1/3/5 clustering, Low/Medium/High density, rotation, and Edge-only safety verified');
