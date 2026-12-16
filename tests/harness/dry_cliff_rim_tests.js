// Regression tests for v0.9154 Option A dry-cliff rim protection:
// prevents exposed water edges over lower dry land during both river section
// planning and waterfall topology excavation, and skips tiny clipped cliff shelves.
'use strict';

const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const pluginPath = process.argv[2] || path.join(__dirname, '../../src/water-wizard.js');
const source = fs.readFileSync(pluginPath, 'utf8');

function createPark(W, H, initFn) {
    const cells = [];
    for (let y = 0; y < H; y++) {
        for (let x = 0; x < W; x++) {
            const cfg = initFn(x, y);
            cells.push({
                type: 'surface',
                baseHeight: cfg.baseHeight,
                slope: cfg.slope || 0,
                waterHeight: cfg.waterHeight || 0,
                surfaceStyle: 0,
                edgeStyle: 0,
                ownership: 2,
                hasOwnership: cfg.owned !== false
            });
        }
    }
    const tileObjs = cells.map(s => ({
        numElements: 1,
        elements: [s],
        getElement(i) { return this.elements[i]; }
    }));
    const timers = [];
    const logs = [];
    const spillPrompts = [];
    const map = {
        size: { x: W, y: H },
        getTile(x, y) { return (x >= 0 && y >= 0 && x < W && y < H) ? tileObjs[y * W + x] : null; },
        getAllEntitiesOnTile() { return []; }
    };
    const ui = {
        tileSelection: { range: null, tiles: [] },
        tool: null,
        mainViewport: { scrollTo() {} },
        getWindow() { return null; },
        openWindow(desc) {
            if (desc.classification === 'rwb-river-spillover') {
                spillPrompts.push(desc.title);
                const noBtn = desc.widgets.find(w => w.text === 'No');
                if (noBtn) timers.push(() => noBtn.onClick());
            }
            return { close() {}, bringToFront() {}, findWidget() { return null; } };
        },
        registerMenuItem() {},
        showError(t, m) { logs.push('SHOW_ERROR: ' + t + ': ' + m); }
    };
    const context = {
        sharedStorage: { get() {}, set() {} },
        setInterval() { return 0; },
        clearInterval() {},
        setTimeout(fn) { timers.push(fn); return timers.length; },
        clearTimeout() {},
        queryAction(act, args, cb) { if (cb) cb({ error: 0 }); },
        executeAction(act, args, cb) {
            const tx = Math.floor(args.x / 32), ty = Math.floor(args.y / 32);
            const tile = (tx >= 0 && ty >= 0 && tx < W && ty < H) ? tileObjs[ty * W + tx] : null;
            if (act === 'landsetheight' && tile) {
                tile.elements[0].baseHeight = args.height;
                tile.elements[0].slope = args.style;
            } else if (act === 'watersetheight' && tile) {
                tile.elements[0].waterHeight = args.height * 8;
            } else if (act === 'wallplace' && tile) {
                tile.elements.push({ type: 'wall', object: args.object, direction: args.edge, baseZ: args.z });
                tile.numElements = tile.elements.length;
            }
            if (cb) cb({ error: 0 });
        }
    };
    const objectManager = {
        getAllObjects(kind) {
            if (kind === 'wall') return [{ index: 7, identifier: 'fidwell.v1.scenery_wall.wallwf32', name: 'Waterfall' }];
            if (kind === 'terrain_surface') return [{ identifier: 'rct2.terrain_surface.sand', index: 11 }];
            return [];
        }
    };
    const ctx = {
        map, ui, context, objectManager,
        network: { mode: 'none' },
        cheats: { disableClearanceChecks: true },
        park: { cash: 100000 },
        console: { log(m) { logs.push(String(m)); } },
        registerPlugin() {}
    };
    ctx.globalThis = ctx;
    vm.createContext(ctx);
    new vm.Script(source, { filename: pluginPath }).runInContext(ctx, { timeout: 15000 });
    function flush() {
        let guard = 0;
        while (timers.length && guard++ < 5000) {
            for (const fn of timers.splice(0, timers.length)) fn();
        }
    }
    return { ctx, cells, tileObjs, spillPrompts, logs, flush, W, H };
}

// Synthetic narrow stepped mountain + tiny 2-tile overhanging cliff shelf (mirrors TC10 geometry)
{
    const W = 40, H = 30;
    const h = createPark(W, H, (x, y) => {
        // Low basin: baseHeight 14 (Z=112) everywhere south of y=17 and east of x=23
        // Upper terrace: baseHeight 30 (Z=240) at x <= 10, y in [8..16]
        // Painted ramp down 30 -> 22 at x in [11..13], y in [8..16]
        // Mid terrace: baseHeight 22 (Z=176) at x in [14..18], y in [9..17] (south edge y=17 sits directly above baseHeight 14!)
        // Lower-mid terrace: baseHeight 18 (Z=144) at x in [19..22], y in [9..17] (south edge y=17 sits directly above baseHeight 14!)
        // Tiny 2-tile overhanging cliff shelf: baseHeight 18 at (16..17, 18) directly above baseHeight 14
        if (x <= 10 && y >= 8 && y <= 16) return { baseHeight: 30, slope: 0 };
        if (x >= 11 && x <= 13 && y >= 8 && y <= 16) return { baseHeight: 30 - (x - 10) * 2, slope: 0 };
        if (x >= 14 && x <= 18 && y >= 9 && y <= 17) return { baseHeight: 22, slope: 0 };
        if ((x === 16 || x === 17) && y === 18) return { baseHeight: 18, slope: 0 };
        if (x >= 19 && x <= 22 && y >= 9 && y <= 17) return { baseHeight: 18, slope: 0 };
        return { baseHeight: 14, slope: 0 };
    });

    const westHigh = [0x03, 0x06, 0x09, 0x0c].find(m =>
        h.ctx.rwbWJCorner(28, m, 0) === 30 && h.ctx.rwbWJCorner(28, m, 1) === 30 &&
        h.ctx.rwbWJCorner(28, m, 2) === 28 && h.ctx.rwbWJCorner(28, m, 3) === 28
    );
    assert(westHigh !== undefined, 'Found west-high slope code');
    for (let y = 8; y <= 16; y++) {
        for (let x = 11; x <= 13; x++) {
            h.cells[y * W + x].baseHeight = 30 - (x - 10) * 2;
            h.cells[y * W + x].slope = westHigh;
        }
    }

    // Centerline bends down along the southern rim (y=17) and dips onto (16..17, 18) before continuing east
    const pts = [];
    for (let x = 5; x <= 14; x++) pts.push([x, 14]);
    pts.push([15, 15], [15, 16], [16, 17], [17, 17], [17, 16], [18, 16], [19, 15], [20, 14]);
    for (let x = 21; x <= 34; x++) pts.push([x, 14]);

    h.ctx.loadRiverTestSelection({
        format: 1,
        mapWidth: W,
        mapHeight: H,
        points: pts,
        strokeStarts: [0],
        riverWidth: 2,
        riverDepth: 3,
        waterLevel: 2,
        landscapingWidth: 0,
        generateWater: true,
        selectedBankType: 'gentle_slope',
        landscapingOptions: { lushVegetation: false, rockyShore: false, pathwaysWalls: false, sandyShore: false, cliffs: false },
        waterfallSettings: []
    }, 'Dry Cliff Rim Regression');

    h.ctx.riverBuildWithFeedback();
    h.flush();

    assert.equal(h.spillPrompts.length, 0, 'Tiny 2-tile overhanging cliff shelf must be skipped without prompting spillover');
    assert.equal(h.cells[18 * W + 16].waterHeight, 0, '2-tile shelf tile (16,18) must stay dry');
    assert.equal(h.cells[18 * W + 17].waterHeight, 0, '2-tile shelf tile (17,18) must stay dry');

    // Dry cliff rim tiles on Z=176 (y=17, x=14..18) and Z=144 (y=17, x=19..22) must stay dry before and after waterfalls
    for (let x = 14; x <= 22; x++) {
        assert.equal(h.cells[17 * W + x].waterHeight, 0, `Dry-cliff rim tile (${x},17) must stay dry`);
    }

    assert(h.ctx.riverWaterfallCandidates.length >= 2, 'Waterfalls must still be detected across wet drops');
    for (const st of h.ctx.waterfallWizardSelections) st.churnEnabled = false;
    h.ctx.waterfallWizardBuildAll();
    h.flush();
    assert(h.ctx.waterfallWizardSelections.every(s => s.state === 'built'),
        'All detected waterfalls must build cleanly with Option A active');

    // Verify ZERO uncovered exposed wet edges over dry ground or lower water anywhere on the map
    const uncoveredDry = [];
    const uncoveredWet = [];
    const dirs = [[1, 0, 0, 1, 0], [-1, 0, 3, 2, 2], [0, 1, 0, 3, 3], [0, -1, 1, 2, 1]];
    for (let y = 1; y < H - 1; y++) {
        for (let x = 1; x < W - 1; x++) {
            const s = h.cells[y * W + x];
            if (!s.waterHeight) continue;
            const wz = s.waterHeight;
            for (const [dx, dy, c1, c2, wallEdge] of dirs) {
                const nt = h.tileObjs[(y + dy) * W + (x + dx)];
                const ns = nt.elements[0];
                const nEdgeMinZ = Math.min(h.ctx.rwbWJCorner(ns.baseHeight, ns.slope, c1), h.ctx.rwbWJCorner(ns.baseHeight, ns.slope, c2)) * 8;
                const nCoverZ = Math.max(ns.waterHeight || 0, nEdgeMinZ);
                if (wz > nCoverZ) {
                    const hasWall = nt.elements.some(e => e.type === 'wall' && e.direction === wallEdge && e.baseZ < wz && e.baseZ + 32 >= wz);
                    if (!hasWall) {
                        const info = { x, y, wz, nx: x + dx, ny: y + dy, nWater: ns.waterHeight, nEdgeMinZ };
                        if (ns.waterHeight === 0) uncoveredDry.push(info);
                        else uncoveredWet.push(info);
                    }
                }
            }
        }
    }
    assert.deepEqual(uncoveredDry, [], 'Zero exposed wet edges may hang over lower dry land');
    assert.deepEqual(uncoveredWet, [], 'Zero uncovered wet drop edges may remain');
}

console.log('PASS: Option A dry-cliff rim protection keeps exposed dry edges contained with 0 uncovered water drops');
