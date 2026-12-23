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
    const uiErrors = [];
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
        showError(t, m) { uiErrors.push({ title: t, message: m }); logs.push('SHOW_ERROR: ' + m); }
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
    return { ctx, tiles, placedScenery, logs, uiErrors, flush };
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

function maxCollinearCount(group) {
    const xs = new Map(), ys = new Map(), d1 = new Map(), d2 = new Map();
    let best = 0;
    for (const p of group) {
        const cx = (xs.get(p.x) || 0) + 1; xs.set(p.x, cx);
        const cy = (ys.get(p.y) || 0) + 1; ys.set(p.y, cy);
        const c1 = (d1.get(p.x - p.y) || 0) + 1; d1.set(p.x - p.y, c1);
        const c2 = (d2.get(p.x + p.y) || 0) + 1; d2.set(p.x + p.y, c2);
        best = Math.max(best, cx, cy, c1, c2);
    }
    return best;
}

// 3. Clustering (strictly 1, 3, or 5 adjacent non-linear tiles), density ratios (1/15, 1/10, 1/5), rotation, colours
{
    const h = buildSandbox([]);
    // Direct rule checks for anti-line validator
    assert.equal(h.ctx.riverIsValidPalmClusterV09123([{ x: 0, y: 0 }, { x: 1, y: 0 }, { x: 2, y: 0 }]), false, '3 horizontal in a line must be rejected');
    assert.equal(h.ctx.riverIsValidPalmClusterV09123([{ x: 0, y: 0 }, { x: 0, y: 1 }, { x: 0, y: 2 }]), false, '3 vertical in a line must be rejected');
    assert.equal(h.ctx.riverIsValidPalmClusterV09123([{ x: 0, y: 0 }, { x: 1, y: 1 }, { x: 2, y: 2 }]), false, '3 diagonal in a line must be rejected');
    assert.equal(h.ctx.riverIsValidPalmClusterV09123([{ x: 0, y: 2 }, { x: 1, y: 1 }, { x: 2, y: 0 }]), false, '3 anti-diagonal in a line must be rejected');
    assert.equal(h.ctx.riverIsValidPalmClusterV09123([{ x: 0, y: 0 }, { x: 1, y: 0 }, { x: 1, y: 1 }]), true, 'L-shaped 3-cluster must be accepted');
    assert.equal(h.ctx.riverIsValidPalmClusterV09123([{ x: 0, y: 0 }, { x: 1, y: 0 }, { x: 2, y: 0 }, { x: 3, y: 0 }, { x: 1, y: 1 }]), false, '5-cluster with 4 in a line must be rejected');
    assert.equal(h.ctx.riverIsValidPalmClusterV09123([{ x: 0, y: 0 }, { x: 1, y: 0 }, { x: 2, y: 0 }, { x: 1, y: 1 }, { x: 2, y: 1 }]), true, '5-cluster with max 3 in a line must be accepted');

    const edgeTiles = [];
    for (let x = 0; x < 30; x++) for (let y = 0; y < 5; y++) edgeTiles.push({ x, y, slope: 0 }); // 150 edge tiles
    const palms = [
        { index: 6, identifier: 'fidwell.v2.scenery_small.th1', fullTile: true, requiresFlat: false },
        { index: 8, identifier: 'zeemaji.scenery_small.tpm_remap', fullTile: false, requiresFlat: false }
    ];

    let saw3 = 0, saw5 = 0;
    for (const [density, expectedRatio, expectedTarget] of [
        ['low', 15, 10],
        ['medium', 10, 15],
        ['high', 5, 30]
    ]) {
        for (let seedOffset = 0; seedOffset < 10; seedOffset++) {
            const plan = JSON.parse(JSON.stringify(
                h.ctx.riverPlanTropicalPalmsV09123(edgeTiles, palms, density, makeDeterministicRng(42 + expectedTarget + seedOffset * 97))
            ));
            assert.equal(plan.tilesPerTree, expectedRatio);
            assert.equal(plan.targetCount, expectedTarget);
            assert.equal(plan.placements.length, expectedTarget, `Density ${density} should place ${expectedTarget} trees on 150 tiles`);
            // Every cluster size must be strictly 1, 3, or 5, connected, and obey anti-line limits
            let offset = 0;
            for (const sz of plan.clusters) {
                assert([1, 3, 5].includes(sz), `Cluster size must be 1, 3, or 5; got ${sz}`);
                const slice = plan.placements.slice(offset, offset + sz);
                offset += sz;
                if (sz === 3) {
                    saw3++;
                    assert(maxCollinearCount(slice) <= 2,
                        `3-tree cluster cannot be 3 in a line; got ${JSON.stringify(slice.map(p => [p.x, p.y]))}`);
                } else if (sz === 5) {
                    saw5++;
                    assert(maxCollinearCount(slice) <= 3,
                        `5-tree cluster cannot have >3 in a line; got ${JSON.stringify(slice.map(p => [p.x, p.y]))}`);
                }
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
    assert(saw3 > 0 && saw5 > 0, `Expected non-linear 3-clusters (${saw3}) and 5-clusters (${saw5}) on a 2D Edge band`);

    // Narrow 1-tile-wide straight strips (Edge=1): never form illegal 3-in-a-line or 5-in-a-line clusters
    const straightHorizontal = [];
    for (let x = 0; x < 30; x++) straightHorizontal.push({ x, y: 0, slope: 0 });
    const straightDiag = [];
    for (let i = 0; i < 30; i++) straightDiag.push({ x: i, y: i, slope: 0 });
    for (const strip of [straightHorizontal, straightDiag]) {
        const plan = JSON.parse(JSON.stringify(
            h.ctx.riverPlanTropicalPalmsV09123(strip, palms, 'high', makeDeterministicRng(777))
        ));
        for (const sz of plan.clusters) {
            assert.equal(sz, 1, `1-tile straight strip must fall back to single trees, never straight-line group of ${sz}`);
        }
    }
}

// 4. End-to-end river build: Tropical Beach + Edge=3 places palms ONLY in dry Edge tiles; Edge=0 places 0 palms
{
    const palms = [
        { index: 6, identifier: 'fidwell.v2.scenery_small.th1', name: 'Canary Palm Tree', flags: FLAG_TREE | FLAG_FULL },
        { index: 7, identifier: 'fidwell.v1.scenery_small.th2', name: 'Palm Tree', flags: FLAG_TREE | FLAG_FULL }
    ];
    const h = buildSandbox(palms, 50, 40);
    h.ctx.toggleTropicalTreeSelectionV09140('fidwell.v2.scenery_small.th1', 'tropical');
    h.ctx.toggleTropicalTreeSelectionV09140('fidwell.v1.scenery_small.th2', 'tropical');
    // Mark one Edge tile unowned and one occupied to prove safety
    h.tiles[13][20].elements[0].hasOwnership = false;
    h.tiles[13][22].elements.push({ type: 'small_scenery', object: 99 });
    h.tiles[13][22].numElements = 2;

    const pts = [];
    for (let x = 10; x <= 38; x++) pts.push([x, 20]);
    h.ctx.setSceneryGroupDensityV09152('tropical', 'trees', 'high');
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
    hZero.ctx.toggleTropicalTreeSelectionV09140('fidwell.v2.scenery_small.th1', 'tropical');
    hZero.ctx.setSceneryGroupDensityV09152('tropical', 'trees', 'high');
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

// 5. Post-waterfall ordering: when a river produces waterfall candidate(s), 0 palms are placed
//    before Waterfall Wizard finishes, tiles reshaped/occupied during waterfall construction are skipped,
//    and palms are placed ONLY after Waterfall Wizard completes (Done).
{
    const palms = [
        { index: 6, identifier: 'fidwell.v2.scenery_small.th1', name: 'Canary Palm Tree', flags: FLAG_TREE | FLAG_FULL },
        { index: 7, identifier: 'fidwell.v2.scenery_small.th2', name: 'Palm Tree', flags: FLAG_TREE | FLAG_FULL }
    ];
    const h = buildSandbox(palms, 60, 40);
    h.ctx.toggleTropicalTreeSelectionV09140('fidwell.v2.scenery_small.th1', 'tropical');
    h.ctx.toggleTropicalTreeSelectionV09140('fidwell.v2.scenery_small.th2', 'tropical');
    // Two-level terrain with a clean step at x = 30 (upper Z=20 on left, lower Z=12 on right)
    for (let y = 0; y < 40; y++) {
        for (let x = 0; x < 60; x++) {
            h.tiles[y][x].elements[0].baseHeight = x < 30 ? 20 : 12;
        }
    }
    const pts = [];
    for (let x = 8; x <= 50; x++) pts.push([x, 20]);
    h.ctx.setSceneryGroupDensityV09152('tropical', 'trees', 'high');
    h.ctx.loadRiverTestSelection({
        format: 1, mapWidth: 60, mapHeight: 40,
        points: pts, strokeStarts: [0],
        riverWidth: 2, riverDepth: 2, waterLevel: 1, landscapingWidth: 3,
        generateWater: true, selectedBankType: 'gentle_slope',
        landscapingOptions: { lushVegetation: false, rockyShore: false, pathwaysWalls: false, sandyShore: true, cliffs: false },
        waterfallSettings: []
    }, 'Stepped Tropical Beach Waterfall River');
    h.ctx.riverBuildWithFeedback();
    h.flush();

    // Waterfall wizard must have detected at least 1 candidate and paused BEFORE placing any palms
    const candidateCount = h.ctx.riverWaterfallCandidates.length;
    assert(candidateCount >= 1, `Stepped river must produce >=1 waterfall candidate; got ${candidateCount}`);
    assert.equal(h.placedScenery.length, 0,
        'ZERO palm trees may be placed before Waterfall Wizard finishes (prevents blocking waterfall construction)');

    // Pick two recorded Edge tiles and simulate waterfall construction modifying them
    const pendingKeys = Object.keys(h.ctx.riverPendingTropicalEdgeV09123);
    assert(pendingKeys.length >= 20, `Expected pending Tropical Beach Edge tiles queued for post-waterfall placement; got ${pendingKeys.length}`);
    const reshapedKey = pendingKeys[0];
    const walledKey = pendingKeys[1];
    const [rx, ry] = reshapedKey.split(',').map(Number);
    const [wx, wy] = walledKey.split(',').map(Number);
    h.tiles[ry][rx].elements[0].baseHeight -= 2; // waterfall dug/reshaped this tile
    h.tiles[wy][wx].elements.push({ type: 'wall', object: 55 }); // waterfall placed a wall here
    h.tiles[wy][wx].numElements = h.tiles[wy][wx].elements.length;

    // Now finish Waterfall Wizard (Done) -> palms must be placed now, skipping reshaped & walled tiles
    h.ctx.waterfallWizardFinish();
    h.flush();

    assert(h.placedScenery.length > 0, 'Palms must be placed once Waterfall Wizard finishes (Done)');
    for (const sc of h.placedScenery) {
        assert(!(sc.tx === rx && sc.ty === ry), 'Palm must skip Edge tile reshaped by waterfall construction');
        assert(!(sc.tx === wx && sc.ty === wy), 'Palm must skip Edge tile occupied by waterfall wall/scenery');
    }
    assert(h.logs.some(l => l.indexOf('TROPICAL BEACH PALMS post-waterfall:') >= 0),
        'Diagnostic log must record post-waterfall Tropical Beach palm placement');
}

// 6. When 0 trees AND 0 shrubs are selected, sandy shore still builds with 0 scenery + user message; shrubs-only works cleanly
{
    const palms = [
        { index: 6, identifier: 'fidwell.v2.scenery_small.th1', name: 'Canary Palm Tree', flags: FLAG_TREE | FLAG_FULL },
        { index: 20, identifier: 'rct2.scenery_small.tsh0', name: 'Bush', flags: 0 }
    ];
    const h = buildSandbox(palms, 50, 40);
    const pts = [];
    for (let x = 10; x <= 32; x++) pts.push([x, 20]);
    h.ctx.setSceneryGroupDensityV09152('tropical', 'trees', 'high');
    h.ctx.loadRiverTestSelection({
        format: 1, mapWidth: 50, mapHeight: 40,
        points: pts, strokeStarts: [0],
        riverWidth: 2, riverDepth: 2, waterLevel: 1, landscapingWidth: 3,
        generateWater: true, selectedBankType: 'gentle_slope',
        landscapingOptions: { lushVegetation: false, rockyShore: false, pathwaysWalls: false, sandyShore: true, cliffs: false },
        waterfallSettings: []
    }, 'Tropical Beach No Trees Selected');
    h.ctx.riverBuildWithFeedback();
    h.flush();

    assert.equal(h.placedScenery.length, 0, 'Must place 0 scenery when no beach trees or shrubs are selected');
    assert.equal(h.tiles[15][20].elements[0].surfaceStyle, 6, 'Sandy shore terrain must still be painted');
    assert.equal(h.uiErrors.length, 1, 'Must show in-game message when 0 beach trees and shrubs are selected');
    assert.equal(h.uiErrors[0].title, 'No Tropical Beach Scenery Selected');
    assert(h.ctx.statusText.toLowerCase().includes('no tropical beach trees or shrubs selected'));

    const hShrub = buildSandbox(palms, 50, 40);
    hShrub.ctx.toggleTropicalTreeSelectionV09140('rct2.scenery_small.tsh0', 'tropical_shrubs');
    hShrub.ctx.setSceneryGroupDensityV09152('tropical', 'shrubs', 'high');
    hShrub.ctx.loadRiverTestSelection({
        format: 1, mapWidth: 50, mapHeight: 40,
        points: pts, strokeStarts: [0],
        riverWidth: 2, riverDepth: 2, waterLevel: 1, landscapingWidth: 3,
        generateWater: true, selectedBankType: 'gentle_slope',
        landscapingOptions: { lushVegetation: false, rockyShore: false, pathwaysWalls: false, sandyShore: true, cliffs: false },
        waterfallSettings: []
    }, 'Tropical Beach Shrubs Only');
    hShrub.ctx.riverBuildWithFeedback();
    hShrub.flush();
    assert.equal(hShrub.uiErrors.length, 0, 'Tropical Beach shrubs-only build must succeed without warning');
    assert(hShrub.placedScenery.length > 0, 'Tropical Beach shrubs-only build must place shrubs');
    assert(hShrub.placedScenery.every(sc => sc.object === 20));
}

// 7. Requirement 1.B: all loaded trees selectable + per-tree custom colours respected on placement
{
    const trees = [
        { index: 12, identifier: 'rct2.scenery_small.tco', name: 'Oak Tree', flags: FLAG_TREE | FLAG_FULL }
    ];
    const h = buildSandbox(trees, 50, 40);
    h.ctx.toggleTropicalTreeSelectionV09140('rct2.scenery_small.tco', 'tropical');
    h.ctx.setTropicalTreeSlotColourV09140(0, 1, 21, 'tropical');
    h.ctx.setTropicalTreeSlotColourV09140(0, 2, 29, 'tropical');
    h.ctx.setTropicalTreeSlotColourV09140(0, 3, 7, 'tropical');

    const pts = [];
    for (let x = 10; x <= 36; x++) pts.push([x, 20]);
    h.ctx.setSceneryGroupDensityV09152('tropical', 'trees', 'high');
    h.ctx.loadRiverTestSelection({
        format: 1, mapWidth: 50, mapHeight: 40,
        points: pts, strokeStarts: [0],
        riverWidth: 2, riverDepth: 2, waterLevel: 1, landscapingWidth: 3,
        generateWater: true, selectedBankType: 'gentle_slope',
        landscapingOptions: { lushVegetation: false, rockyShore: false, pathwaysWalls: false, sandyShore: true, cliffs: false },
        waterfallSettings: []
    }, 'Tropical Beach Custom Non-Palm Tree');
    h.ctx.riverBuildWithFeedback();
    h.flush();

    assert(h.placedScenery.length > 0, 'Selected non-palm tree must be placed along Tropical Beach');
    for (const sc of h.placedScenery) {
        assert.equal(sc.object, 12);
        assert.equal(sc.primaryColour, 21);
        assert.equal(sc.secondaryColour, 29);
        assert.equal(sc.tertiaryColour, 7);
    }
}

// 8. Built waterfall corridor landscaping & trees for Tropical Beach: paints sandy banks + places beach trees along built waterfalls
{
    const palms = [
        { index: 6, identifier: 'fidwell.v2.scenery_small.th1', name: 'Canary Palm Tree', flags: FLAG_TREE | FLAG_FULL },
        { index: 7, identifier: 'fidwell.v1.scenery_small.th2', name: 'Palm Tree', flags: FLAG_TREE | FLAG_FULL }
    ];
    const h = buildSandbox(palms, 60, 40);
    h.ctx.toggleTropicalTreeSelectionV09140('fidwell.v2.scenery_small.th1', 'tropical');
    h.ctx.toggleTropicalTreeSelectionV09140('fidwell.v1.scenery_small.th2', 'tropical');
    for (let y = 0; y < 40; y++) {
        for (let x = 0; x < 60; x++) {
            h.tiles[y][x].elements[0].baseHeight = x < 24 ? 20 : (x < 36 ? 16 : 12);
        }
    }
    const pts = [];
    for (let x = 8; x <= 50; x++) pts.push([x, 20]);
    h.ctx.setSceneryGroupDensityV09152('tropical', 'trees', 'high');
    h.ctx.loadRiverTestSelection({
        format: 1, mapWidth: 60, mapHeight: 40,
        points: pts, strokeStarts: [0],
        riverWidth: 2, riverDepth: 2, waterLevel: 1, landscapingWidth: 3,
        generateWater: true, selectedBankType: 'gentle_slope',
        landscapingOptions: { lushVegetation: false, rockyShore: false, pathwaysWalls: false, sandyShore: true, cliffs: false },
        waterfallSettings: []
    }, 'Tropical Beach Built Waterfall Corridor');
    h.ctx.riverBuildWithFeedback();
    h.flush();

    const cand = h.ctx.riverWaterfallCandidates[0];
    const midX = Math.round((cand.upperContact[0].x + cand.lowerContact[0].x) / 2);
    const builtTiles = [];
    for (let x = Math.min(cand.upperContact[0].x, cand.lowerContact[0].x); x <= Math.max(cand.upperContact[0].x, cand.lowerContact[0].x); x++) {
        for (let y = 20; y <= 21; y++) {
            builtTiles.push({ x, y });
            h.tiles[y][x].elements[0].waterHeight = 16;
            h.tiles[y][x].elements[0].surfaceStyle = 0;
        }
    }
    cand.builtTilesV09141 = builtTiles;
    h.ctx.waterfallWizardSelections[0].state = 'built';

    h.ctx.waterfallWizardFinish();
    h.flush();

    assert.equal(h.tiles[20][midX].elements[0].surfaceStyle, 6, 'Built waterfall bed must be Sand-painted');
    assert.equal(h.tiles[18][midX].elements[0].surfaceStyle, 6, 'Flanking waterfall corridor bank must be Sand-painted');
    assert.equal(h.tiles[16][midX].elements[0].surfaceStyle, 6, 'Waterfall Edge hillside must be Sand-painted');
    const wfEdgePalms = h.placedScenery.filter(sc => Math.abs(sc.tx - midX) <= 3 && (sc.ty <= 18 || sc.ty >= 23));
    assert(wfEdgePalms.length >= 1, 'Expected beach trees in the Edge band flanking the built waterfall');
    for (const sc of h.placedScenery) {
        assert.equal(h.tiles[sc.ty][sc.tx].elements[0].waterHeight, 0, 'Palm must never sit in waterfall water');
        assert.equal(h.tiles[sc.ty][sc.tx].elements[0].surfaceStyle, 6, 'Palm must sit on Sand surface');
    }
    assert(h.logs.some(l => l.indexOf('SANDY SHORE waterfalls:') >= 0), 'Diagnostic log must record SANDY SHORE waterfalls paint');
}

// 9. Unified Tropical Beach trees + shrubs with quarter-tile stacking, co-occupancy, and 1-5 item ratio weighting
{
    const h = buildSandbox([]);
    const grid = [];
    for (let x = 0; x < 20; x++) for (let y = 0; y < 5; y++) grid.push({ x, y, slope: 0 }); // 100 tiles
    const resolvedTrees = [
        { tree: { index: 6, identifier: 'fidwell.v2.scenery_small.th1', fullTile: true, requiresFlat: false },
          config: { id: 'fidwell.v2.scenery_small.th1', weight: 1, primaryColour: 13, secondaryColour: 24, tertiaryColour: 16 } },
        { tree: { index: 7, identifier: 'fidwell.v1.scenery_small.th2', fullTile: true, requiresFlat: false },
          config: { id: 'fidwell.v1.scenery_small.th2', weight: 5, primaryColour: 13, secondaryColour: 24, tertiaryColour: 16 } }
    ];
    const resolvedShrubs = [
        { tree: { index: 20, identifier: 'rct2.scenery_small.tsh0', fullTile: false, requiresFlat: false },
          config: { id: 'rct2.scenery_small.tsh0', weight: 3, primaryColour: 13, secondaryColour: 24, tertiaryColour: 16 } }
    ];
    const plan = JSON.parse(JSON.stringify(
        h.ctx.riverPlanUnifiedSceneryV09152(grid, resolvedTrees, resolvedShrubs, 'high', 'high', true, makeDeterministicRng(9152))
    ));
    assert.equal(plan.treeCount, 60, 'High overall tree density must place ~60 trees on 100 tiles regardless of weights');
    assert.equal(plan.shrubCount, 90, 'High overall shrub density must place ~90 shrubs on 100 tiles');
    const c1 = plan.placements.filter(p => p.objectIndex === 6).length;
    const c5 = plan.placements.filter(p => p.objectIndex === 7).length;
    assert.equal(c1, 10, 'Weight 1 vs Weight 5 out of 60 trees must yield 10');
    assert.equal(c5, 50, 'Weight 5 vs Weight 1 out of 60 trees must yield 50');
    assert(plan.multiShrubTiles >= 1, 'Tropical Beach shrubs must stack on multi-shrub tiles');
    assert(plan.coOccupiedCount >= 1, 'Tropical Beach quarter-tile shrubs must co-occupy full-tile trees when clearance bypass is ON');
}

console.log('PASS: Tropical Beach tree & shrub selection, zero-scenery warning, non-linear 1/3/5 clustering, overall density, 1-5 ratio weights, post-waterfall ordering, built-waterfall landscaping, and Edge safety verified');
