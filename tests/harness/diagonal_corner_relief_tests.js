'use strict';

// Offline regression tests for v0.9173:
// Targeted diagonal corner relief when rounded 5-tile (or 1+2*depth) footprints
// pinch a 1-tile diagonal riverbed bend from both opposite banks, plus highlight
// preview & overwrite-scan parity while leaving riverwalk / bed-only untouched.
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
                ownership: c.own !== undefined ? c.own : 32,
                hasOwnership: c.own !== undefined ? (c.own & 32) !== 0 : true
            };
        }
    }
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
        console: { log() {} }
    };
    vm.createContext(sandbox);
    new vm.Script(source, { filename: pluginPath }).runInContext(sandbox, { timeout: 30000 });
    return { sandbox, cells, getCell(x, y) { return cells[y * W + x]; } };
}

// Smooth lakeside ramp helper along Y: deep bed (b=8, w=96) rising through b=10, b=12 to flat b=14
function smoothYShoreCell(y, deepLo, deepHi) {
    if (y < deepLo) return { b: 8, s: 0, w: 96 };
    if (y === deepLo) return { b: 8, s: 9, w: 96 };     // c1,c2 = 10
    if (y === deepLo + 1) return { b: 10, s: 9, w: 96 }; // c0,c3=10, c1,c2=12
    if (y === deepLo + 2) return { b: 12, s: 9, w: 0 };  // c0,c3=12, c1,c2=14
    if (y > deepHi) return { b: 8, s: 0, w: 96 };
    if (y === deepHi) return { b: 8, s: 6, w: 96 };     // c0,c3 = 10
    if (y === deepHi - 1) return { b: 10, s: 6, w: 96 }; // c0,c3=12, c1,c2=10
    if (y === deepHi - 2) return { b: 12, s: 6, w: 0 };  // c0,c3=14, c1,c2=12
    return { b: 14, s: 0, w: 0 };
}

// Test 1: TC19-style diagonal pinch bend bordered at bottom/top by existing lakes
{
    const W = 40, H = 40;
    const h = createHarness(W, H, (x, y) => smoothYShoreCell(y, 8, 31));
    const s = h.sandbox;
    s.riverWidth = 1;
    s.riverDepth = 2;
    s.waterLevel = 1;
    s.landscapingWidth = 0;
    s.generateWater = true;
    s.selectedBankType = 'gentle_slope';
    s.riverPreviewBedOnlyV09162 = false;
    const pts = [];
    for (let y = 6; y <= 15; y++) pts.push({ x: 18, y });
    pts.push({ x: 19, y: 16 });
    pts.push({ x: 20, y: 17 });
    pts.push({ x: 21, y: 18 });
    for (let y = 19; y <= 33; y++) pts.push({ x: 21, y });
    s.riverPoints = pts;
    s.riverStrokeStarts = [0];

    const auth = s.waterfallGetAuthorizedFootprint();
    const bed = s.getPaintedRiverbedTiles();

    // Highlight preview (full footprint) and overwrite scan BEFORE build must include relief corners.
    s.applyPathHighlight();
    const highlighted = new Set(s.ui.tileSelection.tiles.map(t => `${t.x / 32},${t.y / 32}`));
    for (const k of Object.keys(auth)) {
        assert.ok(highlighted.has(k), `Highlight missing authorized relief tile ${k}`);
    }
    const scanKeys = new Set(s.riverGetOverwriteScanTilesV09166().map(t => `${t.x},${t.y}`));
    assert.ok(scanKeys.has('17,18') || scanKeys.has('18,18'), 'Overwrite scan should include diagonal relief corners');

    const plan = s.rwbWaterJoinV9012Plan(bed, { allowedTiles: auth });
    assert.equal(plan.mode, 'water_join_v9012', 'Expected water join plan to succeed: ' + (plan && plan.error));
    let applyRes = null;
    s.rwbWaterJoinV9012Apply(plan, (r) => { applyRes = r; });
    assert.equal(applyRes && applyRes.success, true, 'Water join apply must succeed');

    // No painted dry bed tile may have >= 3 corners raised to water level (12) -> no dam!
    for (const p of bed) {
        const cell = h.getCell(p.x, p.y);
        assert.equal(cell.waterHeight, 96, 'Bed tile must have water');
        const highCorners = [0, 1, 2, 3].filter(c => s.rwbWJCorner(cell.baseHeight, cell.slope, c) >= 12).length;
        assert.ok(highCorners < 2, `Pinched dam tile at ${p.x},${p.y}: slope=${cell.slope}, highCorners=${highCorners}`);
    }
}

// Test 2: Pure 45-degree narrow river (width=1, depth=2) stays completely underwater & unpinched
{
    const W = 40, H = 40;
    const h = createHarness(W, H, (x, y) => smoothYShoreCell(y, 8, 31));
    const s = h.sandbox;
    s.riverWidth = 1;
    s.riverDepth = 2;
    s.waterLevel = 1;
    s.landscapingWidth = 0;
    s.generateWater = true;
    s.selectedBankType = 'gentle_slope';
    const pts = [];
    for (let y = 6; y <= 33; y++) {
        const x = y <= 12 ? 12 : (y >= 27 ? 27 : y);
        pts.push({ x, y });
    }
    // Wait: let's keep the interior segment pure 45-deg from (12,12) to (27,27), entering lakes at both ends
    pts.length = 0;
    for (let i = 6; i <= 33; i++) {
        pts.push({ x: i < 12 ? 12 : (i > 27 ? 27 : i), y: i });
    }
    s.riverPoints = pts;
    s.riverStrokeStarts = [0];

    const bed = s.getPaintedRiverbedTiles();
    const auth = s.waterfallGetAuthorizedFootprint();
    const plan = s.rwbWaterJoinV9012Plan(bed, { allowedTiles: auth });
    assert.equal(plan.mode, 'water_join_v9012', 'Expected 45-deg plan to succeed: ' + (plan && plan.error));
    s.rwbWaterJoinV9012Apply(plan, () => {});
    for (const p of bed) {
        if (p.y >= 13 && p.y <= 26) {
            const cell = h.getCell(p.x, p.y);
            assert.equal(cell.baseHeight, 10, `45-deg bed tile ${p.x},${p.y} should be full bottom depth`);
            assert.equal(cell.slope, 0, `45-deg bed tile ${p.x},${p.y} should be flat`);
        }
        assert.equal(h.getCell(p.x, p.y).waterHeight, 96);
    }
}

// Test 3: Excluded modes: riverwalk and bed-only preview never add diagonal relief corners
{
    const W = 30, H = 30;
    const h = createHarness(W, H, () => ({ b: 14, s: 0, w: 0 }));
    const s = h.sandbox;
    s.riverWidth = 1;
    s.riverDepth = 2;
    s.landscapingWidth = 0;
    s.riverPoints = [];
    for (let i = 8; i <= 18; i++) s.riverPoints.push({ x: i, y: i });
    s.riverStrokeStarts = [0];

    s.selectedBankType = 'riverwalk';
    s.riverPreviewBedOnlyV09162 = false;
    const rwRelief = s.riverCollectDiagonalCornerReliefV09173(
        s.getPaintedRiverbedTiles(),
        { '12,12': true, '13,13': true }
    );
    assert.equal(rwRelief.length, 0, 'Riverwalk must never add diagonal slope relief');

    s.selectedBankType = 'gentle_slope';
    s.riverPreviewBedOnlyV09162 = true;
    s.applyPathHighlight();
    const bedCount = s.getPaintedRiverbedTiles().length;
    assert.equal(s.ui.tileSelection.tiles.length, bedCount, 'Bed-only highlight must only show painted riverbed');
}

console.log('diagonal_corner_relief_tests PASS');
