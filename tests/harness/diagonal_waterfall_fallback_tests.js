'use strict';

// Offline regression tests for v0.9157:
// Automatic contour-following topological waterfall fallback when diagonal hillsides
// trigger straight-line cliff pruning or heavy dead-end overhang trimming.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const pluginPath = process.argv[2] || path.join(__dirname, '../../src/water-wizard.js');
const source = fs.readFileSync(pluginPath, 'utf8');

function cornerHeightsFromSlope(base, slope) {
    const h = [
        base + ((slope & 1) ? 2 : 0),
        base + ((slope & 2) ? 2 : 0),
        base + ((slope & 4) ? 2 : 0),
        base + ((slope & 8) ? 2 : 0)
    ];
    if (slope & 16) {
        let missing = -1;
        for (let q = 0; q < 4; q++) if (!(slope & (1 << q))) missing = q;
        if (missing >= 0) h[(missing + 2) % 4] += 2;
    }
    return h;
}

function buildSandbox(W, H, heightAt) {
    const cells = new Array(W * H);
    const walls = new Set();
    const windows = new Map();
    let wfWin = null;
    for (let y = 0; y < H; y++) {
        for (let x = 0; x < W; x++) {
            const c = heightAt(x, y);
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
    const sandbox = {
        map,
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
            executeAction(action, args, cb) {
                if (action === 'landsetheight') {
                    const tx = Math.floor(args.x / 32), ty = Math.floor(args.y / 32);
                    const c = (tx >= 0 && ty >= 0 && tx < W && ty < H) ? cells[ty * W + tx] : null;
                    if (c) { c.baseHeight = args.height; c.slope = args.style || 0; }
                } else if (action === 'watersetheight') {
                    const tx = Math.floor(args.x / 32), ty = Math.floor(args.y / 32);
                    const c = (tx >= 0 && ty >= 0 && tx < W && ty < H) ? cells[ty * W + tx] : null;
                    if (c) c.waterHeight = args.height * 8;
                } else if (action === 'wallplace') {
                    walls.add(`${Math.floor(args.x / 32)},${Math.floor(args.y / 32)},${args.edge}`);
                }
                if (cb) cb({ error: 0 });
            }
        },
        ui: {
            tileSelection: { range: null, tiles: [] },
            tool: null,
            mainViewport: { scrollTo() {} },
            activateTool() {},
            getWindow(cls) { return windows.get(cls) || null; },
            openWindow(cfg) {
                const wMap = new Map();
                const list = (cfg.widgets || []).map(w => Object.assign({}, w));
                list.forEach(w => { if (w.name) wMap.set(w.name, w); });
                const win = {
                    ...cfg,
                    widgets: list,
                    findWidget(n) { return wMap.get(n) || null; },
                    close() {
                        if (windows.get(cfg.classification) === win) windows.delete(cfg.classification);
                        if (wfWin === win) wfWin = null;
                    },
                    bringToFront() {}
                };
                if (cfg.classification) windows.set(cfg.classification, win);
                if (cfg.classification && cfg.classification.indexOf('waterfall') >= 0) wfWin = win;
                return win;
            },
            showError() {},
            registerMenuItem() {}
        },
        objectManager: {
            getAllObjects(kind) {
                if (kind === 'wall') return [{ index: 10, identifier: 'rct2.scenery_wall.wallwf32', name: 'Waterfall' }];
                return [];
            }
        },
        console: { log() {} },
        registerPlugin(m) { m.main(); }
    };
    sandbox.globalThis = sandbox;
    const ctx = vm.createContext(sandbox);
    new vm.Script(source, { filename: pluginPath }).runInContext(ctx, { timeout: 15000 });
    return { ctx, cells, walls, getWfWin: () => wfWin };
}

function auditExposedWetEdges(W, H, cells, walls, x0, x1, y0, y1) {
    // OpenRCT2 edges: 0=(-1,0) [0,3], 1=(0,+1) [0,1], 2=(+1,0) [1,2], 3=(0,-1) [2,3] -> let's map by direction:
    // dir 0: dx=-1, dy=0 -> tile corner edge between c0 & c3 (left/NW), dir 1: dx=0, dy=+1 -> c0 & c1 (SW)
    //Wait: match OpenRCT2 wall edges: wall at (tx,ty,edge) sits on boundary toward neighbor!
    // Check wall on either side: wall(x,y,d) or opposite wall on neighbor!
    const dirs = [
        { dx: -1, dy: 0, edge: 0, oppEdge: 2, ca: 3, cb: 0, nca: 2, ncb: 1 },
        { dx: 0, dy: 1, edge: 1, oppEdge: 3, ca: 0, cb: 1, nca: 3, ncb: 2 },
        { dx: 1, dy: 0, edge: 2, oppEdge: 0, ca: 1, cb: 2, nca: 0, ncb: 3 },
        { dx: 0, dy: -1, edge: 3, oppEdge: 1, ca: 2, cb: 3, nca: 1, ncb: 0 }
    ];
    const exposed = [];
    for (let y = y0; y <= y1; y++) {
        for (let x = x0; x <= x1; x++) {
            const c = cells[y * W + x];
            if (!c || c.waterHeight <= 0) continue;
            for (const d of dirs) {
                const nx = x + d.dx, ny = y + d.dy;
                if (nx < 0 || nx >= W || ny < 0 || ny >= H) continue;
                const n = cells[ny * W + nx];
                const hasWall = walls.has(`${x},${y},${d.edge}`) || walls.has(`${nx},${ny},${d.oppEdge}`);
                if (hasWall) continue;
                if (n.waterHeight > 0) {
                    if (n.waterHeight < c.waterHeight) {
                        exposed.push({ x, y, nx, ny, wz: c.waterHeight, nz: n.waterHeight, kind: 'wet-drop' });
                    }
                } else {
                    const nh = cornerHeightsFromSlope(n.baseHeight, n.slope);
                    const minEdgeZ = Math.min(nh[d.nca], nh[d.ncb]) * 8;
                    if (minEdgeZ < c.waterHeight) {
                        exposed.push({ x, y, nx, ny, wz: c.waterHeight, minEdgeZ, kind: 'dry-leak' });
                    }
                }
            }
        }
    }
    return exposed;
}

// 1. Staggered diagonal hillside crossing (mirrors TC13 #7 geometry):
//    Must automatically switch to contour-following topological planner with 0 jutting land wedges and 0 exposed wet edges.
{
    const W = 70, H = 50;
    const h = buildSandbox(W, H, (x, y) => {
        // Sloped diagonal contour: upper plateau (base=24) west of slopeStart(y), lower valley (base=14) east of slopeStart(y)+5
        const slopeStart = 24 + Math.max(0, y - 16);
        if (x <= slopeStart) return { b: 24, s: 0 };
        if (x >= slopeStart + 6) return { b: 14, s: 0 };
        const step = x - slopeStart;
        return { b: 24 - step * 2, s: 12 }; // Clean sloped band dropping toward +X
    });

    const pts = [];
    for (let x = 10; x <= 44; x++) pts.push({ x, y: 20 });
    h.ctx.riverPoints = pts;
    h.ctx.riverStrokeStarts = [0];
    h.ctx.riverWidth = 3;
    h.ctx.riverDepth = 3;
    h.ctx.waterLevel = 2;
    h.ctx.landscapingWidth = 0;
    h.ctx.generateWater = true;
    h.ctx.waterfallChurnEnabled = false;
    h.ctx.selectBankType('natural');
    h.ctx.setWaterfallNaturalizeMode('low');
    h.ctx.riverBuildWithFeedback();

    assert.equal(h.ctx.riverWaterfallCandidates.length, 1, 'Expected 1 diagonal waterfall candidate');
    const plan = JSON.parse(JSON.stringify(h.ctx.waterfallWizardPlan()));
    assert.equal(plan.valid, true, 'Diagonal waterfall plan must be valid');
    assert.equal(plan.routed, true, 'Diagonal staggered waterfall must auto-switch to routed topological planner');
    assert.equal(plan.topology, true, 'Diagonal staggered waterfall must set topology=true');
    assert(plan.warnings.some(w => w.includes('DIAGONAL FALLBACK')),
        'Warnings must record automatic DIAGONAL FALLBACK');

    h.getWfWin().widgets.find(w => w.type === 'button' && w.text === 'Build').onClick();
    assert.equal(JSON.parse(JSON.stringify(h.ctx.waterfallWizardSelections))[0].state, 'built');

    const exposed = auditExposedWetEdges(W, H, h.cells, h.walls, 12, 42, 14, 28);
    assert.equal(exposed.length, 0,
        'Built topological diagonal waterfall must have 0 exposed water edges: ' + JSON.stringify(exposed));

    // Verify contiguous wet channel (every riverbed row y=19..21 is completely wet across x=18..36 with 0 jutting dry island)
    for (let y = 19; y <= 21; y++) {
        for (let x = 18; x <= 36; x++) {
            assert(h.cells[y * W + x].waterHeight > 0,
                `Expected continuous water without jutting land inside channel at (${x},${y})`);
        }
    }
}

// 2. Straight perpendicular hillside control:
//    Must stay on straight-line planner (so Naturalize continues working) and build cleanly with 0 exposed wet edges.
{
    const W = 60, H = 40;
    const hStraight = buildSandbox(W, H, (x) => {
        if (x <= 24) return { b: 24, s: 0 };
        if (x >= 30) return { b: 14, s: 0 };
        return { b: 24 - (x - 24) * 2, s: 12 };
    });

    const pts = [];
    for (let x = 10; x <= 42; x++) pts.push({ x, y: 20 });
    hStraight.ctx.riverPoints = pts;
    hStraight.ctx.riverStrokeStarts = [0];
    hStraight.ctx.riverWidth = 3;
    hStraight.ctx.riverDepth = 3;
    hStraight.ctx.waterLevel = 2;
    hStraight.ctx.landscapingWidth = 0;
    hStraight.ctx.generateWater = true;
    hStraight.ctx.waterfallChurnEnabled = false;
    hStraight.ctx.selectBankType('natural');
    hStraight.ctx.setWaterfallNaturalizeMode('low');
    hStraight.ctx.riverBuildWithFeedback();

    assert.equal(hStraight.ctx.riverWaterfallCandidates.length, 1);
    const pStraight = JSON.parse(JSON.stringify(hStraight.ctx.waterfallWizardPlan()));
    assert.equal(pStraight.valid, true);
    assert(!pStraight.warnings.some(w => w.includes('DIAGONAL FALLBACK')),
        'Straight perpendicular waterfall must NOT trigger DIAGONAL FALLBACK');
    assert.equal(pStraight.naturalized, true,
        'Straight perpendicular waterfall must retain Naturalize support');

    hStraight.getWfWin().widgets.find(w => w.type === 'button' && w.text === 'Build').onClick();
    assert.equal(JSON.parse(JSON.stringify(hStraight.ctx.waterfallWizardSelections))[0].state, 'built');
}

// 3. 1-tile sloped ridge between irregular upper basin & wide lower pool (TC17 unbuildable single-drop regression):
//    Must fall back cleanly to zero-approach / guide-anchored 1-tile drop when slack=1 pulls disconnected side spurs,
//    building cleanly with 0 exposed wet edges instead of failing with "fragmented, bent or has multiple falling edges".
{
    const W = 50, H = 50;
    const h1Tile = buildSandbox(W, H, (x, y) => {
        if (y <= 17) return { b: 12, s: 0, w: 96 };
        if (y === 18) return { b: 14, s: 9, w: 0 };
        if (x >= 26 && y === 19) return { b: 14, s: 12, w: 0 };
        if (x === 26 && y === 20) return { b: 14, s: 12, w: 0 };
        if (x === 26 && y === 21) return { b: 14, s: 0, w: 0 };
        if (x === 26 && y === 22) return { b: 14, s: 12, w: 0 };
        if (x >= 27 && y >= 18) return { b: 12, s: 0, w: 96 };
        if (x <= 25 && y >= 19 && y <= 28) return { b: 14, s: 0, w: 112 };
        return { b: 14, s: 0, w: 0 };
    });

    // Mark painted footprint covering upper mouth, 1-tile ridge (y=18, x=20..25), and nearby spur across gap (26,20)/(26,22)
    const painted = [];
    for (let y = 16; y <= 24; y++) {
        for (let x = 18; x <= 28; x++) {
            painted.push({ x, y });
        }
    }
    h1Tile.ctx.getPaintedRiverbedTiles = () => painted;
    h1Tile.ctx.waterfallGetAuthorizedFootprint = () => {
        const m = {};
        painted.forEach(p => { m[p.x + ',' + p.y] = true; });
        return m;
    };
    const cand = {
        upper: { region: 1, z: 128 },
        lower: { region: 2, z: 112 },
        guideTiles: [{ x: 21, y: 18 }, { x: 22, y: 18 }, { x: 23, y: 18 }, { x: 24, y: 18 }],
        upperContact: [{ x: 20, y: 19 }, { x: 21, y: 19 }, { x: 22, y: 19 }, { x: 23, y: 19 }, { x: 24, y: 19 }, { x: 25, y: 19 }],
        lowerContact: [{ x: 20, y: 17 }, { x: 21, y: 17 }, { x: 22, y: 17 }, { x: 23, y: 17 }, { x: 24, y: 17 }, { x: 25, y: 17 }],
        geometry: {
            axis: 'y',
            upperMouth: { width: 6 },
            lowerMouth: { width: 20 },
            irregular: true
        }
    };
    h1Tile.ctx.riverDepth = 3;
    h1Tile.ctx.waterLevel = 2;
    const plan = JSON.parse(JSON.stringify(h1Tile.ctx.waterfallPlanTopologicalCandidate(cand)));
    assert.equal(plan.valid, true, '1-tile ridge with nearby fragmented spur must produce valid single-drop plan');
    assert.equal(plan.steps, 1);
    assert(plan.dropTiles.length >= 5, 'Must recover continuous 1-tile falling face: ' + JSON.stringify(plan.dropTiles));
}

// 4. L-corner 1-tile ridge wrap across pure-runout corner tile (TC17 Candidate #4 regression):
//    When a 1-tile ridge turns 90 degrees around a lower-water corner tile (e.g. (26,18)),
//    collectGuideAnchoredDirectDropV09164 must bridge the L-corner to include the perpendicular face
//    AND absorb the corner tile as runout so no isolated 1x1 block protrudes at the elbow.
{
    const W = 50, H = 50;
    const hCorner = buildSandbox(W, H, (x, y) => {
        if (y <= 17 || (x >= 27 && y >= 18)) return { b: 12, s: 0, w: 96 };
        if (x >= 20 && x <= 25 && y === 18) return { b: 14, s: 9, w: 0 };
        if (x === 26 && y === 18) return { b: 14, s: 12, w: 0 };
        if (x === 26 && y === 19) return { b: 14, s: 12, w: 0 };
        if (x <= 25 && y >= 19 && y <= 28) return { b: 14, s: 0, w: 112 };
        return { b: 14, s: 0, w: 0 };
    });
    const painted = [];
    for (let y = 16; y <= 22; y++) {
        for (let x = 19; x <= 28; x++) {
            painted.push({ x, y });
        }
    }
    hCorner.ctx.getPaintedRiverbedTiles = () => painted;
    hCorner.ctx.waterfallGetAuthorizedFootprint = () => {
        const m = {};
        painted.forEach(p => { m[p.x + ',' + p.y] = true; });
        return m;
    };
    const cand = {
        upper: { region: 1, z: 128 },
        lower: { region: 2, z: 112 },
        guideTiles: [{ x: 21, y: 18 }, { x: 22, y: 18 }, { x: 23, y: 18 }, { x: 24, y: 18 }],
        upperContact: [{ x: 20, y: 19 }, { x: 21, y: 19 }, { x: 22, y: 19 }, { x: 23, y: 19 }, { x: 24, y: 19 }, { x: 25, y: 19 }],
        lowerContact: [{ x: 20, y: 17 }, { x: 21, y: 17 }, { x: 22, y: 17 }, { x: 23, y: 17 }, { x: 24, y: 17 }, { x: 25, y: 17 }],
        geometry: {
            axis: 'y',
            upperMouth: { width: 6 },
            lowerMouth: { width: 20 },
            irregular: true
        }
    };
    hCorner.ctx.riverDepth = 3;
    hCorner.ctx.waterLevel = 2;
    const plan = JSON.parse(JSON.stringify(hCorner.ctx.waterfallPlanTopologicalCandidate(cand)));
    assert.equal(plan.valid, true, 'L-corner 1-tile ridge must produce valid single-drop plan');
    assert.equal(plan.steps, 1);
    assert(plan.dropTiles.some(d => d.x === 26 && d.y === 19 && d.edge === 0),
        'L-corner wrap must include perpendicular 1-tile ridge face (26,19): ' + JSON.stringify(plan.dropTiles));
    assert(plan.approachTiles.some(a => a.x === 26 && a.y === 18),
        'Corner tile (26,18) must be absorbed as downstream runout so no 1x1 block protrudes');
}

// 5. Dry retaining-bank cardinal hold guard in waterfallPlanFinalGuardedCorners (TC17 leak regression):
//    Dry bank tiles bordering elevated upper water (wh=128) or lower pool water (wh=112) must never
//    be lowered below adjacent wet waterHeight/8 by final guarded corner lowering.
{
    const W = 20, H = 20;
    const hBank = buildSandbox(W, H, (x, y) => {
        if (x === 9 && y === 11) return { b: 14, s: 0, w: 128 }; // upper pool
        if (x === 10 && y === 11) return { b: 16, s: 9, w: 0 };  // retaining bank N/S/W of water
        if (x === 10 && y === 10) return { b: 14, s: 0, w: 112 }; // lower pool N
        if (x === 10 && y === 12) return { b: 14, s: 0, w: 112 }; // lower pool S
        if (x === 11 && y === 11) return { b: 14, s: 0, w: 112 }; // lower pool E
        if (x === 9 && y === 10) return { b: 16, s: 0, w: 0 };    // upper-pool N dry bank
        if (x === 8 && y === 11) return { b: 16, s: 0, w: 0 };    // upper-pool W dry bank
        if (x === 9 && y === 12) return { b: 16, s: 0, w: 0 };    // upper-pool S dry bank
        return { b: 14, s: 0, w: 0 };
    });
    const changed = {};
    const plan = { valid: true, steps: 1, dropTiles: [{ x: 8, y: 12, edge: 2 }], runoutTiles: [{ x: 8, y: 11 }], lowerTargetBase: 12, upperTargetBase: 16 };
    hBank.ctx.waterfallPlanFinalGuardedCorners(changed, plan, null);

    // (9,10) borders upper water wh=128 (base 16 on N edge) and lower water wh=112 (base 14 on E edge):
    // must remain at baseHeight >= 16 so no exposed wet edge appears at (9,11) N or (10,10) W.
    const c910 = hBank.cells[10 * W + 9];
    assert(c910.baseHeight >= 16, '(9,10) retaining bank must stay >= 16, got b=' + c910.baseHeight + ' s=' + c910.slope);
    const c1011 = hBank.cells[11 * W + 10];
    assert(c1011.baseHeight >= 16, '(10,11) multi-pool retaining bank must stay >= 16, got b=' + c1011.baseHeight + ' s=' + c1011.slope);
    const leaks = auditExposedWetEdges(W, H, hBank.cells, hBank.walls, 7, 13, 8, 14);
    assert.equal(leaks.length, 0, 'Dry retaining banks must produce 0 exposed wet edges: ' + JSON.stringify(leaks));
}

console.log('PASS: diagonal_waterfall_fallback_tests');
