// Offline regression tests for Issue #78 / v0.9139:
// Riverwalk footpath furniture (Bin, Light, Bench):
// - Classification of footpath_addition objects & exclusion of TVs/fountains/hydrants
// - Ordered end-to-end chain walking (horizontal, vertical, diagonal, L-bend)
// - Random start offset in [0..X-1] and step X spacing
// - Option A collision nudging (one addition per tile, colliding items shift to nearest open neighbor)
// - Option C wide-boardwalk edges (Edge=1 water edge; Edge=2 both; Edge=3 inner + outer, middle clear)
// - Automatic skipping of sloped waterfall ramps & end-to-end Boardwalk Wizard integration
'use strict';

const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const pluginPath = process.argv[2] || path.join(__dirname, '../../src/water-wizard.js');
const source = fs.readFileSync(pluginPath, 'utf8');

function buildSandbox(W, H, initCell, customAdditions) {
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
    const footpathAdditions = customAdditions || [
        { index: 0, identifier: 'rct2.footpath_item.litter1', name: 'Litter Bin', baseImageId: 80001 },
        { index: 1, identifier: 'rct2.footpath_item.lamp1', name: 'Lamp', baseImageId: 80002 },
        { index: 2, identifier: 'rct2.footpath_item.bench1', name: 'Bench', baseImageId: 80003 },
        { index: 3, identifier: 'rct2.footpath_item.qtv1', name: 'Queue Line TV', baseImageId: 80004 },
        { index: 4, identifier: 'rct2.footpath_item.jumpfnt1', name: 'Jumping Fountains', baseImageId: 80005 },
        { index: 5, identifier: 'rct2tt.footpath_item.firhydrt', name: 'Fire Hydrant', baseImageId: 80006 }
    ];
    const footpathsPlaced = [];
    const wallsPlaced = [];
    const additionsPlaced = [];
    const logs = [];
    let bwWin = null;
    let randSeq = 0;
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
            getRandom(min, max) {
                if (typeof max !== 'number') return 0.5;
                randSeq = (randSeq * 7 + 3) % Math.max(1, max - min);
                return min + randSeq;
            },
            sharedStorage: { get() { return undefined; }, set() {} },
            queryAction(n, a, cb) {
                if (n === 'footpathadditionplace') {
                    const tx = Math.floor(a.x / 32), ty = Math.floor(a.y / 32);
                    const elems = (tx >= 0 && ty >= 0 && tx < W && ty < H) ? tileExtras[ty * W + tx] : [];
                    const fp = elems.find(e => e.type === 'footpath' && e.baseZ === a.z);
                    if (!fp || fp.slopeType !== 0) {
                        if (cb) cb({ error: 1, errorMessage: 'Invalid or sloped footpath' });
                        return;
                    }
                }
                if (cb) cb({ error: 0 });
            },
            executeAction(action, args, cb) {
                const tx = Math.floor(args.x / 32), ty = Math.floor(args.y / 32);
                if (action === 'landsetheight') {
                    const c = (tx >= 0 && ty >= 0 && tx < W && ty < H) ? cells[ty * W + tx] : null;
                    if (c) { c.baseHeight = args.height; c.baseZ = args.height * 8; c.slope = args.style; }
                } else if (action === 'watersetheight') {
                    const c = (tx >= 0 && ty >= 0 && tx < W && ty < H) ? cells[ty * W + tx] : null;
                    if (c) c.waterHeight = args.height * 8;
                } else if (action === 'surfacesetstyle') {
                    const x1 = Math.floor(args.x1 / 32), y1 = Math.floor(args.y1 / 32);
                    const x2 = Math.floor(args.x2 / 32), y2 = Math.floor(args.y2 / 32);
                    for (let y = y1; y <= y2; y++) {
                        for (let x = x1; x <= x2; x++) {
                            const c = (x >= 0 && y >= 0 && x < W && y < H) ? cells[y * W + x] : null;
                            if (c && args.edgeStyle !== undefined) c.edgeStyle = args.edgeStyle;
                        }
                    }
                } else if (action === 'footpathplace') {
                    footpathsPlaced.push(args);
                    if (tx >= 0 && ty >= 0 && tx < W && ty < H) {
                        tileExtras[ty * W + tx].push({
                            type: 'footpath', baseZ: args.z, slopeType: args.slopeType,
                            slopeDirection: args.slopeDirection, addition: null
                        });
                    }
                } else if (action === 'wallplace') {
                    wallsPlaced.push(args);
                    if (tx >= 0 && ty >= 0 && tx < W && ty < H) {
                        tileExtras[ty * W + tx].push({ type: 'wall', object: args.object, direction: args.edge });
                    }
                } else if (action === 'footpathadditionplace') {
                    additionsPlaced.push(args);
                    if (tx >= 0 && ty >= 0 && tx < W && ty < H) {
                        const fp = tileExtras[ty * W + tx].find(e => e.type === 'footpath' && e.baseZ === args.z);
                        if (fp) fp.addition = args.object;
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
            getWindow(cls) { return (cls === 'rwb_boardwalk' && bwWin) ? bwWin : null; },
            openWindow(cfg) {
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
                if (kind === 'footpath_railings') return [{ index: 0, identifier: 'rct2.footpath_railings.space', name: 'Space' }];
                if (kind === 'footpath_addition') return footpathAdditions;
                return [];
            }
        },
        registerPlugin() {},
        console: { log(...a) { logs.push(a.join(' ')); } }
    };
    const ctx = vm.createContext(sandbox);
    new vm.Script(source, { filename: pluginPath }).runInContext(ctx, { timeout: 25000 });
    return { ctx, cells, tileExtras, footpathsPlaced, wallsPlaced, additionsPlaced, logs, getBwWin: () => bwWin };
}

function btn(win, text) {
    return win.widgets.find(w => w.type === 'button' && w.text === text);
}

// 1. Classification filter covers bins, lights, benches and excludes TVs, fountains, and hydrants
{
    const h = buildSandbox(20, 20, () => ({ b: 14 }));
    assert.equal(h.ctx.riverClassifyFootpathAdditionV09139({ identifier: 'rct2.footpath_item.litter1', name: 'Litter Bin' }), 'bin');
    assert.equal(h.ctx.riverClassifyFootpathAdditionV09139({ identifier: 'custom.footpath_item.trash_can', name: 'Trash Can' }), 'bin');
    assert.equal(h.ctx.riverClassifyFootpathAdditionV09139({ identifier: 'rct2.footpath_item.lampdsy', name: 'Daisy Lamp' }), 'light');
    assert.equal(h.ctx.riverClassifyFootpathAdditionV09139({ identifier: 'custom.footpath_item.lantern1', name: 'Park Lantern' }), 'light');
    assert.equal(h.ctx.riverClassifyFootpathAdditionV09139({ identifier: 'rct2.footpath_item.benchpl', name: 'Seats' }), 'bench');
    assert.equal(h.ctx.riverClassifyFootpathAdditionV09139({ identifier: 'rct2tt.footpath_item.medbench', name: 'Benches' }), 'bench');
    assert.equal(h.ctx.riverClassifyFootpathAdditionV09139({ identifier: 'rct2.footpath_item.qtv1', name: 'Queue Line TV' }), null);
    assert.equal(h.ctx.riverClassifyFootpathAdditionV09139({ identifier: 'rct2.footpath_item.jumpfnt1', name: 'Jumping Fountains' }), null);
    assert.equal(h.ctx.riverClassifyFootpathAdditionV09139({ identifier: 'rct2.footpath_item.jumpsnw1', name: 'Jumping Snowballs' }), null);
    assert.equal(h.ctx.riverClassifyFootpathAdditionV09139({ identifier: 'rct2tt.footpath_item.firhydrt', name: 'Fire Hydrant' }), null);
}

// 2. Ordered end-to-end chain walking (horizontal, diagonal, and L-bend)
{
    const h = buildSandbox(30, 30, () => ({ b: 14 }));
    // Shuffled horizontal strip x=5..14
    const horiz = [10, 6, 14, 5, 9, 12, 7, 13, 8, 11].map(x => ({ x, y: 8, z: 112, ring: 1, slopeType: 0 }));
    const horizChains = h.ctx.riverOrderBoardwalkEdgeChainsV09139(horiz);
    assert.equal(horizChains.length, 1);
    assert.deepEqual(Array.from(horizChains[0], t => t.x), [5, 6, 7, 8, 9, 10, 11, 12, 13, 14]);

    // Shuffled diagonal 8-connected run (10,10)..(17,17)
    const diag = [13, 10, 16, 11, 17, 14, 12, 15].map(v => ({ x: v, y: v, z: 112, ring: 1, slopeType: 0 }));
    const diagChains = h.ctx.riverOrderBoardwalkEdgeChainsV09139(diag);
    assert.equal(diagChains.length, 1);
    assert.deepEqual(Array.from(diagChains[0], t => t.x), [10, 11, 12, 13, 14, 15, 16, 17]);

    // Shuffled L-bend: (5,5)..(9,5) + (9,6)..(9,9) -> must walk continuously around corner
    const lbend = [];
    for (let x = 5; x <= 9; x++) lbend.push({ x, y: 5, z: 112, ring: 1, slopeType: 0 });
    for (let y = 6; y <= 9; y++) lbend.push({ x: 9, y, z: 112, ring: 1, slopeType: 0 });
    const lChains = h.ctx.riverOrderBoardwalkEdgeChainsV09139(lbend.reverse());
    assert.equal(lChains.length, 1);
    assert.deepEqual(
        Array.from(lChains[0], t => `${t.x},${t.y}`),
        ['5,5', '6,5', '7,5', '8,5', '9,5', '9,6', '9,7', '9,8', '9,9']
    );
}

// 3. Random offset [0..X-1], step X spacing, and Option A collision nudging
{
    const h = buildSandbox(40, 20, () => ({ b: 14 }));
    h.ctx.setRiverwalkFurnitureByIndex('bin', 1);   // Litter Bin (obj 0)
    h.ctx.setRiverwalkFurnitureByIndex('light', 1); // Lamp (obj 1)
    h.ctx.setRiverwalkFurnitureByIndex('bench', 1); // Bench (obj 2)
    h.ctx.setRiverwalkFurnitureFrequency('bin', 4);
    h.ctx.setRiverwalkFurnitureFrequency('light', 4);
    h.ctx.setRiverwalkFurnitureFrequency('bench', 4);

    const row = [];
    for (let x = 0; x < 16; x++) row.push({ x, y: 5, z: 112, ring: 1, slopeType: 0 });

    // Force identical rng() -> 0 (offset 0 for all three items) -> 3-way collision at 0, 4, 8, 12!
    const jobs = JSON.parse(JSON.stringify(h.ctx.riverPlanRiverwalkFurnitureV09139(row, { rng: () => 0, edgeWidth: 1 })));
    const seenCoords = new Set();
    for (const j of jobs) {
        const key = `${j.x},${j.y}`;
        assert(!seenCoords.has(key), `Tile ${key} must receive at most one footpath addition`);
        seenCoords.add(key);
    }
    const bins = jobs.filter(j => j.kind === 'bin').map(j => j.x);
    const lights = jobs.filter(j => j.kind === 'light').map(j => j.x);
    const benches = jobs.filter(j => j.kind === 'bench').map(j => j.x);
    assert.deepEqual(bins, [0, 4, 8, 12], 'First item (bin) places at exact stride 4');
    assert.deepEqual(lights, [1, 5, 9, 13], 'Second item nudges +1 to nearest free tiles 1,5,9,13');
    assert.deepEqual(benches, [2, 3, 7, 11], 'Third item nudges to nearest open neighbor (+2 at edge 0, -1 at 4/8/12)');

    // rng() -> 0.999999 must pick offset X-1 (never X!), verifying [0..X-1] range
    h.ctx.setRiverwalkFurnitureByIndex('light', 0); // None
    h.ctx.setRiverwalkFurnitureByIndex('bench', 0); // None
    const edgeOffsetJobs = JSON.parse(JSON.stringify(
        h.ctx.riverPlanRiverwalkFurnitureV09139(row, { rng: () => 0.999999, edgeWidth: 1 })
    ));
    assert.deepEqual(edgeOffsetJobs.map(j => j.x), [3, 7, 11, 15], 'Start offset must stay inside [0..X-1]');
}

// 4. Option C wide boardwalks (Edge=1 water edge; Edge=2 both; Edge=3 inner+outer with middle ring=2 clear) + sloped ramp skip
{
    const h = buildSandbox(30, 30, () => ({ b: 14 }));
    h.ctx.setRiverwalkFurnitureByIndex('bin', 1);
    h.ctx.setRiverwalkFurnitureByIndex('light', 0);
    h.ctx.setRiverwalkFurnitureByIndex('bench', 0);
    h.ctx.setRiverwalkFurnitureFrequency('bin', 1); // Every tile on active edges so coverage is exact

    const edge3Tiles = [];
    for (let ring = 1; ring <= 3; ring++) {
        for (let x = 5; x <= 10; x++) {
            edge3Tiles.push({ x, y: 10 - ring, z: 112, ring, slopeType: 0 });
        }
    }
    // Add sloped tiles (must ALWAYS be excluded from additions!)
    edge3Tiles.push({ x: 11, y: 9, z: 112, ring: 1, slopeType: 1 });
    edge3Tiles.push({ x: 11, y: 7, z: 112, ring: 3, slopeType: 1 });

    const wideJobs = JSON.parse(JSON.stringify(
        h.ctx.riverPlanRiverwalkFurnitureV09139(edge3Tiles, { rng: () => 0, edgeWidth: 3 })
    ));
    const placedYs = new Set(wideJobs.map(j => j.y));
    assert(placedYs.has(9), 'Edge=3 must populate water-edge row (ring 1, y=9)');
    assert(!placedYs.has(8), 'Edge=3 must leave middle row (ring 2, y=8) empty');
    assert(placedYs.has(7), 'Edge=3 must populate outer-edge row (ring 3, y=7)');
    assert.equal(wideJobs.some(j => j.x === 11), false, 'Sloped waterfall ramp tiles must never receive additions');
    assert.equal(wideJobs.length, 12, 'Expected 6 water-edge + 6 outer-edge = 12 additions');
}

// 5. End-to-end Boardwalk Wizard test: Edge=2 riverwalk places footpaths + fences + bins/lights/benches ONLY on Add section
{
    const h = buildSandbox(40, 30, () => ({ b: 14 }));
    const pts = [];
    for (let x = 10; x <= 21; x++) pts.push({ x, y: 15 });
    h.ctx.riverPoints = pts;
    h.ctx.riverStrokeStarts = [0];
    h.ctx.riverWidth = 2;
    h.ctx.riverDepth = 3;
    h.ctx.waterLevel = 2;
    h.ctx.landscapingWidth = 2; // Both inner and outer rows on each bank
    h.ctx.generateWater = true;
    h.ctx.selectBankType('riverwalk');
    h.ctx.setRiverwalkFenceByIndex(1);
    h.ctx.setRiverwalkFurnitureByIndex('bin', 1);
    h.ctx.setRiverwalkFurnitureByIndex('light', 1);
    h.ctx.setRiverwalkFurnitureByIndex('bench', 1);
    h.ctx.setRiverwalkFurnitureFrequency('bin', 3);
    h.ctx.setRiverwalkFurnitureFrequency('light', 3);
    h.ctx.setRiverwalkFurnitureFrequency('bench', 3);
    h.ctx.riverBuildWithFeedback();

    const bw = h.getBwWin();
    assert(bw, 'Boardwalk Wizard must open');
    assert.equal(h.additionsPlaced.length, 0, 'Must not place furniture before Add is clicked');

    btn(bw, 'Add').onClick(); // Accept North bank (rows y=14 & y=13)
    assert(h.additionsPlaced.length > 0, 'Accepted boardwalk section must receive furniture');
    assert(h.additionsPlaced.every(a => a.y / 32 <= 14), 'Only accepted North bank must receive furniture');
    const uniqueTileKeys = new Set();
    for (const a of h.additionsPlaced) {
        const key = `${a.x / 32},${a.y / 32}`;
        assert(!uniqueTileKeys.has(key), `Tile ${key} must only have one footpath addition in-game`);
        uniqueTileKeys.add(key);
    }
    const yRows = new Set(h.additionsPlaced.map(a => a.y / 32));
    assert(yRows.has(14) && yRows.has(13), 'Edge=2 North bank must populate both water-edge (y=14) and outer-edge (y=13)');

    // Skip remaining sections and finish
    const remain = h.ctx.boardwalkWizardSectionsV09138.length - 1;
    for (let s = 0; s < remain; s++) btn(h.getBwWin(), 'Skip').onClick();
    btn(h.getBwWin(), 'Done').onClick();
    assert.equal(h.additionsPlaced.every(a => a.y / 32 <= 14), true, 'Skipped banks must remain furniture-free');
}

console.log('PASS: Issue #78 / v0.9139 Riverwalk path furniture (pickers, frequency, random offset, Option A nudge, Option C both edges, ramp skip) verified');
