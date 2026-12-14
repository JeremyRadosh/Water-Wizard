// Offline regression tests for Riverwalk bank style Step 1 (Issue #55):
// - Vertical canal walls with 0 sloped bank rings (Total Width = Bed Width)
// - Straightened horizontal/vertical canal runs with crisp 90-degree corners
// - Retaining-wall edgeStyle resolution and painting (including post-waterfall flanks)
// - Auto-selecting "Pathways and Walls" when Bank is set to Riverwalk
// - Stepped multi-level Riverwalk + waterfall build compatibility
'use strict';

const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const pluginPath = process.argv[2] || path.join(__dirname, '../../src/water-wizard.js');
const source = fs.readFileSync(pluginPath, 'utf8');

function buildSandbox(W, H, initCell, edgeObjects) {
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
                ownership: c.unowned ? 0 : 32,
                hasOwnership: !c.unowned
            };
            tileExtras[y * W + x] = c.occupied ? [{ type: 'small_scenery', baseHeight: c.b }] : [];
        }
    }
    const logs = [];
    const wallsPlaced = [];
    const footpathsPlaced = [];
    let wfWin = null;
    let bwWin = null;
    let actionDepth = 0, maxActionDepth = 0;
    const map = {
        size: { x: W, y: H },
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
            getRandom() { return 0.5; },
            sharedStorage: { get() { return undefined; }, set() {} },
            queryAction(n, a, cb) {
                actionDepth++;
                if (actionDepth > maxActionDepth) maxActionDepth = actionDepth;
                if (actionDepth > 64) { actionDepth--; throw new RangeError('Maximum call stack size exceeded (simulated QuickJS limit)'); }
                try { if (cb) cb({ error: 0 }); }
                finally { actionDepth--; }
            },
            executeAction(action, args, cb) {
                actionDepth++;
                if (actionDepth > maxActionDepth) maxActionDepth = actionDepth;
                if (actionDepth > 64) { actionDepth--; throw new RangeError('Maximum call stack size exceeded (simulated QuickJS limit)'); }
                try {
                    if (action === 'landsetheight') {
                        const tx = Math.floor(args.x / 32), ty = Math.floor(args.y / 32);
                        const c = (tx >= 0 && ty >= 0 && tx < W && ty < H) ? cells[ty * W + tx] : null;
                        if (c) { c.baseHeight = args.height; c.baseZ = args.height * 8; c.slope = args.style; }
                    } else if (action === 'watersetheight') {
                        const tx = Math.floor(args.x / 32), ty = Math.floor(args.y / 32);
                        const c = (tx >= 0 && ty >= 0 && tx < W && ty < H) ? cells[ty * W + tx] : null;
                        if (c) { c.waterHeight = args.height * 8; }
                    } else if (action === 'wallplace') {
                        wallsPlaced.push(args);
                        const tx = Math.floor(args.x / 32), ty = Math.floor(args.y / 32);
                        if (tx >= 0 && ty >= 0 && tx < W && ty < H) {
                            tileExtras[ty * W + tx].push({ type: 'wall', baseHeight: Math.floor((args.z || 0) / 8) });
                        }
                    } else if (action === 'footpathplace') {
                        footpathsPlaced.push(args);
                        const tx = Math.floor(args.x / 32), ty = Math.floor(args.y / 32);
                        if (tx >= 0 && ty >= 0 && tx < W && ty < H) {
                            tileExtras[ty * W + tx].push({
                                type: 'footpath',
                                baseHeight: Math.floor(args.z / 8),
                                baseZ: args.z,
                                surfaceObject: args.object,
                                railingsObject: args.railingsObject,
                                slopeDirection: args.slopeType === 1 ? args.slopeDirection : null
                            });
                        }
                    }
                    if (cb) cb({ error: 0 });
                } finally {
                    actionDepth--;
                }
            }
        },
        ui: {
            tileSelection: { range: null, tiles: [] },
            tool: null,
            getWindow(c) {
                if (c === 'rwb_boardwalk' && bwWin) return bwWin;
                return null;
            },
            openWindow(cfg) {
                if (cfg.classification && cfg.classification.indexOf('waterfall') >= 0) wfWin = cfg;
                if (cfg.classification === 'rwb_boardwalk') bwWin = { ...cfg, close() { bwWin = null; }, bringToFront() {}, findWidget() { return null; } };
                return { close() {}, bringToFront() {}, findWidget() { return null; } };
            },
            showError(t, m) { logs.push('SHOW_ERROR: ' + m); },
            registerMenuItem() {}
        },
        objectManager: {
            getAllObjects(kind) {
                if (kind === 'terrain_edge') return edgeObjects || [
                    { index: 0, identifier: 'rct2.terrain_edge.rock', name: 'Rock' },
                    { index: 1, identifier: 'rct2.terrain_edge.wood_red', name: 'Wood (Red)' },
                    { index: 2, identifier: 'rct1.terrain_edge.brick', name: 'Brick' },
                    { index: 3, identifier: 'rct1ll.terrain_edge.stone_grey', name: 'Stone (Grey)' },
                    { index: 4, identifier: 'official.terrain_edge.void', name: 'Void' }
                ];
                if (kind === 'wall') return [
                    { index: 0, identifier: 'rct2.scenery_wall.wallwf32', name: 'Waterfall', baseImageId: 60001 },
                    { index: 9, identifier: 'rct2.scenery_wall.wallwdps', name: 'Wooden Post Fence', baseImageId: 60011 },
                    { index: 10, identifier: 'rct2.scenery_wall.wsw', name: 'Railings', baseImageId: 60012 }
                ];
                if (kind === 'footpath_surface') return [
                    { index: 0, identifier: 'rct2.footpath_surface.tarmac', name: 'Tarmac', flags: 0, baseImageId: 3001 },
                    { index: 1, identifier: 'rct2.footpath_surface.queue_blue', name: 'Blue Queue', flags: 1, baseImageId: 3002 },
                    { index: 2, identifier: 'rct2.footpath_surface.crazy_paving', name: 'Crazy Paving', flags: 0, baseImageId: 3003 },
                    { index: 3, identifier: 'rct2.footpath_surface.dirt', name: 'Dirt', flags: 0, baseImageId: 3004 }
                ];
                if (kind === 'footpath_railings') return [
                    { index: 0, identifier: 'rct2.footpath_railings.space', name: 'Space' },
                    { index: 4, identifier: 'rct2.footpath_railings.concrete', name: 'Concrete' }
                ];
                return [];
            }
        },
        registerPlugin() {},
        console: { log(...a) { logs.push(a.join(' ')); } }
    };
    const ctx = vm.createContext(sandbox);
    new vm.Script(source, { filename: pluginPath }).runInContext(ctx, { timeout: 25000 });
    return { ctx, cells, logs, wallsPlaced, footpathsPlaced, getWfWin: () => wfWin, getBwWin: () => bwWin, getMaxActionDepth: () => maxActionDepth };
}

function finishBoardwalkAll(h) {
    const bw = h.getBwWin();
    assert(bw, 'Boardwalk Wizard window must open');
    bw.widgets.find(w => w.type === 'button' && w.text === 'Add All').onClick();
    bw.widgets.find(w => w.type === 'button' && w.text === 'Done').onClick();
}

// 1. Unified River Style: Riverwalk sets vertical canal banks + Pathways & Walls, Edge=0 removes Edge halo,
//    switching to Natural (Plain) restores gentle sloped banks.
{
    const h = buildSandbox(50, 40, () => ({ b: 14 }));
    h.ctx.riverWidth = 2;
    h.ctx.riverDepth = 3;
    h.ctx.landscapingWidth = 2;
    assert.equal(h.ctx.getCalculatedTotalWidth(), 8, 'Natural (Plain) total width must be width + 2*depth');

    h.ctx.setLandscapingOption('pathwaysWalls', true); // Unified Riverwalk style
    assert.equal(h.ctx.selectedBankType, 'riverwalk');
    assert.equal(h.ctx.landscapingOptions.pathwaysWalls, true, 'Riverwalk style must activate Pathways and Walls');
    assert.equal(h.ctx.landscapingOptions.lushVegetation, false);
    assert.equal(h.ctx.landscapingOptions.sandyShore, false);
    assert.equal(h.ctx.getCalculatedTotalWidth(), 2, 'Riverwalk total width must equal riverWidth (0 sloped bank rings)');
    assert.equal(h.ctx.getCalculatedTotalLandscapingWidth(), 6, 'Riverwalk with Edge=2 must equal riverWidth + 4');

    // Setting Edge=0 on Riverwalk gives bare walled canal with zero Edge halo
    h.ctx.landscapingWidth = 0;
    assert.equal(h.ctx.getCalculatedTotalLandscapingWidth(), 2, 'Edge=0 must disable Edge halo on Riverwalk');

    // Switching unified Style to Natural (Plain) restores gentle sloped bank width
    h.ctx.landscapingWidth = 2;
    h.ctx.setLandscapingOption('none', true);
    assert.equal(h.ctx.landscapingOptions.pathwaysWalls, false);
    assert.equal(h.ctx.selectedBankType, 'gentle_slope');
    assert.equal(h.ctx.getCalculatedTotalWidth(), 8);
}

// 2. Auto-straighten levels: Strong, Medium, Low, and Off produce a clean geometric progression
{
    const h = buildSandbox(50, 40, () => ({ b: 14 }));
    const wobblyH = [];
    for (let x = 10; x <= 30; x++) wobblyH.push({ x, y: 20 + (x % 5 === 0 ? 1 : 0) });
    for (const mode of ['strong', 'medium', 'low']) {
        const straightH = JSON.parse(JSON.stringify(h.ctx.riverStraightenRiverwalkStrokeV09125(wobblyH, mode)));
        assert.equal(straightH.length, 2, `${mode}: wobbly 1-tile horizontal drag must straighten to a single 2-vertex segment`);
        assert.equal(straightH[0].y, straightH[1].y, `${mode}: straightened horizontal segment must share exact Y`);
    }

    // 2-tile bend on a short 8-tile run: Strong & Medium snap straight, Low preserves the 2-tile jog
    const jog2 = [];
    for (let x = 10; x <= 18; x++) jog2.push({ x, y: x >= 15 ? 22 : 20 });
    const strongJog = JSON.parse(JSON.stringify(h.ctx.riverStraightenRiverwalkStrokeV09125(jog2, 'strong')));
    const medJog = JSON.parse(JSON.stringify(h.ctx.riverStraightenRiverwalkStrokeV09125(jog2, 'medium')));
    const lowJog = JSON.parse(JSON.stringify(h.ctx.riverStraightenRiverwalkStrokeV09125(jog2, 'low')));
    assert.equal(strongJog.length, 2, 'Strong must snap 2-tile drift straight on 8-tile run');
    assert.equal(medJog.length, 2, 'Medium must snap 2-tile drift straight on 8-tile run');
    assert(lowJog.length > 2, 'Low must preserve a 2-tile jog instead of snapping it flat');

    const wobblyV = [];
    for (let y = 8; y <= 28; y++) wobblyV.push({ x: 20 + (y % 4 === 0 ? -1 : 0), y });
    const straightV = JSON.parse(JSON.stringify(h.ctx.riverStraightenRiverwalkStrokeV09125(wobblyV, 'strong')));
    assert.equal(straightV.length, 2, 'Strong: wobbly vertical drag must straighten to a single 2-vertex vertical segment');
    assert.equal(straightV[0].x, straightV[1].x, 'Strong: straightened vertical segment must share exact X');

    // Diagonal drag (12x12): Strong -> 1 elbow (3 verts, dev ~8.5), Medium -> 2 steps (5 verts, dev ~4.2),
    // Low -> 4 steps (9 verts, dev ~2.1), Off -> raw unstraightened freehand tiles.
    const diag = [];
    for (let i = 0; i <= 12; i++) diag.push({ x: 10 + i, y: 10 + i });
    const strongDiag = JSON.parse(JSON.stringify(h.ctx.riverStraightenRiverwalkStrokeV09125(diag, 'strong')));
    const medDiag = JSON.parse(JSON.stringify(h.ctx.riverStraightenRiverwalkStrokeV09125(diag, 'medium')));
    const lowDiag = JSON.parse(JSON.stringify(h.ctx.riverStraightenRiverwalkStrokeV09125(diag, 'low')));
    const offDiag = JSON.parse(JSON.stringify(h.ctx.riverStraightenRiverwalkStrokeV09125(diag, 'off')));

    assert.equal(strongDiag.length, 3, 'Strong: diagonal drag must snap to a crisp 90-degree 3-vertex elbow');
    assert.equal(medDiag.length, 5, 'Medium: 12x12 diagonal must sit halfway between Strong and Low (2 steps = 5 verts)');
    assert.equal(lowDiag.length, 9, 'Low: 12x12 diagonal must match former Medium step granularity (4 steps = 9 verts)');
    assert.equal(offDiag.length, diag.length, 'Off: must return raw deduplicated stroke without straightening');

    const maxDiagDeviation = (verts) => Math.max(...verts.map(p => Math.abs((p.x - 10) - (p.y - 10)) / Math.SQRT2));
    assert(maxDiagDeviation(strongDiag) > 8, 'Strong elbow should deviate ~8.5 tiles on 12x12 diagonal');
    assert(maxDiagDeviation(medDiag) > 3.5 && maxDiagDeviation(medDiag) <= 5.0,
        `Medium must halve Strong deviation (~4.2 tiles, got ${maxDiagDeviation(medDiag).toFixed(2)})`);
    assert(maxDiagDeviation(lowDiag) <= 2.6,
        `Low must hug diagonal within ~2.5 tiles (got ${maxDiagDeviation(lowDiag).toFixed(2)})`);

    for (const poly of [strongDiag, medDiag, lowDiag]) {
        for (let i = 0; i < poly.length - 1; i++) {
            assert(poly[i].x === poly[i + 1].x || poly[i].y === poly[i + 1].y,
                'Every straightened Riverwalk segment must be axis-aligned (horizontal or vertical)');
        }
    }

    // Off mode in buildRiverTileList must match standard freehand rasterization (same bed tiles as Gentle Slope)
    h.ctx.riverPoints = diag.slice();
    h.ctx.riverStrokeStarts = [0];
    h.ctx.riverWidth = 2;
    h.ctx.selectBankType('gentle_slope');
    const freehandTiles = JSON.parse(JSON.stringify(h.ctx.buildRiverTileList())).map(t => `${t.x},${t.y}`).sort();
    h.ctx.selectBankType('riverwalk');
    h.ctx.setRiverwalkStraightenMode('off');
    const rwOffTiles = JSON.parse(JSON.stringify(h.ctx.buildRiverTileList())).map(t => `${t.x},${t.y}`).sort();
    assert.deepEqual(rwOffTiles, freehandTiles, 'Riverwalk with Auto-straighten=Off must match freehand tile footprint');
}

// 3. Flat Riverwalk canal: vertical walls, 0 sloped tiles, untouched surroundings, Brick retaining-wall edges
{
    const h = buildSandbox(50, 40, (x, y) => ({
        b: 14,
        // Place an unowned tile only 1 tile outside the canal to prove Riverwalk needs 0 bank slope room
        unowned: (x === 15 && y === 19)
    }));
    const pts = [];
    for (let x = 10; x <= 30; x++) pts.push({ x, y: 20 + (x % 6 === 0 ? 1 : 0) });
    h.ctx.riverPoints = pts;
    h.ctx.riverStrokeStarts = [0];
    h.ctx.riverWidth = 2;
    h.ctx.riverDepth = 3;
    h.ctx.waterLevel = 2;
    h.ctx.landscapingWidth = 2;
    h.ctx.generateWater = true;
    h.ctx.selectBankType('riverwalk');
    h.ctx.riverBuildWithFeedback();

    assert(!h.logs.some(l => l.includes('SHOW_ERROR:')), 'Flat Riverwalk must build cleanly without error');
    let wetCount = 0, brickEdgeCount = 0;
    for (let y = 0; y < 40; y++) {
        for (let x = 0; x < 50; x++) {
            const c = h.cells[y * 50 + x];
            assert.equal(c.slope, 0, `Riverwalk must leave zero sloped tiles (found slope at ${x},${y})`);
            const inCanal = (x >= 10 && x <= 31 && (y === 20 || y === 21));
            if (inCanal) {
                assert.equal(c.baseHeight, 8, `Canal tile ${x},${y} must drop straight down to baseHeight 8`);
                assert.equal(c.waterHeight, 96, `Canal tile ${x},${y} must fill to waterHeight 96`);
                assert.equal(c.edgeStyle, 0, `Underwater bed tile ${x},${y} edgeStyle stays unchanged`);
                wetCount++;
            } else {
                assert.equal(c.baseHeight, 14, `Surrounding tile ${x},${y} must stay completely flat and untouched`);
                assert.equal(c.waterHeight, 0, `Surrounding tile ${x},${y} must stay dry`);
                const isCardBorder = ((x >= 10 && x <= 31 && (y === 19 || y === 22)) ||
                    ((x === 9 || x === 32) && (y === 20 || y === 21)));
                if (isCardBorder && c.hasOwnership) {
                    assert.equal(c.edgeStyle, 2, `Canal-side retaining wall tile ${x},${y} must get Brick edgeStyle (2)`);
                    brickEdgeCount++;
                } else {
                    assert.equal(c.edgeStyle, 0, `Non-border or unowned tile ${x},${y} must keep original edgeStyle`);
                }
            }
        }
    }
    assert.equal(wetCount, 44, 'Expected exact 22x2 = 44 canal tiles');
    assert.equal(brickEdgeCount, 47, 'Expected 47 owned retaining-wall border tiles (48 minus 1 unowned)');
}

// 4. Retaining-wall edge fallback: Stone when no Brick, Wood when stock RCT2 only, never Void/Ice/Rock
{
    const hStone = buildSandbox(20, 20, () => ({ b: 14 }), [
        { index: 0, identifier: 'rct2.terrain_edge.rock', name: 'Rock' },
        { index: 1, identifier: 'rct2.terrain_edge.wood_red', name: 'Wood (Red)' },
        { index: 5, identifier: 'rct1ll.terrain_edge.stone_grey', name: 'Stone (Grey)' }
    ]);
    assert.equal(hStone.ctx.riverFindRetainingWallEdgeStyleV09125().index, 5, 'Must pick Stone when Brick is absent');

    const hStock = buildSandbox(20, 20, () => ({ b: 14 }), [
        { index: 0, identifier: 'rct2.terrain_edge.rock', name: 'Rock' },
        { index: 1, identifier: 'rct2.terrain_edge.ice', name: 'Ice' },
        { index: 3, identifier: 'rct2.terrain_edge.wood_red', name: 'Wood (Red)' }
    ]);
    assert.equal(hStock.ctx.riverFindRetainingWallEdgeStyleV09125().index, 3, 'Must fall back to Wood on stock RCT2 parks');

    const hRockOnly = buildSandbox(20, 20, () => ({ b: 14 }), [
        { index: 0, identifier: 'rct2.terrain_edge.rock', name: 'Rock' },
        { index: 1, identifier: 'official.terrain_edge.void', name: 'Void' }
    ]);
    assert.equal(hRockOnly.ctx.riverFindRetainingWallEdgeStyleV09125(), null, 'Must never pick Rock or Void');
}

// 5. Stepped multi-level Riverwalk across hill + Waterfall Wizard build + post-waterfall retaining walls
{
    const h = buildSandbox(60, 40, (x) => {
        if (x <= 24) return { b: 20, s: 0 };
        if (x === 25) return { b: 18, s: 12 };
        if (x === 26) return { b: 16, s: 12 };
        if (x === 27) return { b: 14, s: 12 };
        return { b: 14, s: 0 };
    });
    const pts = [];
    for (let x = 10; x <= 45; x++) pts.push({ x, y: 20 });
    h.ctx.riverPoints = pts;
    h.ctx.riverStrokeStarts = [0];
    h.ctx.riverWidth = 2;
    h.ctx.riverDepth = 3;
    h.ctx.waterLevel = 2;
    h.ctx.landscapingWidth = 2;
    h.ctx.generateWater = true;
    h.ctx.selectBankType('riverwalk');
    h.ctx.riverBuildWithFeedback();

    assert.equal(h.ctx.riverWaterfallCandidates.length, 1, 'Stepped Riverwalk must detect 1 waterfall candidate');
    const wfWin = h.getWfWin();
    assert(wfWin, 'Waterfall Wizard window must open for stepped Riverwalk');
    const buildBtn = wfWin.widgets.find(w => w.type === 'button' && w.text === 'Build');
    assert(buildBtn && !buildBtn.isDisabled, 'Waterfall Build button must be enabled');
    buildBtn.onClick();

    assert(h.wallsPlaced.length > 0, 'Waterfall construction must place falling water walls on stepped Riverwalk');
    const selState = JSON.parse(JSON.stringify(h.ctx.waterfallWizardSelections));
    assert.equal(selState[0].state, 'built', 'Waterfall candidate must complete in built state');

    // Finish Waterfall Wizard -> waterfall-flanking vertical walls must also get Brick retaining-wall edges
    h.ctx.waterfallWizardFinish();
    for (const x of [25, 26, 27]) {
        assert.equal(h.cells[19 * 60 + x].edgeStyle, 2, `Waterfall north flank ${x},19 must receive retaining-wall edge`);
        assert.equal(h.cells[22 * 60 + x].edgeStyle, 2, `Waterfall south flank ${x},22 must receive retaining-wall edge`);
    }
    // Surrounding flat ground outside the canal remains completely flat and untouched
    assert.equal(h.cells[19 * 60 + 15].baseHeight, 20);
    assert.equal(h.cells[19 * 60 + 15].slope, 0);
    assert.equal(h.cells[19 * 60 + 35].baseHeight, 14);
    assert.equal(h.cells[19 * 60 + 35].slope, 0);
}

// 6. L-turned Riverwalk at bottom of hillside slope (topological/irregular waterfall):
//    Waterfall must sit at top of slope (0 upstream approach cells) with ZERO exposed water edges.
{
    const W = 60, H = 50;
    const h = buildSandbox(W, H, (x, y) => {
        if (y <= 20) return { b: 20, s: 0 };
        if (y === 21) return { b: 18, s: 9 };
        if (y === 22) return { b: 16, s: 9 };
        if (y === 23) return { b: 14, s: 9 };
        return { b: 14, s: 0 };
    });
    const pts = [];
    for (let y = 8; y <= 26; y++) pts.push({ x: 25, y });
    for (let x = 26; x <= 45; x++) pts.push({ x, y: 26 });
    h.ctx.riverPoints = pts;
    h.ctx.riverStrokeStarts = [0];
    h.ctx.riverWidth = 4;
    h.ctx.riverDepth = 3;
    h.ctx.waterLevel = 2;
    h.ctx.landscapingWidth = 2;
    h.ctx.generateWater = true;
    h.ctx.selectBankType('riverwalk');
    h.ctx.riverBuildWithFeedback();

    assert.equal(h.ctx.riverWaterfallCandidates.length, 1, 'L-turned Riverwalk must detect 1 waterfall candidate');
    const wfWin = h.getWfWin();
    assert(wfWin, 'Waterfall Wizard must open');
    const buildBtn = wfWin.widgets.find(w => w.type === 'button' && w.text === 'Build');
    assert(buildBtn && !buildBtn.isDisabled, 'Build button must be enabled');
    buildBtn.onClick();
    h.ctx.waterfallWizardFinish();

    // All waterfall wall pieces must be placed at the top row of the slope (y=21), NOT pushed downhill
    assert(h.wallsPlaced.length >= 8, 'Expected stacked waterfall walls across 4-tile-wide face');
    for (const wp of h.wallsPlaced) {
        assert.equal(wp.y / 32, 21, `Waterfall wall must sit at top of slope (y=21), not downhill at y=${wp.y / 32}`);
    }
    // Zero exposed water edges along the entire slope and flanking walls
    for (let y = 20; y <= 24; y++) {
        for (let x = 23; x <= 28; x++) {
            const c = h.cells[y * W + x];
            if (c.waterHeight > 0) {
                for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
                    const n = h.cells[(y + dy) * W + (x + dx)];
                    if (n.waterHeight === 0) {
                        assert(n.baseHeight * 8 >= c.waterHeight,
                            `Exposed water edge at ${x},${y} (water=${c.waterHeight}) next to dry flank ${x + dx},${y + dy} (low=${n.baseHeight * 8})`);
                    }
                }
            }
        }
    }
    // All 6 hillside flank tiles must receive Brick retaining-wall edges
    for (const y of [21, 22, 23]) {
        assert.equal(h.cells[y * W + 23].edgeStyle, 2, `West hillside flank 23,${y} must get retaining-wall edge`);
        assert.equal(h.cells[y * W + 28].edgeStyle, 2, `East hillside flank 28,${y} must get retaining-wall edge`);
    }
}

// 7. User-selected canal wall style (e.g., Stone (Grey) or Wood (Red)) paints that exact edgeStyle,
//    and gracefully falls back when a previously saved edge is absent in another park.
{
    const h = buildSandbox(40, 30, () => ({ b: 14 }));
    const pts = [];
    for (let x = 10; x <= 24; x++) pts.push({ x, y: 15 });
    h.ctx.riverPoints = pts;
    h.ctx.riverStrokeStarts = [0];
    h.ctx.riverWidth = 2;
    h.ctx.riverDepth = 3;
    h.ctx.waterLevel = 2;
    h.ctx.generateWater = true;
    h.ctx.selectBankType('riverwalk');
    // Available list (excluding Void): [0:Rock(idx 0), 1:Wood(Red)(idx 1), 2:Brick(idx 2), 3:Stone(Grey)(idx 3)]
    h.ctx.setCanalWallEdgeByIndex(3); // Choose Stone (Grey), index 3
    h.ctx.riverBuildWithFeedback();

    assert.equal(h.cells[14 * 40 + 15].edgeStyle, 3, 'Canal wall border must use user-selected Stone (Grey) edgeStyle=3');
    assert.equal(h.cells[17 * 40 + 15].edgeStyle, 3, 'Opposite canal wall border must use user-selected Stone (Grey) edgeStyle=3');

    // Saved custom wall style missing from a stock-only park -> falls back cleanly to Wood (Red)
    const hFallback = buildSandbox(20, 20, () => ({ b: 14 }), [
        { index: 0, identifier: 'rct2.terrain_edge.rock', name: 'Rock' },
        { index: 7, identifier: 'rct2.terrain_edge.wood_red', name: 'Wood (Red)' }
    ]);
    hFallback.ctx.selectedCanalWallEdgeId = 'rct1ll.terrain_edge.stone_grey';
    const resolved = JSON.parse(JSON.stringify(hFallback.ctx.riverResolveCanalWallEdgeV09126()));
    assert.equal(resolved.index, 7, 'Missing saved wall style must fall back cleanly to available retaining wall');
}

    // 8. Riverwalk Edge footpaths: builds on owned, dry, surface-only Edge tiles with selected Path style,
    //    respects Edge=0 and Style=None, and skips unowned/occupied tiles.
    {
        const h = buildSandbox(40, 30, (x, y) => ({
            b: 14,
            unowned: (x === 14 && y === 14),
            occupied: (x === 18 && y === 14)
        }));
        const pts = [];
        for (let x = 10; x <= 20; x++) pts.push({ x, y: 15 });
        h.ctx.riverPoints = pts;
        h.ctx.riverStrokeStarts = [0];
        h.ctx.riverWidth = 2;
        h.ctx.riverDepth = 3;
        h.ctx.waterLevel = 2;
        h.ctx.landscapingWidth = 1;
        h.ctx.generateWater = true;
        h.ctx.selectBankType('riverwalk');
        // Available non-queue paths: [0: Tarmac(idx 0), 1: Crazy Paving(idx 2), 2: Dirt(idx 3)]
        h.ctx.setRiverwalkPathSurfaceByIndex(2); // Pick Dirt (index 3)
        h.ctx.riverBuildWithFeedback();
        finishBoardwalkAll(h);

        // Canal occupies x=10..21 (12 tiles) x y=15..16 (2 tiles).
        // Open river start/end tips leave Left (y=14, 12 tiles minus 2 unowned/occupied = 10) + Right (y=17, 12 tiles) = 22 tiles.
        assert.equal(h.footpathsPlaced.length, 22, 'Expected 22 Edge=1 side footpaths (24 side tiles minus 1 unowned & 1 occupied)');
        const placedSet = new Set();
        for (const fp of h.footpathsPlaced) {
            const tx = fp.x / 32, ty = fp.y / 32;
            placedSet.add(`${tx},${ty}`);
            assert.equal(fp.z, 14 * 8, 'Flat Edge footpath z must match surface baseZ');
            assert.equal(fp.direction, 0xFF, 'Footpath direction must be 0xFF for auto-connection');
            assert.equal(fp.object, 3, 'Footpath must use user-selected Dirt surface index 3');
            assert.equal(fp.railingsObject, 4, 'Footpath must use resolved Concrete railings index 4');
            assert.equal(fp.slopeType, 0, 'Flat terrain footpath must have slopeType 0');
            assert.equal(fp.constructFlags, 0, 'Footpath must be normal non-queue NSF path (constructFlags=0)');
            assert(!(tx >= 10 && tx <= 21 && (ty === 15 || ty === 16)), 'Must never place footpath inside canal');
        }
        assert(!placedSet.has('14,14'), 'Must skip unowned Edge tile');
        assert(!placedSet.has('18,14'), 'Must skip already-occupied Edge tile');
        assert(!placedSet.has('9,15') && !placedSet.has('22,15'), 'Open river tips must remain open at canal ends');
        assert(placedSet.has('10,14') && placedSet.has('21,17'), 'Left and Right side walkways must cover canal length');

        // Edge = 0 must place zero footpaths
        const hZero = buildSandbox(40, 30, () => ({ b: 14 }));
        hZero.ctx.riverPoints = pts.slice();
        hZero.ctx.riverStrokeStarts = [0];
        hZero.ctx.riverWidth = 2;
        hZero.ctx.riverDepth = 3;
        hZero.ctx.waterLevel = 2;
        hZero.ctx.landscapingWidth = 0;
        hZero.ctx.generateWater = true;
        hZero.ctx.selectBankType('riverwalk');
        hZero.ctx.riverBuildWithFeedback();
        assert.equal(hZero.footpathsPlaced.length, 0, 'Edge=0 must place zero footpaths');

        // Style = None must place zero footpaths even when Edge > 0
        const hNone = buildSandbox(40, 30, () => ({ b: 14 }));
        hNone.ctx.riverPoints = pts.slice();
        hNone.ctx.riverStrokeStarts = [0];
        hNone.ctx.riverWidth = 2;
        hNone.ctx.riverDepth = 3;
        hNone.ctx.waterLevel = 2;
        hNone.ctx.landscapingWidth = 2;
        hNone.ctx.generateWater = true;
        hNone.ctx.selectBankType('riverwalk');
        hNone.ctx.setLandscapingOption('none', true);
        hNone.ctx.riverBuildWithFeedback();
        assert.equal(hNone.footpathsPlaced.length, 0, 'Style=None must place zero footpaths');
    }

    // 9. Stepped Riverwalk with waterfall: 0 footpaths placed BEFORE waterfall completion,
    //    then flat terrace + sloped hillside footpaths placed AFTER waterfall completion.
    {
        const h = buildSandbox(60, 40, (x) => {
            if (x <= 24) return { b: 20, s: 0 };
            if (x === 25) return { b: 18, s: 12 };
            if (x === 26) return { b: 16, s: 12 };
            if (x === 27) return { b: 14, s: 12 };
            return { b: 14, s: 0 };
        });
        const pts = [];
        for (let x = 10; x <= 45; x++) pts.push({ x, y: 20 });
        h.ctx.riverPoints = pts;
        h.ctx.riverStrokeStarts = [0];
        h.ctx.riverWidth = 2;
        h.ctx.riverDepth = 3;
        h.ctx.waterLevel = 2;
        h.ctx.landscapingWidth = 1;
        h.ctx.generateWater = true;
        h.ctx.selectBankType('riverwalk');
        h.ctx.riverBuildWithFeedback();

        assert.equal(h.footpathsPlaced.length, 0, 'Must defer footpaths until after Waterfall Wizard finishes');
        const wfWin = h.getWfWin();
        assert(wfWin, 'Waterfall Wizard must open');
        wfWin.widgets.find(w => w.type === 'button' && w.text === 'Build').onClick();
        assert.equal(h.footpathsPlaced.length, 0, 'Must still wait for Waterfall Wizard Done before building footpaths');

        h.ctx.waterfallWizardFinish();
        assert.equal(h.footpathsPlaced.length, 0, 'Must prompt Boardwalk Wizard before placing footpaths');
        finishBoardwalkAll(h);
        const byTile = new Map(h.footpathsPlaced.map(fp => [`${fp.x / 32},${fp.y / 32}`, fp]));
        assert(byTile.has('15,19') && byTile.get('15,19').slopeType === 0 && byTile.get('15,19').z === 160,
            'Upper terrace north promenade must be flat at z=160');
        assert(byTile.has('35,19') && byTile.get('35,19').slopeType === 0 && byTile.get('35,19').z === 112,
            'Lower terrace north promenade must be flat at z=112');
        // Sloped hillside flanks beside the waterfall must get sloped footpaths (slope=12 -> slopeDirection=0)
        for (const [x, expectedZ] of [[25, 144], [26, 128], [27, 112]]) {
            const nFp = byTile.get(`${x},19`);
            const sFp = byTile.get(`${x},22`);
            assert(nFp && nFp.slopeType === 1 && nFp.slopeDirection === 0 && nFp.z === expectedZ,
                `North waterfall flank ${x},19 must get sloped footpath (dir=0, z=${expectedZ})`);
            assert(sFp && sFp.slopeType === 1 && sFp.slopeDirection === 0 && sFp.z === expectedZ,
                `South waterfall flank ${x},22 must get sloped footpath (dir=0, z=${expectedZ})`);
        }
        // Waterfall interior tiles must never receive footpaths
        assert(!byTile.has('25,20') && !byTile.has('26,20') && !byTile.has('27,20'),
            'Must never place footpaths inside the waterfall channel');
    }

    // 10. OpenRCT2 slope mapping helper: flat + 4 clean slopes accepted; irregular/steep/3-corner slopes rejected.
    {
        const h = buildSandbox(10, 10, () => ({ b: 14 }));
        assert.deepEqual(JSON.parse(JSON.stringify(h.ctx.riverFootpathSlopeForSurfaceV09127(0))), { slopeType: 0, slopeDirection: 0 });
        assert.deepEqual(JSON.parse(JSON.stringify(h.ctx.riverFootpathSlopeForSurfaceV09127(3))), { slopeType: 1, slopeDirection: 2 });
        assert.deepEqual(JSON.parse(JSON.stringify(h.ctx.riverFootpathSlopeForSurfaceV09127(6))), { slopeType: 1, slopeDirection: 3 });
        assert.deepEqual(JSON.parse(JSON.stringify(h.ctx.riverFootpathSlopeForSurfaceV09127(9))), { slopeType: 1, slopeDirection: 1 });
        assert.deepEqual(JSON.parse(JSON.stringify(h.ctx.riverFootpathSlopeForSurfaceV09127(12))), { slopeType: 1, slopeDirection: 0 });
        for (const bad of [1, 2, 4, 5, 7, 8, 10, 11, 13, 14, 15, 16, 27, 30]) {
            assert.equal(h.ctx.riverFootpathSlopeForSurfaceV09127(bad), null, `Unsupported slope ${bad} must return null`);
        }
    }

    // 11. Canal-edge fence placement: ONLY along water-facing edges of placed pathways,
    //     never when Fence=None, never on Ring 2 / outer corners / unowned / occupied tiles,
    //     and works across both flat terraces and sloped waterfall flanks.
    {
        // 11a. Default Fence = None places 0 fences even when Edge=2 builds pathways
        const hNone = buildSandbox(40, 30, () => ({ b: 14 }));
        const pts = [];
        for (let x = 10; x <= 20; x++) pts.push({ x, y: 15 });
        hNone.ctx.riverPoints = pts;
        hNone.ctx.riverStrokeStarts = [0];
        hNone.ctx.riverWidth = 2;
        hNone.ctx.riverDepth = 3;
        hNone.ctx.waterLevel = 2;
        hNone.ctx.landscapingWidth = 2;
        hNone.ctx.generateWater = true;
        hNone.ctx.selectBankType('riverwalk');
        hNone.ctx.riverBuildWithFeedback();
        assert.equal(hNone.footpathsPlaced.length, 0, 'Flat Riverwalk must prompt Boardwalk Wizard before placing pathways');
        finishBoardwalkAll(hNone);
        assert(hNone.footpathsPlaced.length > 0, 'Edge=2 must place pathways after Add All');
        assert.equal(hNone.wallsPlaced.length, 0, 'Default Fence=None must place 0 fences');

        // 11b. Selected Fence (Wooden Post Fence, index 9) with Edge=2, 1 unowned + 1 occupied Ring-1 tile
        const hFence = buildSandbox(40, 30, (x, y) => ({
            b: 14,
            unowned: (x === 14 && y === 14),
            occupied: (x === 18 && y === 14)
        }));
        hFence.ctx.riverPoints = pts.slice();
        hFence.ctx.riverStrokeStarts = [0];
        hFence.ctx.riverWidth = 2;
        hFence.ctx.riverDepth = 3;
        hFence.ctx.waterLevel = 2;
        hFence.ctx.landscapingWidth = 2;
        hFence.ctx.generateWater = true;
        hFence.ctx.selectBankType('riverwalk');
        // Available fences: [0: None, 1: Wooden Post Fence (idx 9), 2: Railings (idx 10)]
        hFence.ctx.setRiverwalkFenceByIndex(1);
        hFence.ctx.setRiverwalkFenceColour(1, 14);
        hFence.ctx.setRiverwalkFenceColour(2, 19);
        hFence.ctx.setRiverwalkFenceColour(3, 7);
        hFence.ctx.riverBuildWithFeedback();
        finishBoardwalkAll(hFence);

        // Canal is x=10..21 (12 tiles) x y=15..16 (2 tiles).
        // Open start/end tips leave Left+Right side walkways: 12 (north) + 12 (south) = 24 water edges,
        // minus 2 skipped Ring-1 tiles (14,14 unowned; 18,14 occupied) = 22 fence segments!
        assert.equal(hFence.wallsPlaced.length, 22, 'Expected exact 22 canal-facing fence segments (24 minus 2 non-pathway tiles)');
        const fenceKeys = new Set();
        for (const w of hFence.wallsPlaced) {
            const tx = w.x / 32, ty = w.y / 32;
            fenceKeys.add(`${tx},${ty}:${w.edge}`);
            assert.equal(w.z, 0, 'Fence wallplace must use z=0 for automatic terrain height & slope matching');
            assert.equal(w.object, 9, 'Fence must use user-selected Wooden Post Fence index 9');
            assert.equal(w.primaryColour, 14, 'Fence must use chosen primary colour 14');
            assert.equal(w.secondaryColour, 19, 'Fence must use chosen secondary colour 19');
            assert.equal(w.tertiaryColour, 7, 'Fence must use chosen tertiary colour 7');
            // Ring-2 tiles must NEVER receive fences
            assert(tx >= 10 && tx <= 21 && ty >= 14 && ty <= 17, `Ring-2 tile ${tx},${ty} must not get a canal fence`);
            // Outer diagonal corners must NEVER receive fences
            assert(!((tx === 9 || tx === 22) && (ty === 14 || ty === 17)), `Outer diagonal corner ${tx},${ty} must not get a fence`);
        }
        assert(fenceKeys.has('15,14:1'), 'North walkway 15,14 must place fence on edge 1 (facing south into canal)');
        assert(fenceKeys.has('15,17:3'), 'South walkway 15,17 must place fence on edge 3 (facing north into canal)');
        assert(!fenceKeys.has('9,15:2'), 'Open west river tip must not place end-cap fence at 9,15');
        assert(!fenceKeys.has('22,15:0'), 'Open east river tip must not place end-cap fence at 22,15');
        assert(!fenceKeys.has('14,14:1'), 'Must not place fence where unowned tile had no pathway');
        assert(!fenceKeys.has('18,14:1'), 'Must not place fence where occupied tile had no pathway');

        // 11c. Future side-selection compatibility: passing only North-side pathway tiles places fences ONLY on North side
        const northOnly = [{ x: 10, y: 14 }, { x: 11, y: 14 }, { x: 12, y: 14 }];
        const partialJobs = JSON.parse(JSON.stringify(hFence.ctx.riverPlanRiverwalkFencesV09129(northOnly, {})));
        assert.deepEqual(partialJobs, [
            { x: 10, y: 14, edge: 1 },
            { x: 11, y: 14, edge: 1 },
            { x: 12, y: 14, edge: 1 }
        ], 'Fence planner must place fences ONLY on provided pathway tiles');

        // 11d. Stepped Riverwalk with waterfall: fences wait until after Waterfall Wizard Done,
        //      and place cleanly on both flat terraces and sloped hillside waterfall flanks.
        const hStep = buildSandbox(60, 40, (x) => {
            if (x <= 24) return { b: 20, s: 0 };
            if (x === 25) return { b: 18, s: 12 };
            if (x === 26) return { b: 16, s: 12 };
            if (x === 27) return { b: 14, s: 12 };
            return { b: 14, s: 0 };
        });
        const stepPts = [];
        for (let x = 10; x <= 45; x++) stepPts.push({ x, y: 20 });
        hStep.ctx.riverPoints = stepPts;
        hStep.ctx.riverStrokeStarts = [0];
        hStep.ctx.riverWidth = 2;
        hStep.ctx.riverDepth = 3;
        hStep.ctx.waterLevel = 2;
        hStep.ctx.landscapingWidth = 1;
        hStep.ctx.generateWater = true;
        hStep.ctx.selectBankType('riverwalk');
        hStep.ctx.setRiverwalkFenceByIndex(2); // Railings (index 10)
        hStep.ctx.riverBuildWithFeedback();

        assert.equal(hStep.wallsPlaced.filter(w => w.object === 10).length, 0, 'Must defer fences until after Waterfall Wizard finishes');
        hStep.getWfWin().widgets.find(w => w.type === 'button' && w.text === 'Build').onClick();
        assert.equal(hStep.wallsPlaced.filter(w => w.object === 10).length, 0, 'Must wait for Waterfall Wizard Done before fences');

        hStep.ctx.waterfallWizardFinish();
        assert.equal(hStep.wallsPlaced.filter(w => w.object === 10).length, 0, 'Must wait for Boardwalk Wizard before placing fences');
        finishBoardwalkAll(hStep);
        const stepFences = new Set(hStep.wallsPlaced.filter(w => w.object === 10).map(w => `${w.x / 32},${w.y / 32}:${w.edge}`));
        assert(stepFences.has('15,19:1') && stepFences.has('35,19:1'), 'Flat upper/lower terrace north walkways must get canal fences');
        assert(stepFences.has('25,19:1') && stepFences.has('26,19:1') && stepFences.has('27,19:1'),
            'Sloped north waterfall-flank walkways must get canal fences on edge 1');
        assert(stepFences.has('25,22:3') && stepFences.has('26,22:3') && stepFences.has('27,22:3'),
            'Sloped south waterfall-flank walkways must get canal fences on edge 3');
    }

    // 12. Long flatland Riverwalk stress test (460-tile canal, Edge=2 -> ~500 footpaths + ~240 fences):
    //     Must complete ALL footpaths AND ALL fences at O(1) stack depth (<= 2 nested action frames)
    //     without overflowing QuickJS's call stack on synchronous single-player callbacks.
    {
        const hLong = buildSandbox(140, 30, () => ({ b: 14 }));
        const longPts = [];
        for (let x = 10; x <= 121; x++) longPts.push({ x, y: 15 });
        hLong.ctx.riverPoints = longPts;
        hLong.ctx.riverStrokeStarts = [0];
        hLong.ctx.riverWidth = 4;
        hLong.ctx.riverDepth = 3;
        hLong.ctx.waterLevel = 2;
        hLong.ctx.landscapingWidth = 2;
        hLong.ctx.generateWater = true;
        hLong.ctx.selectBankType('riverwalk');
        hLong.ctx.setRiverwalkFenceByIndex(1); // Wooden Post Fence
        hLong.ctx.riverBuildWithFeedback();
        finishBoardwalkAll(hLong);

        // Canal: 115 x 4 = 460 tiles -> Left+Right Ring 1+2 (Edge=2) with open river tips = 115*4 = 460 footpaths;
        // Ring 1 water-facing edges = 115*2 = 230 fence segments!
        assert.equal(hLong.footpathsPlaced.length, 460, 'Long 460-tile Edge=2 Riverwalk must place all 460 Left+Right footpaths');
        assert.equal(hLong.wallsPlaced.length, 230, 'Long 460-tile Edge=2 Riverwalk must place all 230 Left+Right canal fences');
        assert(hLong.getMaxActionDepth() <= 2,
            `Action callback nesting depth must stay O(1) <= 2, got ${hLong.getMaxActionDepth()}`);
        assert(hLong.logs.some(l => l.includes('RIVERWALK PATHWAYS')), 'Must log RIVERWALK PATHWAYS completion');
        assert(hLong.logs.some(l => l.includes('RIVERWALK FENCES')), 'Must log RIVERWALK FENCES completion');
    }

    // 13. Dead-end sloped footpath pruning on stepped/offset hillsides (v0.9133):
    //     Sloped ramps survive ONLY when anchored to a flat walkway (planned or existing) at BOTH ends;
    //     dangling hillside stubs and their stray perpendicular fences are pruned cleanly.
    {
        // 13a. Offset stepped waterfall (upper canal shifted +2 in Y relative to waterfall/lower canal, Edge=2):
        //      Upper plateau x<=24 (b=20), 4-tile hillside x=25..28 (s=12, b=18,16,14,12), lower plateau x>=29 (b=12).
        const W = 50, H = 45;
        const hOff = buildSandbox(W, H, (x, y) => {
            const isUpperWater = (x >= 10 && x <= 24 && y >= 22 && y <= 25);
            const isFallWater = (x >= 25 && x <= 28 && y >= 20 && y <= 23);
            const isLowerWater = (x >= 29 && x <= 40 && y >= 20 && y <= 23);
            if (isUpperWater) return { b: 14, s: 0, w: 144 };
            if (isFallWater) return { b: 10, s: 0, w: 112 };
            if (isLowerWater) return { b: 6, s: 0, w: 80 };
            if (x <= 24) return { b: 20, s: 0 };
            if (x === 25) return { b: 18, s: 12 };
            if (x === 26) return { b: 16, s: 12 };
            if (x === 27) return { b: 14, s: 12 };
            if (x === 28) return { b: 12, s: 12 };
            return { b: 12, s: 0 };
        });
        hOff.ctx.landscapingWidth = 2;
        const coreTiles = [];
        for (let x = 10; x <= 24; x++) for (let y = 22; y <= 25; y++) coreTiles.push({ x, y });
        for (let x = 25; x <= 28; x++) for (let y = 20; y <= 23; y++) coreTiles.push({ x, y });
        for (let x = 29; x <= 40; x++) for (let y = 20; y <= 23; y++) coreTiles.push({ x, y });

        const plan = JSON.parse(JSON.stringify(hOff.ctx.riverPlanRiverwalkPathwaysV09127(coreTiles, [])));
        const placedMap = new Map(plan.placements.map(p => [`${p.x},${p.y}`, p]));

        assert(plan.prunedDeadEndSlope > 0, 'Must prune dead-end sloped stubs on offset stepped waterfall');
        // Upper and lower flat promenades stay intact
        assert(placedMap.has('15,26') && placedMap.get('15,26').slopeType === 0, 'Upper flat promenade must remain');
        assert(placedMap.has('35,24') && placedMap.get('35,24').slopeType === 0, 'Lower flat promenade must remain');
        // Foreground dead-end ramps spilling from upper canal into mid-slope grass (y=26,27) must be pruned
        for (const y of [26, 27]) {
            for (const x of [25, 26, 27, 28]) {
                assert(!placedMap.has(`${x},${y}`), `Upper-spilled dead-end slope ${x},${y} must be pruned`);
            }
        }
        // Foreground dead-end ramps climbing from lower canal head-on into upper canal water (y=24,25) must be pruned
        for (const y of [24, 25]) {
            for (const x of [25, 26, 27, 28]) {
                assert(!placedMap.has(`${x},${y}`), `Water-blocked dead-end slope ${x},${y} must be pruned`);
            }
        }
        // Far-side ramps (y=18,19) are anchored at BOTH ends (flat x=24 connected to upper promenade, flat x=29 lower promenade) -> SURVIVE
        for (const y of [18, 19]) {
            for (const x of [25, 26, 27, 28]) {
                assert(placedMap.has(`${x},${y}`) && placedMap.get(`${x},${y}`).slopeType === 1,
                    `Complete anchored far-side ramp ${x},${y} must survive`);
            }
        }
        // If an upper-corner anchor tile (24,18) is occupied (no flat top connection), the entire sloped lane (25..28,18) must be pruned
        const hBlockedTop = buildSandbox(W, H, (x, y) => {
            const isUpperWater = (x >= 10 && x <= 24 && y >= 22 && y <= 25);
            const isFallWater = (x >= 25 && x <= 28 && y >= 20 && y <= 23);
            const isLowerWater = (x >= 29 && x <= 40 && y >= 20 && y <= 23);
            if (isUpperWater) return { b: 14, s: 0, w: 144 };
            if (isFallWater) return { b: 10, s: 0, w: 112 };
            if (isLowerWater) return { b: 6, s: 0, w: 80 };
            if (x === 24 && y === 18) return { b: 20, s: 0, occupied: true };
            if (x <= 24) return { b: 20, s: 0 };
            if (x === 25) return { b: 18, s: 12 };
            if (x === 26) return { b: 16, s: 12 };
            if (x === 27) return { b: 14, s: 12 };
            if (x === 28) return { b: 12, s: 12 };
            return { b: 12, s: 0 };
        });
        hBlockedTop.ctx.landscapingWidth = 2;
        const planBlockedTop = JSON.parse(JSON.stringify(hBlockedTop.ctx.riverPlanRiverwalkPathwaysV09127(coreTiles, [])));
        const blockedMap = new Map(planBlockedTop.placements.map(p => [`${p.x},${p.y}`, p]));
        for (const x of [25, 26, 27, 28]) {
            assert(!blockedMap.has(`${x},18`), `Unanchored far-side slope ${x},18 (missing flat top) must be pruned`);
            assert(blockedMap.has(`${x},19`), `Anchored far-side slope ${x},19 must still survive`);
        }
        // Fence jobs built from surviving placements must have ZERO fences on any pruned tile
        // and ZERO fences blocking uphill/downhill travel of any surviving sloped tile.
        const fenceJobs = JSON.parse(JSON.stringify(hOff.ctx.riverPlanRiverwalkFencesV09129(plan.placements, plan.waterCoreSet)));
        for (const fj of fenceJobs) {
            const p = placedMap.get(`${fj.x},${fj.y}`);
            assert(p, `Fence at ${fj.x},${fj.y} must sit on a surviving pathway tile`);
            if (p.slopeType === 1) {
                assert(fj.edge !== p.slopeDirection && fj.edge !== ((p.slopeDirection + 2) & 3),
                    `Surviving sloped tile ${fj.x},${fj.y} must never get a perpendicular blocking fence on edge ${fj.edge}`);
            }
        }

        // 13b. 1-tile offset waterfall (upper canal y=21..24, waterfall/lower y=20..23, Edge=2):
        //      Complete ramp on y=25 (upper flat 24,25 -> sloped 25..28,25 -> lower flat 29,25) MUST SURVIVE,
        //      while water-blocked ramp on y=24 (hits upper water 24,24) and upper-spilled stub y=26 MUST BE PRUNED.
        const hShift1 = buildSandbox(W, H, (x, y) => {
            const isUpperWater = (x >= 10 && x <= 24 && y >= 21 && y <= 24);
            const isFallWater = (x >= 25 && x <= 28 && y >= 20 && y <= 23);
            const isLowerWater = (x >= 29 && x <= 40 && y >= 20 && y <= 23);
            if (isUpperWater) return { b: 14, s: 0, w: 144 };
            if (isFallWater) return { b: 10, s: 0, w: 112 };
            if (isLowerWater) return { b: 6, s: 0, w: 80 };
            if (x <= 24) return { b: 20, s: 0 };
            if (x === 25) return { b: 18, s: 12 };
            if (x === 26) return { b: 16, s: 12 };
            if (x === 27) return { b: 14, s: 12 };
            if (x === 28) return { b: 12, s: 12 };
            return { b: 12, s: 0 };
        });
        hShift1.ctx.landscapingWidth = 2;
        const core1 = [];
        for (let x = 10; x <= 24; x++) for (let y = 21; y <= 24; y++) core1.push({ x, y });
        for (let x = 25; x <= 28; x++) for (let y = 20; y <= 23; y++) core1.push({ x, y });
        for (let x = 29; x <= 40; x++) for (let y = 20; y <= 23; y++) core1.push({ x, y });

        const plan1 = JSON.parse(JSON.stringify(hShift1.ctx.riverPlanRiverwalkPathwaysV09127(core1, [])));
        const map1 = new Map(plan1.placements.map(p => [`${p.x},${p.y}`, p]));
        for (const x of [25, 26, 27, 28]) {
            assert(map1.has(`${x},25`) && map1.get(`${x},25`).slopeType === 1,
                `Complete foreground ramp tile ${x},25 must survive`);
            assert(map1.has(`${x},19`) && map1.get(`${x},19`).slopeType === 1,
                `Complete far-side ramp tile ${x},19 must survive`);
            assert(!map1.has(`${x},24`), `Water-blocked ramp tile ${x},24 must be pruned`);
            assert(!map1.has(`${x},26`), `Grass dead-end stub ${x},26 must be pruned`);
        }

        // 13c. Direct unit checks across ALL 4 OpenRCT2 slope directions, cliff height mismatches,
        //      and anchoring against an already-existing park footpath on the map.
        const hUnit = buildSandbox(20, 20, () => ({ b: 10 }));
        const dirs = [
            { dir: 0, dx: -1, dy: 0 }, // mask 12
            { dir: 1, dx: 0, dy: 1 },  // mask 9
            { dir: 2, dx: 1, dy: 0 },  // mask 3
            { dir: 3, dx: 0, dy: -1 }  // mask 6
        ];
        for (const d of dirs) {
            const cx = 10, cy = 10;
            // Complete 2-tile ramp: flat(top) -> slope(z+16) -> slope(z) -> flat(bottom)
            const full = [
                { x: cx + 2 * d.dx, y: cy + 2 * d.dy, z: 128, slopeType: 0, slopeDirection: 0 },
                { x: cx + d.dx, y: cy + d.dy, z: 112, slopeType: 1, slopeDirection: d.dir },
                { x: cx, y: cy, z: 96, slopeType: 1, slopeDirection: d.dir },
                { x: cx - d.dx, y: cy - d.dy, z: 96, slopeType: 0, slopeDirection: 0 }
            ];
            const resFull = JSON.parse(JSON.stringify(hUnit.ctx.riverPruneDeadEndSlopedPathsV09133(full)));
            assert.equal(resFull.pruned, 0, `dir=${d.dir}: complete ramp must prune 0 tiles`);
            assert.equal(resFull.placements.length, 4, `dir=${d.dir}: complete ramp must keep all 4 tiles`);

            // Missing top flat -> both sloped tiles pruned, bottom flat kept
            const noTop = full.slice(1);
            const resNoTop = JSON.parse(JSON.stringify(hUnit.ctx.riverPruneDeadEndSlopedPathsV09133(noTop)));
            assert.equal(resNoTop.pruned, 2, `dir=${d.dir}: ramp missing top flat must prune both sloped tiles`);
            assert.equal(resNoTop.placements.length, 1, `dir=${d.dir}: bottom flat tile must remain`);

            // Missing bottom flat -> both sloped tiles pruned, top flat kept
            const noBot = full.slice(0, 3);
            const resNoBot = JSON.parse(JSON.stringify(hUnit.ctx.riverPruneDeadEndSlopedPathsV09133(noBot)));
            assert.equal(resNoBot.pruned, 2, `dir=${d.dir}: ramp missing bottom flat must prune both sloped tiles`);
            assert.equal(resNoBot.placements.length, 1, `dir=${d.dir}: top flat tile must remain`);

            // Cliff height mismatch at top (z=144 instead of 128) -> both sloped tiles pruned
            const cliffTop = full.map((item, idx) => idx === 0 ? Object.assign({}, item, { z: 144 }) : item);
            const resCliff = JSON.parse(JSON.stringify(hUnit.ctx.riverPruneDeadEndSlopedPathsV09133(cliffTop)));
            assert.equal(resCliff.pruned, 2, `dir=${d.dir}: ramp ending at cliff height mismatch must be pruned`);
        }

        // Pre-existing flat footpath already on the map at top (8,10, z=128) anchors a dir=0 ramp cleanly
        hUnit.ctx.context.executeAction('footpathplace', {
            x: 8 * 32, y: 10 * 32, z: 128, direction: 0xFF, object: 0, railingsObject: 4, slopeType: 0, slopeDirection: 0
        });
        const anchoredExisting = [
            { x: 9, y: 10, z: 112, slopeType: 1, slopeDirection: 0 },
            { x: 10, y: 10, z: 96, slopeType: 1, slopeDirection: 0 },
            { x: 11, y: 10, z: 96, slopeType: 0, slopeDirection: 0 }
        ];
        const resExisting = JSON.parse(JSON.stringify(hUnit.ctx.riverPruneDeadEndSlopedPathsV09133(anchoredExisting)));
        assert.equal(resExisting.pruned, 0, 'Ramp anchored to an existing flat park footpath at top must survive');
        assert.equal(resExisting.placements.length, 3);
    }

    // 14. Post-build selection clearing (Issue #53 / v0.9134):
    //     Completed river selection is cleared after build (and after Waterfall Wizard Done),
    //     so changing Style/Edge/Bed Width/Depth/Auto-straighten never re-displays the old highlight,
    //     while Water Wizard Tester's captureRiverTestFixture() still captures the last built route.
    {
        // 14a. Flat build (0 waterfalls): clears selection immediately after completion
        const hFlat = buildSandbox(40, 30, () => ({ b: 14 }));
        const pts = [];
        for (let x = 10; x <= 20; x++) pts.push({ x, y: 15 });
        hFlat.ctx.riverPoints = pts;
        hFlat.ctx.riverStrokeStarts = [0];
        hFlat.ctx.riverWidth = 2;
        hFlat.ctx.riverDepth = 3;
        hFlat.ctx.waterLevel = 2;
        hFlat.ctx.landscapingWidth = 2;
        hFlat.ctx.generateWater = true;
        hFlat.ctx.selectBankType('riverwalk');
        hFlat.ctx.riverBuildWithFeedback();

        assert.equal(hFlat.ctx.riverPoints.length, 0, 'Flat build must clear riverPoints after completion');
        assert.equal(hFlat.ctx.riverStrokeStarts.length, 0, 'Flat build must clear riverStrokeStarts after completion');
        assert(hFlat.ctx.ui.tileSelection.tiles.length > 0, 'Boardwalk Wizard must keep Section 1 highlighted until Done');
        finishBoardwalkAll(hFlat);
        assert.equal(hFlat.ctx.ui.tileSelection.tiles.length, 0, 'Flat build must leave tileSelection empty after Boardwalk Wizard Done');

        // Changing Style, Auto-straighten, Bank, Edge, or calling refreshPathPreview must NOT re-highlight
        hFlat.ctx.setLandscapingOption('lushVegetation', true);
        hFlat.ctx.setLandscapingOption('sandyShore', true);
        hFlat.ctx.setLandscapingOption('pathwaysWalls', true);
        hFlat.ctx.setRiverwalkStraightenMode('low');
        hFlat.ctx.landscapingWidth = 3;
        hFlat.ctx.refreshPathPreview();
        assert.equal(hFlat.ctx.ui.tileSelection.tiles.length, 0,
            'Changing Style/Edge/Straighten after completed build must NOT re-highlight the old river');

        // Water Wizard Tester captureRiverTestFixture() still succeeds using last built snapshot
        const snap = JSON.parse(JSON.stringify(hFlat.ctx.captureRiverTestFixture()));
        assert.equal(snap.ok, true, 'captureRiverTestFixture must still capture the last completed river');
        assert.equal(snap.fixture.points.length, pts.length, 'Captured fixture must preserve all built points');
        assert.equal(snap.fixture.riverWidth, 2, 'Captured fixture must preserve built riverWidth');

        // Explicit Clear drops the backup snapshot as well
        hFlat.ctx.clearPath();
        const afterClear = JSON.parse(JSON.stringify(hFlat.ctx.captureRiverTestFixture()));
        assert.equal(afterClear.ok, false, 'clearPath must clear the post-build fixture snapshot');

        // 14b. Stepped build (with Waterfall Wizard): keeps riverPoints until Done, then clears cleanly
        const hStep = buildSandbox(60, 40, (x) => {
            if (x <= 24) return { b: 20, s: 0 };
            if (x === 25) return { b: 18, s: 12 };
            if (x === 26) return { b: 16, s: 12 };
            if (x === 27) return { b: 14, s: 12 };
            return { b: 14, s: 0 };
        });
        const stepPts = [];
        for (let x = 10; x <= 45; x++) stepPts.push({ x, y: 20 });
        hStep.ctx.riverPoints = stepPts;
        hStep.ctx.riverStrokeStarts = [0];
        hStep.ctx.riverWidth = 2;
        hStep.ctx.riverDepth = 3;
        hStep.ctx.waterLevel = 2;
        hStep.ctx.landscapingWidth = 1;
        hStep.ctx.generateWater = true;
        hStep.ctx.selectBankType('riverwalk');
        hStep.ctx.riverBuildWithFeedback();

        assert(hStep.getWfWin(), 'Stepped build must open Waterfall Wizard');
        assert(hStep.ctx.riverPoints.length > 0, 'riverPoints must stay available until Waterfall Wizard finishes');
        // Changing Style while Waterfall Wizard is open must NOT clobber highlight with old river preview
        hStep.ctx.ui.tileSelection.tiles = [];
        hStep.ctx.setLandscapingOption('pathwaysWalls', true);
        assert.equal(hStep.ctx.ui.tileSelection.tiles.length, 0,
            'Changing Style while Waterfall Wizard is active must not re-display old river preview');

        hStep.getWfWin().widgets.find(w => w.type === 'button' && w.text === 'Build').onClick();
        hStep.ctx.waterfallWizardFinish();

        assert.equal(hStep.ctx.riverPoints.length, 0, 'Completing Waterfall Wizard must clear riverPoints');
        assert.equal(hStep.ctx.riverStrokeStarts.length, 0, 'Completing Waterfall Wizard must clear riverStrokeStarts');
        assert(hStep.ctx.ui.tileSelection.tiles.length > 0, 'Completing Waterfall Wizard must keep Boardwalk Wizard Section 1 highlighted');
        finishBoardwalkAll(hStep);
        assert.equal(hStep.ctx.ui.tileSelection.tiles.length, 0, 'Completing Boardwalk Wizard Done must clear tileSelection');
        hStep.ctx.setLandscapingOption('lushVegetation', true);
        assert.equal(hStep.ctx.ui.tileSelection.tiles.length, 0,
            'Changing Style after Waterfall Wizard Done must NOT re-highlight the old river');
        const stepSnap = JSON.parse(JSON.stringify(hStep.ctx.captureRiverTestFixture()));
        assert.equal(stepSnap.ok, true, 'captureRiverTestFixture must work after Waterfall Wizard Done');
        assert.equal(stepSnap.fixture.points.length, stepPts.length);
    }

console.log('PASS: Riverwalk Step 1 + selectable Wall/Path/Fence styles, Edge footpaths & dead-end ramp pruning, post-build selection clear, canal fences, O(1) long-river action queue, path straightening, auto-select Pathways & Walls, and stepped/L-turn waterfalls verified');
