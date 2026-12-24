'use strict';

// Offline regression tests for v0.9174 (TC20 issues):
// 1. Detached waterfall approach/runout island tiles split across dry peninsulas
//    are pruned by waterfallClipStraightPlan & waterfallValidateSourceFedFaces.
// 2. Painted dry riverbed mouth tiles lying on an existing sloped shoreline
//    are included in riverPlanCombinedJunctionV09008 and excavated seamlessly so
//    the new river connects directly to the existing river/lake without a Z=96 dam.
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
            getObject(t) { if (t === 'wall') return { index: 0, identifier: 'fidwell.scenery_wall.wallwf32' }; return null; },
            getAllObjects(t) { if (t === 'wall') return [{ index: 0, identifier: 'fidwell.scenery_wall.wallwf32' }]; return []; },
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
    return { sandbox, getCell(x, y) { return cells[y * W + x]; } };
}

// Test 1: waterfallClipStraightPlan & waterfallValidateSourceFedFaces prune isolated runout/approach islands
{
    const W = 20, H = 20;
    const h = createHarness(W, H, (x, y) => {
        if (y >= 12) return { b: 20, s: 0, w: 176 };
        if (y <= 8) return { b: 16, s: 0, w: 144 };
        return { b: 20, s: 0, w: 0 };
    });
    const s = h.sandbox;
    s.riverWidth = 1;
    s.riverDepth = 2;
    s.waterLevel = 2;
    s.waterfallAuthorizedFootprint = {
        '10,12': true, '10,11': true, '10,10': true, '10,9': true, '10,8': true,
        '11,12': true, '11,11': true, '11,10': true, '11,9': true, '11,8': true,
        '12,12': true, '12,11': true, '12,10': true, '12,9': true, '12,8': true,
        // Disconnected left arm in water corridor across y=9 (with peninsula gap at x=7..9)
        '6,9': true, '6,8': true
    };
    s.waterfallWaterCorridor = Object.assign({}, s.waterfallAuthorizedFootprint);
    const cand = {
        upper: { z: 176 },
        lower: { z: 144 },
        geometry: {
            axis: 'y',
            upperMouth: { long: 12, left: 10, right: 12 },
            lowerMouth: { long: 8, left: 6, right: 12, offset: 0 }
        }
    };
    const plan = {
        valid: true,
        steps: 1,
        routed: false,
        warnings: [],
        stages: [{ type: 'drop', index: 1, fromZ: 176, toZ: 144, width: 3, tiles: [] }],
        rows: [
            { type: 'approach', index: 1, stageIndex: 0, waterZ: 176, left: 10, right: 12, tiles: [{ x: 10, y: 11 }, { x: 11, y: 11 }, { x: 12, y: 11 }] },
            { type: 'drop', index: 2, stageIndex: 0, fromZ: 176, toZ: 144, left: 10, right: 12, tiles: [{ x: 10, y: 10 }, { x: 11, y: 10 }, { x: 12, y: 10 }] },
            {
                type: 'runout', index: 3, stageIndex: 0, waterZ: 144, left: 6, right: 12,
                tiles: [{ x: 6, y: 9 }, { x: 10, y: 9 }, { x: 11, y: 9 }, { x: 12, y: 9 }]
            }
        ]
    };
    s.waterfallClipStraightPlan(cand, plan, true);
    s.waterfallValidateSourceFedFaces(cand, plan);
    assert.equal(plan.valid, true, 'Plan invalid: ' + (plan.warnings || []).join(' | '));
    const keys = new Set(plan.allTiles.map(t => `${t.x},${t.y}`));
    assert.equal(keys.has('6,9'), false, 'Detached runout island tile 6,9 must be pruned');
    assert.equal(plan.allTiles.length, 9, 'Only the 3x3 connected waterfall block should remain');

    // Also test post-naturalize source validation directly against a separated contiguous-span orphan
    const postNatPlan = {
        valid: true,
        steps: 1,
        warnings: [],
        stages: [{ type: 'drop', index: 1, fromZ: 176, toZ: 144, width: 3, tiles: [{ x: 10, y: 10 }, { x: 11, y: 10 }, { x: 12, y: 10 }] }],
        rows: [
            { type: 'drop', index: 1, stageIndex: 0, fromZ: 176, toZ: 144, left: 10, right: 12, tiles: [{ x: 10, y: 10 }, { x: 11, y: 10 }, { x: 12, y: 10 }] },
            { type: 'runout', index: 2, stageIndex: 0, waterZ: 144, left: 6, right: 12, tiles: [{ x: 6, y: 9 }, { x: 10, y: 9 }, { x: 11, y: 9 }, { x: 12, y: 9 }] }
        ]
    };
    s.waterfallValidateSourceFedFaces(cand, postNatPlan);
    const postKeys = new Set(postNatPlan.allTiles.map(t => `${t.x},${t.y}`));
    assert.equal(postKeys.has('6,9'), false, 'Post-naturalize source check must prune detached island tile');
}

// Test 2: Painted dry shoreline ramp tiles between flat section and same-water lake are excavated & flooded
{
    const W = 25, H = 25;
    const h = createHarness(W, H, (x, y) => {
        // Existing river at y <= 7 (w=96, b=8 sloping up through b=10 at y=7 and b=12 at y=8 to flat b=14 at y>=9)
        if (y <= 6) return { b: 8, s: 0, w: 96 };
        if (y === 7) return { b: 8, s: 9, w: 96 };   // 8 -> 10
        if (y === 8) return { b: 10, s: 9, w: 96 };  // 10 -> 12
        if (y === 9) return { b: 12, s: 9, w: 0 };   // dry shore slope 12 -> 14
        return { b: 14, s: 0, w: 0 };
    });
    const s = h.sandbox;
    s.riverWidth = 1;
    s.riverDepth = 2;
    s.waterLevel = 1;
    s.landscapingWidth = 0;
    s.generateWater = true;
    s.selectedBankType = 'gentle_slope';
    const pts = [];
    for (let y = 16; y >= 6; y--) pts.push({ x: 12, y });
    s.riverPoints = pts;
    s.riverStrokeStarts = [0];

    s.analyzeRiverTerrain();
    s.riverBuildFromWorkflow();

    // Verify dry shore slope tile (12,9) was dug down and flooded cleanly into the lake (12,8) -> (12,6)
    for (let y = 6; y <= 16; y++) {
        const cell = h.getCell(12, y);
        assert.equal(cell.waterHeight, 96, `Channel tile (12,${y}) must be wet at Z=96`);
        const highCorners = [0, 1, 2, 3].filter(c => s.rwbWJCorner(cell.baseHeight, cell.slope, c) >= 12).length;
        assert.ok(highCorners <= 2, `Channel tile (12,${y}) blocked by dry corners: b=${cell.baseHeight} s=${cell.slope} hc=${highCorners}`);
    }
}

console.log('tc20_runout_and_mouth_join_tests PASS');
